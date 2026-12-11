<script setup lang="ts">
import { FieldLabel } from '@astryx-vue/core/Field'
import { Link } from '@astryx-vue/core/Link'
</script>

<template>
  <FieldLabel label="Webhook URL" input-id="webhook-input">
    <template #description>
      Must use HTTPS. <Link href="#webhook-guide">
        Read the setup guide
      </Link>
    </template>
  </FieldLabel>
</template>
