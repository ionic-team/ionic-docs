```tsx
import React from 'react';
import { IonInputOtp } from '@ionic/react';

import './main.css';

function Example() {
  return (
    <>
      <IonInputOtp separators="all" value="12">
        Didn't get a code? <a href="#">Resend the code</a>
      </IonInputOtp>
      <IonInputOtp fill="solid" separators="all" value="12">
        Didn't get a code? <a href="#">Resend the code</a>
      </IonInputOtp>
    </>
  );
}
export default Example;
```
