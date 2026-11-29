(() => {
  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(({target, isIntersecting}) => {
      if (!isIntersecting) return;
      target.classList.add("cta-pulse");
      observer.unobserve(target);
    });
  }, {threshold: .5});

  document.querySelectorAll(".cta-red").forEach(button => observer.observe(button));
})();
