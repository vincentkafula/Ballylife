/**
 * Ballylife motion engine: ~3 KB, no libraries. One set of delegated listeners
 * drives the whole site, so components only add attributes:
 *
 *   data-reveal="" | card | left | right | curtain   enter once, on scroll
 *   data-pointer                                     --px/--py follow the pointer
 *   data-tilt                                        + --rx/--ry for 3D tilt
 *   data-magnetic                                    button leans to the pointer
 *   data-loop                                        pause loops while off-screen
 *   data-parallax="0.2"                              drift against the scroll
 *
 * Styles live in styles/motion.css. Nothing runs for visitors who prefer
 * reduced motion, and pointer effects only run with a real mouse.
 */

const reduceQuery = typeof window !== "undefined" ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
const fineQuery = typeof window !== "undefined" ? window.matchMedia("(hover: hover) and (pointer: fine)") : null;

export const motionOK = () => !reduceQuery?.matches;

let started = false;

export function initMotion() {
  if (started || typeof window === "undefined" || !("IntersectionObserver" in window)) return;
  started = true;
  const root = document.documentElement;
  const apply = () => root.classList.toggle("motion", motionOK());
  apply();
  reduceQuery?.addEventListener("change", apply);

  // ── Reveals: elements arriving together are staggered in reading order ──
  const reveals = new IntersectionObserver(entries => {
    const arriving = entries.filter(e => e.isIntersecting)
      .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left);
    arriving.forEach((e, i) => {
      const el = e.target as HTMLElement;
      el.style.setProperty("--d", `${Math.min(i, 6) * 40}ms`);
      el.dataset.shown = "";
      reveals.unobserve(el);
    });
    // Start a little before an element is on screen, so fast scrolling never
    // meets blank space (scrollMargin covers nested scroll containers; browsers
    // without it simply start at the edge).
  }, { rootMargin: "0px 0px 260px 0px", scrollMargin: "0px 0px 260px 0px" } as IntersectionObserverInit);
  const loops = new IntersectionObserver(entries => {
    for (const e of entries) (e.target as HTMLElement).dataset.loop = e.isIntersecting ? "on" : "off";
  });
  const adopt = (node: Element) => {
    const each = (sel: string, fn: (el: Element) => void) => { if (node.matches(sel)) fn(node); node.querySelectorAll(sel).forEach(fn); };
    each("[data-reveal]:not([data-shown])", el => reveals.observe(el));
    each("[data-loop]", el => loops.observe(el));
  };
  adopt(document.body);
  new MutationObserver(records => {
    for (const r of records) {
      r.addedNodes.forEach(n => { if (n instanceof Element) adopt(n); });
      r.removedNodes.forEach(n => {
        if (!(n instanceof Element) || n.isConnected) return;
        if (n.matches("[data-reveal]")) reveals.unobserve(n);
        n.querySelectorAll("[data-reveal]").forEach(el => reveals.unobserve(el));
        n.querySelectorAll("[data-loop]").forEach(el => loops.unobserve(el));
      });
    }
  }).observe(document.body, { childList: true, subtree: true });

  // ── Parallax: pages scroll inside their own container, so listen in capture ──
  let scrollFrame = 0;
  document.addEventListener("scroll", ev => {
    if (scrollFrame || !motionOK()) return;
    const box = ev.target instanceof Element ? ev.target : document.scrollingElement;
    scrollFrame = requestAnimationFrame(() => {
      scrollFrame = 0;
      box?.querySelectorAll<HTMLElement>("[data-parallax]").forEach(el => {
        const y = Math.min(box.scrollTop, 700);
        el.style.transform = y ? `translate3d(0, ${(y * Number(el.dataset.parallax)).toFixed(1)}px, 0)` : "";
      });
    });
  }, { capture: true, passive: true });

  // ── Pointer: tilt, highlight, magnetic buttons ──
  let pointerFrame = 0;
  let last: PointerEvent | null = null;
  let magnet: HTMLElement | null = null;
  const release = () => { magnet?.style.removeProperty("--mx"); magnet?.style.removeProperty("--my"); magnet = null; };
  document.addEventListener("pointermove", ev => {
    if (!fineQuery?.matches || !motionOK()) return;
    last = ev;
    if (pointerFrame) return;
    pointerFrame = requestAnimationFrame(() => {
      pointerFrame = 0;
      const target = last?.target;
      if (!last || !(target instanceof Element)) return;
      const area = target.closest<HTMLElement>("[data-tilt], [data-pointer]");
      if (area) {
        const r = area.getBoundingClientRect();
        const x = (last.clientX - r.left) / r.width, y = (last.clientY - r.top) / r.height;
        area.style.setProperty("--px", `${(x * 100).toFixed(1)}%`);
        area.style.setProperty("--py", `${(y * 100).toFixed(1)}%`);
        if (area.dataset.tilt !== undefined) {
          area.style.setProperty("--rx", `${((0.5 - y) * 5).toFixed(2)}deg`);
          area.style.setProperty("--ry", `${((x - 0.5) * 6).toFixed(2)}deg`);
        }
      }
      const btn = target.closest<HTMLElement>("[data-magnetic]");
      if (btn !== magnet) release();
      if (btn) {
        magnet = btn;
        const r = btn.getBoundingClientRect();
        btn.style.setProperty("--mx", `${((last.clientX - r.left - r.width / 2) * 0.12).toFixed(1)}px`);
        btn.style.setProperty("--my", `${((last.clientY - r.top - r.height / 2) * 0.22).toFixed(1)}px`);
      }
    });
  }, { passive: true });
  document.addEventListener("pointerleave", release);

  // Remember the photo nearest to the last press, for flyToCart().
  document.addEventListener("click", ev => {
    const el = ev.target instanceof Element ? ev.target.closest("[data-product]") : null;
    const img = el?.querySelector<HTMLImageElement>("img");
    pressed = img ? { src: img.currentSrc || img.src, rect: img.getBoundingClientRect(), at: Date.now() } : null;
  }, { capture: true });
}

let pressed: { src: string; rect: DOMRect; at: number } | null = null;

/** After an item really was added: its photo arcs into the cart icon. */
export function flyToCart() {
  const cart = document.querySelector("[data-cart]");
  const from = pressed;
  pressed = null;
  if (!cart || !from || !motionOK() || Date.now() - from.at > 6000) return;
  const to = cart.getBoundingClientRect();
  const size = Math.min(from.rect.width, from.rect.height, 180);
  const img = document.createElement("img");
  img.src = from.src; img.alt = ""; img.className = "bl-fly"; img.setAttribute("aria-hidden", "true");
  const x0 = from.rect.left + (from.rect.width - size) / 2, y0 = from.rect.top + (from.rect.height - size) / 2;
  Object.assign(img.style, { left: `${x0}px`, top: `${y0}px`, width: `${size}px`, height: `${size}px` });
  document.body.appendChild(img);
  const dx = to.left + to.width / 2 - (x0 + size / 2), dy = to.top + to.height / 2 - (y0 + size / 2);
  img.animate([
    { transform: "none", opacity: 1 },
    { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 70}px) scale(0.6) rotate(-6deg)`, opacity: 1, offset: 0.5 },
    { transform: `translate(${dx}px, ${dy}px) scale(0.08) rotate(8deg)`, opacity: 0.3 },
  ], { duration: 850, easing: "cubic-bezier(0.5, 0, 0.2, 1)" }).finished.finally(() => img.remove());
}

/**
 * The same motion language for the standalone pages (About, Contact, Terms...),
 * which render inside their own iframe documents. Appended to their HTML;
 * their content and scripts are untouched.
 */
export function withPageMotion(html: string): string {
  const css = `<style>
@media (prefers-reduced-motion: no-preference) {
  .m-hide { opacity: 0; }
  .m-in { animation: m-rise .9s cubic-bezier(.22,1,.36,1) backwards; animation-delay: var(--md, 0ms); }
  @keyframes m-rise { from { opacity: 0; translate: 0 24px; } }
  html { scroll-behavior: smooth; }
}
</style>`;
  const js = `<script>(function(){
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var all = function(s){ return Array.prototype.slice.call(document.querySelectorAll(s)); };
  function count(el){
    var node = el.firstChild, m = el.childNodes.length === 1 && node.nodeType === 3 && /^\\s*(\\d{1,5})(%|x|yr|d|\\+)?\\s*$/.exec(node.data);
    if (!m || +m[1] < 2) return;
    var end = +m[1], full = node.data, t0 = 0;
    requestAnimationFrame(function step(t){
      t0 = t0 || t; var p = Math.min((t - t0) / 1300, 1);
      node.data = p < 1 ? Math.round(end * (1 - Math.pow(1 - p, 4))) + (m[2] || '') : full;
      if (p < 1) requestAnimationFrame(step);
    });
  }
  // Hero: its own lines arrive one after another. Below: each block as it is reached.
  var hero = document.querySelector('.hero-inner');
  if (hero) Array.prototype.forEach.call(hero.children, function(el, i){ el.style.setProperty('--md', 120 + i * 110 + 'ms'); el.classList.add('m-in'); });
  all('.hero .num').forEach(count);
  var io = new IntersectionObserver(function(es){
    es.filter(function(e){ return e.isIntersecting; }).forEach(function(e, i){
      e.target.style.setProperty('--md', Math.min(i, 6) * 70 + 'ms');
      e.target.classList.remove('m-hide'); e.target.classList.add('m-in'); io.unobserve(e.target);
    });
  });
  all('main section > *, .page section > *, .content section > *').forEach(function(el){
    if (/^(SCRIPT|STYLE)$/.test(el.tagName) || getComputedStyle(el).position !== 'static' && getComputedStyle(el).position !== 'relative') return;
    if (el.getBoundingClientRect().top < innerHeight) return;
    el.classList.add('m-hide'); io.observe(el);
  });
})();</script>`;
  const at = html.lastIndexOf("</body>");
  return at === -1 ? html + css + js : html.slice(0, at) + css + js + html.slice(at);
}
