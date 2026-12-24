import type { Lang } from '../../../shared/content'
import type { Issue } from '../../../shared/checklist'

/*
 * A checklist row pressed: bring the user to its field. Fields carry data-field="<path>", the same dot path the
 * checklist reports ("title", "poster.alt", "sessions.0"); the closest one on screen wins, so "values.items.2.title"
 * still lands on the value's card if the field itself is not found. The language tab switches to the empty language.
 */

function targetOf(field: string): HTMLElement | null {
  for (let f = field; f; f = f.includes('.') ? f.slice(0, f.lastIndexOf('.')) : '') {
    const el = document.querySelector<HTMLElement>(`[data-field="${CSS.escape(f)}"]`)
    if (el) return el
  }
  return null
}

/** Scroll to the field, focus it and mark it for a moment. `wait` (ms) lets a closing dialog get out of the way first. Returns the language switched to, if any. */
export function reveal(issue: Issue, lang: Lang, setLang: (l: Lang) => void, wait = 60): Lang | null {
  const to = issue.langs.length && !issue.langs.includes(lang) ? issue.langs[0] : null
  if (to) setLang(to)
  // after the language switch has rendered
  window.setTimeout(() => {
    const el = targetOf(issue.field)
    if (!el) return
    el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    const input = el.matches('input, textarea') ? el : (el.querySelector<HTMLElement>('input:not([type=hidden]), textarea') ?? el.querySelector<HTMLElement>('button'))
    input?.focus({ preventScroll: true })
    // one field marked at a time: the one just asked for
    document.querySelectorAll('.reveal-missing').forEach((other) => other.classList.remove('reveal-missing'))
    void el.offsetWidth // restart the mark when the same field is asked for twice
    el.classList.add('reveal-missing')
    window.setTimeout(() => el.classList.remove('reveal-missing'), 1800)
  }, wait)
  return to
}
