import { defineDemo } from '../../demo-infra/defineDemo'
import placementDemo from './placement.vue'
import placementSource from './placement.vue?raw&highlighted'
import showcaseDemo from './showcase.vue'
import showcaseSource from './showcase.vue?raw&highlighted'

export const commentPinShowcase = defineDemo(showcaseDemo, showcaseSource)
export const commentPinPlacement = defineDemo(placementDemo, placementSource)
