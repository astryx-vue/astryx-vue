import { defineDemo } from '../../demo-infra/defineDemo'
import columnsDemo from './columns.vue'
import columnsSource from './columns.vue?raw&highlighted'
import overviewDemo from './overview.vue'
import overviewSource from './overview.vue?raw&highlighted'
import selectorDemo from './selector.vue'
import selectorSource from './selector.vue?raw&highlighted'

export const transferListColumns = defineDemo(columnsDemo, columnsSource)
export const transferListSelector = defineDemo(selectorDemo, selectorSource)
export const transferListOverview = defineDemo(overviewDemo, overviewSource)
