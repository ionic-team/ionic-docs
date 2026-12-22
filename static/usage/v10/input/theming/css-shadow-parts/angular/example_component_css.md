```css
ion-input {
  --highlight-color-focused: #6815ec;
}

ion-input::part(wrapper) {
  background: #f3eefe;
  border-radius: 8px 8px 0 0;
  padding-inline: 12px;
}

ion-input::part(native) {
  color: #6815ec;
  caret-color: #6815ec;
}

ion-input::part(label) {
  color: #6815ec;
  font-weight: 600;
}

ion-input::part(clear-button),
ion-input::part(helper-text),
ion-input::part(counter) {
  color: #6815ec;
}

ion-input::part(supporting-text),
ion-input::part(counter) {
  padding-inline: 12px;
}
```
