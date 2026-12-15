```tsx
import React from 'react';
import { IonInputOtp } from '@ionic/react';

import './main.css';

function Example() {
  return (
    <IonInputOtp className="custom" value="12">
      Didn't get a code? <a href="#">Resend the code</a>
    </IonInputOtp>
  );
}
export default Example;
```
