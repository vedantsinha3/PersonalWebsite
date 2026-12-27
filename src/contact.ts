// The email address as a 6x4 side of a cube. It opens scrambled, then each row makes
// a half turn to solve it. The two stickers the address leaves over are its buttons.
const ROWS = ['vedant', 'sinha3', '@gmail', '.com']
const COLORS = ['U', 'L', 'F', 'R', 'D', 'B']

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

export function mountAddress(root: HTMLElement) {
  const link = root.querySelector<HTMLAnchorElement>('.address')!
  const status = root.querySelector<HTMLElement>('.copy-status')!

  const write = sticker('a', 'Write', 'U') as HTMLAnchorElement
  write.href = link.href
  write.setAttribute('aria-label', 'Write me an email')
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

  const mixed = shuffled([...ROWS.join(''), '', ''])
  const board = document.createElement('div')
  board.className = 'board'
  ROWS.forEach((row, r) => {
    const layer = document.createElement('div')
    layer.className = 'layer'
    layer.style.setProperty('--row', String(r))
    layer.style.setProperty('--from', r % 2 ? '360deg' : '0deg')

    const before = side('before', ...shuffled(COLORS).map((c, i) => sticker('span', mixed[r * 6 + i], c)))
    // The written-out address beside the board has the same link, so this one is for pointers only.
    const letters = document.createElement('a')
    letters.className = 'letters'
    letters.href = link.href
    letters.tabIndex = -1
    letters.setAttribute('aria-hidden', 'true')
    letters.append(...[...row].map((ch) => sticker('span', ch, 'B')))
    const after = side('after', letters)
    if (row.length < 6) after.append(copy, write)

    const ends = ['left', 'right'].map((name) => side(name, sticker('span', '', COLORS[(r * 2 + name.length) % 6])))
    for (const el of [before, ...ends]) el.setAttribute('aria-hidden', 'true')
    layer.append(before, after, ...ends, side('top'), side('bottom'))
    board.append(layer)
  })
  root.prepend(board)
}
