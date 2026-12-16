```vue
<template>
  <ion-textarea
    class="custom"
    label="Comments"
    label-placement="stacked"
    placeholder="Tell us what you think"
    value="Ionic makes building apps easy."
    helper-text="Your feedback is anonymous"
    :counter="true"
    :maxlength="100"
  ></ion-textarea>
</template>

<script setup lang="ts">
import { IonTextarea } from '@ionic/vue';
</script>

<style scoped>
ion-textarea.custom {
  --background: #f3eefe;
  --color: #6815ec;
  --highlight-color-focused: #6815ec;
  --padding-start: 12px;
  --padding-end: 12px;
  --placeholder-color: #6815ec;
  --placeholder-opacity: 0.6;
}
</style>
```
