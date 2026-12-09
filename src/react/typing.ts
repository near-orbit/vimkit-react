import { useEffect } from 'react';

const NON_TEXT_INPUTS = ['checkbox', 'radio', 'button', 'submit', 'range'];

/** A place where keys type text: a text-like input, a textarea, a select or a contenteditable element. */
export function isField(el: Element | null): boolean {
  if (!el) return false;
  if (el instanceof HTMLInputElement) return !NON_TEXT_INPUTS.includes(el.type);
  return el.matches('textarea, select') || isEditable(el as HTMLElement);
}

/** jsdom has no `isContentEditable`, so fall back to the attribute: any value but `false` makes the element editable. */
function isEditable(el: HTMLElement): boolean {
  if (typeof el.isContentEditable === 'boolean') return el.isContentEditable;
  return el.closest('[contenteditable]:not([contenteditable="false"])') !== null;
}

/** Whether a field has focus right now; a key press asks this instead of trusting the last focus event. */
export const isTyping = (): boolean => isField(document.activeElement);

/**
 * Keeps `setTyping` true while a field has focus, for the mode badge. Removing a focused field sends no focusout, so a
 * MutationObserver catches that; key handling never relies on any of this, it calls `isTyping`.
 */
export function useTyping(setTyping: (typing: boolean) => void): void {
  useEffect(() => {
    setTyping(isTyping());
    const onIn = (e: FocusEvent) => setTyping(isField(e.target as Element));
    // Focus has not landed yet when focusout fires, so read the active element a tick later.
    const onOut = () => queueMicrotask(() => setTyping(isTyping()));
    const removals = new MutationObserver(() => setTyping(isTyping()));
    removals.observe(document, { childList: true, subtree: true });
    document.addEventListener('focusin', onIn);
    document.addEventListener('focusout', onOut);
    return () => {
      removals.disconnect();
      document.removeEventListener('focusin', onIn);
      document.removeEventListener('focusout', onOut);
    };
  }, [setTyping]);
}
