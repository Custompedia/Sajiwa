import { useMemo } from 'react'
import { inOrder, type GroupDef, type MaterialsPage } from '../../../shared/content'
import type { ListItem, PageRecord } from './types'
import { useFetch } from './useFetch'

/** The brands or the materials outside Trash, in the order of the website, for the choices in other editors. */
function useCatalogue(kind: 'brands' | 'materials') {
  const { data } = useFetch<{ items: ListItem[] }>(`/${kind}`)
  const order = useFetch<{ ids: number[] }>(`/${kind}/order`)
  return useMemo(() => {
    const items = inOrder([...(data?.items ?? [])].sort((a, b) => a.id - b.id), order.data?.ids ?? [], (i) => i.id).filter((i) => i.state !== 'trashed')
    const names = new Map((data?.items ?? []).map((i) => [i.slug, i.title]))
    const live = items.filter((i) => i.state === 'published')
    return {
      items,
      live,
      /** false until the list is here: nothing can be said about a brand before that */
      ready: !!data,
      liveSlugs: live.map((i) => i.slug),
      nameOf: (slug: string) => names.get(slug) ?? slug,
      /** what can be chosen: everything live, and what is chosen already even when it is not live (any more) */
      choices: (chosen: readonly string[]) => items.filter((i) => i.state === 'published' || chosen.includes(i.slug)),
    }
  }, [data, order.data])
}
export const useBrands = () => useCatalogue('brands')
export const useMaterials = () => useCatalogue('materials')

/** The groups of materials on the live Brands & Materials page (a new one counts once that page is published). */
export function useGroups() {
  const { data } = useFetch<PageRecord<MaterialsPage>>('/pages/materials')
  return useMemo(() => {
    const page = data ? data.published : undefined
    const all: GroupDef[] = [...(page?.groups ?? []), ...(data?.draft.groups ?? [])]
    return {
      /** undefined until it is here, null when the page was never published */
      page,
      choices: page?.groups ?? [],
      labelOf: (key: string | null | undefined) => {
        const label = all.find((g) => g.key === key)?.label
        return label?.id || label?.en || key || ''
      },
    }
  }, [data])
}
