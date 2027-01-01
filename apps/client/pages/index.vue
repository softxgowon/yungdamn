<script setup lang="ts">
const { t, asset } = usePortfolio()
const disciplines = computed(() => [t('Fullstack-разработка', 'Fullstack development'), t('Android-разработка', 'Android development'), t('3D-моделирование', '3D modeling'), t('Разработка игр', 'Game development')])
const skills = computed(() => [
  { n: '01', title: t('Инструменты', 'Tools'), content: 'Rhinoceros · Visual Studio · VS Code · Android Studio · Unity · Unreal Engine' },
  { n: '02', title: t('Клиент', 'Frontend'), content: 'HTML · CSS · JavaScript · TypeScript · Vue · Nuxt · Vuex · Angular · RxJs · NgRx' },
  { n: '03', title: t('Сервер и инфраструктура', 'Backend & infrastructure'), content: 'Node.js · Nest.js · Express · Scala · SBT · ZIO · Cats Effect · Dart · Flutter · C++ · C# · PostgreSQL · Docker · Redis · RabbitMQ' },
  { n: '04', title: t('Нейросети', 'AI tools'), content: 'OpenCode' }
])
const portraitOk = ref(true)
</script>
<template>
  <section id="about" class="section shell about">
    <span class="eyebrow about-label">01 / {{ t('ЗНАКОМСТВО', 'INTRODUCTION') }}</span>
    <div class="section-heading about-heading"><h1>{{ t('Человек за', 'The person behind') }}<br><em>{{ t('проектами.', 'the projects.') }}</em></h1><div class="about-orbit" aria-hidden="true"><ClientOnly><OrbitScene kind="orbit" /></ClientOnly></div></div>
    <div class="about-grid">
      <figure class="portrait"><img v-if="portraitOk" :src="asset('images/kamilla.jpg')" :alt="t('Камилла', 'Kamilla')" @error="portraitOk = false"><div v-else class="portrait-placeholder"><span>К.</span><small>{{ t('Здесь будет ваше фото', 'Your portrait goes here') }}</small></div><figcaption>KAMILLA / @YUNGDAMN <span>↗</span></figcaption></figure>
      <div class="about-copy"><span class="eyebrow muted">DEVELOPER × 3D ARTIST</span><p class="lead">{{ t('Я Камилла — многопрофильный специалист в IT сфере со знанием английского языка и опытом 2 года.', 'I’m Kamilla — a multidisciplinary IT specialist with English language skills and 2 years of experience.') }}</p><dl class="bio"><div><dt>{{ t('Дата рождения', 'Date of birth') }}</dt><dd>01.12.2007</dd></div><div><dt>{{ t('Образование', 'Education') }}</dt><dd>IThub Caspian<br>{{ t('Веб-разработка', 'Web development') }}</dd></div><div><dt>GitHub</dt><dd><a href="https://github.com/softxgowon" target="_blank" rel="noopener noreferrer">softxgowon</a></dd></div></dl><div class="disciplines"><div v-for="(item, i) in disciplines" :key="i"><span class="eyebrow">0{{ i + 1 }}</span>{{ item }}<span>↗</span></div></div></div>
    </div>
  </section>
  <section id="skills" class="skills-section"><div class="shell section"><div class="section-heading split"><div><span class="eyebrow">02 / {{ t('НАВЫКИ', 'SKILLS') }}</span><h2>{{ t('Мой набор', 'My creative') }}<br><em>{{ t('возможностей.', 'toolkit.') }}</em></h2></div><div class="skills-orbit"><ClientOnly><OrbitScene kind="code" /></ClientOnly></div></div><div class="skills-grid"><article v-for="skill in skills" :key="skill.n"><span class="eyebrow lavender">[ {{ skill.n }} ]</span><h3>{{ skill.title }}</h3><p>{{ skill.content }}</p></article></div></div></section>
  <section class="work-teaser shell section"><span class="eyebrow">03 / {{ t('ИЗБРАННОЕ', 'SELECTED WORK') }}</span><div class="teaser-grid"><div><h2>{{ t('Идеи становятся', 'Ideas become') }}<br><em>{{ t('чем-то настоящим.', 'something real.') }}</em></h2><p class="muted">{{ t('Приложения, эксперименты и украшения. Разные инструменты — один внимательный подход к деталям.', 'Applications, experiments and jewelry. Different tools, the same attention to detail.') }}</p><NuxtLink to="/projects" class="text-link">{{ t('Весь каталог работ', 'View the collection') }} ↗</NuxtLink></div><NuxtLink to="/projects" class="teaser-image"><img :src="asset('jewelry/bracelet_moon_set/cap_top.png')" :alt="t('Purple Moon - браслет', 'Purple Moon bracelet')" loading="lazy"><span>PURPLE MOON <i>3D / RHINOCEROS ↗</i></span></NuxtLink></div></section>
  <section id="contacts" class="contact-section"><div class="shell section"><h2 class="eyebrow contact-title">04 / {{ t('КОНТАКТЫ', 'CONTACT') }}</h2><div class="contact-grid"><a href="https://t.me/yungdamn" target="_blank" rel="noopener noreferrer"><small>TELEGRAM</small>@yungdamn <span>↗</span></a><a href="https://wa.me/79094855601" target="_blank" rel="noopener noreferrer"><small>WHATSAPP</small>+7 909 485 5601 <span>↗</span></a><div><small>EMAIL</small><a href="mailto:deathlesszhiv8@mail.ru">deathlesszhiv8@mail.ru ↗</a><a href="mailto:medeathless8@gmail.com">medeathless8@gmail.com ↗</a></div></div></div></section>
</template>
