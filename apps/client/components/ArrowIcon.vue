<script setup lang="ts">
withDefaults(defineProps<{ direction?: 'external' | 'down' | 'chevron' }>(), { direction: 'external' })
</script>
<template><svg class="arrow-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path v-if="direction === 'external'" d="M6 18 18 6M6 6h12v12"/><path v-else-if="direction === 'down'" d="M12 4v16m-6-6 6 6 6-6"/><path v-else d="m6 9 6 6 6-6"/></svg></template>
