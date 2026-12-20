/*
  Side road: on very large screens (85rem and up) a small driverless car drives down a winding road
  in a column beside the article as the reader scrolls. Decorative only: hidden from screen readers
  (aria-hidden), from smaller screens and from print (css/style.css).

  The script draws the road to the height of the page. The car moves from the top of the window to the
  bottom as the reader goes from the start of the page to the end, so it is always in view, and it turns
  to follow the bends. The stretch already driven is marked in amber. It reverses when the reader
  scrolls back up.
*/
(function () {
  "use strict";
  const side = document.querySelector(".side-road");
  if (!side) return;
  const wide = window.matchMedia("(min-width: 85rem)");   // keep in step with css/style.css
  const map = side.querySelector(".sr-map"), car = side.querySelector(".sr-car"), clip = side.querySelector(".sr-clip");
  const ROAD = 22, ENDS = 30, EASE = 400;   // road width; start/finish lines 30px from the ends; straight for the first/last 400px
  let W = 80, H = 0, scheduled = false;

  const schedule = () => { if (!scheduled) { scheduled = true; requestAnimationFrame(update); } };
  function progress() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    return max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
  }

  const smooth = (v, a, b) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  // the centre of the road at height y: two mixed waves, so the bends are not all alike
  function xOf(y) {
    const amp = W / 2 - ROAD / 2 - 5;
    const ease = smooth(y, ENDS, EASE) * smooth(H - y, ENDS, EASE);
    return W / 2 + amp * ease * (0.7 * Math.sin(2 * Math.PI * y / 800) + 0.3 * Math.sin(2 * Math.PI * y / 330 + 1.3));
  }

  function drawRoad() {
    W = side.clientWidth; H = side.clientHeight;
    if (!H) return;
    map.setAttribute("width", W); map.setAttribute("height", H); map.setAttribute("viewBox", `0 0 ${W} ${H}`);
    let d = `M${(W / 2).toFixed(1)} 0`;
    for (let y = 12; y < H; y += 12) d += `L${xOf(y).toFixed(1)} ${y}`;
    d += `L${(W / 2).toFixed(1)} ${H}`;
    for (const path of map.querySelectorAll(".sr-asphalt, .sr-lane, .sr-trail")) path.setAttribute("d", d);
    const box = (sel, y, h) => { const r = map.querySelector(sel); r.setAttribute("x", W / 2 - ROAD / 2); r.setAttribute("y", y); r.setAttribute("width", ROAD); r.setAttribute("height", h); };
    box(".sr-start", ENDS, 2);
    box(".sr-finish", H - ENDS - 8, 8);
    clip.setAttribute("y", ENDS);
    side.classList.add("ready");   // the car stays hidden until there is a road
  }

  function update() {
    scheduled = false;
    if (!wide.matches) return;
    if (!H) drawRoad();
    if (!H) return;
    const r = side.getBoundingClientRect();                          // the road's position in the window
    const inView = 60 + progress() * (window.innerHeight - 120);      // from near the top of the window to near the bottom
    const y = Math.min(H - ENDS - 26, Math.max(ENDS + 22, inView - r.top));   // in road coordinates, between start and finish
    const x = xOf(y), slope = (xOf(y + 2) - xOf(y - 2)) / 4;
    const angle = 180 - Math.atan(slope) * 180 / Math.PI;             // the car is drawn facing up; it drives down, along the bend
    car.style.transform = `translate(${(r.left + x - 10).toFixed(1)}px, ${(r.top + y - 18).toFixed(1)}px) rotate(${angle.toFixed(1)}deg)`;
    clip.setAttribute("height", Math.max(0, y - ENDS).toFixed(1));
  }

  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  wide.addEventListener("change", () => { if (wide.matches) drawRoad(); schedule(); });
  // the page gets longer as images and charts load or boxes are opened: redraw the road to fit
  if ("ResizeObserver" in window) new ResizeObserver(() => { if (wide.matches) drawRoad(); schedule(); }).observe(document.body);
  if (wide.matches) drawRoad();
  update();
})();
