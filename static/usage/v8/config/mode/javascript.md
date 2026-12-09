```html
<ion-button id="modeButton"></ion-button>

<script>
  customElements.whenDefined('ion-button').then(() => {
    const modeButton = document.querySelector('#modeButton');
    const mode = window.Ionic.config.get('mode');

    modeButton.innerHTML = `Current mode: ${mode}`;
    modeButton.setAttribute('color', mode === 'ios' ? 'secondary' : 'tertiary');
    modeButton.setAttribute('fill', mode === 'ios' ? 'outline' : 'solid');
  });
</script>
```
