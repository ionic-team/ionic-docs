/**
 * This file wraps the original Tabs so we don't need to modify the original code.
 *
 * Reason for modifying:
 * - Give each tab its label in a `data-text` attribute, as `ToggleButton` does.
 *   The `toggle-button` mixin reads it to reserve the width of the bold selected
 *   label, so selecting a tab doesn't shift the ones after it.
 */

import React, { Children, cloneElement, isValidElement, type ReactNode } from 'react';
import Tabs from '@theme-original/Tabs';
import type { Props } from '@theme/Tabs';
import type { Props as TabItemProps } from '@theme/TabItem';

interface Tab {
  value: string;
  label?: string;
  attributes?: { [key: string]: unknown };
}

/** The tab's attributes plus `data-text`, set to the text Docusaurus shows on the tab. */
function withDataText({ value, label, attributes }: Tab) {
  return { 'data-text': label ?? value, ...attributes };
}

/*
 * Docusaurus reads each tab's attributes from the `values` prop when a page
 * passes one, and from the `TabItem` children otherwise, so both get them.
 */
export default function TabsWrapper({ values, children, ...props }: Props): ReactNode {
  return (
    <Tabs {...props} values={values?.map((tab) => ({ ...tab, attributes: withDataText(tab) }))}>
      {Children.map(children, (child) =>
        isValidElement<TabItemProps>(child) && 'value' in child.props
          ? cloneElement(child, { attributes: withDataText(child.props) })
          : child
      )}
    </Tabs>
  );
}
