import {
  SiPython, SiCplusplus, SiJavascript, SiSwift, SiReact, SiFlask,
  SiFlutter, SiTauri, SiGit, SiDocker, SiLinux, SiOpencv, SiNumpy,
  SiPandas, SiPytorch, SiSqlite, SiC
} from 'react-icons/si'
import { AiOutlineFilePdf } from 'react-icons/ai'
import { GraduationCap } from 'lucide-react'

const groups = [
  {
    name: 'Languages',
    items: [
      { name: 'Python', icon: <SiPython /> },
      { name: 'C++', icon: <SiCplusplus /> },
      { name: 'C', icon: <SiC /> },
      { name: 'JavaScript', icon: <SiJavascript /> },
      { name: 'Swift', icon: <SiSwift /> },
      { name: 'SQL', icon: <SiSqlite /> },
    ],
  },
  {
    name: 'Frameworks',
    items: [
      { name: 'React', icon: <SiReact /> },
      { name: 'Flask', icon: <SiFlask /> },
      { name: 'Flutter', icon: <SiFlutter /> },
      { name: 'OpenCV', icon: <SiOpencv /> },
      { name: 'PyTorch', icon: <SiPytorch /> },
      { name: 'NumPy', icon: <SiNumpy /> },
      { name: 'Pandas', icon: <SiPandas /> },
      { name: 'PyMuPDF', icon: <AiOutlineFilePdf /> },
    ],
  },
  {
    name: 'Tools',
    items: [
      { name: 'Git', icon: <SiGit /> },
      { name: 'Docker', icon: <SiDocker /> },
      { name: 'Linux', icon: <SiLinux /> },
      { name: 'Tauri', icon: <SiTauri /> },
    ],
  },
]

function Skills() {
  return (
    <section id="skills" className="container py-10">
      <div className="bento grid-cols-1 md:grid-cols-4">
        {/* Education tile — accent */}
        <div className="tile-accent flex flex-col justify-between">
          <div className="flex items-center gap-2 text-blue-600">
            <GraduationCap className="h-5 w-5" />
            <span className="text-xs uppercase tracking-widest">Education</span>
          </div>
          <div className="mt-4">
            <h3 className="text-base font-semibold">UC Merced</h3>
            <p className="mt-1 text-sm text-neutral-700">B.S. Computer Science & Engineering</p>
            <p className="mt-2 text-xs text-neutral-500">Expected May 2026</p>
            <p className="mt-3 text-xs text-neutral-600 leading-relaxed">
              Data Structures, AI, Computer Vision, Algorithm Design, OOP
            </p>
          </div>
        </div>

        {/* Skill groups — 1 tile each */}
        {groups.map((g) => (
          <div key={g.name} className="tile">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-neutral-500">{g.name}</h3>
            <div className="mt-4 flex flex-wrap gap-2">
              {g.items.map((item) => (
                <span
                  key={item.name}
                  className="flex items-center gap-1.5 rounded-lg bg-neutral-100 px-2.5 py-1.5 text-xs text-neutral-700 hover:bg-neutral-200 transition-colors"
                >
                  <span className="text-neutral-500">{item.icon}</span>
                  {item.name}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

export default Skills
