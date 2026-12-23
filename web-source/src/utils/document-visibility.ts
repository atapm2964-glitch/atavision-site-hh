/** Pause CSS animations while the page is backgrounded, then resume them on return. */
export function installDocumentVisibilityPause(root: Document = document) {
  const update = () => {
    root.documentElement.classList.toggle("document-hidden", root.hidden);
  };
  update();
  root.addEventListener("visibilitychange", update);
  return () => {
    root.removeEventListener("visibilitychange", update);
    root.documentElement.classList.remove("document-hidden");
  };
}
