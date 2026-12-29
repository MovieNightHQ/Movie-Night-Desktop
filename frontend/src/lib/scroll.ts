export function scrollMainToTop(behavior: ScrollBehavior = "smooth") {
  const mainContainer = document.querySelector("main");
  if (mainContainer) {
    mainContainer.scrollTo({ top: 0, behavior });
    if (behavior === "auto") {
      mainContainer.scrollTop = 0;
    }
  }
  window.scrollTo({ top: 0, behavior });
  if (behavior === "auto") {
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }
}
