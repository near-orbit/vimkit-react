import { useEffect } from 'react';

const NON_TEXT_INPUTS = ['checkbox', 'radio', 'button', 'submit', 'range'];

/** A place where keys type text: a text-like input, a textarea, a select or a contenteditable element. */
export function isField(el: Element | null): boolean {
  if (!el) return false;
  if (el instanceof HTMLInputElement) return !NON_TEXT_INPUTS.includes(el.type);
  return el.matches('textarea, select') || (el as HTMLElement).isContentEditable;
}

/** Keeps `setTyping` true while a field has focus. */
export function useTyping(setTyping: (typing: boolean) => void): void {
  useEffect(() => {
    setTyping(isField(document.activeElement));
    const onIn = (e: FocusEvent) => setTyping(isField(e.target as Element));
    // Focus has not landed yet when focusout fires, so read the active element a tick later.
    const onOut = () => queueMicrotask(() => setTyping(isField(document.activeElement)));
    document.addEventListener('focusin', onIn);
    document.addEventListener('focusout', onOut);
    return () => {
      document.removeEventListener('focusin', onIn);
      document.removeEventListener('focusout', onOut);
    };
  }, [setTyping]);
}
