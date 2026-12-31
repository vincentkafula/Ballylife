import type { CSSProperties } from "react";
import logo1x from "../imports/ballylife-logo-1x.png";
import logo2x from "../imports/ballylife-logo-2x.png";
import logo3x from "../imports/ballylife-logo-3x.png";

/** Used as a mask for the light glint in motion/Motion.tsx. */
export const brandLogoMask = logo2x;

/**
 * The Ballylife logo as a transparent PNG, so only the page's own background
 * shows behind it. Three pre-sized files (76/152/228 px tall: the wide all-gold
 * BallyLife wordmark, resized from the original artwork, its white-backed shadow made transparent) let the browser
 * pick the one matching the screen's pixel density instead of squeezing one
 * large image down to ~60px, which is what made it look soft and muddy on
 * ordinary desktop screens.
 */
export function BrandLogo({ className, style, alt = "Ballylife" }: { className?: string; style?: CSSProperties; alt?: string }) {
  return <img src={logo1x} srcSet={`${logo1x} 1x, ${logo2x} 2x, ${logo3x} 3x`} alt={alt} className={className} style={style} />;
}
