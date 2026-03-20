import { useEffect, useState } from 'react'

const navItems = [
  { id: 'home', label: 'Home' },
  { id: 'work', label: 'Work' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'contact', label: 'Contact' },
]

function MenuIcon({ open }: { open: boolean }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 12h18" className={`transition-transform duration-300 ease-in-out ${open ? 'scale-x-0' : ''}`} style={{ transformOrigin: 'center' }} />
      <path d="M3 6h18" className={`transition-transform duration-300 ease-in-out ${open ? 'rotate-45 translate-y-[6px]' : ''}`} style={{ transformOrigin: 'center' }} />
      <path d="M3 18h18" className={`transition-transform duration-300 ease-in-out ${open ? '-rotate-45 translate-y-[-6px]' : ''}`} style={{ transformOrigin: 'center' }} />
    </svg>
  )
}

function Navbar() {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState<string>('home')
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined') return

    const initialHash = window.location.hash.replace('#', '')
    if (initialHash) setActive(initialHash)

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = (entry.target as HTMLElement).id
            if (id) setActive(id)
          }
        }
      },
      { rootMargin: '-40% 0px -55% 0px' }
    )

    navItems.forEach((item) => {
      const el = document.getElementById(item.id)
      if (el) observer.observe(el)
    })

    const onScroll = () => setScrolled(window.scrollY > 8)
    window.addEventListener('scroll', onScroll)
    onScroll()

    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-white/80 border-b transition-all ${scrolled ? 'border-neutral-200 shadow-sm' : 'border-transparent'}`}>
      <div className="container flex h-14 items-center justify-between">
        <a href="#home" className="font-semibold tracking-tight text-neutral-900 text-sm">
          VS<span className="text-blue-600">.</span>
        </a>

        <nav className="hidden gap-1 md:flex" aria-label="Primary">
          {navItems.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={`relative px-3 py-1.5 text-sm transition-colors duration-200 ${
                active === item.id
                  ? 'text-neutral-900'
                  : 'text-neutral-500 hover:text-neutral-900'
              }`}
              aria-current={active === item.id ? 'page' : undefined}
            >
              {item.label}
              {active === item.id && (
                <span className="absolute bottom-0 left-3 right-3 h-px bg-blue-600" />
              )}
            </a>
          ))}
        </nav>

        <button
          className="md:hidden p-2 rounded-lg text-neutral-500 hover:text-neutral-900"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle navigation"
        >
          <MenuIcon open={open} />
        </button>
      </div>

      <div className={`overflow-hidden transition-all duration-300 ease-in-out md:hidden ${open ? 'max-h-72 border-t border-neutral-200' : 'max-h-0'}`}>
        <div className="bg-white/95">
          <div className="container py-3 flex flex-col">
            {navItems.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={`rounded-lg px-3 py-2 text-sm transition-colors ${
                  active === item.id ? 'text-neutral-900 bg-neutral-100' : 'text-neutral-500 hover:text-neutral-900'
                }`}
                aria-current={active === item.id ? 'page' : undefined}
                onClick={() => {
                  setActive(item.id)
                  setOpen(false)
                }}
              >
                {item.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </header>
  )
}

export default Navbar
