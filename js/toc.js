/*
  Marks, in the contents list, the section being read (aria-current), so the side menu
  on large screens can highlight it. The current section is the last one whose top has
  passed 30% of the window height.
*/
(function () {
  "use strict";
  const links = [...document.querySelectorAll('.toc a[href^="#"]')];
  const targets = links
    .map(a => [a, document.getElementById(a.getAttribute("href").slice(1))])
    .filter(([, section]) => section);
  if (!targets.length) return;

  let current = null, scheduled = false;

  function update() {
    scheduled = false;
    const line = window.innerHeight * 0.3;
    let next = null;
    for (const [a, section] of targets) {
      if (section.getBoundingClientRect().top <= line) next = a;
    }
    // at the very bottom of the page, the last section counts as current
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    if (atBottom) next = targets[targets.length - 1][0];
    if (next === current) return;
    if (current) current.removeAttribute("aria-current");
    if (next) next.setAttribute("aria-current", "true");
    current = next;
  }

  const schedule = () => { if (!scheduled) { scheduled = true; requestAnimationFrame(update); } };
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  update();
})();
