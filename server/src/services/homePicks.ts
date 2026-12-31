/**
 * Chooses what the home page shows. The catalogue is filled by supplier syncs,
 * so "latest first" puts whatever arrived a minute ago in the shop window:
 * bra straps under "Fresh looks", embroidery kits under Pets. Here a product
 * has to (1) be fit for a front page, (2) actually be what its department
 * sells, and then the picks are spread over different kinds of product.
 * Nothing here hides a product from the shop itself.
 */
export interface Candidate {
  id: string; name: string; categoryId: string; price: number; compareAt: number | null;
  featured: boolean; sold: number; createdAt: number; photo: string;
}
export interface Department { id: string; name: string }

/** Fine to sell, not for the shop window: adult, intimate, medical, smoking, weapons and hunting. Keep in step with src/components/HomeShowcase.tsx. */
export const NOT_ON_HOME = /\b(sex|sexy|sexual|erotic|adult toys?|intimate|vagin\w*|penis|masturbat\w*|vibrators?|nipples?|see[- ]through|probiotic gel|care gel|bleeding|h[ae]?emorrhoid\w*|lingerie|underwear|panties|bras?|thongs?|condoms?|lubricant|breast pump|enema|dentures?|catheter|(?:fe)?male (?:exercise|training|enhance\w*|delay)|vap(?:e|es|ing)|cigar\w*|cigarette\w*|hookah|bong|cbd|cannabis|hunting|waterfowl|(?:duck|goose|game) call|archery|(?:recurve|compound) bow|crossbow|arrow (?:nocks?|shafts?|rests?|tail)|slingshot|shooting equipment|spent casings?|ammo|ammunition|rifles?|pistols?|firearms?|airsoft|holsters?|gun (?:cleaning|holster|case|rack|safe|sling)|tactical|combat knife|pocket knife|dagger|machete|stun|taser|pepper spray)\b/i;

/** Supplier codes and run-together names ("PetGroomingGloveDoubleSidedDesheddingBru"). */
const badName = (name: string) => name.trim().length < 8 || /[A-Za-z0-9]{22,}/.test(name) || /[\u3400-\u9fff]/.test(name);

const PET = /\b(pets?|dogs?|cats?|pupp(?:y|ies)|kittens?|kitty|birds?|parrots?|rabbits?|hamsters?|aquariums?|fish tanks?|reptiles?|litter|four-legged|whippets?|greyhounds?|bulldogs?|poodles?|chihuahuas?|dachshunds?|corgis?|sphynx)\b/i;
const CRAFT = /\b(embroidery|cross[- ]stitch|diamond painting|oil painting|paint by numbers|sewing|needles?|knitting|crochet|material (?:package|pack|kit))\b/i;

/** Named after the thing, but only a part, a prop or something shaped like it. */
const NOT_THE_THING = /\b(doormats?|door mats?|retriever|picker|replacement|spare parts?|accessory|cosplay|halloween|props?|wig (?:model|stand|holder)|holder bracket|[a-z]+-shaped (?:doormat|rug|carpet))\b/i;

/** [kind, words that name it, 1 = worth leading with / 2 = fine further along] */
type Kind = [string, RegExp, 1 | 2];
interface Rule { match: RegExp; kinds: Kind[]; needs?: RegExp; not?: RegExp }
const w = (words: string) => new RegExp(`\\b(?:${words})\\b`, "gi");

const RULES: Rule[] = [
  { match: /fashion|cloth/i, not: PET, kinds: [
    ["dress", w("dress(?:es)?|gowns?|jumpsuits?"), 1], ["coat", w("coats?|jackets?|blazers?|overcoats?|parkas?|windbreakers?|cardigans?|vests?"), 1],
    ["top", w("t-?shirts?|shirts?|blouses?|tops?|tees?|polos?"), 1], ["knit", w("sweaters?|hoodies?|sweatshirts?|jumpers?|pullovers?"), 1],
    ["bottoms", w("pants|trousers|jeans|skirts?|shorts|leggings|joggers"), 1], ["set", w("suits?|two[- ]piece sets?|tracksuits?|outfits?"), 1],
    ["extras", w("belts?|scarf|scarves|hats?|caps?|beanies?|gloves|socks|ties|sunglasses|shawls?"), 2] ] },
  { match: /\bpet/i, not: CRAFT, needs: PET, kinds: [
    ["bed", w("beds?|houses?|kennels?|sofas?|mats?|blankets?|hammocks?|tents?|nests?"), 1], ["toy", w("toys?|balls?|teasers?|chew|scratch\\w*|swings?|tunnels?"), 1],
    ["feeding", w("bowls?|feeders?|fountains?|dispensers?|water bottles?|drinking cups?"), 1], ["walking", w("leash(?:es)?|harness(?:es)?|collars?|leads?|carriers?|backpacks?|bags?|strollers?"), 1],
    ["clothes", w("clothes|costumes?|sweaters?|coats?|raincoats?|outfits?|hoodies?"), 1], ["grooming", w("brush(?:es)?|combs?|clippers?|grooming|gloves?|shampoo"), 2] ] },
  { match: /jewel|watch/i, not: PET, kinds: [
    ["ring", w("rings?"), 1], ["necklace", w("necklaces?|pendants?|chokers?"), 1], ["earrings", w("earrings?|ear studs?|ear cuffs?"), 1],
    ["bracelet", w("bracelets?|bangles?|anklets?"), 1], ["watch", w("watch(?:es)?|smartwatch(?:es)?"), 1], ["extras", w("brooch(?:es)?|jewelry sets?|jewellery sets?|jewelry box(?:es)?"), 2] ] },
  { match: /sport|fitness/i, not: PET, kinds: [
    ["training", w("dumbbells?|kettlebells?|resistance bands?|pull[- ]?up bars?|push[- ]?up boards?|abdominal wheels?|ab rollers?|jump ropes?|skipping ropes?|boxing gloves|treadmills?|fitness gloves|grip strength bands?|hand grips?|trampolines?"), 1],
    ["yoga", w("yoga (?:mats?|balls?|blocks?|wheels?|pants)|pilates \\w+"), 1], ["ball", w("basketballs?|footballs?|soccer balls?|volleyballs?|tennis rackets?|rackets?|paddles?|golf \\w+"), 1],
    ["cycling", w("cycling \\w+|bicycles?|bikes?|bike lights?|helmets?"), 1], ["camping", w("tents?|sleeping bags?|camping \\w+|folding (?:stools?|chairs?)|hiking \\w+|trekking poles?|coolers?"), 1],
    ["water", w("surfboards?|paddle boards?|swimming goggles|snorkel\\w*|kayaks?|life jackets?"), 1], ["skate", w("roller skates|skateboards?|scooters?|ski goggles"), 1],
    ["wear", w("sportswear|sports bottles?|gym bags?|water bottles?|tracksuits?|running \\w+"), 2] ] },
  { match: /beauty|personal care/i, not: PET, kinds: [
    ["makeup", w("lipsticks?|lip gloss|mascara|eyeshadow|eye shadow|foundation|blush|concealer|makeup \\w+|eyeliner|false eyelashes"), 1],
    ["skincare", w("serum|face cream|moisturi[sz]er|facial cleansers?|face masks?|facial \\w+|sunscreen|essence"), 1],
    ["hair", w("hair (?:dryers?|curlers?|straighteners?|brush(?:es)?|clips?|combs?)|curling irons?|wigs?|curlers?|straighteners?"), 1],
    ["nails", w("nail \\w+|manicure \\w*"), 1], ["fragrance", w("perfumes?|fragrance|aroma diffusers?"), 1], ["bag", w("cosmetic bags?|makeup bags?|mirrors?|organi[sz]ers?"), 1],
    ["shaving", w("shavers?|trimmers?|razors?|epilators?|hair removal"), 2], ["bath", w("massagers?|toothbrush(?:es)?|bath \\w+|soap"), 2] ] },
  { match: /automotive|vehicle/i, not: PET, kinds: [
    ["phone", w("phone holders?|phone mounts?|car chargers?|car mounts?"), 1], ["camera", w("dash ?cams?|dash cameras?|driving recorders?|reversing cameras?"), 1],
    ["interior", w("seat covers?|steering wheel covers?|floor mats?|seat cushions?|car organi[sz]ers?|storage box(?:es)?|sunshades?|car cushions?"), 1],
    ["care", w("car vacuums?|vacuum cleaners?|car wash\\w*|cleaning \\w+|wax|polish\\w*"), 1], ["light", w("led lights?|headlights?|atmosphere lights?|ambient lights?|light bars?"), 1],
    ["power", w("jump starters?|tire inflators?|air pumps?|inflators?|air compressors?"), 1], ["fragrance", w("air fresheners?|aromatherapy|fragrance|diffusers?"), 2], ["audio", w("car speakers?|car radios?|carplay|car play"), 2] ] },
  { match: /d[ée]cor|home & garden/i, not: PET, kinds: [
    ["lighting", w("lamps?|night lights?|table lights?|chandeliers?|string lights?|lanterns?|wall lights?"), 1], ["soft", w("cushions?|pillows?|pillow ?cases?|throws?|blankets?|curtains?|rugs?|carpets?|tablecloths?|bedding|duvet \\w+"), 1],
    ["wall", w("wall art|canvas paintings?|wall clocks?|clocks?|mirrors?|posters?|picture frames?|photo frames?|wall stickers?|decorative paintings?"), 1],
    ["ornament", w("vases?|ornaments?|sculptures?|statues?|figurines?|candles?|candle ?holders?|artificial flowers?|flower pots?|planters?"), 1],
    ["storage", w("shelf|shelves|racks?|baskets?|storage box(?:es)?"), 2] ] },
  { match: /baby|matern/i, not: /\b(pets?|dogs?|cats?|women(?!.*(?:matern|pregnan|nursing))|men|school\w*)\b/i, kinds: [
    ["clothes", w("rompers?|onesies?|bodysuits?|dress(?:es)?|pajamas|baby clothes|sweaters?|sets?|coats?"), 1], ["toy", w("toys?|rattles?|teethers?|play ?mats?|building blocks|plush \\w+"), 1],
    ["gear", w("strollers?|carriers?|high chairs?|cribs?|walkers?|diaper bags?|mummy bags?|baby monitors?|bouncers?"), 1], ["feeding", w("bibs?|feeding \\w+|baby bottles?|sippy cups?|tableware|dinnerware|bowls?"), 1],
    ["bedding", w("swaddles?|blankets?|sleeping bags?|pillows?|bath ?tubs?|towels?"), 1], ["shoes", w("shoes?|socks|booties|hats?"), 2] ] },
  { match: /shoe|sneaker/i, not: PET, kinds: [
    ["sneaker", w("sneakers?|running shoes?|sports shoes?|trainers|canvas shoes?|basketball shoes?"), 1], ["boot", w("boots?|booties"), 1], ["heel", w("heels?|high heels?|pumps|stilettos?"), 1],
    ["sandal", w("sandals?|slippers?|flip[- ]flops?|slides"), 1], ["flat", w("loafers?|flats|oxfords?|leather shoes?|casual shoes?|moccasins?|shoes"), 1], ["extras", w("insoles?|shoe ?laces?|shoe \\w+"), 2] ] },
  { match: /mobile acc|smartphone/i, not: /\b(xbox\w*|ps[45]|playstation|gamepad|car)\b/i, kinds: [
    ["case", w("phone cases?|cases?|covers?"), 1], ["charger", w("chargers?|charging \\w+|power ?banks?|wireless chargers?"), 1], ["audio", w("earphones?|earbuds?|headphones?|headsets?"), 1],
    ["holder", w("holders?|stands?|mounts?|tripods?|selfie sticks?|gimbals?"), 1], ["phone", w("smartphones?|mobile phones?|smart ?watch(?:es)?"), 1], ["cable", w("cables?|adapters?|screen protectors?|tempered \\w+"), 2] ] },
  { match: /bags|luggage/i, not: PET, kinds: [
    ["handbag", w("handbags?|totes?|tote bags?|shoulder bags?|crossbody bags?|messenger bags?|clutch(?:es)?|hand bags?"), 1], ["backpack", w("backpacks?|school ?bags?|rucksacks?"), 1],
    ["luggage", w("suitcases?|luggage|trolley \\w+|travel bags?|duffel bags?|duffle bags?"), 1], ["wallet", w("wallets?|purses?|card holders?"), 1], ["laptop", w("laptop bags?|briefcases?|computer bags?"), 1], ["other", w("bags?|pouch(?:es)?"), 2] ] },
  { match: /computer|laptop/i, not: PET, kinds: [
    ["mouse", w("mouse|mice"), 1], ["keyboard", w("keyboards?"), 1], ["laptop", w("laptops?|tablets?|mini pcs?|monitors?"), 1], ["audio", w("headsets?|microphones?|webcams?|speakers?"), 1],
    ["storage", w("ssd|hard drives?|usb drives?|flash drives?|memory cards?"), 1], ["desk", w("mouse ?pads?|laptop stands?|docking stations?|usb hubs?|hubs?|cooling \\w+"), 1], ["cable", w("cables?|adapters?|converters?"), 2] ] },
  { match: /toy|game/i, not: PET, kinds: [
    ["build", w("building blocks|bricks|puzzles?|magnetic \\w+|model kits?"), 1], ["plush", w("plush(?:ies)?|dolls?|stuffed \\w+|teddy \\w+"), 1], ["vehicle", w("rc \\w+|remote control \\w+|toy cars?|cars?|trains?|drones?|racing \\w+"), 1],
    ["learn", w("educational \\w+|montessori|learning \\w+|early education|drawing boards?|musical \\w+"), 1], ["play", w("board games?|card games?|water guns?|bubble \\w+|slime|fidget \\w+|kites?|balls?"), 1], ["toy", w("toys?|figures?"), 2] ] },
  { match: /kitchen/i, not: /\b(pets?|dogs?|cats?|clothes|shoes?)\b/i, kinds: [
    ["appliance", w("blenders?|juicers?|air fryers?|coffee (?:machines?|makers?|grinders?)|kettles?|toasters?|mixers?|rice cookers?|egg \\w+|milk frothers?|grinders?|choppers?"), 1],
    ["cook", w("pans?|pots?|cookware|woks?|baking \\w+|frying \\w+|bakeware"), 1], ["serve", w("mugs?|cups?|glasses|plates?|bowls?|dinnerware|tableware|cutlery|teapots?|cocktail \\w+|tumblers?"), 1],
    ["prep", w("cutting boards?|graters?|slicers?|peelers?|knives|knife sets?|whisks?|spatulas?|utensils?"), 1], ["store", w("spice \\w+|storage (?:jars?|box(?:es)?|containers?)|lunch box(?:es)?|food containers?|racks?"), 2] ] },
];

/** What kind of product this is for its department, or null when it doesn't belong there. */
export function kindOf(name: string, department: string): { kind: string; tier: 1 | 2 } | null {
  const rule = RULES.find(r => r.match.test(department));
  if (!rule) return CRAFT.test(name) || PET.test(name) ? null : { kind: name.trim().split(/\s+/).slice(-1)[0].toLowerCase(), tier: 1 };
  if (NOT_THE_THING.test(name) && !/toy|pet/i.test(department)) return null;
  if (rule.not?.test(name) || (rule.needs && !rule.needs.test(name)) || (!/d[ée]cor/i.test(department) && CRAFT.test(name))) return null;
  // "Belt For Dresses And Jeans" is a belt: what comes after "for/with" is not the product.
  // In what's left the product is named last: "Denim Street Pants", "Shirt Dress".
  const head = name.split(/\s+(?:for|with|compatible|suitable|to)\s+|\s+-\s+|,/i)[0];
  let best: { kind: string; tier: 1 | 2; end: number; len: number } | null = null;
  for (const [kind, re, tier] of rule.kinds) for (const m of head.matchAll(re)) {
    const end = m.index! + m[0].length;
    if (!best || end > best.end || (end === best.end && m[0].length > best.len)) best = { kind, tier, end, len: m[0].length };
  }
  return best && { kind: best.kind, tier: best.tier };
}

const FILLER = new Set("the a an and of for with in on to new women womens men mens s style fashion".split(" "));
const words = (name: string) => new Set(name.toLowerCase().replace(/[^a-z0-9 ]+/g, " ").split(/\s+/).filter(x => x && !FILLER.has(x)));
function alike(a: Set<string>, b: Set<string>): boolean {
  let same = 0; for (const x of a) if (b.has(x)) same++;
  return same / Math.max(1, Math.min(a.size, b.size)) >= 0.7;
}
/** Same order all day, a different one tomorrow. */
function shuffleKey(id: string, day: number): number {
  let h = 2166136261 ^ day;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822507);
  return (h ^ (h >>> 13)) >>> 0;
}

type Fit = Candidate & { kind: string; tier: 1 | 2; pricey: boolean; key: number; words: Set<string> };

/** Takes one from each group in turn, skipping near-identical names and photos already on the list. */
function spread(groups: Fit[][], limit: number, taken: Set<string> = new Set()): Fit[] {
  const out: Fit[] = [];
  const queues = groups.map(g => [...g]);
  while (out.length < limit && queues.some(q => q.length)) for (const q of queues) {
    while (q.length && out.length < limit) {
      const p = q.shift()!;
      if (taken.has(p.id) || out.some(o => o.photo === p.photo || alike(o.words, p.words))) continue;
      out.push(p); break;
    }
  }
  return out;
}
function groupBy<T>(list: T[], key: (t: T) => string): T[][] {
  const m = new Map<string, T[]>();
  for (const x of list) { const k = key(x); const g = m.get(k); if (g) g.push(x); else m.set(k, [x]); }
  return [...m.values()];
}

export const LOW_PRICE_ZAR = 250;
export interface HomePicks { departments: { id: string; ids: string[] }[]; newest: string[]; lowPrice: string[]; priceDrops: string[]; explore: string[] }

/** `departments` in the order the page shows them. Shelves draw on those departments only. */
export function chooseHomePicks(all: Candidate[], departments: Department[], now = Date.now()): HomePicks {
  const day = Math.floor((now + 2 * 3600_000) / 86_400_000); // changes at midnight in South Africa
  const byCategory = new Map(groupBy(all, c => c.categoryId).map(g => [g[0].categoryId, g]));
  // Staff picks and real sales first, then things most people can afford, then the day's shuffle.
  const best = (a: Fit, b: Fit) => Number(b.featured) - Number(a.featured) || b.sold - a.sold || Number(a.pricey) - Number(b.pricey) || a.key - b.key;

  const fits = departments.map(d => {
    const items = byCategory.get(d.id) ?? [];
    const prices = items.map(i => i.price).sort((a, b) => a - b);
    const high = prices[Math.floor(prices.length * 0.85)] ?? Infinity;
    const list: Fit[] = [];
    for (const c of items) {
      if (NOT_ON_HOME.test(c.name) || badName(c.name)) continue;
      const k = kindOf(c.name, d.name);
      if (k) list.push({ ...c, ...k, pricey: c.price > high, key: shuffleKey(c.id, day), words: words(c.name) });
    }
    return { id: d.id, list: list.sort(best) };
  });

  const used = new Set<string>();
  const chosen = fits.map(({ id, list }) => {
    const kinds = groupBy(list, f => f.kind).sort((a, b) => a[0].tier - b[0].tier || best(a[0], b[0]));
    const lead = spread(kinds.filter(g => g[0].tier === 1), 14);
    const picks = lead.length < 14 ? [...lead, ...spread(kinds.filter(g => g[0].tier === 2), 14 - lead.length)] : lead;
    picks.slice(0, 5).forEach(p => used.add(p.id)); // banner and card photos: don't repeat them lower down
    return { id, ids: picks.map(p => p.id) };
  });

  const shelf = (keep: (f: Fit) => boolean, limit: number, taken = used) => {
    const groups = fits.map(f => f.list.filter(keep)).filter(g => g.length);
    const fresh = spread(groups, limit, taken);
    // A small shop runs out of products not shown yet; repeating some beats an empty row.
    return (fresh.length >= 6 ? fresh : spread(groups, limit)).map(p => p.id);
  };
  // Really the latest arrivals, but no more than two per department so one supplier batch can't fill the row.
  const perDepartment = new Map<string, number>();
  const newest: Fit[] = [];
  for (const p of fits.flatMap(f => f.list).sort((a, b) => b.createdAt - a.createdAt)) {
    if (newest.length >= 20) break;
    const n = perDepartment.get(p.categoryId) ?? 0;
    if (n >= 2 || newest.some(o => o.photo === p.photo || alike(o.words, p.words))) continue;
    perDepartment.set(p.categoryId, n + 1); newest.push(p);
  }
  const lowPrice = shelf(f => f.price <= LOW_PRICE_ZAR, 20);
  // Real reductions are rare, so this row shows all of them even if one is also in a banner.
  const priceDrops = shelf(f => f.compareAt !== null && f.compareAt > f.price, 20, new Set());
  for (const ids of [newest.map(p => p.id), lowPrice, priceDrops, ...chosen.slice(0, 3).map(c => c.ids)]) ids.forEach(id => used.add(id));
  return { departments: chosen, newest: newest.map(p => p.id), lowPrice, priceDrops, explore: shelf(() => true, 48) };
}
