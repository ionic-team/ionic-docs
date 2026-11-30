/**
 * Adds scroll arrows to the ends of a tab bar that overflows. An arrow shows
 * while there are more tabs in its direction, so it is clear the bar scrolls.
 */

import React, { type ReactNode, useEffect, useRef, useState } from 'react';

/** How far one click on an arrow scrolls the tab bar, in pixels. */
const SCROLL_STEP = 150;

/** Points toward the end of the bar. The start arrow is mirrored in CSS. */
const chevronIcon = (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 512 512">
    <polyline
      points="184 112 328 256 184 400"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="48px"
    />
  </svg>
);

export default function ScrollableTabs({ children }: { children: ReactNode }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const tabListRef = useRef<HTMLElement | null>(null);
  const [canScrollStart, setCanScrollStart] = useState(false);
  const [canScrollEnd, setCanScrollEnd] = useState(false);

  useEffect(() => {
    const tabList = containerRef.current?.querySelector<HTMLElement>('[role=tablist]');
    if (!tabList) {
      return;
    }
    tabListRef.current = tabList;

    const update = () => {
      setCanScrollStart(tabList.scrollLeft > 0);
      // Allows a pixel for rounding, so the arrow hides once the bar is scrolled to its end.
      setCanScrollEnd(tabList.scrollLeft + tabList.clientWidth < tabList.scrollWidth - 1);
    };
    update();

    tabList.addEventListener('scroll', update, { passive: true });
    // The bar overflows or stops overflowing when the window resizes or the tab labels' font loads.
    const observer = new ResizeObserver(update);
    observer.observe(tabList);
    if (tabList.lastElementChild) {
      observer.observe(tabList.lastElementChild);
    }

    return () => {
      tabList.removeEventListener('scroll', update);
      observer.disconnect();
    };
  }, []);

  const scrollTabs = (direction: 1 | -1) => {
    tabListRef.current?.scrollBy({ left: direction * SCROLL_STEP, behavior: 'smooth' });
  };

  /*
   * The arrows are for pointer users only: keyboard users move between tabs with
   * the arrow keys, which scroll the bar, so the buttons are hidden from them.
   */
  return (
    <div ref={containerRef} className="playground__tabs-scroller">
      {canScrollStart && (
        <button
          type="button"
          className="playground__tabs-arrow playground__tabs-arrow--start"
          tabIndex={-1}
          aria-hidden="true"
          onClick={() => scrollTabs(-1)}
        >
          {chevronIcon}
        </button>
      )}
      {children}
      {canScrollEnd && (
        <button
          type="button"
          className="playground__tabs-arrow"
          tabIndex={-1}
          aria-hidden="true"
          onClick={() => scrollTabs(1)}
        >
          {chevronIcon}
        </button>
      )}
    </div>
  );
}
