// The email address as a 6x4 side of a cube. It opens scrambled, then each row makes a
// half turn to solve it. The two stickers the address leaves over are its buttons.
// Visitors can turn the rows, and type a note that takes the address's place.
const ROWS = ['vedant', 'sinha3', '@gmail', '.com']
const ROOM = ROWS.map((row) => row.length)
const COLORS = ['U', 'L', 'F', 'R', 'D', 'B']
const WORD_COLORS = ['D', 'U', 'L', 'F', 'R']

type Glyph = { ch: string; color: string }
type Letter = { el: HTMLElement; shown: Glyph; next: Glyph; busy: boolean }
type Layer = { el: HTMLElement; before: HTMLElement; turn: number }

const same = (a: Glyph, b: Glyph) => a.ch === b.ch && a.color === b.color
const ADDRESS: Glyph[] = [...ROWS.join('')].map((ch) => ({ ch, color: 'B' }))

function sticker(tag: 'span' | 'a' | 'button', text: string, color: string) {
  const el = document.createElement(tag)
  el.className = 'tile'
  el.dataset.sticker = color
  const face = document.createElement('span')
  face.textContent = text
  el.append(face)
  return el
}

function side(name: string, ...stickers: HTMLElement[]) {
  const el = document.createElement('div')
  el.className = `side ${name}`
  el.append(...stickers)
  return el
}

function shuffled<T>(items: T[]) {
  const a = [...items]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// "Vedant," is one sticker too long for a row, so the comma stays off the cube.
function fitted(word: string) {
  const bare = [...word.replace(/[.,;:!?]+$/, '')]
  return bare.length === ROOM[0] ? bare : [...word]
}

/** Wrap a note onto the rows, one color per word. A long note shows its beginning. */
function layOut(note: string): Glyph[] {
  const words = note.trim().split(/\s+/).map((word, i) => ({ chars: fitted(word), color: WORD_COLORS[i % WORD_COLORS.length] }))
  const starts = ROOM.map((_, r) => ROOM.slice(0, r).reduce((a, b) => a + b, 0))
  const place = (list: typeof words) => {
    const out: Glyph[] = ADDRESS.map(() => ({ ch: '', color: 'B' }))
    let row = 0
    let col = 0
    for (const { chars, color } of list) {
      if (col && chars.length > ROOM[row] - col - 1) {
        row++
        col = 0
      } else if (col) col++
      // Never split a word just because it landed on the short last row.
      if (row === 3 && list.length > 1 && chars.length > ROOM[3]) return null
      for (const ch of chars) {
        if (col === ROOM[row]) {
          row++
          col = 0
        }
        if (row > 3) return null
        out[starts[row] + col++] = { ch, color }
      }
    }
    return out
  }
  const all = place(words)
  if (all) return all
  for (let n = words.length - 1; n > 0; n--) {
    const last = words[n - 1]
    const fit = place([...words.slice(0, n - 1), { ...last, chars: [...last.chars, '…'] }])
    if (fit) return fit
  }
  return place([{ ...words[0], chars: [...words[0].chars.slice(0, ADDRESS.length - 1), '…'] }])!
}

/** Returns a function that removes its listeners. */
export function mountAddress(root: HTMLElement) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const link = root.querySelector<HTMLAnchorElement>('.address')!
  const status = root.querySelector<HTMLElement>('.copy-status')!

  const write = sticker('a', 'Write', 'U') as HTMLAnchorElement
  write.draggable = false
  const copy = sticker('button', 'Copy', 'U') as HTMLButtonElement
  copy.type = 'button'
  copy.setAttribute('aria-label', 'Copy my email address')

  let reset = 0
  copy.addEventListener('click', async () => {
    clearTimeout(reset)
    const text = copy.firstElementChild!
    try {
      await navigator.clipboard.writeText(link.textContent!)
      text.textContent = 'Copied'
      status.textContent = 'Email address copied.'
      status.classList.remove('shown')
    } catch {
      getSelection()?.selectAllChildren(link)
      status.textContent = 'Your browser blocked copying, so the address is selected for you.'
      status.classList.add('shown')
    }
    reset = window.setTimeout(() => (text.textContent = 'Copy'), 2000)
  })

  // The board
  const letters: Letter[] = ADDRESS.map((glyph) => ({ el: sticker('span', glyph.ch, glyph.color), shown: glyph, next: glyph, busy: false }))
  const board = document.createElement('div')
  board.className = 'board'
  const layers: Layer[] = ROWS.map((row, r) => {
    const el = document.createElement('div')
    el.className = 'layer'
    const before = side('before')
    // The address and the note are both written out beside the board.
    const text = document.createElement('div')
    text.className = 'letters'
    text.setAttribute('aria-hidden', 'true')
    text.append(...letters.slice(r * 6, r * 6 + row.length).map((l) => l.el))
    const after = side('after', text)
    if (row.length < 6) after.append(copy, write)
    const ends = ['left', 'right'].map((name) => side(name, sticker('span', '', COLORS[(r * 2 + name.length) % 6])))
    for (const hidden of [before, ...ends]) hidden.setAttribute('aria-hidden', 'true')
    el.append(before, after, ...ends, side('top'), side('bottom'))
    board.append(el)
    return { el, before, turn: 0 }
  })

  // Turning. A row is solved at odd half turns; the other side of it is a scramble.
  const isSolved = (layer: Layer) => Math.abs(layer.turn / 180) % 2 === 1
  const setTurn = (layer: Layer, turn: number) => {
    layer.turn = turn
    layer.el.style.setProperty('--turn', `${turn}deg`)
  }
  const mix = (list: Layer[]) => {
    const chars = shuffled([...ROWS.join(''), '', ''])
    list.forEach((layer, i) => layer.before.replaceChildren(...shuffled(COLORS).map((c, k) => sticker('span', chars[i * 6 + k], c))))
  }
  let timers: number[] = []
  const wait = () => {
    timers.forEach(clearTimeout)
    timers = []
  }
  const solve = (delay: number) => {
    wait()
    layers
      .filter((layer) => !isSolved(layer))
      .forEach((layer, i) => {
        const go = () => setTurn(layer, layer.turn + (layers.indexOf(layer) % 2 ? -180 : 180))
        if (delay + i === 0) go()
        else timers.push(window.setTimeout(go, delay + i * 200))
      })
  }
  mix(layers)
  layers.forEach((layer, r) => setTurn(layer, reduced.matches ? 180 : r % 2 ? 360 : 0))
  solve(650)

  // Where a row is right now, even partway through a turn.
  const angleOf = (layer: Layer) => {
    const m = new DOMMatrix(getComputedStyle(layer.el).transform)
    const angle = (Math.atan2(-m.m13, m.m11) * 180) / Math.PI
    return angle + 360 * Math.round((layer.turn - angle) / 360)
  }
  let drag: { id: number; layer: Layer; x: number; y: number; from: number; angle: number; speed: number; at: number; moved: boolean } | null = null
  let dragged = false
  board.addEventListener('pointerdown', (e) => {
    dragged = false
    const layer = layers.find((l) => l.el.contains(e.target as Node))
    if (e.button !== 0 || drag || !layer) return
    drag = { id: e.pointerId, layer, x: e.clientX, y: e.clientY, from: 0, angle: 0, speed: 0, at: e.timeStamp, moved: false }
  })
  board.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return
    if (!drag.moved) {
      if (Math.abs(e.clientX - drag.x) < 6) return
      wait()
      drag.moved = dragged = true
      drag.from = drag.angle = angleOf(drag.layer)
      drag.x = e.clientX
      board.setPointerCapture(e.pointerId)
      drag.layer.el.classList.add('held')
    }
    const angle = drag.from + ((e.clientX - drag.x) / board.offsetWidth) * 180
    drag.speed = (angle - drag.angle) / Math.max(1, e.timeStamp - drag.at)
    drag.angle = angle
    drag.at = e.timeStamp
    drag.layer.el.style.setProperty('--turn', `${angle}deg`)
  })
  const drop = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.id) return
    const { layer, moved, angle, speed, at } = drag
    drag = null
    if (!moved) return
    layer.el.classList.remove('held')
    // A flick carries on to the next side; a pause before letting go doesn't.
    const push = e.timeStamp - at < 80 ? Math.max(-90, Math.min(90, speed * 160)) : 0
    setTurn(layer, Math.round((angle + push) / 180) * 180)
    solve(2500)
  }
  board.addEventListener('pointerup', drop)
  board.addEventListener('pointercancel', drop)
  // Letting go of a drag over Copy or Write shouldn't press it.
  board.addEventListener(
    'click',
    (e) => {
      if (dragged) {
        e.preventDefault()
        e.stopPropagation()
      } else if ((e.target as Element).closest('.letters')) input.focus()
      dragged = false
    },
    true,
  )
  // Copy and Write must be in view when someone tabs to them.
  board.addEventListener('focusin', () => {
    if (!drag) solve(0)
  })

  // The note
  const form = document.createElement('div')
  form.className = 'note'
  form.innerHTML = `
    <label for="note">Write me a note</label>
    <textarea id="note" rows="2" maxlength="1500" aria-describedby="note-hint"></textarea>
    <p id="note-hint">It starts on the cube, and Send opens all of it as an email. You can turn the rows, too.</p>`
  const input = form.querySelector('textarea')!

  const paint = (l: Letter) => {
    l.shown = l.next
    l.el.dataset.sticker = l.shown.color
    l.el.firstElementChild!.textContent = l.shown.ch
  }
  const flip = (l: Letter, delay: number) => {
    if (l.busy || same(l.shown, l.next)) return
    if (reduced.matches) return paint(l)
    l.busy = true
    const out = l.el.animate({ transform: ['none', 'scaleY(0)'] }, { duration: 90, delay, easing: 'ease-in', fill: 'forwards' })
    out.onfinish = () => {
      paint(l)
      const back = l.el.animate({ transform: ['scaleY(0)', 'none'] }, { duration: 130, easing: 'ease-out' })
      out.cancel()
      back.onfinish = () => {
        l.busy = false
        flip(l, 0)
      }
    }
  }
  const update = () => {
    const note = input.value.trim()
    const glyphs = note ? layOut(note) : ADDRESS
    letters.forEach((l, i) => {
      l.next = glyphs[i]
      flip(l, i * 10)
    })
    write.firstElementChild!.textContent = note ? 'Send' : 'Write'
    write.dataset.sticker = note ? 'D' : 'U'
    write.setAttribute('aria-label', note ? 'Send your note by email' : 'Write me an email')
    write.href = note ? `${link.href}?subject=${encodeURIComponent('Hello from your website')}&body=${encodeURIComponent(note.replace(/\n/g, '\r\n'))}` : link.href
  }
  update()
  input.addEventListener('input', () => {
    solve(0)
    update()
  })
  // Start typing anywhere on the page and it lands in the note.
  const onKeyDown = (e: KeyboardEvent) => {
    if (!root.closest('dialog')?.open || e.target === input) return
    if (e.key.length !== 1 || e.key === ' ' || e.metaKey || e.ctrlKey || e.altKey) return
    input.focus()
  }
  document.addEventListener('keydown', onKeyDown)

  root.prepend(board)
  root.querySelector('.lead')!.after(form)
  return () => {
    wait()
    clearTimeout(reset)
    document.removeEventListener('keydown', onKeyDown)
  }
}
