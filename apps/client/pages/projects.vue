<script setup lang="ts">
import type { Jewel, Repo } from '~/composables/usePortfolio'
const { locale, t, asset } = usePortfolio()
const { data, error, status, refresh } = await useAsyncData('catalog', async () => {
  // Include the catalog in prerendered HTML/payload so images are discoverable
  // before hydration. Keep refresh available for the connected live catalog.
  if (import.meta.server) return (await import('../public/data/projects.json')).default
  return $fetch<{ jewels: Jewel[]; repos: Repo[] }>(asset('data/projects.json'), { timeout: 15000, retry: 1 })
}, { lazy: true, getCachedData: (key, app) => app.payload.data[key] ?? app.static.data[key] })
const projects = computed(() => data.value?.jewels || [])
const repos = computed(() => data.value?.repos || [])
const query = ref('')
const category = ref('all')
const categories = computed(() => [
  { id: 'all', label: t('Все проекты', 'All projects') },
  { id: 'jewelry', label: t('3D и украшения', '3D & jewelry') },
  { id: 'web', label: t('Веб-разработка', 'Web development') }
])
const filteredJewels = computed(() => projects.value.filter(p => ['all', 'jewelry'].includes(category.value) && `${p.title[locale.value]} ${p.category[locale.value]}`.toLowerCase().includes(query.value.toLowerCase())))
const filteredRepos = computed(() => repos.value.filter(r => (category.value === 'all' || (category.value === 'games' ? r.previewKind === 'game' : category.value === 'web' && r.previewKind !== 'game')) && `${r.name} ${r.description} ${r.language}`.toLowerCase().includes(query.value.toLowerCase())))
const formatSize = (bytes: number) => bytes > 1_000_000 ? `${(bytes / 1_000_000).toFixed(1)} MB` : `${Math.round(bytes / 1000)} KB`
</script>
<template>
  <section class="projects-hero"><div class="shell projects-hero-inner">
    <div><span class="eyebrow"><span class="status-dot"/> {{ t('КОЛЛЕКЦИЯ', 'THE COLLECTION') }} / {{ repos.length + projects.length }}</span><h1>{{ t('Форма встречает', 'Where form meets') }}<br><em>{{ t('функцию.', 'function.') }}</em></h1><p>{{ t('Репозитории, эксперименты и физические объекты — весь процесс в одном месте.', 'Repositories, experiments and physical objects — the work, all in one place.') }}</p></div>
    <ClientOnly><LazyOrbitScene kind="gem" /></ClientOnly><span class="project-index">WORKS / 2026</span>
  </div></section>
  <section class="shell gallery-section">
    <div class="gallery-toolbar"><div class="filter-tabs" role="group" :aria-label="t('Фильтры проектов', 'Project filters')"><button v-for="item in categories" :key="item.id" :class="{ active: category === item.id }" :aria-pressed="category === item.id" @click="category = item.id">{{ item.label }}</button></div><label class="search-field"><span>⌕</span><input v-model="query" type="search" :placeholder="t('Найти проект', 'Find a project')" :aria-label="t('Поиск по проектам', 'Search projects')"></label></div>
    <p v-if="error" role="alert">{{ t('Не удалось загрузить каталог.', 'Unable to load the catalog.') }} <button type="button" @click="refresh()">{{ t('Повторить', 'Try again') }}</button></p>
    <p v-else-if="status === 'pending' && !data" role="status">{{ t('Загрузка каталога…', 'Loading collection…') }}</p>
    <template v-if="filteredJewels.length">
      <div class="gallery-label"><span>01 / {{ t('3D И ЮВЕЛИРНЫЙ ДИЗАЙН', '3D & JEWELRY DESIGN') }}</span><span>{{ filteredJewels.length }}</span></div>
      <div class="jewel-grid"><article v-for="(project, i) in filteredJewels" :key="project.id" class="jewel-card">
        <a class="jewel-media" :href="asset(project.preview)" target="_blank" rel="noopener noreferrer"><PreviewImage :source="project.preview" :alt="project.title[locale]" :eager="i < 2"/><span class="media-open"><ArrowIcon/></span><span class="media-number">{{ String(i + 1).padStart(2, '0') }}</span></a>
        <div class="jewel-info"><div><span class="eyebrow muted">{{ project.category[locale] }}</span><h2>{{ project.title[locale] }}</h2></div><details class="file-menu"><summary :aria-label="t('Открыть файлы', 'Open project files')"><ArrowIcon direction="chevron"/></summary><div class="file-list"><a v-for="file in project.files" :key="file.url" :href="asset(file.url)" download><span><ArrowIcon direction="down"/> {{ file.name }}</span><small>{{ formatSize(file.size) }}</small></a></div></details></div>
        <div class="jewel-links"><a :href="asset(project.preview)" target="_blank" rel="noopener noreferrer">{{ t('ПОСМОТРЕТЬ', 'VIEW IMAGE') }} <ArrowIcon/></a><a :href="asset(project.folder)" target="_blank" rel="noopener noreferrer">{{ t('ПАПКА / ФАЙЛЫ', 'FOLDER / FILES') }} <ArrowIcon/></a></div>
      </article></div>
    </template>
    <template v-if="filteredRepos.length">
      <div class="gallery-label repos-label"><span>02 / {{ t('КОД И ЭКСПЕРИМЕНТЫ', 'CODE & EXPERIMENTS') }}</span><span>{{ filteredRepos.length }}</span></div>
      <div class="repo-grid"><article v-for="(repo, i) in filteredRepos" :key="repo.name" class="repo-card">
        <a class="repo-preview" :href="repo.pages || repo.url" target="_blank" rel="noopener noreferrer"><div class="repo-art">
          <PreviewImage :source="repo.preview" :alt="t('Превью проекта ', 'Project preview: ') + repo.name" sizes="(max-width: 600px) 100vw, (max-width: 900px) 50vw, 33vw"/>
          <span class="repo-serial">REPO / {{ String(i + 1).padStart(2, '0') }}</span></div><span class="repo-name">{{ repo.name }} <b><ArrowIcon/></b></span></a>
        <p>{{ repo.description }}</p><div class="repo-meta"><span>{{ repo.language }}</span><div><a :href="repo.url" target="_blank" rel="noopener noreferrer">{{ t('Исходный код', 'Source') }} <ArrowIcon/></a><a v-if="repo.pages" :href="repo.pages" target="_blank" rel="noopener noreferrer">GIT PAGES <ArrowIcon/></a><span v-else class="no-pages">{{ t('Нет Pages', 'No Pages') }}</span></div></div>
      </article></div>
    </template>
    <div v-if="!error && status === 'success' && !filteredJewels.length && !filteredRepos.length" class="empty-state">{{ t('Ничего не найдено.', 'No matching projects.') }}</div>
  </section>
</template>
