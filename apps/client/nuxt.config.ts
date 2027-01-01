import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  compatibilityDate: '2025-05-01',
  devtools: { enabled: false },
  builder: 'vite',
  vite: { plugins: [tailwindcss()] },
  css: ['~/assets/tailwind.css', '~/assets/main.css', '~/assets/editorial.css'],
  app: {
    baseURL: process.env.NUXT_APP_BASE_URL || '/',
    head: {
      title: 'Камилла — Developer & 3D Artist / yungdamn',
      meta: [{ name: 'description', content: 'Портфолио Камиллы: fullstack, Android, игры и ювелирное 3D-моделирование. / Kamilla’s development and jewelry design portfolio.' }],
      link: [{ rel: 'icon', type: 'image/svg+xml', href: `${process.env.NUXT_APP_BASE_URL || '/'}favicon.svg` }]
    }
  },
  runtimeConfig: { public: { apiUrl: process.env.NUXT_PUBLIC_API_URL || '' } },
  // Both application routes are explicit. Download links are static public
  // assets, not pages for Nitro to crawl (including JSON CAD reports).
  nitro: { prerender: { routes: ['/', '/projects'], crawlLinks: false } }
})
