/** Copies text, falling back to a hidden textarea for older in-app browsers. */
export async function copyText(text: string) {
  if (!text) return false;

  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Some mobile/in-app browsers expose the Clipboard API but deny it.
    }
  }

  if (typeof document === "undefined") return false;

  try {
    const el = document.createElement("textarea");
    el.value = text;
    el.setAttribute("readonly", "");
    el.style.cssText = "position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;font-size:16px";
    document.body.appendChild(el);

    const active = document.activeElement as HTMLElement | null;
    el.focus();
    el.select();
    el.setSelectionRange(0, el.value.length);

    const ok = typeof document.execCommand === "function" && document.execCommand("copy");
    el.remove();
    active?.focus();
    return ok;
  } catch {
    return false;
  }
}
