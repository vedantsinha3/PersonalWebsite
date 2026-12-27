// A working 3x3. Each of the 26 pieces keeps its home position and a rotation
// matrix; a move multiplies that matrix for the nine pieces in one layer.
type Vec = [number, number, number]
type Mat = [Vec, Vec, Vec]
type Face = 'U' | 'D' | 'F' | 'B' | 'R' | 'L'
type Move = { face: Face; turns: 1 | -1 | 2 }
type Piece = { home: Vec; m: Mat; el: HTMLElement }

// CSS axes: x right, y down, z toward the viewer.
// `dir` is the sign of a clockwise turn seen from outside that face.
const FACES: Record<Face, { normal: Vec; axis: 0 | 1 | 2; layer: number; dir: number; css: string }> = {
  U: { normal: [0, -1, 0], axis: 1, layer: -1, dir: -1, css: 'rotateX(90deg)' },
  D: { normal: [0, 1, 0], axis: 1, layer: 1, dir: 1, css: 'rotateX(-90deg)' },
  F: { normal: [0, 0, 1], axis: 2, layer: 1, dir: 1, css: '' },
  B: { normal: [0, 0, -1], axis: 2, layer: -1, dir: -1, css: 'rotateY(180deg)' },
  R: { normal: [1, 0, 0], axis: 0, layer: 1, dir: 1, css: 'rotateY(90deg)' },
  L: { normal: [-1, 0, 0], axis: 0, layer: -1, dir: -1, css: 'rotateY(-90deg)' },
}
const NAMES = Object.keys(FACES) as Face[]
const OPENING = "R U F' L2 D B' R2 U' F L D2 B"

const mul = (a: Mat, b: Mat) =>
  a.map((row) => [0, 1, 2].map((c) => row[0] * b[0][c] + row[1] * b[1][c] + row[2] * b[2][c])) as Mat
const apply = (m: Mat, v: Vec) => m.map((r) => Math.round(r[0] * v[0] + r[1] * v[1] + r[2] * v[2])) as Vec

function rotation(axis: 0 | 1 | 2, angle: number): Mat {
  const c = Math.cos(angle)
  const s = Math.sin(angle)
  if (axis === 0) return [[1, 0, 0], [0, c, -s], [0, s, c]]
  if (axis === 1) return [[c, 0, s], [0, 1, 0], [-s, 0, c]]
  return [[c, -s, 0], [s, c, 0], [0, 0, 1]]
}

const label = ({ face, turns }: Move) => face + (turns === 2 ? '2' : turns === -1 ? "'" : '')
const parse = (s: string): Move[] =>
  s.split(' ').map((t) => ({ face: t[0] as Face, turns: t[1] === '2' ? 2 : t[1] === "'" ? -1 : 1 }))

export const scrambleText = () => randomScramble().map(label).join(' ')

function randomScramble(length = 20): Move[] {
  const moves: Move[] = []
  while (moves.length < length) {
    const face = NAMES[Math.floor(Math.random() * 6)]
    const [a, b] = [moves.at(-1), moves.at(-2)]
    if (a?.face === face) continue
    // Avoid R L R: the third turn would merge with the first.
    if (a && b?.face === face && FACES[a.face].axis === FACES[face].axis) continue
    moves.push({ face, turns: ([1, -1, 2] as const)[Math.floor(Math.random() * 3)] })
  }
  return moves
}

export type Section = { face: Face; id: string; name: string }

// Labels sit on center stickers, which never trade places however the cube is turned.
export const SECTIONS: Section[] = [
  { face: 'F', id: 'work', name: 'Work' },
  { face: 'R', id: 'projects', name: 'Projects' },
  { face: 'U', id: 'about', name: 'About' },
  { face: 'L', id: 'cubing', name: 'Cubing' },
  { face: 'B', id: 'contact', name: 'Contact' },
  { face: 'D', id: 'resume', name: 'Resume' },
]

/** Color-coded links to every section, or every one but `except`. */
export function sideLinks(name: string, except?: string) {
  const list = document.createElement('nav')
  list.className = 'sides'
  list.setAttribute('aria-label', name)
  for (const s of SECTIONS) {
    if (s.id === except) continue
    const a = document.createElement('a')
    a.href = `#/${s.id}`
    a.dataset.sticker = s.face
    a.textContent = s.name
    list.append(a)
  }
  return list
}

// Where to look from to see a face square on.
const SQUARE_ON: Record<Face, [yaw: number, pitch: number]> = {
  F: [0, 0],
  R: [-90, 0],
  B: [180, 0],
  L: [90, 0],
  U: [0, -90],
  D: [0, 90],
}
const HOME: [number, number] = [-42, -28]

export function mountCube(root: HTMLElement) {
  const stage = root.querySelector<HTMLElement>('.stage')!
  const cube = root.querySelector<HTMLElement>('.cube')!
  const status = root.querySelector<HTMLElement>('.status')!
  const scrambleBtn = root.querySelector<HTMLButtonElement>('[data-do=scramble]')!
  const solveBtn = root.querySelector<HTMLButtonElement>('[data-do=solve]')!
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')

  const pieces: Piece[] = []
  for (let x = -1; x <= 1; x++)
    for (let y = -1; y <= 1; y++)
      for (let z = -1; z <= 1; z++) {
        if (!x && !y && !z) continue
        const home: Vec = [x, y, z]
        const el = document.createElement('div')
        el.className = 'piece'
        for (const name of NAMES) {
          const side = document.createElement('i')
          side.style.transform = `${FACES[name].css} translateZ(.5em)`
          if (home[FACES[name].axis] === FACES[name].layer) side.dataset.sticker = name
          el.append(side)
        }
        cube.append(el)
        pieces.push({ home, m: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], el })
      }

  const paint = (p: Piece, m: Mat) => {
    const cols = [0, 1, 2].map((c) => `${m[0][c]},${m[1][c]},${m[2][c]},0`).join(',')
    p.el.style.transform = `matrix3d(${cols},0,0,0,1) translate3d(${p.home.map((n) => n + 'em').join(',')})`
  }

  // Labels are fixed to the cube, not to the pieces, so they stay upright when a side turns.
  const labels = new Map<string, HTMLAnchorElement>()
  for (const { face, id, name } of SECTIONS) {
    const a = document.createElement('a')
    a.className = 'label'
    a.href = `#/${id}`
    // The text is sized on its own element so the label's em, and so its depth, match the cube's.
    const text = document.createElement('span')
    text.textContent = name
    a.append(text)
    a.draggable = false
    a.dataset.on = face
    a.style.transform = `${FACES[face].css} translateZ(1.505em)`
    // The list under the cube has the same links, so keyboards and screen readers get each once.
    a.tabIndex = -1
    a.setAttribute('aria-hidden', 'true')
    cube.append(a)
    labels.set(id, a)
  }

  stage.after(sideLinks('Sides of the cube'))

  let history: Move[] = []
  const queue: { move: Move; ms: number }[] = []
  let busy = false
  let doneText = ''

  const layerOf = (face: Face) =>
    pieces.filter((p) => apply(p.m, p.home)[FACES[face].axis] === FACES[face].layer)

  const commit = (move: Move) => {
    const { axis, dir } = FACES[move.face]
    const turn = rotation(axis, (dir * move.turns * Math.PI) / 2)
    for (const p of layerOf(move.face)) {
      p.m = mul(turn, p.m).map((r) => r.map(Math.round)) as Mat
      paint(p, p.m)
    }
    const last = history.at(-1)
    if (last?.face === move.face) {
      history.pop()
      const sum = (((last.turns + move.turns) % 4) + 4) % 4
      if (sum) history.push({ face: move.face, turns: sum === 3 ? -1 : (sum as 1 | 2) })
    } else history.push(move)
  }

  const movesText = () => (history.length > 24 ? '… ' : '') + history.slice(-24).map(label).join(' ')

  const isSolved = () => {
    const seen: Record<string, string> = {}
    return pieces.every((p) =>
      NAMES.every((n) => {
        if (p.home[FACES[n].axis] !== FACES[n].layer) return true
        const side = apply(p.m, FACES[n].normal).join()
        return (seen[side] ??= n) === n
      }),
    )
  }

  const settle = () => {
    const solved = isSolved()
    if (solved) history = []
    solveBtn.disabled = solved
    status.textContent = solved ? doneText || 'Solved.' : doneText || movesText()
    doneText = ''
  }

  const next = () => {
    const job = queue.shift()
    if (!job) {
      busy = false
      settle()
      return
    }
    busy = true
    const { move, ms } = job
    status.textContent = label(move)
    if (reduced.matches) {
      commit(move)
      next()
      return
    }
    const { axis, dir } = FACES[move.face]
    const layer = layerOf(move.face)
    const target = (dir * move.turns * Math.PI) / 2
    const start = performance.now()
    const frame = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / ms))
      if (t === 1) {
        commit(move)
        next()
        return
      }
      const turn = rotation(axis, target * (1 - (1 - t) ** 3))
      for (const p of layer) paint(p, mul(turn, p.m))
      requestAnimationFrame(frame)
    }
    requestAnimationFrame(frame)
  }

  const play = (moves: Move[], ms: number) => {
    queue.push(...moves.map((move) => ({ move, ms })))
    if (!busy) next()
  }

  for (const p of pieces) paint(p, p.m)
  for (const move of parse(OPENING)) commit(move)
  status.textContent = 'Tap a label to open it, or any other sticker to turn that side. Drag to look around.'

  scrambleBtn.addEventListener('click', () => {
    if (busy) return
    const moves = randomScramble()
    doneText = moves.map(label).join(' ')
    play(moves, 90)
  })
  solveBtn.addEventListener('click', () => {
    if (busy || !history.length) return
    const back = history.map(({ face, turns }) => ({ face, turns: turns === 2 ? 2 : -turns }) as Move).reverse()
    doneText = `Solved in ${back.length} ${back.length === 1 ? 'move' : 'moves'} by undoing every turn. My best real solve is 9.8 seconds.`
    play(back, 130)
  })

  let [yaw, pitch] = HOME
  let locked = false
  let lookRun = 0
  const look = () => {
    cube.style.transform = `rotateX(${pitch}deg) rotateY(${yaw}deg)`
  }
  look()

  const lookTo = (toYaw: number, toPitch: number, ms: number) =>
    new Promise<void>((done) => {
      const run = ++lookRun
      const [fromYaw, fromPitch] = [yaw, pitch]
      // Go the short way round.
      const dy = ((((toYaw - fromYaw) % 360) + 540) % 360) - 180
      const dp = toPitch - fromPitch
      const start = performance.now()
      const frame = (now: number) => {
        if (run !== lookRun) return done()
        const t = reduced.matches || ms <= 0 ? 1 : Math.min(1, Math.max(0, (now - start) / ms))
        const k = t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2
        yaw = fromYaw + dy * k
        pitch = fromPitch + dp * k
        look()
        if (t < 1) requestAnimationFrame(frame)
        else done()
      }
      frame(start)
    })

  let touring = 0
  let fromIntro = false
  let drag: { id: number; x: number; y: number; moved: boolean; target: Element | null } | null = null
  stage.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || drag || locked) return
    // Stopping the intro partway leaves an odd view; a tap goes back to the start, a drag keeps it.
    fromIntro = touring === lookRun
    lookRun++
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false, target: e.target as Element }
    stage.setPointerCapture(e.pointerId)
  })
  stage.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return
    const dx = e.clientX - drag.x
    const dy = e.clientY - drag.y
    if (!drag.moved && Math.hypot(dx, dy) < 6) return
    drag.moved = true
    fromIntro = false
    drag.x = e.clientX
    drag.y = e.clientY
    yaw += dx * 0.5
    pitch = Math.max(-85, Math.min(85, pitch - dy * 0.5))
    look()
  })
  stage.addEventListener('pointerup', (e) => {
    if (!drag || e.pointerId !== drag.id) return
    const { moved, target } = drag
    drag = null
    if (moved) return
    // Pointer capture sends the click to the stage, so follow the label's link here.
    const link = target?.closest<HTMLAnchorElement>('.label')
    if (link) {
      location.hash = link.hash
      return
    }
    if (fromIntro) void lookTo(...HOME, 300).then(() => (fromIntro = false))
    if (busy) return
    const sticker = target?.closest<HTMLElement>('[data-sticker]')
    const piece = pieces.find((p) => p.el === sticker?.parentElement)
    if (!sticker || !piece) return
    const side = apply(piece.m, FACES[sticker.dataset.sticker as Face].normal).join()
    const face = NAMES.find((n) => FACES[n].normal.join() === side)
    if (face) play([{ face, turns: 1 }], 220)
  })
  stage.addEventListener('pointercancel', () => {
    drag = null
  })

  // Standard notation from the keyboard, only while the cube has focus.
  stage.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || locked) return
    const face = e.key.toUpperCase() as Face
    if (face in FACES) play([{ face, turns: e.shiftKey ? -1 : 1 }], 160)
    else if (e.key === 'ArrowLeft') yaw -= 15
    else if (e.key === 'ArrowRight') yaw += 15
    else if (e.key === 'ArrowUp') pitch = Math.min(85, pitch + 15)
    else if (e.key === 'ArrowDown') pitch = Math.max(-85, pitch - 15)
    else return
    e.preventDefault()
    lookRun++
    look()
  })

  root.classList.add('ready')

  let before: [number, number] = HOME
  return {
    /** One turn that dips to show the bottom, so all six sides are seen. Any input stops it. */
    intro() {
      if (reduced.matches) return
      const run = (touring = ++lookRun)
      let start = 0
      const frame = (now: number) => {
        if (run !== lookRun) return
        start ||= now
        const t = Math.min(1, (now - start) / 1600)
        const k = t * t * (3 - 2 * t)
        yaw = HOME[0] + (t < 1 ? 360 * k : 0)
        pitch = HOME[1] + 60 * Math.sin(Math.PI * k) ** 2
        look()
        if (t < 1) requestAnimationFrame(frame)
      }
      requestAnimationFrame(frame)
    },
    /** Turn to a section's side and return its center sticker's place on screen. */
    async show(id: string, ms: number) {
      // Going straight from one section to another keeps the view from before the first.
      // Nobody chose the view partway through the intro, so that one goes back to the start.
      if (!locked) before = fromIntro || touring === lookRun ? HOME : [yaw, pitch]
      locked = true
      drag = null
      const section = SECTIONS.find((s) => s.id === id)!
      const label = labels.get(id)!
      const box = stage.getBoundingClientRect()
      if (box.top < 0 || box.bottom > innerHeight) {
        const mid = box.top + box.height / 2
        if (mid < 0 || mid > innerHeight) stage.scrollIntoView({ block: 'center', behavior: 'instant' })
      }
      await lookTo(...SQUARE_ON[section.face], ms)
      return label.getBoundingClientRect()
    },
    where: (id: string) => labels.get(id)!.getBoundingClientRect(),
    async restore(ms: number) {
      await lookTo(...before, ms)
      fromIntro = false
      locked = false
    },
  }
}
