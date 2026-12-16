```css
ion-input-otp {
  --highlight-color-focused: #6815ec;
}

ion-input-otp::part(native) {
  color: #6815ec;
  caret-color: #6815ec;
  font-weight: 600;
}

ion-input-otp.input-otp-fill-outline::part(native):not(:focus) {
  border-color: rgba(104, 21, 236, 0.6);
}

ion-input-otp.input-otp-fill-solid::part(native) {
  background: #f3eefe;
}

ion-input-otp.input-otp-fill-solid::part(native):not(:focus) {
  border-color: rgba(104, 21, 236, 0.12);
}

ion-input-otp::part(separator) {
  background: rgba(104, 21, 236, 0.12);
}

ion-input-otp::part(description) {
  color: #6815ec;
}
```
