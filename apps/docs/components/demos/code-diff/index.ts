import { defineDemo } from '../../demo-infra/defineDemo'
import overviewDemo from './overview.vue'
import overviewSource from './overview.vue?raw&highlighted'
import showcaseDemo from './showcase.vue'
import showcaseSource from './showcase.vue?raw&highlighted'
import viewedFilesDemo from './viewed-files.vue'
import viewedFilesSource from './viewed-files.vue?raw&highlighted'

export const codeDiffOverview = defineDemo(overviewDemo, overviewSource, { className: 'overview-wide' })
export const codeDiffShowcase = defineDemo(showcaseDemo, showcaseSource)
export const codeDiffViewedFiles = defineDemo(viewedFilesDemo, viewedFilesSource)
