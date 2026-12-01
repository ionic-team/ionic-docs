import clsx from 'clsx';
import Link from '@docusaurus/Link';
import React, { type ComponentProps } from 'react';

import styles from './index.module.scss';

export default function AppWizard(props: ComponentProps<'div'>) {
  return (
    <div {...props} className={clsx(props.className, 'app-wizard', styles.appWizard)}>
      <div className="heading-group">
        <header>App Wizard を試す</header>
        <p>
          App Wizard では、テンプレート、カスタムカラー、アプリアイコン、JavaScript フレームワークを選び、Ionic
          プロジェクトを画面上で作成して、すぐに開発を始められます。
        </p>
      </div>
      <div>
        <Link to="https://ionicframework.com/start" className="wizard-button">
          ウィザードを開く
        </Link>
      </div>
    </div>
  );
}
