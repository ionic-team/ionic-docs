```tsx
import React from 'react';
import { IonInput } from '@ionic/react';

import './main.css';

function Example() {
  return (
    <IonInput
      className="custom"
      label="Email"
      labelPlacement="stacked"
      placeholder="Enter your email"
      value="hello@ionic.io"
      helperText="We will never share your email"
      counter={true}
      maxlength={40}
      clearInput={true}
    ></IonInput>
  );
}
export default Example;
```
