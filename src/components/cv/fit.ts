/**
 * Shrinks the print in the steps the PDF uses, and on to 0.8, until it fits the A4 sheet.
 * Also runs as an inline script before first paint, so it must not use anything outside itself.
 */
export function fitToSheet(sheet: HTMLElement) {
  for (const k of [1, 0.97, 0.94, 0.91, 0.88, 0.85, 0.82, 0.8]) {
    sheet.style.setProperty("--k", String(k));
    if (sheet.firstElementChild!.getBoundingClientRect().height <= sheet.getBoundingClientRect().height) return;
  }
}
