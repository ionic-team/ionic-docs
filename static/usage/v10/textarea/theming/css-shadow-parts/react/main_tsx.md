```tsx
import React from 'react';
import { IonTextarea } from '@ionic/react';

import './main.css';

function Example() {
  return (
    <IonTextarea
      className="custom"
      label="Comments"
      labelPlacement="stacked"
      placeholder="Tell us what you think"
      value="Ionic makes building apps easy."
      helperText="Your feedback is anonymous"
      counter={true}
      maxlength={100}
    ></IonTextarea>
  );
}
export default Example;
```
