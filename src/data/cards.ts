/** The LOOTVAULT card set: 60 original cards in 3 sets of 20. All names and art are original. */

export type Rarity = "common" | "uncommon" | "rare" | "epic" | "legendary";
/** Lowest to highest. */
export const RARITIES: Rarity[] = ["common", "uncommon", "rare", "epic", "legendary"];

export const RARITY_META: Record<Rarity, { label: string; color: string; short: string }> = {
  common: { label: "Common", color: "#A9B1C2", short: "C" },
  uncommon: { label: "Uncommon", color: "#3DDC97", short: "U" },
  rare: { label: "Rare", color: "#4EA8FF", short: "R" },
  epic: { label: "Epic", color: "#B14CFF", short: "E" },
  legendary: { label: "Legendary", color: "#FFB800", short: "L" },
};

export type Element = "ember" | "solar" | "tide" | "storm" | "void" | "grove";
export const ELEMENTS: Record<Element, { label: string; a: string; b: string; c: string; ability: string; text: string }> = {
  ember: { label: "Ember", a: "#FF7A3D", b: "#5C1206", c: "#FFD0A8", ability: "Kindle", text: "Deals +30 for each other Ember card in your binder." },
  solar: { label: "Solar", a: "#FFD54A", b: "#6B3A00", c: "#FFF4C2", ability: "Radiance", text: "Shields your next pull from a Common once per day." },
  tide: { label: "Tide", a: "#2FD3FF", b: "#062A5E", c: "#B8F3FF", ability: "Undertow", text: "Pulls one staked card's yield into this card each epoch." },
  storm: { label: "Storm", a: "#9DB2FF", b: "#1D1F66", c: "#E2E8FF", ability: "Static Charge", text: "Doubles power while three or more Storm cards are staked." },
  void: { label: "Void", a: "#C26BFF", b: "#1A0630", c: "#EBCBFF", ability: "Phase", text: "Cannot be targeted while it sits in the vault." },
  grove: { label: "Grove", a: "#5BE38A", b: "#0B3A22", c: "#CCFFD9", ability: "Overgrow", text: "Gains +10 power for every week it stays staked." },
};

export type SetId = "GEN" | "FST" | "NGT";
export const SETS: { id: SetId; name: string; elements: [Element, Element]; blurb: string }[] = [
  { id: "GEN", name: "Genesis", elements: ["ember", "solar"], blurb: "The first print run. Fire and light, forged at the vault door." },
  { id: "FST", name: "Foilstorm", elements: ["tide", "storm"], blurb: "Sea and sky. The set that made foil collecting a sport." },
  { id: "NGT", name: "Nightglass", elements: ["void", "grove"], blurb: "Shadow and root. Quiet art, loud pulls." },
];

const NAMES: Record<Element, [string, Rarity][]> = {
  ember: [
    ["Sootling", "common"], ["Cinder Wisp", "common"], ["Ashen Hound", "common"], ["Flarefox", "common"],
    ["Kilnback Toad", "uncommon"], ["Slag Golem", "uncommon"], ["Brazier Knight", "rare"], ["Emberwyrm", "rare"],
    ["Pyre Seraph", "epic"], ["Magma Monarch", "legendary"],
  ],
  solar: [
    ["Dawn Finch", "common"], ["Prism Hare", "common"], ["Gilded Scarab", "common"], ["Halo Warden", "common"],
    ["Corona Monk", "uncommon"], ["Aurora Sylph", "uncommon"], ["Sunforged Lion", "rare"], ["Solstice Drake", "rare"],
    ["Radiant Archon", "epic"], ["Zenith Sovereign", "legendary"],
  ],
  tide: [
    ["Foam Drifter", "common"], ["Brine Sprite", "common"], ["Kelp Stalker", "common"], ["Riptide Ray", "common"],
    ["Reefguard", "uncommon"], ["Coral Warden", "uncommon"], ["Abyssal Lantern", "rare"], ["Tidecaller Oracle", "rare"],
    ["Pearl Leviathan", "epic"], ["Undertow Titan", "legendary"],
  ],
  storm: [
    ["Spark Newt", "common"], ["Static Imp", "common"], ["Gale Kestrel", "common"], ["Squall Rider", "common"],
    ["Thunderhide Ram", "uncommon"], ["Cloudforge Sentinel", "uncommon"], ["Volt Wyvern", "rare"], ["Nimbus Djinn", "rare"],
    ["Tempest Herald", "epic"], ["Skyrend Phoenix", "legendary"],
  ],
  void: [
    ["Shade Kit", "common"], ["Gloom Crawler", "common"], ["Echo Shade", "common"], ["Umbral Moth", "common"],
    ["Hollow Wraith", "uncommon"], ["Nullmaw", "uncommon"], ["Riftwalker", "rare"], ["Starless Oracle", "rare"],
    ["Voidglass Golem", "epic"], ["Eclipse Regent", "legendary"],
  ],
  grove: [
    ["Mossling", "common"], ["Petal Moth", "common"], ["Sporecap", "common"], ["Thornback Boar", "common"],
    ["Vinewhip Lynx", "uncommon"], ["Canopy Stag", "uncommon"], ["Bloom Dryad", "rare"], ["Elderbark Sage", "rare"],
    ["Grovekeeper", "epic"], ["Rootbound Colossus", "legendary"],
  ],
};

export interface Card {
  id: string;
  name: string;
  element: Element;
  rarity: Rarity;
  set: SetId;
  /** Number within its set, 1..20. */
  no: number;
  power: number;
  motif: number;
}

const POWER: Record<Rarity, number> = { common: 40, uncommon: 70, rare: 110, epic: 160, legendary: 230 };

export const CARDS: Card[] = SETS.flatMap((set) =>
  set.elements.flatMap((el, ei) =>
    NAMES[el].map(([name, rarity], i) => ({
      id: name.toLowerCase().replace(/[^a-z]+/g, "-"),
      name,
      element: el,
      rarity,
      set: set.id,
      no: ei * 10 + i + 1,
      power: POWER[rarity] + ((i * 7 + ei * 13) % 5) * 10,
      motif: (i + ei * 3 + SETS.indexOf(set) * 2) % 6,
    })),
  ),
);

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c])) as Record<string, Card>;
export const cardsOf = (r: Rarity) => CARDS.filter((c) => c.rarity === r);
