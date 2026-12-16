```vue
<template>
  <ion-input-otp class="custom" separators="all" value="12">
    Didn't get a code? <a href="#">Resend the code</a>
  </ion-input-otp>
  <ion-input-otp class="custom" fill="solid" separators="all" value="12">
    Didn't get a code? <a href="#">Resend the code</a>
  </ion-input-otp>
</template>

<script setup lang="ts">
import { IonInputOtp } from '@ionic/vue';
</script>

<style scoped>
ion-input-otp.custom {
  --color: #6815ec;
  --highlight-color-focused: #6815ec;
  --separator-color: rgba(104, 21, 236, 0.12);
}

.input-otp-fill-outline.custom {
  --border-color: rgba(104, 21, 236, 0.6);
}

.input-otp-fill-solid.custom {
  --background: #f3eefe;
  --border-color: rgba(104, 21, 236, 0.12);
}
</style>
```
