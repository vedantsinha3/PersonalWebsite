import { ArrowUpRight } from 'lucide-react'
import { projects } from '../data/projects'

function Projects() {
  const featured = projects[2] // Owligator
  const rest = projects.filter((_, i) => i !== 2)

  return (
    <section id="projects" className="container py-10">
      <div className="bento grid-cols-1 md:grid-cols-3">
        {/* Featured project — 2 cols, 2 rows */}
        <div className="tile-featured md:col-span-2 md:row-span-2 flex flex-col justify-between">
          <div>
            <span className="text-xs uppercase tracking-widest text-blue-600/80">Featured Project</span>
            <h3 className="mt-2 text-2xl font-bold">{featured.title}</h3>
            <p className="mt-3 text-sm text-neutral-700 leading-relaxed">
              {featured.description}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {featured.tags.map((t) => (
                <span key={t} className="rounded-lg bg-neutral-100 px-2.5 py-1 text-xs text-neutral-600">
                  {t}
                </span>
              ))}
            </div>
          </div>
          <div className="mt-6 flex gap-3">
            {featured.link && (
              <a href={featured.link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center text-sm text-blue-600 hover:text-blue-700">
                Live <ArrowUpRight className="ml-1 h-3.5 w-3.5" />
              </a>
            )}
            {featured.repo && (
              <a href={featured.repo} target="_blank" rel="noopener noreferrer" className="inline-flex items-center text-sm text-neutral-500 hover:text-neutral-800">
                Code <ArrowUpRight className="ml-1 h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>

        {/* Other projects — 1 col each */}
        {rest.map((p) => (
          <div key={p.title} className="tile flex flex-col justify-between">
            <div>
              <h3 className="text-base font-semibold">{p.title}</h3>
              <p className="mt-2 text-xs text-neutral-600 leading-relaxed line-clamp-3">
                {p.description}
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {p.tags.slice(0, 3).map((t) => (
                  <span key={t} className="rounded-md bg-neutral-100 px-2 py-0.5 text-[11px] text-neutral-600">
                    {t}
                  </span>
                ))}
              </div>
            </div>
            <div className="mt-4 flex gap-3">
              {p.link && (
                <a href={p.link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center text-xs text-blue-600 hover:text-blue-700">
                  Live <ArrowUpRight className="ml-1 h-3 w-3" />
                </a>
              )}
              {p.repo && (
                <a href={p.repo} target="_blank" rel="noopener noreferrer" className="inline-flex items-center text-xs text-neutral-500 hover:text-neutral-800">
                  Code <ArrowUpRight className="ml-1 h-3 w-3" />
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

export default Projects
