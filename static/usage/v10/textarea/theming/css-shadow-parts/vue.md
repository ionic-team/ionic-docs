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
ion-textarea.custom::part(wrapper) {
  background: #f3eefe;
  border-radius: 8px 8px 0 0;
  padding-inline: 12px;
}

ion-textarea.custom::part(native) {
  color: #6815ec;
  caret-color: #6815ec;
}

ion-textarea.custom::part(label) {
  color: #6815ec;
  font-weight: 600;
}

ion-textarea.custom::part(helper-text),
ion-textarea.custom::part(counter) {
  color: #6815ec;
}

ion-textarea.custom::part(supporting-text),
ion-textarea.custom::part(counter) {
  padding-inline: 12px;
}
</style>
```
