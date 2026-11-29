import type { ContentType, PageType } from '../../types/types.ts'

export function getListedPages(data: ContentType, pages: PageType[]): PageType[] {
  const parentId = data.pageListParentId || null
  const listed = pages.filter((page) => (page.parentId ?? null) === parentId)
  listed.sort((first, second) => (data.pageListSort === 'title' ? first.title.localeCompare(second.title) : first.order - second.order))
  const max = Number(data.pageListMaxItems ?? 0)
  return max > 0 ? listed.slice(0, Math.floor(max)) : listed
}
