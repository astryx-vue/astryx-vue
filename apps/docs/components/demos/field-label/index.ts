import { defineDemo } from '../../demo-infra/defineDemo'
import basicDemo from './basic.vue'
import basicSource from './basic.vue?raw&highlighted'
import overviewDemo from './overview.vue'
import overviewSource from './overview.vue?raw&highlighted'
import richDescriptionDemo from './rich-description.vue'
import richDescriptionSource from './rich-description.vue?raw&highlighted'

const options = { className: 'overview-frame' }

export const fieldLabelBasic = defineDemo(basicDemo, basicSource, options)
export const fieldLabelRichDescription = defineDemo(richDescriptionDemo, richDescriptionSource, options)
export const fieldLabelOverview = defineDemo(overviewDemo, overviewSource)
