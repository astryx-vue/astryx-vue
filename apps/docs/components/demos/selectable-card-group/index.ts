import { defineDemo } from '../../demo-infra/defineDemo'
import clearableDemo from './clearable.vue'
import clearableSource from './clearable.vue?raw&highlighted'
import plansDemo from './plans.vue'
import plansSource from './plans.vue?raw&highlighted'
import shippingDemo from './shipping.vue'
import shippingSource from './shipping.vue?raw&highlighted'

export const selectableCardGroupClearable = defineDemo(clearableDemo, clearableSource)
export const selectableCardGroupPlans = defineDemo(plansDemo, plansSource)
export const selectableCardGroupShipping = defineDemo(shippingDemo, shippingSource)
