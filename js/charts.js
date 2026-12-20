/*
  Draws the survey charts from window.SURVEY (data/survey.js).
  No libraries, works by double-clicking index.html (no server needed).

  Chart types (set with data-chart on a <div class="chart">):
    prepost  horizontal bars, Before (grey) vs After (amber, the highlighted series),
             share of students per answer.
             Uses only students with a valid before AND after form (paired).
    single   horizontal bars, one series (questions asked only at the end)
  Questions listed in SURVEY.MULTI allow several answers: bars show the share of
  students who picked each option, so they can add up to more than 100%.
*/
(function () {
  "use strict";
  const S = window.SURVEY;
  if (!S) { console.error("data/survey.js did not load"); return; }

  const rows = S.RESPONSES || [];
  const NS = "http://www.w3.org/2000/svg";

  // ---------- data helpers ----------
  const isMulti = q => (S.MULTI || []).includes(q);
  const paired = rows.filter(r => r.pre && r.post && r.pre_valid !== false);
  const answers = (wave, q, set = rows) => set.map(r => (r[wave] || {})[q]).filter(v => v != null && v !== "");

  function checkCodes() {
    const problems = [];
    rows.forEach(r => ["pre", "post"].forEach(w => {
      Object.entries(r[w] || {}).forEach(([q, v]) => {
        if (!S.OPTIONS[q] || v == null) return;
        [].concat(v).forEach(x => { if (!(x in S.OPTIONS[q])) problems.push(`student ${r.id}, ${w}.${q} = "${x}"`); });
      });
    }));
    if (problems.length) console.warn("Unknown answer codes (counted as missing):\n" + problems.join("\n"));
  }

  function distribution(wave, q, set) {
    const vals = answers(wave, q, set).map(v => [].concat(v).filter(x => x in S.OPTIONS[q])).filter(v => v.length);
    const n = vals.length;
    return Object.keys(S.OPTIONS[q]).map(code => {
      const count = vals.filter(v => v.includes(code)).length;
      return { code, label: S.OPTIONS[q][code], count, n, pct: n ? (100 * count) / n : 0 };
    });
  }

  const pct = x => `${Math.round(x)}%`;

  // ---------- drawing ----------
  function el(name, attrs, parent) {
    const node = document.createElementNS(NS, name);
    for (const k in attrs) node.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(node);
    return node;
  }

  // Bar with a 4px rounded data-end and a square end on the baseline.
  function barPath(x0, y, w, h) {
    const r = Math.min(4, w / 2, h / 2);
    if (w <= 0) return "";
    return `M${x0},${y} H${x0 + w - r} Q${x0 + w},${y} ${x0 + w},${y + r} V${y + h - r} Q${x0 + w},${y + h} ${x0 + w - r},${y + h} H${x0} Z`;
  }

  function tooltipFor(container) {
    const tip = document.createElement("div");
    tip.className = "tooltip";
    tip.setAttribute("role", "status");
    container.appendChild(tip);
    return {
      show(html, evt) {
        tip.innerHTML = html;
        const box = container.getBoundingClientRect();
        let x = evt.clientX - box.left + 12, y = evt.clientY - box.top - 10;
        tip.classList.add("show");
        const w = tip.offsetWidth;
        if (x + w > box.width) x = evt.clientX - box.left - w - 12;
        tip.style.left = `${x}px`; tip.style.top = `${y}px`;
      },
      hide() { tip.classList.remove("show"); }
    };
  }

  const MIN_W = 640;
  const chartWidth = container => Math.max(MIN_W, Math.round(container.clientWidth));

  function drawBars(container, title, series, multi) {
    // series: [{name, color, data:[{label,count,n,pct}]}]
    container.innerHTML = "";
    const h4 = document.createElement("h4"); h4.textContent = title; container.appendChild(h4);
    const n = series.map(s => s.data[0] ? s.data[0].n : 0);
    const sub = document.createElement("p"); sub.className = "chart-sub";
    const what = multi ? "Share of students who picked each answer (several allowed, so bars can add up to more than 100%)" : "Share of students";
    sub.textContent = series.length > 1
      ? `${what} · same ${n[0]} students before and after`
      : `${what} · ${n[0]} answers`;
    container.appendChild(sub);

    if (series.length > 1) {
      const lg = document.createElement("div"); lg.className = "legend";
      series.forEach(s => { lg.insertAdjacentHTML("beforeend", `<span><i style="background:${s.color}"></i>${s.name}</span>`); });
      container.appendChild(lg);
    }

    const cats = series[0].data.map(d => d.label);
    const barH = 14, gap = 2, rowPad = 14;
    const rowH = series.length * barH + (series.length - 1) * gap + rowPad;
    // Draw at the container's real width so text keeps its size on wide screens;
    // below MIN_W the chart is drawn at MIN_W and scaled down, as before.
    const W = chartWidth(container);
    container.dataset.w = W;
    const labelW = 230, valueW = 44, plotW = W - labelW - valueW;
    const H = cats.length * rowH + 22;
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": title });
    container.appendChild(svg);
    const tip = tooltipFor(container);

    // recessive grid at 0, 25, 50, 75, 100 %
    [0, 25, 50, 75, 100].forEach(t => {
      const x = labelW + (plotW * t) / 100;
      el("line", { x1: x, x2: x, y1: 0, y2: H - 18, class: "grid" }, svg);
      const tx = el("text", { x, y: H - 4, "text-anchor": "middle" }, svg); tx.textContent = `${t}%`;
    });

    cats.forEach((cat, i) => {
      const y0 = i * rowH + rowPad / 2;
      const g = el("g", { class: "row" }, svg);
      const lab = el("text", { x: labelW - 10, y: y0 + (rowH - rowPad) / 2 + 4, "text-anchor": "end" }, g);
      lab.textContent = cat;
      series.forEach((s, j) => {
        const d = s.data[i];
        const y = y0 + j * (barH + gap);
        const w = (plotW * d.pct) / 100;
        el("path", { d: barPath(labelW, y, w, barH), fill: s.color, class: "bar" }, g);
        const v = el("text", { x: labelW + w + 6, y: y + barH - 3, class: "value-label" }, g);
        v.textContent = pct(d.pct);
        const hit = el("rect", { x: labelW, y: y - gap / 2, width: plotW + valueW, height: barH + gap, class: "hit" }, g);
        const html = `<strong>${cat}</strong><br>${series.length > 1 ? s.name + ": " : ""}${d.count} of ${d.n} (${pct(d.pct)})`;
        hit.addEventListener("mousemove", e => tip.show(html, e));
        hit.addEventListener("mouseleave", () => tip.hide());
      });
    });

    // table view (accessibility + copying numbers into the report)
    const det = document.createElement("details");
    const head = series.map(s => `<th scope="col">${s.name}</th>`).join("");
    const body = cats.map((c, i) => `<tr><th scope="row">${c}</th>${series.map(s => `<td>${s.data[i].count} (${pct(s.data[i].pct)})</td>`).join("")}</tr>`).join("");
    det.innerHTML = `<summary>Show as table</summary><table><thead><tr><th></th>${head}</tr></thead><tbody>${body}</tbody></table>`;
    container.appendChild(det);
  }

  const css = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

  function render() {
    document.querySelectorAll(".chart").forEach(c => {
      const q = c.dataset.question;
      if (!S.OPTIONS[q]) { c.textContent = `Unknown question "${q}"`; return; }
      if (c.dataset.chart === "prepost") {
        drawBars(c, S.QUESTIONS[q], [
          { name: "Before", color: css("--grey"), data: distribution("pre", q, paired) },
          { name: "After",  color: css("--amber"), data: distribution("post", q, paired) }
        ], isMulti(q));
      } else {
        drawBars(c, S.QUESTIONS[q], [{ name: "Students", color: css("--ink-2"), data: distribution("post", q) }], isMulti(q));
      }
    });
  }

  // ---------- headline numbers ----------
  function stats() {
    const box = document.getElementById("stats");
    if (!box) return;
    const switched = paired.filter(r => r.pre.allowed && r.post.allowed && r.pre.allowed !== r.post.allowed).length;
    const share = (wave, q, codes, set) => {
      const a = answers(wave, q, set); return a.length ? (100 * a.filter(v => codes.includes(v)).length) / a.length : 0;
    };
    const items = [
      [pct(share("post", "allowed", ["certified"], paired)), "would allow them on Portuguese roads only after strict certification and clear rules"],
      [pct(share("post", "changed", ["alot", "little"])), "say they changed their opinion, at least a little"],
      [pct(share("post", "case", ["rita"])), "named Rita, the blind passenger, as the case that made them think most"]
    ];
    box.innerHTML = items.map(([v, l]) => `<div class="stat"><div class="value">${v}</div><div class="label">${l}</div></div>`).join("");
  }

  function quotes() {
    const box = document.getElementById("quotes");
    if (!box) return;
    // Answers left out because another quote already says the same thing (or says nothing).
    const REPEATED = [
      "Autoestradas e acidentes , devido a falhas no sistema", "Não sei.", "Acidentes e falhas técnicas",
      "Falhas na segurança", "1. Provaveis falhas técnicas nas caixas automáticas ou no sistema. 2. Não sei",
      "Falha no sistema de condução e falha nos circuitos.", "Falhas no sistema Mais acidentes",
      "um perigo", "Inovador mas não totalmente seguro, já que podem existir erros",
      "Invocador, no entanto o método precisa de estudo e preparação",
      "um automóvel com todas as programações necessárias para conduzir, que um ser humano deveria “ter”."
    ];
    // Our English translations of the answers shown (the originals stay in data/survey.js).
    const EN = {
      "Acidentes por falhas no sistema": "Accidents caused by system failures",
      "falta de controlo sobre o automóvel perigo ds enganos na construção": "lack of control over the car, danger of mistakes in how it is built",
      "Morte erros na programação ou do sistema": "Death, errors in the programming or in the system",
      "A segurança e confiança na tecnologia inovadora.": "Safety and trust in the innovative technology.",
      "A falha por parte de algum sensor ou algo do tipo.": "A failure of some sensor or something like that.",
      "Os principais riscos que associo aos veículos autónomos são as falhas tecnológicas e o desemprego.": "The main risks I associate with autonomous vehicles are technological failures and unemployment.",
      "Algum tipo de falha técnica da empresa fabricante ou erro associado a quem autorizou a circulação do veículo.": "Some kind of technical failure by the manufacturer, or an error by whoever authorised the vehicle on the road.",
      "As pessoas adormecerem ao volante, falhas de sistema e entre outros riscos que eles podem apresentar.": "People falling asleep at the wheel, system failures and other risks they may pose.",
      "Por em risco a segurança das pessoas no automóvel.": "Putting the safety of the people in the car at risk.",
      "Um risco e deve ser muito bem testado": "A risk, and it must be very well tested",
      "Um Perigo.": "A danger.",
      "Irregular e despensavel": "Irregular and unnecessary",
      "Um mais seguro carro.": "A safer car.",
      "Para mim, um veículo autónomo é uma inovação tecnológica que proporciona uma maior inclusão social.": "For me, an autonomous vehicle is a technological innovation that brings greater social inclusion.",
      "Inovador, mas pouco seguro se mal programado e o condutor estiver sem atenção ao que se passa ao seu redor.": "Innovative, but not very safe if badly programmed and the driver is not paying attention to what is happening around them.",
      "Para mim, um veículo autónomo é um sistema, onde o carro consegue conduzir por ele próprio, tendo o seu próprio modelo de pensamento.": "For me, an autonomous vehicle is a system where the car can drive by itself, with its own way of thinking.",
      "Inseguro e deve possuir kit de primeiros socorros ou algo parecido.": "Unsafe, and it should have a first-aid kit or something similar.",
      "Um perigo em algumas circunstâncias": "A danger in some circumstances",
      "Independente da intervenção humana, de acordo com o grau de autonomia que tiver.": "Independent of human intervention, depending on its level of autonomy."
    };
    const list = (wave, q) => answers(wave, q).map(s => String(s).trim())
      .filter(s => !REPEATED.includes(s) && !s.startsWith("Para mim, um veículo autónomo é um veículo capaz"))
      .map(s => `<li>“${(EN[s] || s).replace(/</g, "&lt;")}”</li>`).join("");
    box.innerHTML = `<div><h4>Before: the main risks they saw</h4><ul>${list("pre", "risks")}</ul></div>` +
                    `<div><h4>After: “For me, an autonomous vehicle is…”</h4><ul>${list("post", "sentence")}</ul></div>`;
  }

  document.getElementById("sample-banner").hidden = !S.SAMPLE;
  checkCodes();
  render();
  stats();
  quotes();
  // redraw when the window is resized enough to change a chart's width
  // (only then, so an open "Show as table" is not closed by every small resize)
  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const changed = [...document.querySelectorAll(".chart")].some(c => String(chartWidth(c)) !== c.dataset.w);
      if (changed) render();
    }, 150);
  });
})();
