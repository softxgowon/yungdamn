import 'reflect-metadata'
import { Controller, Get, Injectable, Module, OnModuleDestroy, OnModuleInit } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import { WebSocketGateway, WebSocketServer } from '@nestjs/websockets'
import { Server } from 'socket.io'
import { readFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { resolve } from 'node:path'

@Injectable()
class CatalogService {
  async read() {
    return JSON.parse(await readFile(resolve(process.env.CATALOG_PATH || 'apps/client/public/data/projects.json'), 'utf8'))
  }
}

@WebSocketGateway({ path: '/socket.io', cors: { origin: process.env.WEB_ORIGIN || 'http://localhost:3000' } })
class CatalogGateway implements OnModuleInit, OnModuleDestroy {
  @WebSocketServer() server!: Server
  private timer?: ReturnType<typeof setInterval>
  private version = ''
  constructor(private readonly catalog: CatalogService) {}
  onModuleInit() {
    this.timer = setInterval(() => { void this.check() }, 15000)
    void this.check()
  }
  private async check() {
    try {
      const data = await this.catalog.read()
      const version = createHash('sha256').update(JSON.stringify(data)).digest('hex')
      if (version !== this.version) {
        this.version = version
        this.server?.emit('catalog:updated', { version })
      }
    } catch (error) { console.warn('Catalog unavailable:', String(error)) }
  }
  onModuleDestroy() { clearInterval(this.timer) }
}

@Controller('api')
class CatalogController {
  constructor(private readonly catalog: CatalogService) {}
  @Get('health') health() { return { status: 'ok' } }
  @Get('projects') projects() { return this.catalog.read() }
}

@Module({ controllers: [CatalogController], providers: [CatalogService, CatalogGateway] })
class AppModule {}
async function bootstrap() {
  const app = await NestFactory.create(AppModule)
  app.enableCors({ origin: process.env.WEB_ORIGIN || 'http://localhost:3000' })
  app.enableShutdownHooks()
  await app.listen(Number(process.env.PORT || 3001), '0.0.0.0')
}
void bootstrap()
