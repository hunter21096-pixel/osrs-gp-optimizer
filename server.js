'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const PORT = Number(process.env.PORT) || 8765;
const INTERVAL = 15 * 60 * 1000;
const NATURE_RUNE_ID = 561;
const ASTRAL_RUNE_ID = 9075;
const items = new Map();
const historyCache = new Map();

const recipes = [
  { skill: 'Smithing', name: 'Bronze dagger', lvl: 1, xp: 12.5, out: 1205, outQty: 1, highAlch: 10, buyLimit: 125, invActions: 27, ingredients: [[2349, 1]], cycle: 3.0 },
  { skill: 'Smithing', name: 'Bronze axe', lvl: 1, xp: 12.5, out: 1351, outQty: 1, highAlch: 9, buyLimit: 40, invActions: 27, ingredients: [[2349, 1]], cycle: 3.0 },
  { skill: 'Smithing', name: 'Bronze dart tip (x10)', lvl: 4, xp: 12.5, out: 819, outQty: 10, highAlch: 1, buyLimit: 11000, invActions: 26, ingredients: [[2349, 1]], cycle: 3.0 },
  { skill: 'Smithing', name: 'Iron dart tip (x10)', lvl: 19, xp: 25, out: 820, outQty: 10, highAlch: 3, buyLimit: 11000, invActions: 26, ingredients: [[2351, 1]], cycle: 3.0 },
  { skill: 'Smithing', name: 'Steel dart tip (x10)', lvl: 34, xp: 37.5, out: 821, outQty: 10, highAlch: 10, buyLimit: 11000, invActions: 26, ingredients: [[2353, 1]], cycle: 3.0 },
  { skill: 'Smithing', name: 'Cannonball (x4, standard mould)', lvl: 35, xp: 25.5, out: 2, outQty: 4, highAlch: 3, buyLimit: 11000, invActions: 27, ingredients: [[2353, 1]], cycle: 5.4, isCannonball: true },
  { skill: 'Smithing', name: 'Mithril dagger', lvl: 50, xp: 50, out: 1209, outQty: 1, highAlch: 156, buyLimit: 125, invActions: 27, ingredients: [[2359, 1]], cycle: 3.0 },
  { skill: 'Smithing', name: 'Mithril dart tip (x10)', lvl: 54, xp: 50, out: 822, outQty: 10, highAlch: 30, buyLimit: 11000, invActions: 26, ingredients: [[2359, 1]], cycle: 3.0 },
  { skill: 'Smithing', name: 'Mithril platebody', lvl: 68, xp: 250, out: 1121, outQty: 1, highAlch: 6240, buyLimit: 125, invActions: 5, ingredients: [[2359, 5]], cycle: 3.0 },
  { skill: 'Smithing', name: 'Adamant dagger', lvl: 70, xp: 62.5, out: 1211, outQty: 1, highAlch: 320, buyLimit: 125, invActions: 27, ingredients: [[2361, 1]], cycle: 3.0 },
  { skill: 'Smithing', name: 'Adamant dart tip (x10)', lvl: 74, xp: 62.5, out: 823, outQty: 10, highAlch: 80, buyLimit: 11000, invActions: 26, ingredients: [[2361, 1]], cycle: 3.0 },
  { skill: 'Smithing', name: 'Adamant platebody', lvl: 88, xp: 312.5, out: 1123, outQty: 1, highAlch: 9984, buyLimit: 125, invActions: 5, ingredients: [[2361, 5]], cycle: 3.0 },
  { skill: 'Smithing', name: 'Rune dagger', lvl: 85, xp: 75, out: 1213, outQty: 1, highAlch: 4800, buyLimit: 125, invActions: 27, ingredients: [[2363, 1]], cycle: 3.0 },
  { skill: 'Smithing', name: 'Rune dart tip (x10)', lvl: 89, xp: 75, out: 824, outQty: 10, highAlch: 160, buyLimit: 11000, invActions: 26, ingredients: [[2363, 1]], cycle: 3.0 },
  { skill: 'Smithing', name: 'Rune platebody', lvl: 99, xp: 375, out: 1127, outQty: 1, highAlch: 39000, buyLimit: 125, invActions: 5, ingredients: [[2363, 5]], cycle: 3.0 },
  { skill: 'Smithing', name: 'Steel bar (Blast Furnace)', lvl: 30, xp: 17.5, out: 2353, outQty: 1, highAlch: 60, buyLimit: 10000, invActions: 27, ingredients: [[440, 1], [453, 1]], cycle: 0.7, isBlastFurnace: true },
  { skill: 'Smithing', name: 'Gold bar (Blast Furnace)', lvl: 40, xp: 56.2, out: 2357, outQty: 1, highAlch: 90, buyLimit: 10000, invActions: 27, ingredients: [[444, 1]], cycle: 0.7, isBlastFurnace: true },
  { skill: 'Smithing', name: 'Mithril bar (Blast Furnace)', lvl: 50, xp: 30, out: 2359, outQty: 1, highAlch: 180, buyLimit: 10000, invActions: 27, ingredients: [[447, 1], [453, 2]], cycle: 0.8, isBlastFurnace: true },
  { skill: 'Smithing', name: 'Adamantite bar (Blast Furnace)', lvl: 70, xp: 37.5, out: 2361, outQty: 1, highAlch: 450, buyLimit: 10000, invActions: 27, ingredients: [[449, 1], [453, 3]], cycle: 0.9, isBlastFurnace: true },
  { skill: 'Smithing', name: 'Runite bar (Blast Furnace)', lvl: 85, xp: 50, out: 2363, outQty: 1, highAlch: 1920, buyLimit: 10000, invActions: 27, ingredients: [[451, 1], [453, 4]], cycle: 1.0, isBlastFurnace: true },
  { skill: 'Herblore', name: 'Ranarr potion (unf)', lvl: 30, xp: 0, out: 99, outQty: 1, buyLimit: 10000, ingredients: [[257, 1], [227, 1]] },
  { skill: 'Herblore', name: 'Toadflax potion (unf)', lvl: 34, xp: 0, out: 3002, outQty: 1, buyLimit: 10000, ingredients: [[2998, 1], [227, 1]] },
  { skill: 'Herblore', name: 'Irit potion (unf)', lvl: 45, xp: 0, out: 101, outQty: 1, buyLimit: 10000, ingredients: [[259, 1], [227, 1]] },
  { skill: 'Herblore', name: 'Avantoe potion (unf)', lvl: 50, xp: 0, out: 103, outQty: 1, buyLimit: 10000, ingredients: [[261, 1], [227, 1]] },
  { skill: 'Herblore', name: 'Kwuarm potion (unf)', lvl: 55, xp: 0, out: 105, outQty: 1, buyLimit: 10000, ingredients: [[263, 1], [227, 1]] },
  { skill: 'Herblore', name: 'Snapdragon potion (unf)', lvl: 63, xp: 0, out: 3004, outQty: 1, buyLimit: 10000, ingredients: [[3000, 1], [227, 1]] },
  { skill: 'Herblore', name: 'Cadantine potion (unf)', lvl: 66, xp: 0, out: 107, outQty: 1, buyLimit: 10000, ingredients: [[265, 1], [227, 1]] },
  { skill: 'Herblore', name: 'Lantadyme potion (unf)', lvl: 69, xp: 0, out: 2483, outQty: 1, buyLimit: 10000, ingredients: [[2481, 1], [227, 1]] },
  { skill: 'Herblore', name: 'Dwarf weed potion (unf)', lvl: 72, xp: 0, out: 109, outQty: 1, buyLimit: 10000, ingredients: [[267, 1], [227, 1]] },
  { skill: 'Herblore', name: 'Torstol potion (unf)', lvl: 78, xp: 0, out: 111, outQty: 1, buyLimit: 10000, ingredients: [[269, 1], [227, 1]] },
  { skill: 'Herblore', name: 'Attack potion (3)', lvl: 3, xp: 25, out: 121, outQty: 1, doses: 3, buyLimit: 10000, chemistryEligible: true, ingredients: [[91, 1], [221, 1]] },
  { skill: 'Herblore', name: 'Strength potion (3)', lvl: 12, xp: 50, out: 115, outQty: 1, doses: 3, buyLimit: 10000, chemistryEligible: true, ingredients: [[95, 1], [225, 1]] },
  { skill: 'Herblore', name: 'Restore potion (3)', lvl: 22, xp: 62.5, out: 127, outQty: 1, doses: 3, buyLimit: 10000, chemistryEligible: true, ingredients: [[97, 1], [223, 1]] },
  { skill: 'Herblore', name: 'Prayer potion (3)', lvl: 38, xp: 87.5, out: 139, outQty: 1, doses: 3, buyLimit: 10000, chemistryEligible: true, ingredients: [[99, 1], [231, 1]] },
  { skill: 'Herblore', name: 'Super attack (3)', lvl: 45, xp: 100, out: 145, outQty: 1, doses: 3, buyLimit: 10000, chemistryEligible: true, ingredients: [[101, 1], [221, 1]] },
  { skill: 'Herblore', name: 'Super energy (3)', lvl: 52, xp: 117.5, out: 3018, outQty: 1, doses: 3, buyLimit: 10000, chemistryEligible: true, ingredients: [[103, 1], [2970, 1]] },
  { skill: 'Herblore', name: 'Super strength (3)', lvl: 55, xp: 125, out: 157, outQty: 1, doses: 3, buyLimit: 10000, chemistryEligible: true, ingredients: [[105, 1], [225, 1]] },
  { skill: 'Herblore', name: 'Super restore (3)', lvl: 63, xp: 142.5, out: 3026, outQty: 1, doses: 3, buyLimit: 10000, chemistryEligible: true, ingredients: [[3004, 1], [223, 1]] },
  { skill: 'Herblore', name: 'Super defence (3)', lvl: 66, xp: 150, out: 163, outQty: 1, doses: 3, buyLimit: 10000, chemistryEligible: true, ingredients: [[107, 1], [239, 1]] },
  { skill: 'Herblore', name: 'Antifire potion (3)', lvl: 69, xp: 157.5, out: 2454, outQty: 1, doses: 3, buyLimit: 10000, chemistryEligible: true, ingredients: [[2483, 1], [241, 1]] },
  { skill: 'Herblore', name: 'Ranging potion (3)', lvl: 72, xp: 162.5, out: 169, outQty: 1, doses: 3, buyLimit: 10000, chemistryEligible: true, ingredients: [[109, 1], [245, 1]] },
  { skill: 'Herblore', name: 'Magic potion (3)', lvl: 76, xp: 172.5, out: 3042, outQty: 1, doses: 3, buyLimit: 10000, chemistryEligible: true, ingredients: [[2483, 1], [3138, 1]] },
  { skill: 'Herblore', name: 'Saradomin brew (3)', lvl: 81, xp: 180, out: 6687, outQty: 1, doses: 3, buyLimit: 10000, chemistryEligible: true, ingredients: [[3002, 1], [6693, 1]] },
  { skill: 'Herblore', name: 'Super combat potion (4)', lvl: 90, xp: 150, out: 12695, outQty: 1, doses: 4, buyLimit: 2000, chemistryEligible: false, ingredients: [[269, 1], [2436, 1], [2440, 1], [2442, 1]] },
  { skill: 'Crafting', name: 'Water battlestaff', lvl: 54, xp: 100, out: 1395, outQty: 1, highAlch: 9300, buyLimit: 11000, ingredients: [[1391, 1], [571, 1]] },
  { skill: 'Crafting', name: 'Earth battlestaff', lvl: 58, xp: 112.5, out: 1399, outQty: 1, highAlch: 9300, buyLimit: 11000, ingredients: [[1391, 1], [575, 1]] },
  { skill: 'Crafting', name: 'Fire battlestaff', lvl: 62, xp: 125, out: 1393, outQty: 1, highAlch: 9300, buyLimit: 11000, ingredients: [[1391, 1], [569, 1]] },
  { skill: 'Crafting', name: 'Air battlestaff', lvl: 66, xp: 137.5, out: 1397, outQty: 1, highAlch: 9300, buyLimit: 11000, ingredients: [[1391, 1], [573, 1]] },
  { skill: 'Crafting', name: "Blue d'hide body", lvl: 71, xp: 210, out: 2499, outQty: 1, highAlch: 5616, buyLimit: 11000, ingredients: [[1751, 3], [1734, 1]] },
  { skill: 'Crafting', name: "Red d'hide body", lvl: 77, xp: 234, out: 2501, outQty: 1, highAlch: 6708, buyLimit: 11000, ingredients: [[1749, 3], [1734, 1]] },
  { skill: 'Crafting', name: "Black d'hide body", lvl: 84, xp: 258, out: 2503, outQty: 1, highAlch: 8088, buyLimit: 11000, ingredients: [[1747, 3], [1734, 1]] },
  { skill: 'Crafting', name: 'Cut sapphire', lvl: 20, xp: 50, out: 1607, outQty: 1, highAlch: 150, buyLimit: 10000, ingredients: [[1623, 1]] },
  { skill: 'Crafting', name: 'Cut emerald', lvl: 27, xp: 67.5, out: 1605, outQty: 1, highAlch: 300, buyLimit: 10000, ingredients: [[1621, 1]] },
  { skill: 'Crafting', name: 'Cut ruby', lvl: 34, xp: 85, out: 1603, outQty: 1, highAlch: 600, buyLimit: 10000, ingredients: [[1619, 1]] },
  { skill: 'Crafting', name: 'Cut diamond', lvl: 43, xp: 107.5, out: 1601, outQty: 1, highAlch: 1200, buyLimit: 10000, ingredients: [[1617, 1]] },
  { skill: 'Crafting', name: 'Gold amulet (u)', lvl: 8, xp: 30, out: 1654, outQty: 1, highAlch: 150, buyLimit: 10000, ingredients: [[2357, 1]] },
  { skill: 'Crafting', name: 'Sapphire ring', lvl: 20, xp: 40, out: 1637, outQty: 1, highAlch: 210, buyLimit: 10000, ingredients: [[2357, 1], [1607, 1]] },
  { skill: 'Crafting', name: 'Diamond bracelet', lvl: 58, xp: 110, out: 11092, outQty: 1, highAlch: 2160, buyLimit: 10000, ingredients: [[2357, 1], [1601, 1]] },
  { skill: 'Crafting', name: 'Superglass Make (per bucket)', lvl: 77, xp: 10, out: 1775, outQty: 1.3, highAlch: 3, buyLimit: 13000, ingredients: [[1783, 1], [ASTRAL_RUNE_ID, 0.111]] },
  { skill: 'Fletching', name: 'Oak longbow (u)', lvl: 25, xp: 25, out: 56, outQty: 1, highAlch: 192, buyLimit: 11000, ingredients: [[1521, 1]] },
  { skill: 'Fletching', name: 'Maple longbow (u)', lvl: 50, xp: 50, out: 64, outQty: 1, highAlch: 384, buyLimit: 11000, ingredients: [[1517, 1]] },
  { skill: 'Fletching', name: 'Yew longbow (u)', lvl: 65, xp: 67.5, out: 66, outQty: 1, highAlch: 768, buyLimit: 11000, ingredients: [[1515, 1]] },
  { skill: 'Fletching', name: 'Magic longbow (u)', lvl: 80, xp: 83.25, out: 70, outQty: 1, highAlch: 1536, buyLimit: 11000, ingredients: [[1513, 1]] },
  { skill: 'Fletching', name: 'Maple longbow (strung)', lvl: 50, xp: 58.2, out: 851, outQty: 1, highAlch: 384, buyLimit: 18000, ingredients: [[64, 1], [1777, 1]] },
  { skill: 'Fletching', name: 'Yew longbow (strung)', lvl: 65, xp: 75, out: 855, outQty: 1, highAlch: 768, buyLimit: 18000, ingredients: [[66, 1], [1777, 1]] },
  { skill: 'Fletching', name: 'Magic longbow (strung)', lvl: 80, xp: 91.5, out: 859, outQty: 1, highAlch: 1536, buyLimit: 18000, ingredients: [[70, 1], [1777, 1]] },
  { skill: 'Fletching', name: 'Broad bolts (x10)', lvl: 55, xp: 30, out: 11875, outQty: 10, highAlch: 30, buyLimit: 13000, ingredients: [[11876, 10], [314, 10]] },
  { skill: 'Fletching', name: 'Adamant bolts (x10)', lvl: 61, xp: 70, out: 9143, outQty: 10, highAlch: 76, buyLimit: 13000, ingredients: [[9379, 10], [314, 10]] },
  { skill: 'Fletching', name: 'Rune bolts (x10)', lvl: 69, xp: 100, out: 9144, outQty: 10, highAlch: 192, buyLimit: 13000, ingredients: [[9380, 10], [314, 10]] },
  { skill: 'Cooking', name: 'Cooked karambwan', lvl: 30, xp: 190, out: 3144, outQty: 1, highAlch: 150, buyLimit: 10000, ingredients: [[3142, 1]], isCookable: true, baseBurnLvl: 75 },
  { skill: 'Cooking', name: 'Lobster', lvl: 40, xp: 120, out: 379, outQty: 1, highAlch: 120, buyLimit: 13000, ingredients: [[377, 1]], isCookable: true, baseBurnLvl: 74, gauntletsStopLvl: 64 },
  { skill: 'Cooking', name: 'Swordfish', lvl: 45, xp: 140, out: 373, outQty: 1, highAlch: 240, buyLimit: 13000, ingredients: [[372, 1]], isCookable: true, baseBurnLvl: 86, gauntletsStopLvl: 81 },
  { skill: 'Cooking', name: 'Shark', lvl: 80, xp: 210, out: 385, outQty: 1, highAlch: 240, buyLimit: 13000, ingredients: [[383, 1]], isCookable: true, baseBurnLvl: 99, gauntletsStopLvl: 94 },
  { skill: 'Cooking', name: 'Anglerfish', lvl: 84, xp: 230, out: 13441, outQty: 1, highAlch: 228, buyLimit: 13000, ingredients: [[13439, 1]], isCookable: true, baseBurnLvl: 99, gauntletsStopLvl: 98 }
];

const pvmMethods = [
  {
    name: 'Vorkath (Dragon Hunter Lance)',
    tier: 'Endgame',
    combatReq: '115+ Combat · DS2',
    defaultKph: 32,
    uniqueSharePct: 6,
    wikiSlug: 'Money_making_guide/Killing_Vorkath',
    gear: {
      weapon: 'Dragon hunter lance',
      shield: 'Dragon defender / Avernic',
      helm: 'Helm of neitiznot / Serpentine',
      body: 'Bandos chestplate / Torva',
      legs: 'Bandos tassets / Torva',
      neck: 'Amulet of torture',
      boots: 'Primordial boots',
      special: 'Salve amulet (ei) + Void/Melee swap'
    },
    notes: 'Steady non-unique loot (Superior dragon bones + blue d\'hide + rune alchs); low variance.',
    loot: [
      { id: 22124, qty: 2, rate: '100%', category: 'Regular' },
      { id: 1751, qty: 2, rate: '~1/12', category: 'Regular' },
      { id: 1127, qty: 0.25, rate: '~1/40', category: 'Alch' },
      { id: 1615, qty: 0.15, rate: '~1/65', category: 'Unique / Rare' }
    ],
    flatGpPerKill: 26000,
    supplies: [[12695, 0.15], [3024, 0.25], [391, 1.5], [11951, 0.08]]
  },
  {
    name: 'Vorkath (Dragon Hunter Crossbow)',
    tier: 'Endgame',
    combatReq: '110+ Combat · DS2',
    defaultKph: 28,
    uniqueSharePct: 6,
    wikiSlug: 'Money_making_guide/Killing_Vorkath',
    gear: {
      weapon: 'Dragon hunter crossbow',
      shield: 'Anti-dragonfire shield / Ward',
      helm: 'Elite void ranger helm',
      body: 'Elite void top / Karil',
      legs: 'Elite void robe / Karil',
      neck: 'Salve amulet (ei)',
      boots: 'Pegasian boots',
      special: 'Ruby & Diamond dragon bolts (e)'
    },
    notes: 'Ruby & diamond dragon bolts (e) + Salve (ei); very consistent profit per trip.',
    loot: [
      { id: 22124, qty: 2, rate: '100%', category: 'Regular' },
      { id: 21944, qty: 3.5, rate: '~1/18', category: 'Regular' },
      { id: 21946, qty: 3.5, rate: '~1/18', category: 'Regular' },
      { id: 1127, qty: 0.25, rate: '~1/40', category: 'Alch' },
      { id: 1615, qty: 0.15, rate: '~1/65', category: 'Unique / Rare' }
    ],
    flatGpPerKill: 26000,
    supplies: [[2444, 0.15], [3024, 0.3], [391, 1.8], [21944, 3], [21946, 3], [11951, 0.08]]
  },
  {
    name: 'Alchemical Hydra (95 Slayer)',
    tier: 'Endgame',
    combatReq: '95 Slayer · Task Only',
    defaultKph: 27,
    uniqueSharePct: 38,
    wikiSlug: 'Money_making_guide/Killing_the_Alchemical_Hydra',
    gear: {
      weapon: 'Dragon hunter crossbow / Bowfa',
      shield: 'Buckler / Dragonfire ward',
      helm: 'Slayer helmet (i)',
      body: 'Karil / Armadyl / Masori',
      legs: 'Karil / Armadyl / Masori',
      neck: 'Necklace of anguish',
      boots: 'Pegasian boots',
      special: 'Blowpipe / Dragon claws spec'
    },
    notes: 'Hydra bones + alchs cover supplies; Hydra claw & leather carry long-term EV.',
    loot: [
      { id: 22786, qty: 2, rate: '100%', category: 'Regular' },
      { id: 536, qty: 1.2, rate: '~1/15', category: 'Regular' },
      { id: 565, qty: 65, rate: '~1/12', category: 'Regular' },
      { id: 1127, qty: 0.45, rate: '~1/24', category: 'Alch' }
    ],
    flatGpPerKill: 68000,
    supplies: [[2444, 0.12], [2434, 0.45], [385, 1.0]]
  },
  {
    name: 'Phantom Muspah',
    tier: 'Endgame',
    combatReq: '105+ Combat · SotN',
    defaultKph: 23,
    uniqueSharePct: 48,
    wikiSlug: 'Money_making_guide/Killing_the_Phantom_Muspah',
    gear: {
      weapon: 'Bow of faerdhinen / Tbow',
      shield: 'Crystal / Book of dead',
      helm: 'Crystal helm / Masori',
      body: 'Crystal body / Masori',
      legs: 'Crystal legs / Masori',
      neck: 'Necklace of anguish',
      boots: 'Pegasian boots',
      special: 'Ancient sceptre / Shadow swap'
    },
    notes: 'Ancient essence every kill plus high-value Venator shard (1/100) EV.',
    loot: [
      { id: 27616, qty: 1050, rate: '100%', category: 'Regular' },
      { id: 566, qty: 95, rate: '~1/14', category: 'Regular' },
      { id: 1127, qty: 0.35, rate: '~1/30', category: 'Alch' }
    ],
    flatGpPerKill: 95000,
    supplies: [[2444, 0.16], [3024, 0.4], [391, 1.6]]
  },
  {
    name: 'Zulrah (Twisted Bow / Max Mage-Range)',
    tier: 'Mid-Game',
    combatReq: '95+ Combat · Regicide',
    defaultKph: 30,
    uniqueSharePct: 24,
    wikiSlug: 'Money_making_guide/Killing_Zulrah',
    gear: {
      weapon: 'Twisted bow / Trident / Shadow',
      shield: 'Spirit shield / Elidinis ward',
      helm: 'Serpentine helm / Ancestral',
      body: 'Masori / Ancestral top',
      legs: 'Masori / Ancestral robe',
      neck: 'Anguish / Occult necklace',
      boots: 'Pegasian / Eternal boots',
      special: 'Ring of suffering (ri)'
    },
    notes: 'Guaranteed Zulrah\'s scales every kill; high supply burn if using Zul-andra teleports.',
    loot: [
      { id: 12934, qty: 210, rate: '100%', category: 'Regular' },
      { id: 562, qty: 60, rate: '~1/16', category: 'Regular' },
      { id: 560, qty: 45, rate: '~1/16', category: 'Regular' },
      { id: 1747, qty: 1.2, rate: '~1/18', category: 'Regular' }
    ],
    flatGpPerKill: 42000,
    supplies: [[12938, 0.35], [12913, 0.15], [391, 1.8], [2434, 0.25], [2444, 0.15]]
  },
  {
    name: 'Corrupted Gauntlet (No Gear Req)',
    tier: 'Endgame',
    combatReq: '85+ Combat · SotE',
    defaultKph: 6,
    uniqueSharePct: 52,
    wikiSlug: 'Money_making_guide/Corrupted_Gauntlet',
    gear: {
      weapon: 'Corrupted halberd & bow/staff',
      shield: 'None (Crystal items)',
      helm: 'Corrupted helm (T1/T2)',
      body: 'Corrupted body (T1/T2)',
      legs: 'Corrupted legs (T1/T2)',
      neck: 'None required',
      boots: 'None required',
      special: 'Rigour + Piety + Mystic Might'
    },
    notes: 'Zero supply cost; ~2.0M/hr in regular rune/gem drops plus Enhanced crystal weapon seed EV.',
    loot: [
      { id: 1127, qty: 1.4, rate: '~1/8', category: 'Alch' },
      { id: 1615, qty: 0.8, rate: '~1/12', category: 'Regular' },
      { id: 565, qty: 180, rate: '~1/6', category: 'Regular' },
      { id: 560, qty: 140, rate: '~1/6', category: 'Regular' }
    ],
    flatGpPerKill: 410000,
    supplies: []
  },
  {
    name: 'Demonic Gorillas (Black Demons Task)',
    tier: 'Mid-Game',
    combatReq: '95+ Combat · MM2',
    defaultKph: 55,
    uniqueSharePct: 68,
    wikiSlug: 'Money_making_guide/Killing_demonic_gorillas',
    gear: {
      weapon: 'Arclight / Fang + Blowpipe/Bowfa',
      shield: 'Dragon defender / Buckler',
      helm: 'Slayer helmet (i)',
      body: 'Bandos + Masori/Karil switch',
      legs: 'Bandos + Masori/Karil switch',
      neck: 'Torture + Anguish switch',
      boots: 'Primordial / Pegasian',
      special: '3-style prayer & gear swaps'
    },
    notes: 'High variance: Zenyte shards (1/300) make up ~68% of long-term profit.',
    loot: [
      { id: 532, qty: 1, rate: '100%', category: 'Regular' },
      { id: 563, qty: 18, rate: '~1/15', category: 'Regular' },
      { id: 1127, qty: 0.18, rate: '~1/50', category: 'Alch' }
    ],
    flatGpPerKill: 66000,
    supplies: [[12695, 0.08], [2444, 0.08], [2434, 0.25], [385, 1.1]]
  },
  {
    name: 'General Graardor (Bandos GWD)',
    tier: 'Mid-Game',
    combatReq: '90+ Combat · GWD',
    defaultKph: 18,
    uniqueSharePct: 64,
    wikiSlug: 'Money_making_guide/Killing_General_Graardor',
    gear: {
      weapon: 'Bow of faerdhinen / Fang',
      shield: 'Crystal shield / Defender',
      helm: 'Crystal helm / Torva',
      body: 'Crystal body / Bandos',
      legs: 'Crystal legs / Bandos',
      neck: 'Necklace of anguish / Torture',
      boots: 'Pegasian / Primordial',
      special: '6:0 or 7:0 altar-door / Blood barrage'
    },
    notes: 'Bandos chestplate, tassets, boots, and hilt drive long-term profit; minion drops add steady coins.',
    loot: [
      { id: 536, qty: 1, rate: '100%', category: 'Regular' },
      { id: 565, qty: 55, rate: '~1/16', category: 'Regular' },
      { id: 1127, qty: 0.3, rate: '~1/32', category: 'Alch' },
      { id: 1615, qty: 0.12, rate: '~1/80', category: 'Unique / Rare' }
    ],
    flatGpPerKill: 74000,
    supplies: [[2444, 0.15], [3024, 0.45], [391, 1.5], [12913, 0.1]]
  },
  {
    name: 'Commander Zilyana (Saradomin GWD)',
    tier: 'Mid-Game',
    combatReq: '90+ Combat · GWD',
    defaultKph: 20,
    uniqueSharePct: 62,
    wikiSlug: 'Money_making_guide/Killing_Commander_Zilyana',
    gear: {
      weapon: 'Bow of faerdhinen / Twisted bow',
      shield: 'Crystal shield / Buckler',
      helm: 'Crystal helm / Masori',
      body: 'Crystal body / Masori',
      legs: 'Crystal legs / Masori',
      neck: 'Necklace of anguish',
      boots: 'Pegasian boots',
      special: 'Stamina kite-run around room'
    },
    notes: 'Saradomin hilt & Armadyl crossbow carry unique EV; rune/potion drops keep trips sustained.',
    loot: [
      { id: 532, qty: 1, rate: '100%', category: 'Regular' },
      { id: 560, qty: 50, rate: '~1/16', category: 'Regular' },
      { id: 563, qty: 65, rate: '~1/16', category: 'Regular' },
      { id: 1127, qty: 0.25, rate: '~1/40', category: 'Alch' }
    ],
    flatGpPerKill: 69000,
    supplies: [[2444, 0.14], [3024, 0.4], [391, 1.4]]
  },
  {
    name: 'Kree\'arra (Armadyl GWD)',
    tier: 'Endgame',
    combatReq: '95+ Combat · GWD',
    defaultKph: 15,
    uniqueSharePct: 66,
    wikiSlug: 'Money_making_guide/Killing_Kree%27arra',
    gear: {
      weapon: 'Bow of faerdhinen / Twisted bow',
      shield: 'Twisted buckler / Crystal shield',
      helm: 'Crystal helm / Masori mask',
      body: 'Crystal body / Masori top',
      legs: 'Crystal legs / Masori chaps',
      neck: 'Necklace of anguish',
      boots: 'Pegasian boots',
      special: 'Chinchompas on minions + Blood barrage'
    },
    notes: 'Armadyl helmet, chestplate, chainskirt, and hilt make up the bulk of long-term value.',
    loot: [
      { id: 536, qty: 1, rate: '100%', category: 'Regular' },
      { id: 565, qty: 60, rate: '~1/16', category: 'Regular' },
      { id: 1127, qty: 0.35, rate: '~1/28', category: 'Alch' },
      { id: 1615, qty: 0.15, rate: '~1/65', category: 'Unique / Rare' }
    ],
    flatGpPerKill: 92000,
    supplies: [[2444, 0.16], [3024, 0.5], [391, 1.7]]
  },
  {
    name: 'K\'ril Tsutsaroth (Zamorak GWD)',
    tier: 'Mid-Game',
    combatReq: '90+ Combat · GWD',
    defaultKph: 19,
    uniqueSharePct: 58,
    wikiSlug: 'Money_making_guide/Killing_K%27ril_Tsutsaroth',
    gear: {
      weapon: 'Arclight / Emberlight / Bowfa',
      shield: 'Dragon defender / Crystal shield',
      helm: 'Slayer helmet (i) / Crystal helm',
      body: 'Bandos / Crystal body',
      legs: 'Bandos / Crystal legs',
      neck: 'Amulet of torture / Anguish',
      boots: 'Primordial / Pegasian',
      special: 'Greater demon task + Zamorakian spear/staff'
    },
    notes: 'Zamorakian spear, Staff of the dead, and Zamorak hilt drive profit; strong rune/brew drops.',
    loot: [
      { id: 536, qty: 1, rate: '100%', category: 'Regular' },
      { id: 565, qty: 50, rate: '~1/16', category: 'Regular' },
      { id: 1127, qty: 0.3, rate: '~1/32', category: 'Alch' },
      { id: 6687, qty: 1.5, rate: '~1/15', category: 'Regular' }
    ],
    flatGpPerKill: 64000,
    supplies: [[12695, 0.12], [3024, 0.4], [391, 1.5]]
  },
  {
    name: 'Cerberus (91 Slayer)',
    tier: 'Mid-Game',
    combatReq: '91 Slayer · Hellhounds Task',
    defaultKph: 42,
    uniqueSharePct: 65,
    wikiSlug: 'Money_making_guide/Killing_Cerberus',
    gear: {
      weapon: 'Arclight / Osmumten\'s fang',
      shield: 'Dragon defender / Avernic',
      helm: 'Slayer helmet (i)',
      body: 'Bandos chestplate',
      legs: 'Bandos tassets',
      neck: 'Amulet of torture',
      boots: 'Primordial boots',
      special: 'Spectral spirit shield / Ghost prayer cycle'
    },
    notes: 'Primordial, Pegasian, and Eternal crystals (1/512 each) dominate EV; prayer-heavy boss.',
    loot: [
      { id: 536, qty: 1, rate: '100%', category: 'Regular' },
      { id: 565, qty: 55, rate: '~1/18', category: 'Regular' },
      { id: 1127, qty: 0.2, rate: '~1/45', category: 'Alch' },
      { id: 1615, qty: 0.1, rate: '~1/90', category: 'Unique / Rare' }
    ],
    flatGpPerKill: 58000,
    supplies: [[12695, 0.1], [3024, 0.55], [391, 1.3]]
  },
  {
    name: 'Abyssal Sire (85 Slayer)',
    tier: 'Mid-Game',
    combatReq: '85 Slayer · Abyssal Demons',
    defaultKph: 28,
    uniqueSharePct: 60,
    wikiSlug: 'Money_making_guide/Killing_the_Abyssal_Sire',
    gear: {
      weapon: 'Arclight / Osmumten\'s fang',
      shield: 'Dragon defender / Avernic',
      helm: 'Slayer helmet (i)',
      body: 'Bandos chestplate',
      legs: 'Bandos tassets',
      neck: 'Amulet of torture',
      boots: 'Primordial boots',
      special: 'Shadow barrage on vents + PoH pool'
    },
    notes: 'Unsired drops (Abyssal bludgeon, dagger) carry high EV alongside solid rune & herb drops.',
    loot: [
      { id: 565, qty: 75, rate: '~1/14', category: 'Regular' },
      { id: 560, qty: 90, rate: '~1/14', category: 'Regular' },
      { id: 1127, qty: 0.25, rate: '~1/36', category: 'Alch' }
    ],
    flatGpPerKill: 62000,
    supplies: [[12695, 0.1], [2434, 0.3], [385, 1.1]]
  },
  {
    name: 'Kalphite Queen',
    tier: 'Beginner',
    combatReq: '85+ Combat · Desert Hard',
    defaultKph: 22,
    uniqueSharePct: 30,
    wikiSlug: 'Money_making_guide/Killing_the_Kalphite_Queen',
    gear: {
      weapon: 'Osmumten\'s fang / Blowpipe',
      shield: 'Dragon defender / Buckler',
      helm: 'Verac / Serpentine / Masori',
      body: 'Bandos / Masori top',
      legs: 'Bandos / Masori chaps',
      neck: 'Torture / Anguish',
      boots: 'Primordial / Pegasian',
      special: 'Two phases (Melee / Ranged-Magic)'
    },
    notes: 'Steady rune/potion/grape drops; Kalphite princess & Dragon chainbody add occasional spikes.',
    loot: [
      { id: 565, qty: 45, rate: '~1/16', category: 'Regular' },
      { id: 1127, qty: 0.28, rate: '~1/35', category: 'Alch' },
      { id: 1149, qty: 0.04, rate: '~1/128', category: 'Unique / Rare' },
      { id: 1615, qty: 0.12, rate: '~1/80', category: 'Unique / Rare' }
    ],
    flatGpPerKill: 24000,
    supplies: [[12695, 0.1], [2444, 0.1], [2434, 0.3], [385, 1.6]]
  },
  {
    name: 'Sarachnis',
    tier: 'Beginner',
    combatReq: '75+ Combat · Mid-Level',
    defaultKph: 48,
    uniqueSharePct: 26,
    wikiSlug: 'Money_making_guide/Killing_Sarachnis',
    gear: {
      weapon: 'Abyssal whip / Cudgel / Fang',
      shield: 'Dragon defender',
      helm: 'Helm of neitiznot',
      body: 'Fighter torso / Bandos',
      legs: 'Dragon / Bandos tassets',
      neck: 'Amulet of fury / Torture',
      boots: 'Dragon / Primordial boots',
      special: 'Sarachnis cudgel + red spider eggs'
    },
    notes: 'Great beginner boss for red spiders\' eggs, rune items, and Sarachnis cudgel.',
    loot: [
      { id: 223, qty: 35, rate: '~1/10', category: 'Regular' },
      { id: 562, qty: 45, rate: '~1/14', category: 'Regular' },
      { id: 1127, qty: 0.12, rate: '~1/64', category: 'Alch' }
    ],
    flatGpPerKill: 16500,
    supplies: [[12695, 0.06], [2434, 0.2], [379, 1.2]]
  },
  {
    name: 'Dagannoth Rex (Safe-Spot)',
    tier: 'Beginner',
    combatReq: '70+ Combat · Fremennik Isles',
    defaultKph: 45,
    uniqueSharePct: 54,
    wikiSlug: 'Money_making_guide/Killing_Dagannoth_Rex',
    gear: {
      weapon: 'Trident of the seas / Sanguinesti',
      shield: 'Tome of fire / Book of darkness',
      helm: 'Farseer / Ahrim hood',
      body: 'Ahrim robetop / Mystic',
      legs: 'Ahrim robeskirt / Mystic',
      neck: 'Occult necklace',
      boots: 'Infinity / Eternal boots',
      special: 'Safe-spot spinolyp & Rex on ladder'
    },
    notes: 'Berserker ring & Warrior ring carry high EV; low supply usage when safe-spotting.',
    loot: [
      { id: 532, qty: 1, rate: '100%', category: 'Regular' },
      { id: 560, qty: 25, rate: '~1/16', category: 'Regular' },
      { id: 1149, qty: 0.03, rate: '~1/128', category: 'Unique / Rare' }
    ],
    flatGpPerKill: 14000,
    supplies: [[2434, 0.15], [379, 0.6]]
  },
  {
    name: 'King Black Dragon',
    tier: 'Beginner',
    combatReq: '75+ Combat · Wilderness Cave',
    defaultKph: 40,
    uniqueSharePct: 32,
    wikiSlug: 'Money_making_guide/Killing_the_King_Black_Dragon',
    gear: {
      weapon: 'Dragon hunter lance / Zamorakian hasta',
      shield: 'Anti-dragonfire shield / Ward',
      helm: 'Helm of neitiznot / Serpentine',
      body: 'Bandos / Karil top',
      legs: 'Bandos / Karil skirt',
      neck: 'Amulet of torture',
      boots: 'Primordial boots',
      special: 'Burning amulet tele + Super antifire'
    },
    notes: 'Classic dragon boss with dragon bones, black d\'hide, and Dragon pickaxe/visage chance.',
    loot: [
      { id: 536, qty: 1, rate: '100%', category: 'Regular' },
      { id: 1747, qty: 2, rate: '~1/12', category: 'Regular' },
      { id: 1127, qty: 0.14, rate: '~1/50', category: 'Alch' },
      { id: 1149, qty: 0.03, rate: '~1/128', category: 'Unique / Rare' }
    ],
    flatGpPerKill: 11500,
    supplies: [[12695, 0.08], [2434, 0.25], [385, 1.0], [11951, 0.06]]
  },
  {
    name: 'Brutal Black Dragons (77 Slayer)',
    tier: 'Beginner',
    combatReq: '77 Slayer · AFK Ranged',
    defaultKph: 38,
    uniqueSharePct: 4,
    wikiSlug: 'Money_making_guide/Killing_brutal_black_dragons',
    gear: {
      weapon: 'Dragon hunter crossbow / Twisted bow',
      shield: 'Anti-dragonfire shield / Buckler',
      helm: 'Slayer helmet (i) / Masori',
      body: 'Blessed d\'hide / Masori top',
      legs: 'Blessed d\'hide / Masori chaps',
      neck: 'Necklace of anguish',
      boots: 'Pegasian / Dragon boots',
      special: 'Protect from Magic + Ranged prayer'
    },
    notes: 'Low-effort Catacombs Slayer/alt staple; Dragon bones + black d\'hide + rune alchs.',
    loot: [
      { id: 536, qty: 1, rate: '100%', category: 'Regular' },
      { id: 1747, qty: 2, rate: '~1/10', category: 'Regular' },
      { id: 1127, qty: 0.14, rate: '~1/50', category: 'Alch' },
      { id: 1149, qty: 0.03, rate: '~1/128', category: 'Unique / Rare' }
    ],
    flatGpPerKill: 8500,
    supplies: [[2444, 0.12], [2434, 0.3], [11951, 0.05]]
  },
  {
    name: 'Giant Mole (Falador Hard Diary)',
    tier: 'Beginner',
    combatReq: '80+ Combat · Fally Hard',
    defaultKph: 52,
    uniqueSharePct: 0,
    wikiSlug: 'Money_making_guide/Killing_the_Giant_Mole',
    gear: {
      weapon: 'Osmumten\'s fang / Dragon hunter lance',
      shield: 'Dragon defender / Avernic',
      helm: 'Helm of neitiznot',
      body: 'Bandos chestplate',
      legs: 'Bandos tassets',
      neck: 'Amulet of torture',
      boots: 'Primordial boots',
      special: 'Falador shield 3 (Mole locator)'
    },
    notes: 'Mole claws & skins trade to Wyson for bird nests; ultra-steady zero-RNG GP.',
    loot: [
      { id: 7416, qty: 1, rate: '100%', category: 'Regular' },
      { id: 7418, qty: 2.2, rate: '100%', category: 'Regular' },
      { id: 532, qty: 1, rate: '100%', category: 'Regular' }
    ],
    flatGpPerKill: 9500,
    supplies: [[12695, 0.08], [2434, 0.22]]
  },
  {
    name: 'Barrows (Morytania Hard Diary)',
    tier: 'Beginner',
    combatReq: '75+ Combat · Mory Hard',
    defaultKph: 14,
    uniqueSharePct: 55,
    wikiSlug: 'Money_making_guide/Barrows',
    gear: {
      weapon: 'Trident / Blowpipe / Arclight',
      shield: 'Book of darkness / Defender',
      helm: 'Neitiznot / Slayer helm',
      body: 'Ahrim / Karil / Bandos',
      legs: 'Ahrim / Karil / Bandos',
      neck: 'Occult / Torture',
      boots: 'Boots of lightness / Primordial',
      special: 'Barrows teleport + 86% reward potential'
    },
    notes: '+50% runes from Morytania Hard diary; Barrows armor pieces add ~55% of chest EV.',
    loot: [
      { id: 562, qty: 160, rate: '~1/3', category: 'Regular' },
      { id: 560, qty: 95, rate: '~1/4', category: 'Regular' },
      { id: 565, qty: 55, rate: '~1/5', category: 'Regular' },
      { id: 4740, qty: 22, rate: '~1/4', category: 'Regular' }
    ],
    flatGpPerKill: 48000,
    supplies: [[2434, 0.15], [379, 1.5]]
  },
  {
    name: 'Gargoyles (75 Slayer · AFK)',
    tier: 'Beginner',
    combatReq: '75 Slayer · Guthan\'s/SGS',
    defaultKph: 95,
    uniqueSharePct: 2,
    wikiSlug: 'Money_making_guide/Killing_gargoyles',
    gear: {
      weapon: 'Abyssal whip / Guthan\'s warspear',
      shield: 'Dragon defender',
      helm: 'Slayer helmet (i) / Guthan helm',
      body: 'Bandos / Guthan platebody',
      legs: 'Bandos / Guthan chainskirt',
      neck: 'Amulet of torture',
      boots: 'Primordial boots',
      special: 'Rock hammer / Granite hammer passive'
    },
    notes: 'Classic AFK Slayer money maker with alchables, rune ores, and granite mauls.',
    loot: [
      { id: 451, qty: 0.08, rate: '~1/12', category: 'Regular' },
      { id: 449, qty: 0.35, rate: '~1/3', category: 'Regular' },
      { id: 560, qty: 12, rate: '~1/8', category: 'Regular' },
      { id: 562, qty: 15, rate: '~1/8', category: 'Regular' }
    ],
    flatGpPerKill: 7200,
    supplies: [[12695, 0.04]]
  }
];

const ids = [...new Set([
  NATURE_RUNE_ID,
  ASTRAL_RUNE_ID,
  ...recipes.flatMap((r) => [r.out, ...r.ingredients.map((x) => x[0])]),
  ...pvmMethods.flatMap((p) => [...p.loot.map((x) => x.id), ...p.supplies.map((x) => x[0])])
])];

let lastAttempt = null;
let lastSuccess = null;
let lastError = '';
let refreshing = false;
let completedCount = 0;
let lastFailedIds = [];

const price = (v) =>
  typeof v === 'number' && Number.isFinite(v) && v >= 0
    ? v
    : typeof v === 'string' && /^\d+(?:\.\d+)?$/.test(v)
    ? Number(v)
    : null;

function toMillis(ts) {
  const n = price(ts);
  if (n === null || n <= 0) return Date.now();
  return n < 1e12 ? n * 1000 : n;
}

function unwrap(json) {
  return json?.data?.item ?? json?.data ?? json?.item ?? json;
}

function parseGeTrackerItem(body, id) {
  const x = unwrap(body);
  const v = x?.latest ?? x;
  const bid = price(v?.buying ?? v?.buy_price ?? v?.buyPrice ?? v?.low);
  const ask = price(v?.selling ?? v?.sell_price ?? v?.sellPrice ?? v?.high);
  if (bid === null || ask === null) {
    throw Error('No validated buying/selling quotes returned for item ' + id);
  }
  const ts = v?.updated_at ?? v?.last_trade_at ?? v?.observedAt ?? Date.now();
  return { id, bid, ask, vol24h: price(v?.volume) ?? 0, source: 'GE Tracker', observedAt: toMillis(ts) };
}

async function fetchGeTrackerOne(id) {
  const controller = new AbortController();
  const t = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch('https://www.ge-tracker.com/api/items/' + id, {
      headers: {
        Accept: 'application/x.getracker.v2.1+json',
        'User-Agent': 'OSRS-Skill-Profit-Monitor/3.4'
      },
      signal: controller.signal
    });
    if (!res.ok) throw Error('HTTP ' + res.status);
    return parseGeTrackerItem(await res.json(), id);
  } finally {
    clearTimeout(t);
  }
}

async function fetchWikiLatestAnd24h(targetIds) {
  const headers = {
    Accept: 'application/json',
    'User-Agent': 'OSRS-Skill-Profit-Monitor/3.4 (osrs-profit-dashboard)'
  };
  const c1 = new AbortController();
  const c2 = new AbortController();
  const t1 = setTimeout(() => c1.abort(), 12000);
  const t2 = setTimeout(() => c2.abort(), 12000);
  let filled = 0;

  try {
    const [latestRes, dayRes] = await Promise.allSettled([
      fetch('https://prices.runescape.wiki/api/v1/osrs/latest', { headers, signal: c1.signal }),
      fetch('https://prices.runescape.wiki/api/v1/osrs/24h', { headers, signal: c2.signal })
    ]);

    if (latestRes.status !== 'fulfilled' || !latestRes.value.ok) {
      throw Error('Wiki latest HTTP ' + (latestRes.status === 'fulfilled' ? latestRes.value.status : latestRes.reason?.message));
    }
    const latestJson = await latestRes.value.json();
    const latestMap = latestJson?.data || {};

    let dayMap = {};
    if (dayRes.status === 'fulfilled' && dayRes.value.ok) {
      const dayJson = await dayRes.value.json();
      dayMap = dayJson?.data || {};
    }

    for (const id of targetIds) {
      const entry = latestMap[String(id)];
      const dayEntry = dayMap[String(id)];
      const rawBid = price(entry?.low);
      const rawAsk = price(entry?.high);
      const bid = rawBid ?? rawAsk;
      const ask = rawAsk ?? rawBid;
      if (bid !== null && ask !== null) {
        const ts = Math.max(price(entry?.lowTime) || 0, price(entry?.highTime) || 0) || Date.now();
        const vol24h = (price(dayEntry?.highPriceVolume) || 0) + (price(dayEntry?.lowPriceVolume) || 0);
        items.set(id, { id, bid, ask, vol24h, source: 'OSRS Wiki', observedAt: toMillis(ts) });
        filled++;
      }
    }
    return filled;
  } finally {
    clearTimeout(t1);
    clearTimeout(t2);
  }
}

async function getItemHistory(id) {
  const cached = historyCache.get(id);
  if (cached && Date.now() - cached.fetchedAt < 10 * 60 * 1000) {
    return cached.points;
  }
  const controller = new AbortController();
  const t = setTimeout(() => controller.abort(), 9000);
  try {
    const res = await fetch(`https://prices.runescape.wiki/api/v1/osrs/timeseries?timestep=1h&id=${id}`, {
      headers: {
        Accept: 'application/json',
        'User-Agent': 'OSRS-Skill-Profit-Monitor/3.4 (osrs-profit-dashboard)'
      },
      signal: controller.signal
    });
    if (!res.ok) throw Error('Wiki timeseries HTTP ' + res.status);
    const json = await res.json();
    const rawList = Array.isArray(json?.data) ? json.data.slice(-24) : [];
    const points = rawList
      .map((pt) => ({
        t: toMillis(pt?.timestamp),
        avgHigh: price(pt?.avgHighPrice),
        avgLow: price(pt?.avgLowPrice)
      }))
      .filter((p) => p.avgHigh !== null || p.avgLow !== null);
    historyCache.set(id, { fetchedAt: Date.now(), points });
    return points;
  } finally {
    clearTimeout(t);
  }
}

async function update() {
  if (refreshing) return;
  refreshing = true;
  completedCount = 0;
  lastAttempt = Date.now();
  let success = 0;
  let wikiErr = '';
  const stillMissing = [];

  try {
    try {
      success += await fetchWikiLatestAnd24h(ids);
    } catch (e) {
      wikiErr = e.message;
    }
    completedCount = ids.length;

    const missingAfterWiki = ids.filter((id) => !items.has(id));
    for (const id of missingAfterWiki) {
      try {
        items.set(id, await fetchGeTrackerOne(id));
        success++;
      } catch (_) {
        stillMissing.push(id);
      }
      await new Promise((resolve) => setTimeout(resolve, 60));
    }

    lastFailedIds = stillMissing;
    if (success > 0 || items.size > 0) lastSuccess = Date.now();
    lastError = wikiErr && items.size === 0
      ? wikiErr
      : lastFailedIds.length
      ? `${lastFailedIds.length} item IDs missing: ${lastFailedIds.slice(0, 6).join(', ')}`
      : '';
    console.log(new Date().toISOString(), 'Price update', `${items.size}/${ids.length} cached`, lastError);
  } catch (err) {
    lastError = 'Update error: ' + err.message;
    console.error(new Date().toISOString(), lastError);
  } finally {
    refreshing = false;
  }
}

function respond(res, code, body, type = 'application/json; charset=utf-8') {
  res.writeHead(code, {
    'Content-Type': type,
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff'
  });
  res.end(type.startsWith('application/json') ? JSON.stringify(body) : body);
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname === '/ping') {
      return respond(res, 200, {
        ok: true,
        service: 'OSRS Skill & PvM Profit Monitor',
        now: Date.now(),
        refreshing,
        lastSuccess
      });
    }
    if (url.pathname === '/api/state') {
      return respond(res, 200, {
        provider: 'OSRS Wiki Latest+24h + GE Tracker Fallback',
        lastAttempt,
        lastSuccess,
        lastError,
        refreshing,
        completedCount,
        totalItems: ids.length,
        failedIds: lastFailedIds,
        natureRuneId: NATURE_RUNE_ID,
        intervalSeconds: 900,
        items: Object.fromEntries(items),
        recipes,
        pvmMethods
      });
    }
    const histMatch = url.pathname.match(/^\/api\/history\/(\d+)$/);
    if (histMatch) {
      const id = Number(histMatch[1]);
      try {
        const points = await getItemHistory(id);
        return respond(res, 200, { id, points });
      } catch (e) {
        return respond(res, 502, { error: e.message, points: [] });
      }
    }
    if (url.pathname === '/api/refresh' && req.method === 'POST') {
      if (refreshing) {
        return respond(res, 409, { message: 'A refresh is already in progress.', refreshing: true });
      }
      await update();
      return respond(res, 200, {
        message: 'Refresh completed.',
        refreshing: false,
        lastSuccess,
        lastError
      });
    }
    if (url.pathname === '/' || url.pathname === '/index.html') {
      const htmlPath = path.join(__dirname, 'index.html');
      if (!fs.existsSync(htmlPath)) {
        return respond(res, 500, { error: 'index.html not found next to server.js' });
      }
      return respond(res, 200, fs.readFileSync(htmlPath, 'utf8'), 'text/html; charset=utf-8');
    }
    return respond(res, 404, { error: 'Not found' });
  } catch (err) {
    return respond(res, 500, { error: err.message });
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Dashboard: http://localhost:${PORT}`);
  void update();
  setInterval(() => { void update(); }, INTERVAL);
});
