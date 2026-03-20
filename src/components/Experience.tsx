type Role = {
  company: string
  title: string
  location: string
  period: string
  bullets: string[]
  featured?: boolean
}

const roles: Role[] = [
  {
    company: '4L Data Intelligence',
    title: 'Machine Learning Engineer Intern',
    location: 'San Ramon, CA',
    period: 'May 2025 — Aug 2025',
    featured: true,
    bullets: [
      'Built NLP tagging to auto-classify 10,000+ enterprise documents; +15% processing efficiency',
      'Integrated Snowflake via snowflake-connector-python for scalable ingestion and querying',
      'Optimized ML pipelines with engineering teams, reducing model inference time by 25% for real-time use',
    ],
  },
  {
    company: 'Labcorp',
    title: 'Engineering Intern',
    location: 'Pleasanton, CA',
    period: 'May 2023 — Aug 2023',
    bullets: [
      'Automated data-quality validation; reduced inconsistencies by 30% in compliance reporting',
      'Built centralized connectivity maps in Green Light Guru to trace 100+ product relationships',
    ],
  },
  {
    company: 'TheCoderSchool',
    title: 'Coding Instructor',
    location: 'San Ramon, CA',
    period: 'Nov 2023 — Jun 2024',
    bullets: [
      'Guided students through hands-on Python, C, and C++ projects; fostered logic-building',
      'Developed tailored curriculum from games to apps aligned to learning goals',
    ],
  },
  {
    company: 'SAM Singapore Math',
    title: 'Math Teacher',
    location: 'Dublin, CA',
    period: 'July 2024 — Sep 2025',
    bullets: [
      'Taught math to students aged 6-18 years old; developed engaging curriculum',
      'Provided personalized feedback and guidance to help students achieve academic success',
    ],
  },
]

function Experience() {
  const featured = roles.find((r) => r.featured)
  const rest = roles.filter((r) => !r.featured)

  return (
    <section id="work" className="container py-10">
      <div className="bento grid-cols-1 md:grid-cols-3">
        {/* Section label — ghost tile */}
        <div className="tile-ghost flex items-end pb-4 md:pb-0">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
            Experience
          </h2>
        </div>

        {/* Featured role — spans 2 cols */}
        {featured && (
          <div className="tile-featured md:col-span-2">
            <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-center">
              <div>
                <h3 className="text-lg font-semibold">{featured.title}</h3>
                <p className="text-sm text-blue-600">{featured.company}</p>
              </div>
              <p className="text-xs text-neutral-500">{featured.period}</p>
            </div>
            <p className="mt-1 text-xs text-neutral-500">{featured.location}</p>
            <ul className="mt-4 space-y-2 text-sm text-neutral-700">
              {featured.bullets.map((b, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-blue-500/70 mt-1 shrink-0">&#8226;</span>
                  {b}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Remaining roles — 1 col each */}
        {rest.map((r) => (
          <div key={r.company} className="tile">
            <div className="flex flex-col gap-1">
              <h3 className="text-sm font-semibold">{r.title}</h3>
              <p className="text-xs text-blue-600/90">{r.company}</p>
              <p className="text-xs text-neutral-500">{r.period} &middot; {r.location}</p>
            </div>
            <ul className="mt-3 space-y-1.5 text-xs text-neutral-600">
              {r.bullets.slice(0, 2).map((b, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-neutral-400 mt-0.5 shrink-0">&#8226;</span>
                  {b}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}

export default Experience
