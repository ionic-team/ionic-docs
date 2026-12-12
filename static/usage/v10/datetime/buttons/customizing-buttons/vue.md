```vue
<template>
  <ion-datetime ref="datetime">
    <div slot="buttons">
      <ion-button color="danger" @click="reset()">Reset</ion-button>
      <ion-button color="primary" @click="cancel()">Never mind</ion-button>
      <ion-button color="primary" @click="confirm()">All Set</ion-button>
    </div>
  </ion-datetime>
</template>

<script setup lang="ts">
import { IonButton, IonDatetime } from '@ionic/vue';
import { ref } from 'vue';

const datetime = ref();
const reset = () => datetime.value.$el.reset();
const cancel = () => datetime.value.$el.cancel();
const confirm = () => datetime.value.$el.confirm();
</script>
```
