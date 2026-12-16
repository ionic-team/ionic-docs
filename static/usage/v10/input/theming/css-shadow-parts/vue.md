```vue
<template>
  <ion-input
    class="custom"
    label="Email"
    label-placement="stacked"
    placeholder="Enter your email"
    value="hello@ionic.io"
    helper-text="We will never share your email"
    :counter="true"
    :maxlength="40"
    :clear-input="true"
  ></ion-input>
</template>

<script setup lang="ts">
import { IonInput } from '@ionic/vue';
</script>

<style scoped>
ion-input.custom::part(wrapper) {
  background: #f3eefe;
  border-radius: 8px 8px 0 0;
  padding-inline: 12px;
}

ion-input.custom::part(native) {
  color: #6815ec;
  caret-color: #6815ec;
}

ion-input.custom::part(label) {
  color: #6815ec;
  font-weight: 600;
}

ion-input.custom::part(clear-button),
ion-input.custom::part(helper-text),
ion-input.custom::part(counter) {
  color: #6815ec;
}

ion-input.custom::part(supporting-text),
ion-input.custom::part(counter) {
  padding-inline: 12px;
}
</style>
```
