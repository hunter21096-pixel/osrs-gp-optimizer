const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT) || 3000;
const INTERVAL = 15 * 60 * 1000;
const NATURE_RUNE_ID = 561;
const ASTRAL_RUNE_ID = 9075;

const items = new Map();
const historyCache = new Map();

const recipes = [
  { skill: 'Smithing', name: 'Cannonball', lvl: 35, xp: 25.6, cycle: 148, out: 2, outQty: 4, isCannonball: true, buyLimit: 11000, ingredients: [[2353, 1]] },
  { skill: 'Smithing', name: 'Mithril platebody (BF)', lvl: 68, xp: 250, out: 1121, isBlastFurnace: true, invActions: 5, buyLimit: 1000, ingredients: [[2359, 5]] },
  { skill: 'Smithing', name: 'Adamant platebody (BF)', lvl: 88, xp: 312.5, out: 1123, isBlastFurnace: true, invActions: 5, buyLimit: 1000, ingredients: [[2361, 5]] },
  { skill: 'Smithing', name: 'Rune platebody (BF)', lvl: 99, xp: 375, out: 1127, highAlch: 39000, isBlastFurnace: true, invActions: 5, buyLimit: 1000, ingredients: [[2363, 5]] },
  { skill: 'Smithing', name: 'Rune dart tip (BF)', lvl: 89, xp: 75, out: 824, outQty: 10, isBlastFurnace: true, invActions: 27, buyLimit: 1000, ingredients: [[2363, 1]] },

  { skill: 'Herblore', name: 'Prayer potion (3)', lvl: 38, xp: 87.5, out: 139, doses: 3, chemistryEligible: true, buyLimit: 2000, ingredients: [[99, 1], [231, 1]] },
  { skill: 'Herblore', name: 'Super attack (3)', lvl: 45, xp: 100, out: 145, doses: 3, chemistryEligible: true, buyLimit: 2000, ingredients: [[101, 1], [221, 1]] },
  { skill: 'Herblore', name: 'Super strength (3)', lvl: 55, xp: 125, out: 157, doses: 3, chemistryEligible: true, buyLimit: 2000, ingredients: [[105, 1], [225, 1]] },
  { skill: 'Herblore', name: 'Super defence (3)', lvl: 66, xp: 150, out: 163, doses: 3, chemistryEligible: true, buyLimit: 2000, ingredients: [[107, 1], [239, 1]] },
  { skill: 'Herblore', name: 'Ranging potion (3)', lvl: 72, xp: 162.5, out: 169, doses: 3, chemistryEligible: true, buyLimit: 2000, ingredients: [[109, 1], [245, 1]] },
  { skill: 'Herblore', name: 'Saradomin brew (3)', lvl: 81, xp: 180, out: 6687, doses: 3, chemistryEligible: true, buyLimit: 2000, ingredients: [[3002, 1], [6693, 1]] },
  { skill: 'Herblore', name: 'Super restore (3)', lvl: 63, xp: 142.5, out: 3026, doses: 3, chemistryEligible: true, buyLimit: 2000, ingredients: [[3004, 1], [223, 1]] },

  { skill: 'Crafting', name: 'Air battlestaff', lvl: 66, xp: 137.5, out: 1397, highAlch: 9300, buyLimit: 11000, ingredients: [[1391, 1], [573, 1]] },
  { skill: 'Crafting', name: 'Water battlestaff', lvl: 54, xp: 100, out: 1395, highAlch: 9300, buyLimit: 11000, ingredients: [[1391, 1], [571, 1]] },
  { skill: 'Crafting', name: 'Earth battlestaff', lvl: 58, xp: 112.5, out: 1399, highAlch: 9300, buyLimit: 11000, ingredients: [[1391, 1], [575, 1]] },
  { skill: 'Crafting', name: 'Fire battlestaff', lvl: 62, xp: 125, out: 1393, highAlch: 9300, buyLimit: 11000, ingredients: [[1391, 1], [569, 1]] },
  { skill: 'Crafting', name: 'Blue d\'hide body', lvl: 71, xp: 186, out: 2499, highAlch: 4680, buyLimit: 11000, ingredients: [[1751, 3], [1734, 1]] },
  { skill: 'Crafting', name: 'Red d\'hide body', lvl: 77, xp: 210, out: 2501, highAlch: 5580, buyLimit: 11000, ingredients: [[1749, 3], [1734, 1]] },
  { skill: 'Crafting', name: 'Black d\'hide body', lvl: 84, xp: 258, out: 2503, highAlch: 8088, buyLimit: 11000, ingredients: [[1747, 3], [1734, 1]] },
  { skill: 'Crafting', name: 'Diamond bracelet', lvl: 58, xp: 140, out: 11092, buyLimit: 10000, ingredients: [[1601, 1], [2357, 1]] },

  { skill: 'Fletching', name: 'Maple longbow (u)', lvl: 50, xp: 58.3, out: 64, buyLimit: 13000, ingredients: [[1517, 1]] },
  { skill: 'Fletching', name: 'Maple longbow', lvl: 50, xp: 58.3, out: 851, buyLimit: 13000, ingredients: [[64, 1], [1777, 1]] },
  { skill: 'Fletching', name: 'Yew longbow (u)', lvl: 65, xp: 75, out: 66, buyLimit: 11000, ingredients: [[1515, 1]] },
  { skill: 'Fletching', name: 'Yew longbow', lvl: 65, xp: 75, out: 855, highAlch: 1536, buyLimit: 11000, ingredients: [[66, 1], [1777, 1]] },
  { skill: 'Fletching', name: 'Magic longbow (u)', lvl: 80, xp: 91.5, out: 70, buyLimit: 11000, ingredients: [[1513, 1]] },
  { skill: 'Fletching', name: 'Magic longbow', lvl: 80, xp: 91.5, out: 859, highAlch: 1536, buyLimit: 11000, ingredients: [[70, 1], [1777, 1]] },
  { skill: 'Fletching', name: 'Broad bolts', lvl: 55, xp: 4.5, out: 11875, outQty: 10, buyLimit: 11000, ingredients: [[11876, 10], [9143, 10], [314, 10]] },

  { skill: 'Cooking', name: 'Lobster', lvl: 40, xp: 120, out: 379, isCookable: true, baseBurnLvl: 74, gauntletsStopLvl: 64, buyLimit: 13000, ingredients: [[377, 1]] },
  { skill: 'Cooking', name: 'Swordfish', lvl: 45, xp: 140, out: 373, isCookable: true, baseBurnLvl: 86, gauntletsStopLvl: 81, buyLimit: 13000, ingredients: [[372, 1]] },
  { skill: 'Cooking', name: 'Shark', lvl: 80, xp: 210, out: 385, isCookable: true, baseBurnLvl: 99, gauntletsStopLvl: 94, buyLimit: 10000, ingredients: [[383, 1]] },
  { skill: 'Cooking', name: 'Karambwan', lvl: 30, xp: 190, out: 3144, isCookable: true, baseBurnLvl: 99, gauntletsStopLvl: 99, buyLimit: 10000, ingredients: [[3142, 1]] },
  { skill: 'Cooking', name: 'Anglerfish', lvl: 84, xp: 230, out: 13441, isCookable: true, baseBurnLvl: 99, gauntletsStopLvl: 98, buyLimit: 10000, ingredients: [[13439, 1]] }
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
      neck: 'Salve amulet (ei) / Torture',
      boots: 'Primordial boots',
      special: 'BGS / DWH spec swap + Crumble Undead'
    },
    notes: 'Steady non-unique loot (Superior dragon bones + blue d\'hide + rune alchs); low variance.',
    strategyGuide: {
      gearPlan: 'Equip Salve amulet (ei) over Amulet of torture for undead damage/accuracy stacking, pair DHL with Dragon defender/Avernic, and bring a BGS or DWH spec swap if you want faster kills.',
      fightFlow: 'Camp Protect from Magic + Piety. Walk (don\'t run) during acid phase to avoid skipping tiles, Crumble Undead the spawning zombie immediately, and step back two tiles on dragonfire bomb.',
      tripSetup: 'Bring extended super antifire, super combat potion, prayer/restore potions, high-healing food + combo eat, and Lunar Isle/POH bank teleports for quick multi-kill trips.'
    },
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
    strategyGuide: {
      gearPlan: 'Salve amulet (ei) is mandatory; pair DHCB with an anti-dragonfire shield or Dragonfire ward. Elite Void maximizes damage/accuracy, while Karil/Masori trades some bonus for higher ranged defence.',
      fightFlow: 'Camp Protect from Magic + Rigour. Swap from Ruby dragon bolts (e) to Diamond dragon bolts (e) once Vorkath drops below ~35% HP, and clear the spawn with Crumble Undead before walking acid.',
      tripSetup: 'Pack extended super antifire, ranging potion, prayer/restore potions, and combo food. Leave open slots for superior dragon bones, hides, and alch drops.'
    },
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
    name: 'Tormented Demons (Greater Demons)',
    tier: 'Endgame',
    combatReq: '100+ Combat · While Guthix Sleeps',
    defaultKph: 36,
    uniqueSharePct: 56,
    wikiSlug: 'Money_making_guide/Killing_Tormented_Demons',
    gear: {
      weapon: 'Emberlight / Purging staff + Bowfa/Blowpipe',
      shield: 'Dragon defender / Buckler',
      helm: 'Slayer helmet (i) / Masori',
      body: 'Bandos / Masori top',
      legs: 'Bandos / Masori chaps',
      neck: 'Torture / Anguish',
      boots: 'Primordial / Pegasian',
      special: 'DWH / BGS / Arclight or Emberlight spec'
    },
    notes: 'Tormented synapse & Burning claws carry huge EV alongside regular drops.',
    strategyGuide: {
      gearPlan: 'Emberlight (or Arclight) + Bowfa/Blowpipe/ranged swap covers overhead swaps cleanly; DWH or BGS helps shred defence when opening.',
      fightFlow: 'Watch overhead prayers and switch styles when their prayer flips; dodge fire/lava attacks and keep overheads matched to incoming attacks.',
      tripSetup: 'Bring combat/ranging boosts, prayer/restore potions, combo food, and high-alch/teleport runes.'
    },
    loot: [
      { id: 565, qty: 90, rate: '~1/12', category: 'Regular' },
      { id: 560, qty: 85, rate: '~1/12', category: 'Regular' },
      { id: 1127, qty: 0.3, rate: '~1/32', category: 'Alch' }
    ],
    flatGpPerKill: 85000,
    supplies: [[12695, 0.08], [2444, 0.08], [2434, 0.3], [391, 1.2]]
  },
  {
    name: 'Alchemical Hydra (95 Slayer)',
    tier: 'Endgame',
    combatReq: '95 Slayer · Task Only',
    defaultKph: 27,
    uniqueSharePct: 38,
    wikiSlug: 'Money_making_guide/Killing_the_Alchemical_Hydra',
    gear: {
      weapon: 'Bowfa / DHCB / Twisted bow',
      shield: 'Buckler / Dragonfire ward',
      helm: 'Slayer helmet (i)',
      body: 'Crystal / Karil / Masori',
      legs: 'Crystal / Karil / Masori',
      neck: 'Necklace of anguish',
      boots: 'Pegasian boots',
      special: 'Blowpipe / Dragon claws spec'
    },
    notes: 'Hydra bones + alchs cover supplies; Hydra claw & leather carry long-term EV.',
    strategyGuide: {
      gearPlan: 'Slayer helmet (i) is required (on-task only). Build around Bowfa, DHCB, or Twisted bow with high prayer bonus so you can keep offensive prayers active.',
      fightFlow: 'Count attacks in threes: every 3rd attack is either Ranged or Magic (swap overhead on the style change). Lure onto the matching elemental vent during flame phase and step out of lightning.',
      tripSetup: 'Bring prayer potions/restores, ranging boosts, blowpipe/spec weapon, and high-alch runes or rune pouch to save inventory slots.'
    },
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
      weapon: 'Bowfa / Twisted bow + Ancient sceptre',
      shield: 'Crystal / Book of dead',
      helm: 'Crystal helm / Masori',
      body: 'Crystal body / Masori',
      legs: 'Crystal legs / Masori',
      neck: 'Necklace of anguish',
      boots: 'Pegasian boots',
      special: 'BGS / Shadow / Ice barrage swap'
    },
    notes: 'Ancient essence every kill plus high-value Venator shard (1/100) EV.',
    strategyGuide: {
      gearPlan: 'Bring Bowfa or Twisted bow with a compact Magic switch (Ancient sceptre/staff) for freezing/smite; optional BGS if opening on melee/spec.',
      fightFlow: 'Pray Ranged during ranged phase; swap to Protect from Melee on melee phase or step-back kite, dodge spikes, clear teleport portals, and freeze during prayer shield.',
      tripSetup: 'Pack prayer/restore potions, ranging boost, combo food, and quick bank/POH teleports.'
    },
    loot: [
      { id: 27616, qty: 1050, rate: '100%', category: 'Regular' },
      { id: 566, qty: 95, rate: '~1/14', category: 'Regular' },
      { id: 1127, qty: 0.35, rate: '~1/30', category: 'Alch' }
    ],
    flatGpPerKill: 95000,
    supplies: [[2444, 0.16], [3024, 0.4], [391, 1.6]]
  },
  {
    name: 'Vardorvis (DT2 Boss)',
    tier: 'Endgame',
    combatReq: '110+ Combat · Desert Treasure II',
    defaultKph: 26,
    uniqueSharePct: 58,
    wikiSlug: 'Money_making_guide/Killing_Vardorvis',
    gear: {
      weapon: 'Emberlight / Soulreaper axe / Fang',
      shield: 'Dragon defender / Avernic',
      helm: 'Bandos / Torva / Virtus',
      body: 'Bandos chestplate / Torva',
      legs: 'Bandos tassets / Torva',
      neck: 'Amulet of torture',
      boots: 'Primordial boots',
      special: 'DWH / BGS / Claws spec'
    },
    notes: 'Ultor vestige & Chromium ingots carry major EV alongside solid regular drops.',
    strategyGuide: {
      gearPlan: 'High-DPS melee weapon (Emberlight, Soulreaper axe, or Fang) + Torture + BGS/DWH/Claws for burst damage.',
      fightFlow: 'Watch axe spawns and clear/dodge axes while keeping overhead prayers on Ranged/Melee as signaled; stay mobile in enrage phase.',
      tripSetup: 'Bring super combat potions, prayer/restore potions, high-healing food/brews, and fast bank/teleport reset.'
    },
    loot: [
      { id: 565, qty: 110, rate: '~1/12', category: 'Regular' },
      { id: 1615, qty: 0.35, rate: '~1/30', category: 'Regular' },
      { id: 1127, qty: 0.25, rate: '~1/40', category: 'Alch' }
    ],
    flatGpPerKill: 98000,
    supplies: [[12695, 0.1], [3024, 0.35], [391, 1.4]]
  },
  {
    name: 'Duke Sucellus (DT2 Boss)',
    tier: 'Endgame',
    combatReq: '105+ Combat · Desert Treasure II',
    defaultKph: 28,
    uniqueSharePct: 54,
    wikiSlug: 'Money_making_guide/Killing_Duke_Sucellus',
    gear: {
      weapon: 'Emberlight / Fang / Scythe',
      shield: 'Dragon defender / Avernic',
      helm: 'Bandos / Torva',
      body: 'Bandos chestplate / Torva',
      legs: 'Bandos tassets / Torva',
      neck: 'Amulet of torture',
      boots: 'Primordial boots',
      special: 'BGS / DWH spec + Arceuus/Lunar prep'
    },
    notes: 'Magus vestige & ingots drive profit with low supply burn per kill.',
    strategyGuide: {
      gearPlan: 'Emberlight or Fang with BGS/DWH defense reduction makes kills fast and consistent.',
      fightFlow: 'Prepare potions/resists during prep phase, keep Protect from Melee active, step away from gas vents, and dodge eye/shockwave attacks.',
      tripSetup: 'Pack combat boosts, prayer/restore potions, food, and quick bank/POH access.'
    },
    loot: [
      { id: 560, qty: 95, rate: '~1/12', category: 'Regular' },
      { id: 1615, qty: 0.3, rate: '~1/35', category: 'Regular' },
      { id: 1127, qty: 0.25, rate: '~1/40', category: 'Alch' }
    ],
    flatGpPerKill: 88000,
    supplies: [[12695, 0.08], [3024, 0.25], [391, 1.0]]
  },
  {
    name: 'The Whisperer (DT2 Boss)',
    tier: 'Endgame',
    combatReq: '110+ Combat · Desert Treasure II',
    defaultKph: 22,
    uniqueSharePct: 56,
    wikiSlug: 'Money_making_guide/Killing_The_Whisperer',
    gear: {
      weapon: 'Shadow / Sang / Trident + Bowfa',
      shield: 'Elidinis ward / Tome',
      helm: 'Ancestral / Virtus',
      body: 'Ancestral / Virtus top',
      legs: 'Ancestral / Virtus robe',
      neck: 'Occult necklace',
      boots: 'Eternal boots',
      special: 'Sanity restoration + Shadow/Ranged swap'
    },
    notes: 'Bellator vestige & ingots carry high EV with steady rune/essence drops.',
    strategyGuide: {
      gearPlan: 'Strongest magic weapon + optional Bowfa/ranged swap for specific phases; keep sanity management clean.',
      fightFlow: 'Swap between Protect from Magic and Protect from Ranged on attack cues, step into sanity pillars when needed, and avoid tentacles/enrage waves.',
      tripSetup: 'Bring magic boosts, prayer/restore potions, food/brews, and fast teleport/bank reset.'
    },
    loot: [
      { id: 566, qty: 105, rate: '~1/12', category: 'Regular' },
      { id: 27616, qty: 650, rate: '100%', category: 'Regular' },
      { id: 1127, qty: 0.25, rate: '~1/40', category: 'Alch' }
    ],
    flatGpPerKill: 92000,
    supplies: [[2434, 0.35], [391, 1.3]]
  },
  {
    name: 'Nex (God Wars Dungeon)',
    tier: 'Endgame',
    combatReq: '115+ Combat · Ancient Prison',
    defaultKph: 14,
    uniqueSharePct: 72,
    wikiSlug: 'Money_making_guide/Killing_Nex',
    gear: {
      weapon: 'Zaryte crossbow / Bowfa / Fang',
      shield: 'Dragon defender / Buckler',
      helm: 'Masori / Torva',
      body: 'Masori / Bandos / Torva',
      legs: 'Masori / Bandos / Torva',
      neck: 'Anguish / Torture',
      boots: 'Pegasian / Primordial',
      special: 'Ruby bolts (e) + Ancient item for KC'
    },
    notes: 'Torva pieces & Zaryte vambraces dominate EV; high team/duo/trio variance.',
    strategyGuide: {
      gearPlan: 'Wear an Ancient item (Ancient ceremony/d\'hide/etc.) so Ancient spiritual creatures don\'t aggro; bring Ranged (ZCB/Bowfa + Ruby bolts) and Melee switches.',
      fightFlow: 'Follow phase mechanics (Smoke, Shadow, Blood, Ice, Zaros), clear minions quickly, and watch cough/sacrifice/ice prison callouts.',
      tripSetup: 'Bring Saradomin brews, super restores, ranging/combat boosts, ruby/diamond bolts, and emergency teleport.'
    },
    loot: [
      { id: 565, qty: 120, rate: '~1/10', category: 'Regular' },
      { id: 1615, qty: 0.4, rate: '~1/25', category: 'Regular' },
      { id: 6687, qty: 2.0, rate: '~1/12', category: 'Regular' }
    ],
    flatGpPerKill: 135000,
    supplies: [[6687, 1.6], [3024, 0.9], [2444, 0.15]]
  },
  {
    name: 'Zulrah (Bowfa / Mage-Range)',
    tier: 'Mid-Game',
    combatReq: '95+ Combat · Regicide',
    defaultKph: 30,
    uniqueSharePct: 24,
    wikiSlug: 'Money_making_guide/Killing_Zulrah',
    gear: {
      weapon: 'Bowfa / Twisted bow + Trident/Sang',
      shield: 'Crystal / Elidinis ward',
      helm: 'Crystal / Serpentine',
      body: 'Crystal / Masori',
      legs: 'Crystal / Masori',
      neck: 'Anguish / Occult',
      boots: 'Pegasian / Eternal',
      special: 'Ring of suffering (ri) + Recoils'
    },
    notes: 'Guaranteed Zulrah\'s scales every kill; steady mid-game GP.',
    strategyGuide: {
      gearPlan: 'Bowfa + Crystal armor reduces gear-switch clutter while keeping strong ranged DPS; Ring of suffering (i) with recoils handles snakelings cleanly.',
      fightFlow: 'Mage Green phase, Range Blue phase, step out of melee range and pray Melee on Red phase. Use a rotation helper while learning phases.',
      tripSetup: 'Bring Zul-andra teleports or POH/fairy ring, anti-venom+/antipoison, prayer potions, and food.'
    },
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
    notes: 'Zero supply cost; regular rune/gem drops plus Enhanced crystal weapon seed EV.',
    strategyGuide: {
      gearPlan: 'Craft T2 armor while learning or T1 armor for faster prep, plus two T3 weapons (Bow + Halberd/Staff).',
      fightFlow: 'Hunllef switches attack style every 4 attacks and changes prayers mid-fight. Keep moving around tornadoes, hit safe floor tiles, and swap prayers/weapons cleanly.',
      tripSetup: 'Fill inventory with cooked paddlefish before entering the boss room; zero outside GP or supplies required.'
    },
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
      weapon: 'Emberlight / Fang + Bowfa/Blowpipe',
      shield: 'Dragon defender / Buckler',
      helm: 'Slayer helmet (i)',
      body: 'Bandos + Masori/Crystal switch',
      legs: 'Bandos + Masori/Crystal switch',
      neck: 'Torture + Anguish switch',
      boots: 'Primordial / Pegasian',
      special: 'DWH / BGS / Claws + 3-style prayer swaps'
    },
    notes: 'High variance: Zenyte shards (1/300) drive long-term profit.',
    strategyGuide: {
      gearPlan: 'Slayer helmet (i) on Black Demon tasks + Emberlight/Fang and Bowfa/Blowpipe; keep gear switches clean.',
      fightFlow: 'Gorillas switch overhead prayers after taking ~50 damage and switch attack styles after missing 3 hits (or landing). Match your overhead prayer to their active style.',
      tripSetup: 'Bring combat/ranging potions, prayer potions, food, and teleport out/bank.'
    },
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
      weapon: 'Bowfa / Fang',
      shield: 'Crystal shield / Defender',
      helm: 'Crystal helm / Torva',
      body: 'Crystal body / Bandos',
      legs: 'Crystal legs / Bandos',
      neck: 'Necklace of anguish / Torture',
      boots: 'Pegasian / Primordial',
      special: 'BGS / DWH + 6:0/7:0 kite or Blood barrage'
    },
    notes: 'Bandos chestplate, tassets, boots, and hilt drive long-term profit.',
    strategyGuide: {
      gearPlan: 'Wear Zamorak + Saradomin protection so minions don\'t aggro during KC; Bowfa kite or melee + BGS/DWH works well.',
      fightFlow: 'Pray Protect from Melee against Graardor; stay in kite cycle if ranging, and kill the mage minion first once Graardor falls.',
      tripSetup: 'Pack ranging/combat boosts, prayer/restore potions, food, blood barrage/B2P for sustain, and GWD teleports.'
    },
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
      weapon: 'Bowfa / Twisted bow',
      shield: 'Crystal shield / Buckler',
      helm: 'Crystal helm / Masori',
      body: 'Crystal body / Masori',
      legs: 'Crystal legs / Masori',
      neck: 'Necklace of anguish',
      boots: 'Pegasian boots',
      special: 'Stamina kite-run around room'
    },
    notes: 'Saradomin hilt & Armadyl crossbow carry unique EV.',
    strategyGuide: {
      gearPlan: 'Prioritize ranged accuracy, movement speed, and prayer bonus; wear a Saradomin item outside the room.',
      fightFlow: 'Kite around the room perimeter so Zilyana\'s melee doesn\'t connect, pray Protect from Magic, and clear minions after each kill.',
      tripSetup: 'Bring stamina potions if needed, ranging potions, prayer/restore potions, food, and GWD items.'
    },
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
      weapon: 'Bowfa / Twisted bow',
      shield: 'Twisted buckler / Crystal shield',
      helm: 'Crystal helm / Masori mask',
      body: 'Crystal body / Masori top',
      legs: 'Crystal legs / Masori chaps',
      neck: 'Necklace of anguish',
      boots: 'Pegasian boots',
      special: 'Chinchompas on minions + Blood barrage'
    },
    notes: 'Armadyl helmet, chestplate, chainskirt, and hilt carry long-term EV.',
    strategyGuide: {
      gearPlan: 'Stack high Ranged defence + accuracy; bring chinchompas/blood barrage if clearing minions for healing.',
      fightFlow: 'Pray Protect from Ranged, keep HP topped above KO thresholds, and heal on minions between kills if needed.',
      tripSetup: 'Bring ranging potions, prayer/restore potions, high-healing food, and GWD items.'
    },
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
      weapon: 'Emberlight / Arclight / Bowfa',
      shield: 'Dragon defender / Crystal shield',
      helm: 'Slayer helmet (i) / Crystal helm',
      body: 'Bandos / Crystal body',
      legs: 'Bandos / Crystal legs',
      neck: 'Amulet of torture / Anguish',
      boots: 'Primordial / Pegasian',
      special: 'Greater demon task + Zamorak item'
    },
    notes: 'Zamorakian spear, Staff of the dead, and Zamorak hilt drive profit.',
    strategyGuide: {
      gearPlan: 'Emberlight or Arclight shines on demon tasks; wear Zamorak protection for KC.',
      fightFlow: 'Pray Protect from Melee and keep HP healthy against K\'ril\'s prayer-draining slam.',
      tripSetup: 'Pack combat/ranging potions, prayer potions, food, and an escape teleport.'
    },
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
      weapon: 'Emberlight / Arclight / Fang',
      shield: 'Dragon defender / Avernic',
      helm: 'Slayer helmet (i)',
      body: 'Bandos chestplate',
      legs: 'Bandos tassets',
      neck: 'Amulet of torture',
      boots: 'Primordial boots',
      special: 'DWH / BGS + Ghost prayer cycle'
    },
    notes: 'Primordial, Pegasian, and Eternal crystals dominate EV.',
    strategyGuide: {
      gearPlan: 'Slayer helmet (i) on Hellhound tasks + Emberlight/Arclight/Fang + DWH/BGS.',
      fightFlow: 'At ~200 HP, three ghosts spawn (Melee, Ranged, Magic) and attack in order—swap overheads for each ghost, then return to Protect from Melee.',
      tripSetup: 'Bring prayer/restore potions, super combat potions, food, and fast POH/bank cycle.'
    },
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
      weapon: 'Emberlight / Arclight / Fang',
      shield: 'Dragon defender / Avernic',
      helm: 'Slayer helmet (i)',
      body: 'Bandos chestplate',
      legs: 'Bandos tassets',
      neck: 'Amulet of torture',
      boots: 'Primordial boots',
      special: 'DWH / BGS + Shadow barrage on vents'
    },
    notes: 'Unsired drops carry high EV alongside solid rune & herb drops.',
    strategyGuide: {
      gearPlan: 'Slayer helmet (i) on Abyssal Demon tasks + Emberlight/Fang + Shadow barrage/burst for vents.',
      fightFlow: 'Stun Sire, clear the 4 respiratory systems, pray Protect from Melee, dodge miasma, and step back from final explosion.',
      tripSetup: 'Bring super combat potions, prayer potions, food, barrage runes, and quick reset.'
    },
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
      weapon: 'Fang / BGS + Bowfa/Blowpipe',
      shield: 'Dragon defender / Buckler',
      helm: 'Verac / Serpentine / Masori',
      body: 'Bandos / Masori top',
      legs: 'Bandos / Masori chaps',
      neck: 'Torture / Anguish',
      boots: 'Primordial / Pegasian',
      special: 'DWH / BGS for Phase 1 defense'
    },
    notes: 'Steady rune/potion/grape drops; Kalphite princess & Dragon chainbody add spikes.',
    strategyGuide: {
      gearPlan: 'Hybrid melee + ranged setup (Fang/BGS for Phase 1, Bowfa/Blowpipe for Phase 2); Desert Hard diary speeds up access.',
      fightFlow: 'Phase 1 prays Magic (use melee); Phase 2 prays Ranged/Melee (use ranged)—match overhead prayer to her active attack style.',
      tripSetup: 'Pack combat/ranging boosts, prayer potions, and food.'
    },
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
      special: 'BGS / DWH + Protect Melee/Ranged'
    },
    notes: 'Beginner boss for red spiders\' eggs, rune items, and Sarachnis cudgel.',
    strategyGuide: {
      gearPlan: 'Crush or solid melee gear + Dragon defender; BGS/DWH speeds up kills.',
      fightFlow: 'Pray Protect from Melee when she melees and Protect from Ranged on ranged attacks.',
      tripSetup: 'Bring combat boosts, a few prayer potions, and food.'
    },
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
      weapon: 'Trident of the seas / Sang',
      shield: 'Tome of fire / Book of darkness',
      helm: 'Farseer / Ahrim hood',
      body: 'Ahrim robetop / Mystic',
      legs: 'Ahrim robeskirt / Mystic',
      neck: 'Occult necklace',
      boots: 'Infinity / Eternal boots',
      special: 'Safe-spot Rex on ladder'
    },
    notes: 'Berserker ring & Warrior ring carry high EV with low supply use.',
    strategyGuide: {
      gearPlan: 'Magic attack gear + defensive legs/shield if needed for ladder descent.',
      fightFlow: 'Head down ladder safely, pull only Rex to safe spot, and mage him down without aggroing Prime/Supreme.',
      tripSetup: 'Bring powered staff, prayer potions, light food, and teleport.'
    },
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
      weapon: 'DHL / Zamorakian hasta / Bowfa',
      shield: 'Anti-dragonfire shield / Ward',
      helm: 'Helm of neitiznot / Serpentine',
      body: 'Bandos / Karil top',
      legs: 'Bandos / Karil skirt',
      neck: 'Amulet of torture',
      boots: 'Primordial boots',
      special: 'Super antifire + Anti-dragon shield'
    },
    notes: 'Dragon bones, black d\'hide, and Dragon pickaxe/visage chance.',
    strategyGuide: {
      gearPlan: 'Anti-dragonfire shield (or ward) + super antifire potion; keep Wilderness risk reasonable.',
      fightFlow: 'Pray Protect from Melee in melee distance (or Magic if ranging) and watch the entrance.',
      tripSetup: 'Bring super antifire, combat/ranging boost, prayer potion, food, and 1-click teleport.'
    },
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
      weapon: 'DHCB / Bowfa / Twisted bow',
      shield: 'Anti-dragonfire shield / Buckler',
      helm: 'Slayer helmet (i) / Masori',
      body: 'Blessed d\'hide / Masori top',
      legs: 'Blessed d\'hide / Masori chaps',
      neck: 'Necklace of anguish',
      boots: 'Pegasian / Dragon boots',
      special: 'Protect from Magic + Super antifire'
    },
    notes: 'Low-effort Catacombs Slayer/alt staple.',
    strategyGuide: {
      gearPlan: 'Anti-dragonfire shield + super antifire + ranged gear (Slayer helm on task).',
      fightFlow: 'Camp Protect from Magic and ranged offensive prayer.',
      tripSetup: 'Bring super antifire, ranging potions, prayer potions, and teleport.'
    },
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
      weapon: 'Fang / DHL / Whip',
      shield: 'Dragon defender / Avernic',
      helm: 'Helm of neitiznot',
      body: 'Bandos chestplate',
      legs: 'Bandos tassets',
      neck: 'Amulet of torture',
      boots: 'Primordial boots',
      special: 'Falador shield 3 (Mole locator)'
    },
    notes: 'Mole claws & skins trade for bird nests; zero-RNG GP.',
    strategyGuide: {
      gearPlan: 'Falador shield 3/4 for mole locator + strong melee gear.',
      fightFlow: 'Pray Protect from Melee, hit until burrow, use shield pulse to track, and repeat.',
      tripSetup: 'Bring super combat potions, light prayer/food, and Falador teleports.'
    },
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
    strategyGuide: {
      gearPlan: 'Mage/ranged/melee swaps for brothers; Morytania Hard diary boosts rune output.',
      fightFlow: 'Pray Protect from Melee against Dharok and handle brothers safely before looting chest.',
      tripSetup: 'Bring Barrows teleports, spade, light prayer/food.'
    },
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
    strategyGuide: {
      gearPlan: 'Slayer helmet (i) + melee gear + rock hammer / granite hammer passive.',
      fightFlow: 'Auto-retaliate with Protect from Melee (or Guthan/SGS sustain) and smash at low HP.',
      tripSetup: 'Bring super combat potions, alch runes, and bank teleport.'
    },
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
        'User-Agent': 'OSRS-Skill-Profit-Monitor/3.6'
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
    'User-Agent': 'OSRS-Skill-Profit-Monitor/3.6 (osrs-profit-dashboard)'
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
        'User-Agent': 'OSRS-Skill-Profit-Monitor/3.6 (osrs-profit-dashboard)'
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
