export function scrollMainToTop() {
  const mainContainer = document.querySelector("main");
  if (mainContainer) {
    mainContainer.scrollTo({ top: 0, behavior: "smooth" });
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}
