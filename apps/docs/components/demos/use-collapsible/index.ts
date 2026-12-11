import { defineDemo } from '../../demo-infra/defineDemo'
import sidePanelTriggerDemo from './side-panel-trigger.vue'
import sidePanelTriggerSource from './side-panel-trigger.vue?raw&highlighted'
import collapsibleDemo from './use-collapsible.vue'
import collapsibleSource from './use-collapsible.vue?raw&highlighted'

export const useCollapsibleCustom = defineDemo(collapsibleDemo, collapsibleSource)
export const useCollapsibleSidePanelTrigger = defineDemo(sidePanelTriggerDemo, sidePanelTriggerSource)
