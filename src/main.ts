import '@fontsource-variable/archivo/wdth.css'
import './style.css'
import { mountCube } from './cube'
import { mountPanels } from './panels'

try {
  mountPanels(mountCube(document.querySelector<HTMLElement>('.puzzle')!))
} catch (error) {
  // Without a working cube, fall back to the plain page.
  document.documentElement.classList.remove('cube-only')
  throw error
}
