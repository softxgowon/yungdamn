<script setup lang="ts">
const props = withDefaults(defineProps<{ source: string; alt: string; eager?: boolean; sizes?: string }>(), { eager: false, sizes: '(max-width: 600px) 100vw, 50vw' })
const { asset, t } = usePortfolio()
const image = ref<HTMLImageElement>()
const state = ref<'loading' | 'loaded' | 'error'>('loading')
const preview = (width: number) => asset(`images/previews/${props.source.replace(/\.[^.]+$/, `-${width}.webp`)}`)
watch(() => props.source, () => { state.value = 'loading' })
onMounted(() => { if (image.value?.complete && image.value.naturalWidth) state.value = 'loaded' })
</script>
<template><span class="preview-image" :class="`is-${state}`" :aria-busy="state === 'loading'"><img v-if="state !== 'error'" ref="image" :src="preview(960)" :srcset="`${preview(480)} 480w, ${preview(960)} 960w`" :sizes="sizes" :alt="alt" :loading="eager ? 'eager' : 'lazy'" :fetchpriority="eager ? 'high' : 'auto'" decoding="async" @load="state = 'loaded'" @error="state = 'error'"><span v-if="state !== 'loaded'" class="preview-status" role="status">{{ state === 'error' ? t('Превью недоступно — открыть оригинал', 'Preview unavailable — open original') : t('Загрузка изображения…', 'Loading image…') }}</span></span></template>
