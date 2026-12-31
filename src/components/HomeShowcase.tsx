import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ArrowUp, ChevronRight, Crown, Store } from "lucide-react";
import { productPhotos } from "../services/productMedia";
import { formatZAR } from "../services/currencyStore";
import type { HomeDepartment } from "../services/marketplaceApi";
import { Words } from "../motion/Motion";

/**
 * The home page's shop window: department banners, photo grids and shelves.
 * Everything shown is a real product from the live catalogue -- no stock
 * photos, invented discounts or made-up ratings.
 */

type R = Record<string, unknown>;

/** Fine to sell, not for the front page. Same list as server/src/services/homePicks.ts (a test keeps them equal). */
export const NOT_ON_HOME = /\b(sex|sexy|sexual|erotic|adult toys?|intimate|vagin\w*|penis|masturbat\w*|vibrators?|nipples?|see[- ]through|probiotic gel|care gel|bleeding|h[ae]?emorrhoid\w*|lingerie|underwear|panties|bras?|thongs?|condoms?|lubricant|breast pump|enema|dentures?|catheter|(?:fe)?male (?:exercise|training|enhance\w*|delay)|vap(?:e|es|ing)|cigar\w*|cigarette\w*|hookah|bong|cbd|cannabis|hunting|waterfowl|(?:duck|goose|game) call|archery|(?:recurve|compound) bow|crossbow|arrow (?:nocks?|shafts?|rests?|tail)|slingshot|shooting equipment|spent casings?|ammo|ammunition|rifles?|pistols?|firearms?|airsoft|holsters?|gun (?:cleaning|holster|case|rack|safe|sling)|tactical|combat knife|pocket knife|dagger|machete|stun|taser|pepper spray)\b/i;

/** "Fashion - Clothing" -> "Fashion" */
export const departmentName = (name: string) => name.split(" - ")[0].trim();

/** Drops departments that would read the same ("Fashion" and "Fashion - Clothing"); the bigger one stays. */
export function distinctDepartments(list: HomeDepartment[]): HomeDepartment[] {
  const seen = new Set<string>();
  return list.filter(d => { const k = departmentName(d.name).toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; });
}

/** Groups already-loaded products into departments when the feed isn't available. */
export function departmentsFrom(products: R[]): HomeDepartment[] {
  const groups = new Map<string, HomeDepartment>();
  for (const p of products) {
    if (!productPhotos(p.images).length || NOT_ON_HOME.test(String(p.name)) || !p.categoryId) continue;
    const id = String(p.categoryId);
    if (!groups.has(id)) groups.set(id, { id, name: String(p.categoryName ?? ""), icon: "", productCount: 0, products: [] });
    groups.get(id)!.products.push(p);
  }
  return [...groups.values()].filter(d => d.name && d.products.length >= 4).sort((a, b) => b.products.length - a.products.length);
}

function Photo({ p, className = "", eager = false }: { p: R; className?: string; eager?: boolean }) {
  const [failed, setFailed] = useState(false);
  const src = productPhotos(p.images)[0];
  if (!src || failed) return <span className="absolute inset-0 bg-gray-100" />;
  return <img src={src} alt={String(p.name)} loading={eager ? "eager" : "lazy"} decoding="async" onError={() => setFailed(true)} className={`absolute inset-0 w-full h-full object-cover ${className}`} />;
}

// ── Hero ─────────────────────────────────────────────────────────────────────

const THEMES = [
  { bg: "linear-gradient(115deg,#0B3B23 0%,#17633D 48%,#2C9A63 100%)", glow: "rgba(240,200,120,0.38)" },
  { bg: "linear-gradient(115deg,#1A130B 0%,#4A3417 52%,#A87A2C 100%)", glow: "rgba(255,226,160,0.36)" },
  { bg: "linear-gradient(115deg,#0A1734 0%,#173B78 52%,#3D79C9 100%)", glow: "rgba(160,205,255,0.36)" },
  { bg: "linear-gradient(115deg,#360B1C 0%,#7A1D3D 52%,#C4537A 100%)", glow: "rgba(255,190,210,0.36)" },
  { bg: "linear-gradient(115deg,#06302F 0%,#0F6462 52%,#35A79F 100%)", glow: "rgba(190,255,240,0.32)" },
];

const HEADLINES: [RegExp, string][] = [
  [/fashion|cloth/i, "Fresh looks for every day"],
  [/jewel|watch/i, "The finishing touch"],
  [/beauty|health/i, "Look good, feel great"],
  [/pet/i, "Spoil your best friend"],
  [/sport|fitness/i, "Get up and move"],
  [/auto|vehicle|car/i, "Upgrade your drive"],
  [/baby|kid|toy/i, "Little ones, big smiles"],
  [/home|d[eé]cor|furnitur|kitchen|garden/i, "Make home feel like home"],
  [/audio|electronic|gaming|phone|computer|laptop|camera|tv/i, "Tech that works as hard as you"],
  [/bag|travel|luggage/i, "Pack it, carry it, go"],
  [/shoe|sneaker/i, "Step out in style"],
  [/office|school/i, "Everything for your desk"],
];

// Where each photo sits: [left %, top %, width %] on desktop, the same for
// phones and tablets (three photos), then tilt, layer and price-tag side.
const COLLAGE = [
  { lg: [33, 7, 34], sm: [16, 9, 68], tilt: -2, z: 3, tag: "50%" },
  { lg: [3, 10, 28], sm: [0, 55, 44], tilt: -6, z: 2, tag: "28%" },
  { lg: [69, 8, 27], sm: [55, 57, 43], tilt: 5, z: 4, tag: "72%" },
  { lg: [18, 49, 20], sm: null, tilt: 4, z: 5, tag: "50%" },
  { lg: [62, 50, 20], sm: null, tilt: -4, z: 5, tag: "50%" },
] as const;

export function HeroDepartment({ dept, theme, onOpen, onProduct }: { dept: HomeDepartment; theme: number; onOpen: () => void; onProduct: (p: R) => void }) {
  const t = THEMES[theme % THEMES.length];
  const name = departmentName(dept.name);
  const line = (n: number) => ({ "--n": n }) as CSSProperties;
  return (
    <div className="relative h-full overflow-hidden text-white" style={{ background: t.bg }}>
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true" style={{ background: `radial-gradient(46% 70% at 74% 42%, ${t.glow}, transparent 70%)` }} />
      <div className="relative h-full max-w-[1600px] mx-auto grid grid-cols-[1.05fr_1fr] lg:grid-cols-[0.85fr_1.15fr]">
        <div className="min-w-0 flex flex-col justify-center pl-12 lg:pl-20 pb-6 lg:pb-24">
          <span className="bl-line text-[10px] sm:text-xs font-bold uppercase tracking-[0.16em] text-[#F5D48A] mb-2 sm:mb-3">{name}</span>
          <h2 className="font-serif leading-[1.06] mb-3 sm:mb-4 text-balance" style={{ fontWeight: 700, fontSize: "clamp(24px,4.3vw,58px)" }}>
            <Words text={HEADLINES.find(([re]) => re.test(name))?.[1] ?? `Discover ${name}`} delay={260} />
          </h2>
          <p className="bl-line text-xs sm:text-base text-white/80 mb-4 sm:mb-6" style={line(4)}>
            {dept.productCount > 0 ? `${dept.productCount.toLocaleString()} products to choose from` : "Picked from our store"}
          </p>
          <span className="bl-line self-start" style={line(5)}>
            <button onClick={onOpen} data-magnetic="" className="bl-btn inline-flex items-center gap-1.5 bg-white text-[#14110D] text-xs sm:text-sm font-bold px-4 sm:px-7 py-2.5 sm:py-3 rounded-full whitespace-nowrap">
              Shop {name.length > 14 ? "now" : name} <ChevronRight className="w-4 h-4" />
            </button>
          </span>
        </div>
        <div className="relative min-w-0 mr-3 lg:mr-14 mb-4 lg:mb-14" data-parallax="0.08">
          {dept.products.slice(0, 5).map((p, i) => {
            const c = COLLAGE[i];
            const sm = c.sm ?? c.lg;
            return (
              <button key={String(p.id)} onClick={() => onProduct(p)} aria-label={String(p.name)}
                className={`bl-tile absolute bg-white rounded-lg lg:rounded-2xl p-1 lg:p-1.5 ${c.sm ? "" : "hidden lg:block"}`}
                style={{
                  "--l": `${c.lg[0]}%`, "--t": `${c.lg[1]}%`, "--w": `${c.lg[2]}%`, "--ls": `${sm[0]}%`, "--ts": `${sm[1]}%`, "--ws": `${sm[2]}%`,
                  zIndex: c.z, "--tilt": `${c.tilt}deg`, "--n": i,
                } as CSSProperties}>
                <span className="block relative aspect-square lg:aspect-[1/0.92] rounded-md lg:rounded-xl overflow-hidden bg-gray-100"><Photo p={p} eager /></span>
                <span style={{ left: c.tag }} className="absolute -translate-x-1/2 -bottom-2.5 bg-[#14110D] text-white text-[10px] lg:text-xs font-bold px-2 lg:px-3 py-0.5 rounded-full whitespace-nowrap">{formatZAR(Number(p.price))}</span>
              </button>
            );
          })}
        </div>
      </div>
      <div className="hidden lg:block absolute inset-x-0 bottom-0 h-28 pointer-events-none" aria-hidden="true" style={{ background: "linear-gradient(to bottom, transparent, #EEF0F2)" }} />
    </div>
  );
}

// ── Department cards: four photos each ────────────────────────────────────────

export function DepartmentCards({ departments, loading, onDepartment, onProduct, raised = false }: {
  departments: HomeDepartment[]; loading: boolean; onDepartment: (id: string) => void; onProduct: (p: R) => void; raised?: boolean;
}) {
  if (!departments.length && !loading) return null;
  const shell = `relative z-[2] grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4 mx-2.5 sm:mx-4 mb-3 sm:mb-4 ${raised ? "mt-3 lg:-mt-20" : ""}`;
  if (!departments.length) return (
    <div className={shell} role="status" aria-label="Loading departments">
      {[0, 1, 2, 3].map(i => (
        <div key={i} className="bg-white rounded-xl p-3 sm:p-5"><div className="bl-skel h-5 w-2/3 mb-4" />
          <div className="grid grid-cols-2 gap-2 sm:gap-3">{[0, 1, 2, 3].map(j => <div key={j} className="bl-skel aspect-square" />)}</div></div>
      ))}
    </div>
  );
  return (
    <div className={shell}>
      {departments.map(d => (
        <section key={d.id} data-reveal="card" className="bg-white rounded-xl p-3 sm:p-5 flex flex-col shadow-[0_1px_3px_rgba(20,17,13,0.08)]">
          <h3 className="text-[15px] sm:text-xl font-bold text-gray-900 leading-tight mb-2.5 sm:mb-4 truncate">{departmentName(d.name)}</h3>
          <div className="grid grid-cols-2 gap-2 sm:gap-x-4 sm:gap-y-3 flex-1">
            {d.products.slice(0, 4).map(p => (
              <button key={String(p.id)} onClick={() => onProduct(p)} className="group text-left min-w-0">
                <span className="bl-shot block relative aspect-square rounded-lg overflow-hidden bg-gray-100"><Photo p={p} /></span>
                <span className="hidden sm:block text-xs text-gray-700 truncate mt-1.5 group-hover:text-[#17633D]">{String(p.name)}</span>
              </button>
            ))}
          </div>
          <button onClick={() => onDepartment(d.id)} className="self-start mt-3 sm:mt-4 text-xs sm:text-sm font-semibold text-[#17633D] hover:underline">
            {d.productCount > 0 ? `See all ${d.productCount.toLocaleString()}` : "See all"}
          </button>
        </section>
      ))}
    </div>
  );
}

// ── Shelves ──────────────────────────────────────────────────────────────────

function SectionHead({ title, onMore }: { title: string; onMore?: () => void }) {
  return (
    <div className="flex items-baseline justify-between gap-3 mb-3 sm:mb-4">
      <h3 className="text-[17px] sm:text-xl font-bold text-gray-900 leading-tight">{title}</h3>
      {onMore && <button onClick={onMore} className="shrink-0 text-xs sm:text-sm font-semibold text-[#17633D] hover:underline">See more</button>}
    </div>
  );
}

function Scroller({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const go = (dir: 1 | -1) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.8, behavior: "smooth" });
  const arrow = "hidden sm:flex absolute top-[38%] -translate-y-1/2 z-10 w-10 h-16 rounded-md bg-white/95 shadow-md border border-gray-200 items-center justify-center text-gray-700 opacity-0 group-hover/shelf:opacity-100 focus-visible:opacity-100 transition-opacity hover:text-[#17633D]";
  return (
    <div className="relative group/shelf">
      <button onClick={() => go(-1)} aria-label="Scroll left" className={`${arrow} -left-1`}><ChevronRight className="w-5 h-5 rotate-180" /></button>
      <div ref={ref} className="flex gap-3 sm:gap-4 overflow-x-auto scrollbar-none snap-x">{children}</div>
      <button onClick={() => go(1)} aria-label="Scroll right" className={`${arrow} -right-1`}><ChevronRight className="w-5 h-5" /></button>
    </div>
  );
}

const PANEL = "bg-white rounded-xl mx-2.5 sm:mx-4 mb-3 sm:mb-4 p-3 sm:p-5 shadow-[0_1px_3px_rgba(20,17,13,0.08)]";

export function Shelf({ title, products, onProduct, onMore }: { title: string; products: R[]; onProduct: (p: R) => void; onMore?: () => void }) {
  if (products.length < 4) return null;
  return (
    <section className={PANEL} data-reveal="">
      <SectionHead title={title} onMore={onMore} />
      <Scroller>
        {products.map(p => {
          const was = p.compareAtPrice ? Number(p.compareAtPrice) : 0;
          const off = was > Number(p.price) ? Math.round((1 - Number(p.price) / was) * 100) : 0;
          return (
            <button key={String(p.id)} onClick={() => onProduct(p)} className="group snap-start shrink-0 w-[132px] sm:w-[190px] text-left">
              <span className="bl-shot block relative aspect-square rounded-lg overflow-hidden bg-gray-100"><Photo p={p} />
                {off > 0 && <span className="absolute top-2 left-2 bg-red-600 text-white text-[11px] font-bold px-1.5 py-0.5 rounded">-{off}%</span>}
              </span>
              <span className="flex items-baseline gap-1.5 mt-2">
                <span className="text-[15px] sm:text-lg font-bold text-gray-900">{formatZAR(Number(p.price))}</span>
                {off > 0 && <span className="text-xs text-gray-500 line-through">{formatZAR(was)}</span>}
              </span>
              <span className="text-xs sm:text-[13px] text-gray-600 leading-snug line-clamp-2 group-hover:text-[#17633D]">{String(p.name)}</span>
            </button>
          );
        })}
      </Scroller>
    </section>
  );
}

export function DepartmentCircles({ departments, onDepartment }: { departments: HomeDepartment[]; onDepartment: (id: string) => void }) {
  if (departments.length < 5) return null;
  return (
    <section className={PANEL} data-reveal="">
      <SectionHead title="Shop by department" />
      <Scroller>
        {departments.map(d => (
          <button key={d.id} onClick={() => onDepartment(d.id)} className="group snap-start shrink-0 w-[84px] sm:w-[124px] text-center">
            <span className="bl-shot block relative aspect-square rounded-full overflow-hidden bg-gray-100 ring-2 ring-[#F0E2C0] group-hover:ring-[#D4A54A] transition-shadow">
              <Photo p={d.products[Math.min(1, d.products.length - 1)]} />
            </span>
            <span className="block text-[11px] sm:text-sm font-semibold text-gray-800 leading-tight mt-2">{departmentName(d.name)}</span>
          </button>
        ))}
      </Scroller>
    </section>
  );
}

// ── Bars and banners ─────────────────────────────────────────────────────────

export function BenefitsBar({ items }: { items: { icon: ReactNode; label: string; sub: string }[] }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-3 bg-white rounded-xl mx-2.5 sm:mx-4 mb-3 sm:mb-4 px-3 sm:px-5 py-3 sm:py-4 shadow-[0_1px_3px_rgba(20,17,13,0.08)]" data-reveal="">
      {items.map((b, i) => (
        <div key={i} className={`flex items-center gap-2.5 min-w-0 ${i > 0 ? "lg:border-l lg:border-gray-200 lg:pl-6" : ""}`}>
          <span className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 bg-[#E9F5EE] text-[#17633D]">{b.icon}</span>
          <span className="min-w-0">
            <span className="block text-xs sm:text-sm font-bold text-gray-900 leading-tight">{b.label}</span>
            <span className="block text-[11px] sm:text-xs text-gray-500 leading-tight truncate">{b.sub}</span>
          </span>
        </div>
      ))}
    </div>
  );
}

export function DuoBanners({ onMore, onSell }: { onMore: () => void; onSell: () => void }) {
  const card = "relative overflow-hidden rounded-xl text-left p-5 sm:p-8 min-h-[150px] sm:min-h-[190px] flex flex-col justify-center";
  return (
    <div className="grid md:grid-cols-2 gap-3 sm:gap-4 mx-2.5 sm:mx-4 mb-3 sm:mb-4">
      <button onClick={onMore} data-reveal="left" data-pointer="" className={`bl-lift ${card} text-white`} style={{ background: "linear-gradient(120deg,#14110D,#3B2B12 60%,#8A6322)" }}>
        <span className="bl-spot" aria-hidden="true" />
        <Crown className="absolute -right-4 -bottom-8 w-44 h-44 text-[#F0C878] opacity-20" aria-hidden="true" />
        <span className="bl-goldtext self-start font-serif text-2xl sm:text-4xl font-bold leading-tight">BallylifeMORE</span>
        <span className="text-sm sm:text-base text-white/80 mt-2 max-w-sm">Our membership for regular shoppers. See the plans and what you get.</span>
        <span className="text-sm font-bold text-[#F5D48A] mt-4 inline-flex items-center gap-1">See the plans <ChevronRight className="w-4 h-4" /></span>
      </button>
      <button onClick={onSell} data-reveal="right" className={`bl-lift ${card} text-white`} style={{ background: "linear-gradient(120deg,#0B3B23,#17633D 60%,#2C9A63)" }}>
        <Store className="absolute -right-4 -bottom-8 w-44 h-44 text-white opacity-15" aria-hidden="true" />
        <span className="font-serif text-2xl sm:text-4xl font-bold leading-tight">Sell on Ballylife</span>
        <span className="text-sm sm:text-base text-white/80 mt-2 max-w-sm">Open your own store and reach shoppers across South Africa and beyond.</span>
        <span className="text-sm font-bold text-[#F5D48A] mt-4 inline-flex items-center gap-1">Start selling <ChevronRight className="w-4 h-4" /></span>
      </button>
    </div>
  );
}

export function BackToTop() {
  return (
    <button onClick={e => e.currentTarget.parentElement?.scrollTo({ top: 0, behavior: "smooth" })}
      className="w-full py-3.5 text-sm font-semibold text-white bg-[#211C16] hover:bg-[#3A3227] transition-colors inline-flex items-center justify-center gap-2">
      <ArrowUp className="w-4 h-4" /> Back to top
    </button>
  );
}
