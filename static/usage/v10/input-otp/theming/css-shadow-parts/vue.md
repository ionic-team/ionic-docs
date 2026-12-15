```vue
<template>
  <ion-input-otp class="custom" value="12"> Didn't get a code? <a href="#">Resend the code</a> </ion-input-otp>
</template>

<script setup lang="ts">
import { IonInputOtp } from '@ionic/vue';
</script>

<style scoped>
ion-input-otp.custom::part(native) {
  box-shadow: 0 2px 6px rgba(104, 21, 236, 0.2);
  caret-color: #6815ec;
  font-weight: 600;
}

ion-input-otp.custom::part(description) {
  color: #6815ec;
}
</style>
```
