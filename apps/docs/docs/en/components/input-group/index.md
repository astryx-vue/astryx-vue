---
layout: component-docs
title: Input Group
outline: false
footer: false
---

<script setup lang="ts">
import { Badge } from '@astryx-vue/core/Badge'
import { inputGroupBasic, inputGroupRejection, inputGroupStatus, inputGroupWebsite } from '../../../../components/demos/input-group'
</script>

## Usage

`InputGroup` joins a field with a prefix, a suffix, or a button so they read as one control. Use it for a unit, a protocol, or a short action.

Put fixed text in the `before` and `after` slots:

```vue
<script setup lang="ts">
import { InputGroup, InputGroupText } from '@astryx-vue/core/InputGroup'
import { TextInput } from '@astryx-vue/core/TextInput'
import { ref } from 'vue'

const domain = ref('')
</script>

<template>
  <InputGroup label="Website">
    <template #before>
      <InputGroupText>https://</InputGroupText>
    </template>
    <TextInput v-model="domain" label="URL" is-label-hidden placeholder="example" />
    <template #after>
      <InputGroupText>.com</InputGroupText>
    </template>
  </InputGroup>
</template>
```

The group is a field. The label, description, optional or required mark, and status come from the group's field shell, so do not wrap another field around it. Give every group a `label`: screen readers use it to name the group and the inputs in it. When the layout already has a heading, hide it with `isLabelHidden`.

An input inside the group draws no field shell of its own. Its own label, description, and status message are for screen readers only, read after the group's label and description, and it draws no status icon, so the row stays one line tall. Put the description and status that everyone should see on the group. When a grouped DateInput, TimeInput, or NumberInput rejects what was typed, the rejection message shows below the group. Fixed text in the addons uses the group text component, which shares the addon type size and color.


<ComponentAnatomy />

## Best practices

| Guideline | Practice |
| --- | --- |
| <Badge variant="success">Do</Badge> | Use `before` for a fixed prefix such as a unit or `https://`. |
| <Badge variant="success">Do</Badge> | Use `after` for a short action, such as clear or submit. |
| <Badge variant="success">Do</Badge> | Keep the addons short so the field itself stays easy to read. |
| <Badge variant="success">Do</Badge> | Plain text in `InputGroupText` keeps its character order under right-to-left, so `https://` and `.com` read as written. When rich content mixes directions, mark the direction on your own content, for example with `dir` or `<bdi>`. |
| <Badge variant="error">Don't</Badge> | Stack several addons on both sides. The field becomes cramped. |

## Examples

<DemoExample
  :demo="inputGroupBasic"
  description="A currency field with a static prefix and suffix around the amount."
  locale="en"
  title="Basic"
/>

<DemoExample
  :demo="inputGroupWebsite"
  description="The protocol and the domain suffix stay fixed on either side of the address."
  locale="en"
  title="Website"
/>

<DemoExample
  :demo="inputGroupStatus"
  description="With a label, the description, optional mark, and error belong to the group."
  locale="en"
  title="Field status"
/>

<DemoExample
  :demo="inputGroupRejection"
  description="Type letters into the number field and press Enter. The rejection message shows below the whole group, and the row stays one line tall."
  locale="en"
  title="Grouped field rejection"
/>
