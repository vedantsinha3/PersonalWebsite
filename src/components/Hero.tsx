import { Target, Puzzle, Activity, Flag, FileText, ArrowDown } from 'lucide-react'

const stats = [
  { value: '10k+', label: 'Docs Classified' },
  { value: '25%', label: 'Faster Inference' },
  { value: '4+', label: 'Shipped Projects' },
]

const hobbies = [
  { name: 'Basketball', Icon: Target, accent: 'text-orange-500 bg-orange-100' },
  { name: 'Speed Cubing', Icon: Puzzle, accent: 'text-purple-500 bg-purple-100' },
  { name: 'Running', Icon: Activity, accent: 'text-green-600 bg-green-100' },
  { name: 'Golfing', Icon: Flag, accent: 'text-teal-600 bg-teal-100' },
]

function Hero() {
  return (
    <section id="home" className="container pt-28 pb-10">
      <div className="bento grid-cols-1 md:grid-cols-4 auto-rows-auto">
        {/* Name + Tagline — spans 2 cols */}
        <div className="tile md:col-span-2 flex flex-col justify-between">
          <div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1]">
              Vedant <span className="text-blue-600">Sinha</span>
            </h1>
            <p className="mt-3 text-lg text-neutral-600">
              ML & Full-Stack Engineer
            </p>
          </div>
          <p className="mt-6 text-neutral-700 text-sm leading-relaxed max-w-md">
            I build intelligent, performant products across the stack — NLP pipelines,
            computer vision systems, scalable APIs, and polished React UIs.
          </p>
        </div>

        {/* Portrait — spans 1 col, 2 rows */}
        <div className="rounded-2xl overflow-hidden md:row-span-2 border border-neutral-200">
          <img
            src="/me1.jpeg"
            alt="Vedant Sinha"
            className="h-full w-full object-cover object-top min-h-[280px]"
            loading="eager"
          />
        </div>

        {/* Stats tile */}
        <div className="tile flex flex-col justify-between">
          <span className="text-xs uppercase tracking-widest text-neutral-500">Impact</span>
          <div className="mt-4 space-y-4">
            {stats.map((s) => (
              <div key={s.label}>
                <div className="text-2xl font-bold text-blue-600">{s.value}</div>
                <div className="text-xs text-neutral-500">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Bio tile */}
        <div className="tile">
          <h2 className="text-sm font-semibold text-neutral-500 uppercase tracking-widest">About</h2>
          <p className="mt-3 text-sm text-neutral-700 leading-relaxed">
            I turn research and prototypes into reliable, user-facing products.
            My recent work spans NLP tagging, computer vision, and realtime data flows.
            I care about clean architecture, measurable impact, and thoughtful UI.
          </p>
        </div>

        {/* Hobbies tile */}
        <div className="tile">
          <h2 className="text-sm font-semibold text-neutral-500 uppercase tracking-widest">Off the Clock</h2>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {hobbies.map((h) => (
              <div key={h.name} className="flex items-center gap-2">
                <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${h.accent}`}>
                  <h.Icon className="h-4 w-4" />
                </div>
                <span className="text-xs text-neutral-700">{h.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* CTA tile — accent */}
        <div className="tile-accent flex flex-col justify-between">
          <span className="text-xs uppercase tracking-widest text-blue-600/80">Get Started</span>
          <div className="mt-4 flex flex-col gap-2">
            <a
              href="#projects"
              className="inline-flex items-center justify-center rounded-lg bg-neutral-900 text-white px-4 py-2.5 text-sm font-semibold hover:bg-neutral-800 transition-colors"
            >
              <ArrowDown className="h-4 w-4 mr-2" />
              View Projects
            </a>
            <a
              href="/Vedant_s_Resume_ML.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center rounded-lg border border-neutral-300 px-4 py-2.5 text-sm font-medium text-neutral-700 hover:bg-neutral-100 transition-colors"
            >
              <FileText className="h-4 w-4 mr-2" />
              Resume
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Hero
