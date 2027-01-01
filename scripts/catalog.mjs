export const excluded = new Set(['hanadoki-shop', 'vetsoft', 'postsap', 'postsapp'])
export function mapRepository(repo) {
  return { name: repo.name, description: repo.description || repo.name, url: repo.html_url,
    pages: repo.has_pages ? (/^https:\/\/[^/]+\.github\.io\//.test(repo.homepage || '') ? repo.homepage : `https://softxgowon.github.io/${repo.name}/`) : null,
    language: repo.language || 'Code', preview: `images/repos/${repo.name}.png`,
    previewKind: 'web' }
}
export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char])
}
