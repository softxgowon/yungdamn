export type Localized = { ru: string; en: string }
export interface ProjectFile { name: string; url: string; size: number }
export interface Jewel { id: string; title: Localized; category: Localized; preview: string; folder: string; files: ProjectFile[] }
export interface Repo { name: string; description: string; url: string; pages: string | null; language: string; preview: string; previewKind: string }
export const usePortfolio = () => {
  const locale = useState<'ru' | 'en'>('locale', () => 'ru')
  const t = (ru: string, en: string) => locale.value === 'ru' ? ru : en
  const asset = (path: string) => useRuntimeConfig().app.baseURL + path.replace(/^\//, '')
  return { locale, t, asset }
}
