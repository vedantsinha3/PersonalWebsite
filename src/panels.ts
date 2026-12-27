// Opens a section from the cube: turn to its side, then grow the center sticker
// into a full-screen panel. The address (#/work) is the source of truth, so Back,
// Forward and shared links all work. Content is copied from the page itself.
import { SECTIONS, sideLinks, type mountCube } from './cube'
import { mountAddress } from './contact'
import { mountTimer } from './timer'

type Cube = ReturnType<typeof mountCube>

export function mountPanels(cube: Cube) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const dialog = document.createElement('dialog')
  dialog.className = 'panel'
  dialog.setAttribute('aria-labelledby', 'panel-title')
  document.body.append(dialog)

  let current: string | null = null
  let cameFromPage = false
  let ownCloses = 0
  let unmount: (() => void) | undefined

  const sectionIn = (hash: string) => SECTIONS.find((s) => hash === `#/${s.id}` || hash === `#${s.id}`)?.id ?? null
  const wanted = () => sectionIn(location.hash)

  const fill = (id: string) => {
    const source = document.getElementById(id)!
    const copy = document.createElement('div')
    copy.append((source instanceof HTMLTemplateElement ? source.content : source).cloneNode(true))
    // A section's own wrapper is dropped; a template has none.
    if (!(source instanceof HTMLTemplateElement)) copy.replaceChildren(...copy.firstElementChild!.children)
    copy.querySelectorAll('img').forEach((img) => (img.loading = 'eager'))
    const title = copy.querySelector('h2')!
    title.id = 'panel-title'
    const close = document.createElement('button')
    close.type = 'button'
    close.className = 'close'
    close.textContent = 'Close'
    close.addEventListener('click', leave)
    const bar = document.createElement('div')
    bar.className = 'bar'
    bar.append(title, close)
    const others = sideLinks('Other sections', id)
    others.addEventListener('click', (e) => {
      const link = (e.target as Element).closest('a')
      if (!link || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      // Replace, so Back always returns to the cube.
      e.preventDefault()
      location.replace(link.hash)
    })
    dialog.replaceChildren(bar, ...copy.children, others)
    dialog.dataset.section = id
    unmount?.()
    const timer = dialog.querySelector<HTMLElement>('.timer')
    const reach = dialog.querySelector<HTMLElement>('.reach')
    unmount = timer ? mountTimer(timer) : reach ? mountAddress(reach) : undefined
    dialog.scrollTop = 0
  }

  const stickerClip = (r: DOMRect) => {
    const pad = r.width * 0.055
    const sides = [r.top + pad, innerWidth - r.right + pad, innerHeight - r.bottom + pad, r.left + pad]
    return `inset(${sides.map((n) => `${Math.max(0, n)}px`).join(' ')} round ${r.width * 0.1}px)`
  }

  const animate = async (clips: string[], opacity: number[], ms: number) => {
    if (reduced.matches) return
    const timing: KeyframeAnimationOptions = { duration: ms, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'both' }
    const running = [
      dialog.animate({ clipPath: clips }, timing),
      ...[...dialog.children].map((el) => el.animate({ opacity }, timing)),
    ]
    await Promise.allSettled(running.map((a) => a.finished))
    return () => running.forEach((a) => a.cancel())
  }

  const open = async (id: string, instant: boolean) => {
    current = id
    const from = await cube.show(id, instant ? 0 : 480)
    fill(id)
    dialog.showModal()
    // Otherwise Close has focus, and pressing space to start the timer would leave the page.
    dialog.querySelector<HTMLElement>('.clock')?.focus({ preventScroll: true })
    if (!instant) (await animate([stickerClip(from), 'inset(0px round 0px)'], [0, 0, 1], 420))?.()
    document.documentElement.classList.add('locked')
  }

  const close = async (staying: boolean) => {
    const id = current!
    current = null
    document.documentElement.classList.remove('locked')
    if (dialog.open) {
      const clear = await animate(['inset(0px round 0px)', stickerClip(cube.where(id))], [1, 0, 0], 340)
      ownCloses++
      dialog.close()
      clear?.()
    }
    if (staying) return
    // The cube's own labels are hidden from keyboards, so land on the matching link below it.
    document.querySelector<HTMLElement>(`.puzzle .sides a[href="#/${id}"]`)?.focus({ preventScroll: true })
    await cube.restore(420)
  }

  const sync = async (instant = false) => {
    const next = wanted()
    if (next === current) return
    if (current) await close(!!next)
    if (next) await open(next, instant)
  }
  // One change at a time, however fast someone presses Back and Forward.
  let chain = Promise.resolve()
  const queue = (instant = false) => (chain = chain.then(() => sync(instant)))

  function leave() {
    if (!wanted()) return
    if (cameFromPage) history.back()
    else {
      history.replaceState(null, '', location.pathname + location.search)
      void queue()
    }
  }

  dialog.addEventListener('cancel', (e) => {
    e.preventDefault()
    leave()
  })
  // Browsers may force a dialog shut on a second Escape; keep the address in step.
  // The event arrives late, so our own closes are counted rather than guessed at.
  dialog.addEventListener('close', () => {
    if (ownCloses) ownCloses--
    else if (current) leave()
  })
  addEventListener('hashchange', (e) => {
    if (wanted() && !sectionIn(new URL(e.oldURL).hash)) cameFromPage = true
    void queue()
  })

  if (wanted()) void queue(true)
  else cube.intro()
}
