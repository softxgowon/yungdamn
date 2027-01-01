<script setup lang="ts">
import * as THREE from 'three'
import { nextTick } from 'vue'
const props = withDefaults(defineProps<{ kind?: 'orbit' | 'gem' | 'code' }>(), { kind: 'orbit' })
const host = ref<HTMLDivElement>()
let cleanup: (() => void) | undefined
onMounted(async () => {
  await nextTick()
  const container = host.value
  if (!container) return
  let renderer: THREE.WebGLRenderer
  try { renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' }) } catch { return }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6))
  container.appendChild(renderer.domElement)
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100)
  camera.position.z = 8
  const group = new THREE.Group()
  scene.add(group)
  scene.add(new THREE.HemisphereLight(0xeef1f5, 0x443058, 3))
  const light = new THREE.DirectionalLight(0xd4b4ff, 5)
  light.position.set(3, 4, 5); scene.add(light)
  const rim = new THREE.DirectionalLight(0x9b8eff, 3)
  rim.position.set(-4, -2, 1); scene.add(rim)
  const material = new THREE.MeshStandardMaterial({ color: 0xb89ecf, metalness: 0.85, roughness: 0.23 })
  const fine = new THREE.MeshStandardMaterial({ color: 0xd7e0e9, metalness: 0.8, roughness: 0.3 })
  const geometries: THREE.BufferGeometry[] = []
  function add(geometry: THREE.BufferGeometry, mat: THREE.Material = material) { geometries.push(geometry); const mesh = new THREE.Mesh(geometry, mat); group.add(mesh); return mesh }
  if (props.kind === 'gem') {
    const gem = add(new THREE.OctahedronGeometry(1.6)); gem.rotation.z = 0.3
    const ring = add(new THREE.TorusGeometry(2, 0.035, 12, 100), fine); ring.rotation.x = 1.1
  } else if (props.kind === 'code') {
    add(new THREE.TorusKnotGeometry(1.2, 0.24, 100, 16, 2, 3))
    const ring = add(new THREE.TorusGeometry(2, 0.025, 12, 100), fine); ring.rotation.x = 1.2
  } else {
    for (let i = 0; i < 3; i++) { const ring = add(new THREE.TorusGeometry(1.8, i === 0 ? 0.13 : 0.045, 20, 120), i === 0 ? material : fine); ring.rotation.set(0.6 + i * 0.7, i * 0.8, 0.3) }
    add(new THREE.IcosahedronGeometry(0.65, 0))
    const satellite = add(new THREE.SphereGeometry(0.19, 24, 24), fine); satellite.position.set(1.6, 0.6, 0.7)
  }
  const dots = new Float32Array(180 * 3)
  for (let i = 0; i < dots.length; i++) dots[i] = Math.sin(i * 127.1) * 4.5
  const dustGeo = new THREE.BufferGeometry(); dustGeo.setAttribute('position', new THREE.BufferAttribute(dots, 3))
  const dustMat = new THREE.PointsMaterial({ color: 0xbab5d9, size: 0.018, transparent: true, opacity: 0.5 })
  scene.add(new THREE.Points(dustGeo, dustMat))
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
   let frame = 0; let visible = true; let px = 0; let py = 0
   let pointer: number | undefined; let lastX = 0; let lastY = 0
   const down = (e: PointerEvent) => { if (!e.isPrimary || e.button !== 0) return; pointer = e.pointerId; lastX = e.clientX; lastY = e.clientY; container.setPointerCapture(e.pointerId) }
   const move = (e: PointerEvent) => { if (pointer !== e.pointerId) return; px += (e.clientX - lastX) * 0.012; py += (e.clientY - lastY) * 0.012; lastX = e.clientX; lastY = e.clientY }
   const up = (e: PointerEvent) => { if (pointer !== e.pointerId) return; pointer = undefined; if (container.hasPointerCapture(e.pointerId)) container.releasePointerCapture(e.pointerId) }
   container.addEventListener('pointerdown', down)
   container.addEventListener('pointermove', move)
   container.addEventListener('pointerup', up)
   container.addEventListener('pointercancel', up)
   container.addEventListener('lostpointercapture', up)
  const resize = new ResizeObserver(() => { const { width, height } = container.getBoundingClientRect(); if (!width || !height) return; renderer.setSize(width, height); camera.aspect = width / height; camera.updateProjectionMatrix() })
  resize.observe(container)
  const observer = new IntersectionObserver(entries => { visible = entries[0]?.isIntersecting ?? false }); observer.observe(container)
  const clock = new THREE.Clock()
   function render() { frame = requestAnimationFrame(render); if (!visible || document.hidden) return; const delta = Math.min(clock.getDelta(), 0.05); if (!motion.matches && pointer === undefined) px += delta * 0.14; group.rotation.y = 0.4 + px; group.rotation.x = 0.2 + py; renderer.render(scene, camera) }
  render()
   cleanup = () => { cancelAnimationFrame(frame); resize.disconnect(); observer.disconnect(); container.removeEventListener('pointerdown', down); container.removeEventListener('pointermove', move); container.removeEventListener('pointerup', up); container.removeEventListener('pointercancel', up); container.removeEventListener('lostpointercapture', up); geometries.forEach(g => g.dispose()); dustGeo.dispose(); dustMat.dispose(); material.dispose(); fine.dispose(); renderer.dispose(); renderer.domElement.remove() }
})
onBeforeUnmount(() => cleanup?.())
</script>
<template><div ref="host" class="orbit-scene" aria-hidden="true"><div class="orbit-fallback">✧</div></div></template>
