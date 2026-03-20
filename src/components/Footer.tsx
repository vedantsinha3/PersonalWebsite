import { SiGithub, SiLinkedin } from 'react-icons/si'
import { HiArrowUp } from 'react-icons/hi'

function Footer() {
  return (
    <footer className="container py-8">
      <div className="flex flex-col items-center justify-between gap-4 border-t border-neutral-200 pt-8 md:flex-row">
        <p className="text-xs text-neutral-500">
          &copy; {new Date().getFullYear()} Vedant Sinha
        </p>

        <div className="flex items-center gap-3">
          <a
            href="https://github.com/vedantsinha3"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            className="text-neutral-500 transition-colors hover:text-blue-600"
          >
            <SiGithub size={16} />
          </a>
          <a
            href="https://www.linkedin.com/in/vedantsinha3"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
            className="text-neutral-500 transition-colors hover:text-blue-600"
          >
            <SiLinkedin size={16} />
          </a>
          <div className="h-4 w-px bg-neutral-200" aria-hidden="true" />
          <a
            href="#home"
            aria-label="Back to top"
            className="group flex items-center gap-1.5 text-xs text-neutral-500 hover:text-blue-600 transition-colors"
          >
            Top
            <HiArrowUp className="transition-transform group-hover:-translate-y-0.5" />
          </a>
        </div>
      </div>
    </footer>
  )
}

export default Footer
