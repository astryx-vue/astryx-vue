import { defineDemo } from '../../demo-infra/defineDemo'
import budgetAllocationDemo from './budget-allocation.vue'
import budgetAllocationSource from './budget-allocation.vue?raw&highlighted'
import familyMembersDemo from './family-members.vue'
import familyMembersSource from './family-members.vue?raw&highlighted'
import mailingListDemo from './mailing-list.vue'
import mailingListSource from './mailing-list.vue?raw&highlighted'
import tagOptionsDemo from './tag-options.vue'
import tagOptionsSource from './tag-options.vue?raw&highlighted'

export const listInputTagOptions = defineDemo(tagOptionsDemo, tagOptionsSource)
export const listInputMailingList = defineDemo(mailingListDemo, mailingListSource)
export const listInputBudgetAllocation = defineDemo(budgetAllocationDemo, budgetAllocationSource)
export const listInputFamilyMembers = defineDemo(familyMembersDemo, familyMembersSource)
