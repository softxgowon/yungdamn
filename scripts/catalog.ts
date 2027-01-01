export const excluded = new Set(['hanadoki-shop', 'vetsoft', 'postsap', 'postsapp'])
export interface GitHubRepository {
  name: string
  description?: string | null
  html_url?: string
  has_pages?: boolean
  homepage?: string | null
  language?: string | null
}
export interface ProjectFile { name: string; url: string; size: number }
export interface Jewel {
  id: string
  title: { ru: string; en: string }
  category: { ru: string; en: string }
  description: { ru: string; en: string }
  preview: string
  folder: string
  files: ProjectFile[]
}
export interface Catalog { jewels: Jewel[]; repos: ReturnType<typeof mapRepository>[] }
export function mapRepository(repo: GitHubRepository) {
  return { name: repo.name, description: repo.description || repo.name, url: repo.html_url,
    pages: repo.has_pages ? (/^https:\/\/[^/]+\.github\.io\//.test(repo.homepage || '') ? repo.homepage : `https://softxgowon.github.io/${repo.name}/`) : null,
    language: repo.language || 'Code', preview: `images/repos/${repo.name}.png`,
    previewKind: 'web' }
}
export function escapeHtml(value: unknown): string {
  const entities: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
  return String(value).replace(/[&<>"']/g, char => entities[char]!)
}
