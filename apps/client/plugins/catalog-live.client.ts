import { io } from 'socket.io-client'
export default defineNuxtPlugin(nuxtApp => {
  const url = useRuntimeConfig().public.apiUrl
  if (!url) return
  const socket = io(url, { path: '/socket.io', transports: ['websocket', 'polling'] })
  socket.on('catalog:updated', () => { void refreshNuxtData('catalog') })
  nuxtApp.hook('app:beforeMount', () => {
    window.addEventListener('pagehide', () => socket.disconnect(), { once: true })
  })
})
