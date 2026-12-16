```html
<ion-input-otp fill="solid" separators="all" value="12">
  Didn't get a code? <a href="#">Resend the code</a>
</ion-input-otp>

<style>
  ion-input-otp {
    --highlight-color-focused: #6815ec;
  }

  ion-input-otp::part(native) {
    background: #f3eefe;
    color: #6815ec;
    caret-color: #6815ec;
    font-weight: 600;
  }

  ion-input-otp::part(separator) {
    background: rgba(104, 21, 236, 0.12);
  }

  ion-input-otp::part(description) {
    color: #6815ec;
  }
</style>
```
