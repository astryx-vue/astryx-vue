import { defineDemo } from '../../demo-infra/defineDemo'
import plansDemo from './plans.vue'
import plansSource from './plans.vue?raw&highlighted'
import shippingDemo from './shipping.vue'
import shippingSource from './shipping.vue?raw&highlighted'

export const selectableCardGroupPlans = defineDemo(plansDemo, plansSource)
export const selectableCardGroupShipping = defineDemo(shippingDemo, shippingSource)
