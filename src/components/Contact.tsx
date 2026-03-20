import { Mail, Github, Linkedin } from 'lucide-react'

function Contact() {
  return (
    <section id="contact" className="container py-10">
      <div className="tile-accent flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Let's work together</h2>
          <p className="mt-2 text-sm text-neutral-700 max-w-md">
            Currently seeking new opportunities. Whether you have a question or just want to connect, my inbox is open.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="mailto:vedantsinha3@gmail.com"
            className="inline-flex items-center rounded-lg bg-neutral-900 text-white px-5 py-2.5 text-sm font-semibold hover:bg-neutral-800 transition-colors"
          >
            <Mail className="h-4 w-4 mr-2" />
            Email Me
          </a>
          <a
            href="https://www.linkedin.com/in/vedantsinha3"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center h-10 w-10 rounded-lg border border-neutral-300 text-blue-600 hover:bg-blue-50 transition-colors"
            aria-label="LinkedIn"
          >
            <Linkedin className="h-4 w-4" />
          </a>
          <a
            href="https://github.com/vedantsinha3"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center h-10 w-10 rounded-lg border border-neutral-300 text-blue-600 hover:bg-blue-50 transition-colors"
            aria-label="GitHub"
          >
            <Github className="h-4 w-4" />
          </a>
        </div>
      </div>
    </section>
  )
}

export default Contact
