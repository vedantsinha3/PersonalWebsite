import { scrambleText } from './cube'

const BEST = 9.8

// Hold, let go to start, press to stop: the way a real cube timer works.
export function mountTimer(root: HTMLElement) {
  const clock = root.querySelector<HTMLButtonElement>('.clock')!
  const result = root.querySelector<HTMLElement>('.result')!
  const scramble = root.querySelector<HTMLElement>('.scramble')!
  let state: 'idle' | 'holding' | 'ready' | 'running' = 'idle'
  let startedAt = 0
  let holdTimer = 0

  const set = (next: typeof state) => {
    state = next
    clock.dataset.state = next
  }
  const tick = () => {
    if (state !== 'running' || !clock.isConnected) return
    clock.textContent = ((performance.now() - startedAt) / 1000).toFixed(2)
    requestAnimationFrame(tick)
  }
  const press = () => {
    if (state === 'running') {
      const seconds = (Math.floor((performance.now() - startedAt) / 10) / 100).toFixed(2)
      set('idle')
      clock.textContent = seconds
      const n = Number(seconds)
      const verdict = n < 4 ? 'Are you sure it’s solved?' : n < BEST ? 'That beats my best.' : `My best is ${BEST.toFixed(2)}.`
      result.textContent = `${seconds} seconds. ${verdict}`
      scramble.textContent = scrambleText()
    } else if (state === 'idle') {
      set('holding')
      holdTimer = window.setTimeout(() => {
        set('ready')
        clock.textContent = '0.00'
      }, 300)
    }
  }
  const release = () => {
    clearTimeout(holdTimer)
    if (state === 'ready') {
      startedAt = performance.now()
      set('running')
      tick()
    } else if (state === 'holding') set('idle')
  }
  const cancel = () => {
    clearTimeout(holdTimer)
    if (state !== 'running') set('idle')
  }

  scramble.textContent = scrambleText()
  clock.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return
    clock.setPointerCapture(e.pointerId)
    press()
  })
  clock.addEventListener('pointerup', release)
  clock.addEventListener('pointercancel', cancel)
  clock.addEventListener('blur', cancel)
  clock.addEventListener('contextmenu', (e) => e.preventDefault())

  // Keys work anywhere in the panel, so a cuber can reach for space without clicking first.
  let heldKey = ''
  const onKeyDown = (e: KeyboardEvent) => {
    if (!clock.closest('dialog')?.open || e.key === 'Escape' || e.metaKey || e.ctrlKey || e.altKey) return
    if (e.key === heldKey) {
      e.preventDefault()
      return
    }
    if (e.repeat) return
    if (state !== 'running') {
      // Links and other buttons keep their own space and Enter.
      const control = (e.target as Element).closest('a, button')
      const starts = control === clock ? e.key === ' ' || e.key === 'Enter' : !control && e.key === ' '
      if (!starts) return
    }
    e.preventDefault()
    heldKey = e.key
    press()
  }
  const onKeyUp = (e: KeyboardEvent) => {
    if (e.key !== heldKey) return
    e.preventDefault()
    heldKey = ''
    release()
  }
  const forgetKey = () => {
    heldKey = ''
    cancel()
  }
  document.addEventListener('keydown', onKeyDown)
  document.addEventListener('keyup', onKeyUp)
  addEventListener('blur', forgetKey)

  return () => {
    clearTimeout(holdTimer)
    document.removeEventListener('keydown', onKeyDown)
    document.removeEventListener('keyup', onKeyUp)
    removeEventListener('blur', forgetKey)
  }
}
