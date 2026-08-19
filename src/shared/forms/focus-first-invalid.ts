/** First control marked invalid in `root` (document by default). */
export function focusFirstInvalidControl(root: ParentNode = document): void {
  const control = root.querySelector<HTMLElement>('[aria-invalid="true"]:not([disabled])');
  if (!control) return;
  if (document.activeElement === control) {
    control.blur();
  }
  control.focus();
  control.scrollIntoView?.({ block: 'nearest' });
}
