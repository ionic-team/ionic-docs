```vue
<template>
  <ion-textarea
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
ion-textarea {
  --highlight-color-focused: #6815ec;
}

ion-textarea::part(wrapper) {
  background: #f3eefe;
  border-radius: 8px 8px 0 0;
  padding-inline: 12px;
}

ion-textarea::part(native) {
  color: #6815ec;
  caret-color: #6815ec;
}

ion-textarea::part(label) {
  color: #6815ec;
  font-weight: 600;
}

ion-textarea::part(helper-text),
ion-textarea::part(counter) {
  color: #6815ec;
}

ion-textarea::part(supporting-text),
ion-textarea::part(counter) {
  padding-inline: 12px;
}
</style>
```
