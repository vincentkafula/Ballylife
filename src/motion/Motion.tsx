import { useLayoutEffect, useRef } from "react";
import { BrandLogo, brandLogoMask } from "../components/BrandLogo";

/** Headline that rises in word by word. Screen readers and search engines still get plain text. */
export function Words({ text, delay = 0 }: { text: string; delay?: number }) {
  return (
    <span className="bl-words" style={{ "--wd": `${delay}ms` } as React.CSSProperties}>
      {text.split(/\s+/).filter(Boolean).map((w, i) => (
        <span key={i}>{i > 0 && " "}<span className="bl-w" style={{ "--i": Math.min(i, 14) } as React.CSSProperties}>{w}</span></span>
      ))}
    </span>
  );
}

/** The logo exactly as supplied, with a glint of light passing over the gold. */
export function ShiningLogo({ className }: { className?: string }) {
  return (
    <span className="bl-logo" style={{ "--logo": `url("${brandLogoMask}")` } as React.CSSProperties}>
      <BrandLogo className={className} />
    </span>
  );
}

/** Gold bar that glides under the current item of a menu strip. */
export function NavIndicator({ watch }: { watch: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const bar = ref.current, strip = bar?.parentElement;
    if (!bar || !strip) return;
    const place = () => {
      const on = strip.querySelector<HTMLElement>("[aria-current]");
      bar.style.opacity = on ? "1" : "0";
      if (on) bar.style.transform = `translateX(${on.offsetLeft}px) scaleX(${on.offsetWidth / 100})`;
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(strip);
    void document.fonts?.ready.then(place);
    return () => ro.disconnect();
  }, [watch]);
  return <span ref={ref} className="bl-indicator" aria-hidden="true" />;
}

export function Splash() {
  return (
    <div className="bl-splash" role="status" aria-label="Loading Ballylife">
      <BrandLogo alt="" className="h-14 sm:h-16 w-auto" />
      <i />
    </div>
  );
}

/** Same shape as the product grid, so nothing jumps when products arrive. */
export function ProductGridSkeleton({ count = 12, className }: { count?: number; className: string }) {
  return (
    <div className={className} role="status" aria-label="Loading products">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="bg-white rounded-lg border border-gray-200/80 overflow-hidden">
          <div className="bl-skel aspect-square" style={{ borderRadius: 0 }} />
          <div className="p-3 space-y-2">
            <div className="bl-skel h-3" /><div className="bl-skel h-3 w-2/3" />
            <div className="bl-skel h-5 w-1/2" /><div className="bl-skel h-8 mt-3" />
          </div>
        </div>
      ))}
    </div>
  );
}
