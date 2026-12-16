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
ion-input.custom {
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
