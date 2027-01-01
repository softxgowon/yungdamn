<script setup lang="ts">
const { locale, t, asset } = usePortfolio()
onMounted(() => { const saved = localStorage.getItem('portfolio-language'); if (saved === 'en' || saved === 'ru') locale.value = saved })
watch(locale, value => { if (import.meta.client) localStorage.setItem('portfolio-language', value) })
useHead(() => ({ htmlAttrs: { lang: locale.value } }))
</script>

<template>
  <div>
    <a class="skip" href="#main">{{ t('К содержимому', 'Skip to content') }}</a>
    <header class="header shell">
      <NuxtLink class="brand" to="/" aria-label="yungdamn — home"><ChemicalMark /> yungdamn</NuxtLink>
      <nav :aria-label="t('Основная навигация', 'Main navigation')">
        <NuxtLink to="/">{{ t('Обо мне', 'About') }}</NuxtLink>
        <NuxtLink to="/projects">{{ t('Работы', 'Works') }} <ArrowIcon class="small-arrow"/></NuxtLink>
      </nav>
      <div class="header-end">
        <div class="language" aria-label="Language"><button :aria-pressed="locale === 'ru'" @click="locale = 'ru'">RU</button><span>/</span><button :aria-pressed="locale === 'en'" @click="locale = 'en'">EN</button></div>
        <a class="contact-top" href="https://t.me/yungdamn" target="_blank" rel="noopener noreferrer">{{ t('На связи', 'Let’s talk') }} <ArrowIcon/></a>
      </div>
    </header>
    <NuxtLoadingIndicator color="#b89ecf"/>
    <main id="main"><NuxtPage /></main>
    <footer class="footer shell"><NuxtLink class="brand" to="/"><ChemicalMark /> yungdamn</NuxtLink><span>{{ t('Все права защищены.', 'All rights reserved.') }}<br>yungdamn-2026.</span><a href="https://github.com/softxgowon" target="_blank" rel="noopener noreferrer">GitHub <ArrowIcon/></a></footer>
  </div>
</template>
