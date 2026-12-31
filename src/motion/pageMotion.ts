/**
 * The site's motion language for the standalone pages (Contact, About, Terms,
 * Privacy, Returns...). Each is a complete HTML document shown in an iframe,
 * so it can't see styles/motion.css; this adds the same easing and effects to
 * the document itself. Page text, links, forms and scripts are untouched.
 *
 * Nothing depends on a page's class names: the script looks at the layout and
 * finds the pieces (cards, steps, table rows, list items) by itself, so a new
 * page is animated without extra work. With reduced motion it does nothing.
 */
const CSS = `
@media (prefers-reduced-motion: no-preference) {
  :root { --m-lux: cubic-bezier(.22,1,.36,1); --m-gold: #D4A54A; }
  html { scroll-behavior: smooth; }

  /* Entrances */
  .m-hide { opacity: 0; }
  .m-in { animation: m-rise .85s var(--m-lux) backwards; animation-delay: var(--md, 0ms); }
  .m-in.m-card { animation-name: m-card; }
  .m-in.m-head { animation-name: m-left; }
  .m-in.m-chip { animation-name: m-pop; animation-duration: .55s; }
  .m-in.m-wide { animation: m-wipe 1.1s cubic-bezier(.77,0,.18,1) backwards; animation-delay: var(--md, 0ms); }
  @keyframes m-rise { from { opacity: 0; translate: 0 26px; } }
  @keyframes m-card { from { opacity: 0; translate: 0 34px; scale: .95; } }
  @keyframes m-left { from { opacity: 0; translate: -30px 0; } }
  @keyframes m-pop { from { opacity: 0; scale: .6; } }
  @keyframes m-wipe { from { opacity: .2; clip-path: inset(0 100% 0 0); } to { opacity: 1; clip-path: inset(0 0 0 0); } }

  /* Hero: headline word by word, light drifting behind it, glow under the pointer */
  m-w { display: inline-block; animation: m-word .9s var(--m-lux) backwards; animation-delay: calc(140ms + var(--i) * 60ms); }
  @keyframes m-word { from { opacity: 0; transform: translateY(.75em) rotate(3deg); } }
  .m-hero { isolation: isolate; }
  .m-aurora, .m-spot { position: absolute; pointer-events: none; z-index: -1; }
  .m-aurora { inset: -35%; background:
      radial-gradient(30% 36% at 26% 40%, rgba(212,165,74,.34), transparent 70%),
      radial-gradient(34% 40% at 72% 62%, rgba(46,160,103,.34), transparent 70%);
    animation: m-aurora 16s ease-in-out infinite alternate; }
  @keyframes m-aurora { from { transform: translate3d(-7%,-4%,0); } to { transform: translate3d(8%,5%,0) scale(1.18); } }
  .m-spot { inset: 0; opacity: 0; transition: opacity .5s ease; background: radial-gradient(320px circle at var(--px,50%) var(--py,50%), rgba(255,226,160,.20), transparent 70%); }
  .m-hero:hover > .m-spot { opacity: 1; }
  .m-paused * , .m-paused { animation-play-state: paused; }

  /* Reading progress */
  .m-progress { position: fixed; left: 0; top: 0; right: 0; height: 3px; z-index: 60; pointer-events: none; transform: scaleX(0); transform-origin: left; background: linear-gradient(90deg, #B8862E, #F0C878); }

  /* Line icons draw themselves; solid ones turn into place */
  .m-hide .m-stroke { stroke-dashoffset: 1; }
  .m-stroke { stroke-dasharray: 1; }
  .m-in .m-stroke { animation: m-draw 1.2s cubic-bezier(.6,0,.2,1) backwards; animation-delay: calc(var(--md, 0ms) + 260ms); }
  @keyframes m-draw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
  .m-in .m-solid { animation: m-turn .8s var(--m-lux) backwards; animation-delay: calc(var(--md, 0ms) + 200ms); }
  @keyframes m-turn { from { opacity: 0; scale: .4; rotate: -40deg; } }

  /* Vertical guide lines grow downwards with the list beside them */
  .m-line::before { transform-origin: top; animation: m-grow 1.4s cubic-bezier(.6,0,.2,1) backwards; }
  @keyframes m-grow { from { transform: scaleY(0); } }

  /* Side index */
  .m-toc { animation: m-left .6s var(--m-lux) backwards; animation-delay: calc(300ms + var(--i) * 35ms); }
  .m-on { color: var(--amber, var(--pine, #17633D)) !important; border-color: var(--gold, var(--m-gold)) !important; }

  details[open] > *:not(summary) { animation: m-rise .45s var(--m-lux) backwards; }

  /* Contact: map pin drops in, office window opens softly */
  .bl-pin { position: relative; width: fit-content; }
  .m-in.bl-pin svg, .m-in .bl-pin svg { animation: m-drop 1s .25s cubic-bezier(.3,1.5,.5,1) backwards; }
  @keyframes m-drop { from { opacity: 0; translate: 0 -46px; } }
  .m-in.bl-pin::after, .m-in .bl-pin::after { content: ""; position: absolute; left: 50%; bottom: -2px; width: 26px; height: 9px; margin-left: -13px; border-radius: 50%; border: 2px solid var(--bl-orange, #f5821f); animation: m-ring 2.4s 1s ease-out infinite backwards; }
  @keyframes m-ring { from { opacity: .9; transform: scale(.3); } to { opacity: 0; transform: scale(2); } }
  .bl-open { animation: m-fade .25s ease backwards; }
  .bl-open .bl-modal { animation: m-card .5s var(--m-lux) backwards; }
  .bl-open .bl-modal-body > * { animation: m-rise .5s var(--m-lux) backwards; animation-delay: calc(120ms + var(--n, 0) * 60ms); }
  .bl-open .bl-modal-body > :nth-child(2) { --n: 1; } .bl-open .bl-modal-body > :nth-child(3) { --n: 2; } .bl-open .bl-modal-body > :nth-child(n+4) { --n: 3; }
  .bl-city-tag { animation: m-pop .45s .28s var(--m-lux) backwards; }
  .bl-soon-badge::before { animation: m-blink 1.4s ease-in-out infinite alternate; }
  @keyframes m-blink { to { opacity: .25; } }
  @keyframes m-fade { from { opacity: 0; } }

  /* Pointer: cards lift and tilt, buttons catch the light */
  @media (hover: hover) and (pointer: fine) {
    .m-lift { transition: transform .38s var(--m-lux), box-shadow .38s var(--m-lux); }
    .m-lift:hover { transform: perspective(900px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg)) translateY(-4px); box-shadow: 0 20px 36px -22px rgba(20,17,13,.45), 0 0 0 1px rgba(212,165,74,.45); }
    .bl-icon-badge { transition: scale .5s var(--m-lux), rotate .5s var(--m-lux); }
    .m-in:hover .bl-icon-badge { scale: 1.12; rotate: -8deg; }
    .m-btn svg, .bl-social a { transition: transform .4s var(--m-lux), background .15s ease, border-color .15s ease; }
    .m-btn:hover svg { transform: translateX(4px); }
    .bl-social a:hover { transform: translateY(-3px) rotate(-6deg); }
    .bl-modal-close { transition: rotate .4s var(--m-lux); }
    .bl-modal-close:hover { rotate: 90deg; }
  }
  .m-btn { position: relative; overflow: hidden; transition: scale .2s var(--m-lux), box-shadow .4s var(--m-lux); }
  .m-btn::after { content: ""; position: absolute; inset: 0; pointer-events: none; transform: translateX(-110%); background: linear-gradient(105deg, transparent 35%, rgba(255,255,255,.4) 50%, transparent 65%); }
  .m-btn:hover::after { transform: translateX(110%); transition: transform .75s var(--m-lux); }
  .m-btn:active { scale: .96; }

  @media (hover: none), (max-width: 640px) {
    .m-aurora { animation: none; }
    @keyframes m-left { from { opacity: 0; translate: 0 16px; } }
    @keyframes m-card { from { opacity: 0; translate: 0 20px; } }
  }
  @media print { .m-hide { opacity: 1; } .m-progress, .m-aurora { display: none; } }
}`;

/**
 * In an srcdoc iframe "#section" resolves against the parent's address, so a
 * plain click loads the whole shop inside the page. Scroll there instead.
 */
function pageLinks() {
  document.addEventListener("click", ev => {
    const a = ev.target instanceof Element ? ev.target.closest('a[href^="#"]') : null;
    if (!a || ev.metaKey || ev.ctrlKey) return;
    ev.preventDefault();
    if (a.getAttribute("data-open") === "contact") { parent.postMessage("ballylife:contact", "*"); return; }
    const id = decodeURIComponent((a.getAttribute("href") ?? "").slice(1));
    const target = id ? document.getElementById(id) : null;
    if (!target) return;
    target.scrollIntoView();
    if (!target.hasAttribute("tabindex")) { target.tabIndex = -1; target.style.outline = "none"; }
    target.focus({ preventScroll: true }); // keyboard users carry on from there
  });
}

/** Runs inside the page's own document; must not use anything from outside it. */
function pageMotion() {
  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const all = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => Array.from(root.querySelectorAll<T>(sel));

  // ── Hero ──
  const hero = document.querySelector<HTMLElement>(".hero, .bl-hero");
  const inner = document.querySelector<HTMLElement>(".hero-inner, .bl-hero-inner");
  if (hero && inner) {
    hero.classList.add("m-hero");
    ["m-spot", "m-aurora"].forEach(c => { const d = document.createElement("div"); d.className = c; d.setAttribute("aria-hidden", "true"); hero.prepend(d); });
    const title = hero.querySelector("h1");
    if (title) {
      // Its own element name, so page rules like "h1 span" don't catch the words.
      const texts: Text[] = [];
      const walk = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
      while (walk.nextNode()) texts.push(walk.currentNode as Text);
      let i = 0;
      texts.forEach(t => {
        const out = document.createDocumentFragment();
        t.data.split(/(\s+)/).forEach(part => {
          if (!part.trim()) { out.append(part); return; }
          const w = document.createElement("m-w"); w.style.setProperty("--i", String(i++)); w.textContent = part; out.append(w);
        });
        t.replaceWith(out);
      });
    }
    const rest: Element[] = [];
    Array.from(inner.children).forEach(el => {
      if (el === title) return;
      if (title && el.contains(title)) rest.push(...Array.from(el.children).filter(c => c !== title));
      else if (/stats|pillars|strip|meta/.test(el.className)) rest.push(...Array.from(el.children));
      else rest.push(el);
    });
    rest.push(...all(".bl-hero-tag"));
    rest.forEach((el, n) => { (el as HTMLElement).style.setProperty("--md", `${Math.min(n, 9) * 90 + (n ? 260 : 80)}ms`); el.classList.add("m-in"); });
    all(".num", hero).forEach(count);
    new IntersectionObserver(es => hero.classList.toggle("m-paused", !es[0].isIntersecting)).observe(hero);
  }
  function count(el: HTMLElement) {
    const node = el.firstChild as Text | null;
    const m = el.childNodes.length === 1 && node?.nodeType === 3 && /^\s*(\d{1,5})(%|x|yr|d|\+)?\s*$/.exec(node.data);
    if (!m || !node || +m[1] < 2) return;
    const end = +m[1], full = node.data; let t0 = 0;
    requestAnimationFrame(function step(t) {
      t0 = t0 || t; const p = Math.min((t - t0) / 1300, 1);
      node.data = p < 1 ? Math.round(end * (1 - Math.pow(1 - p, 4))) + (m[2] || "") : full;
      if (p < 1) requestAnimationFrame(step);
    });
  }

  // ── Find the pieces below the hero. Measure everything first, then change classes. ──
  type Unit = { el: HTMLElement; kind: string; lift: boolean };
  const units: Unit[] = [];
  // A card: has its own surface or a border all round, and isn't a full-width band.
  const painted = (c: CSSStyleDeclaration, r: DOMRect) =>
    (parseFloat(c.borderTopLeftRadius) > 0 || (r.width < 860 && r.width < innerWidth * 0.97))
    && (c.backgroundColor !== "rgba(0, 0, 0, 0)" || c.backgroundImage !== "none" || (parseFloat(c.borderTopWidth) > 0 && parseFloat(c.borderLeftWidth) > 0 && parseFloat(c.borderRightWidth) > 0));
  const collect = (el: HTMLElement, depth: number) => {
    if (/^(SCRIPT|STYLE|BR|HR)$/.test(el.tagName)) return;
    const c = getComputedStyle(el), r = el.getBoundingClientRect();
    if (c.display === "none" || c.display === "contents" || c.position === "fixed" || c.position === "sticky" || c.position === "absolute" || !r.height) return;
    const kids = Array.from(el.children) as HTMLElement[];
    const card = painted(c, r);
    const add = (kind: string) => { units.push({ el, kind, lift: card && r.width < 620 && r.height < 420 && r.height > 56 }); };
    const words = Array.from(el.childNodes).some(n => n.nodeType === 3 && (n as Text).data.trim());
    const same = kids.length >= 3 && kids.every(k => k.tagName === kids[0].tagName);
    if (/^H[1-4]$/.test(el.tagName) || /head$/.test(el.className)) return add("m-head");
    if (/quote/.test(el.className)) return add("m-wide");
    if (el.tagName === "TABLE") { units.push({ el, kind: "", lift: false }); all("tbody tr", el).slice(0, 14).forEach(tr => units.push({ el: tr, kind: "m-head", lift: false })); return; }
    if (/^(UL|OL)$/.test(el.tagName) && kids.length > 14) return add("");
    if (/^(P|A|SPAN|BUTTON|IFRAME|FORM|IMG|SVG|DETAILS|LI|LABEL|TR)$/i.test(el.tagName) || words || !kids.length || depth > 5)
      return add(card && r.height < 56 ? "m-chip" : card ? "m-card" : "");
    // A box around rows: the box, then its rows.
    if (card) { add("m-card"); if (same && r.height > 160) kids.forEach(k => units.push({ el: k, kind: "", lift: false })); return; }
    // An icon beside its text is one piece.
    if (c.display.includes("flex") && !c.flexDirection.startsWith("column") && kids.length <= 3 && r.height < 170) return add("");
    kids.forEach(k => collect(k, depth + 1));
  };
  const heroBox = hero?.closest("header") ?? hero;
  Array.from(document.body.children).forEach(top => (function enter(el: Element, depth: number) {
    // Wrappers that contain or are the hero, top bar and side index are left alone.
    if (el === heroBox || /^(SCRIPT|STYLE)$/.test(el.tagName) || el.matches(".topbar, .rail, .index-rail, .progress-rail, .bl-modal-overlay")) return;
    if (el.contains(heroBox) || el.querySelector(".rail, .index-rail") || /^(MAIN|SECTION|FOOTER)$/.test(el.tagName) || depth === 0) Array.from(el.children).forEach(k => enter(k, depth + 1));
    else collect(el as HTMLElement, 0);
  })(top, 0));

  const lines = all(".timeline, .bl-info-col");
  const show = (el: HTMLElement, i: number) => { el.style.setProperty("--md", `${Math.min(i, 8) * 70}ms`); el.classList.remove("m-hide"); el.classList.add("m-in"); };
  const seen = new IntersectionObserver(es => {
    es.filter(e => e.isIntersecting)
      .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left)
      .forEach((e, i) => { seen.unobserve(e.target); if (lines.includes(e.target as HTMLElement)) e.target.classList.add("m-line"); else show(e.target as HTMLElement, i); });
  }, { rootMargin: "0px 0px -4% 0px" });
  units.forEach(({ el, kind, lift }) => {
    if (el.classList.contains("m-hide")) return;
    if (kind) el.classList.add(kind);
    if (lift) el.classList.add("m-lift");
    el.classList.add("m-hide");
    seen.observe(el);
  });
  lines.forEach(el => seen.observe(el));

  // ── Icons ──
  all<SVGElement>("svg").forEach(svg => {
    if (svg.closest(".m-btn, a, button, .bl-modal, .bl-pin")) return;
    if (svg.getAttribute("fill") === "none" && svg.getAttribute("stroke"))
      svg.querySelectorAll("path, circle, rect, line, polyline").forEach(p => { p.setAttribute("pathLength", "1"); p.classList.add("m-stroke"); });
    else svg.classList.add("m-solid");
  });
  all("a[class*=btn], button:not([class*=close]), .help-link").forEach(b => { if (getComputedStyle(b).position === "static") b.classList.add("m-btn"); });

  // ── Side index: arrives link by link; pages without their own "you are here" get one. ──
  const toc = all<HTMLAnchorElement>(".rail a, .index-rail a");
  toc.forEach((a, i) => { a.classList.add("m-toc"); a.style.setProperty("--i", String(Math.min(i, 20))); });
  if (toc.length && ![...document.scripts].some(s => /setActive/.test(s.text) && !/pageMotion|m-toc/.test(s.text))) {
    const spy = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) toc.forEach(a => a.classList.toggle("m-on", a.getAttribute("href") === `#${e.target.id}`));
    }), { rootMargin: "-35% 0px -55% 0px" });
    all("main section[id], main [id]").filter(s => toc.some(a => a.getAttribute("href") === `#${s.id}`)).forEach(s => spy.observe(s));
  }

  // ── Scroll: reading progress, hero easing away ──
  const bar = document.querySelector(".progress-rail") ? null : document.body.appendChild(Object.assign(document.createElement("div"), { className: "m-progress" }));
  bar?.setAttribute("aria-hidden", "true");
  let frame = 0;
  addEventListener("scroll", () => {
    frame ||= requestAnimationFrame(() => {
      frame = 0;
      const d = document.documentElement, y = d.scrollTop, max = d.scrollHeight - d.clientHeight;
      if (bar) bar.style.transform = `scaleX(${max > 0 ? (y / max).toFixed(4) : 0})`;
      if (hero && inner && y < hero.offsetHeight + 80) {
        inner.style.transform = y ? `translate3d(0,${(y * 0.22).toFixed(1)}px,0)` : "";
        inner.style.opacity = y ? String(Math.max(0.25, 1 - y / (hero.offsetHeight * 1.1))) : "";
      }
    });
  }, { passive: true });

  // ── Pointer: tilt and hero glow ──
  if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
    let pf = 0;
    addEventListener("pointermove", ev => {
      pf ||= requestAnimationFrame(() => {
        pf = 0;
        const el = ev.target instanceof Element ? ev.target.closest<HTMLElement>(".m-lift, .m-hero") : null;
        if (!el) return;
        const r = el.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
        el.style.setProperty("--px", `${(x * 100).toFixed(1)}%`); el.style.setProperty("--py", `${(y * 100).toFixed(1)}%`);
        el.style.setProperty("--rx", `${((0.5 - y) * 5).toFixed(2)}deg`); el.style.setProperty("--ry", `${((x - 0.5) * 6).toFixed(2)}deg`);
      });
    }, { passive: true });
  }
}

export function withPageMotion(html: string): string {
  const add = `<style>.addr { overflow-wrap: anywhere; }${CSS}</style><script>(${pageLinks.toString()})();(${pageMotion.toString()})();</script>`;
  const at = html.lastIndexOf("</body>");
  return at === -1 ? html + add : html.slice(0, at) + add + html.slice(at);
}
