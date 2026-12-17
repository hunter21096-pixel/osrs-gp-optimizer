(() => {
  'use strict';

  const byId = (id) => document.getElementById(id);
  const setText = (id, txt) => {
    const el = byId(id);
    if (el) el.textContent = txt;
  };
  const setHidden = (id, hidden) => {
    const el = byId(id);
    if (el) el.hidden = hidden;
  };
  const money = (n) => Math.round(n || 0).toLocaleString('en-US');
  const compactNum = (n) => {
    const v = Number(n) || 0;
    if (v >= 1e6) return (v / 1e6).toFixed(1) + 'M';
    if (v >= 1e3) return (v / 1e3).toFixed(1) + 'K';
    return String(Math.round(v));
  };
  const signedMoney = (n) => {
    const v = Math.round(n || 0);
    return (v > 0 ? '+' : '') + v.toLocaleString('en-US');
  };
  const numVal = (id, min, max, def) => {
    const el = byId(id);
    if (!el) return def;
    const n = Number(el.value);
    return String(el.value).trim() !== '' && Number.isFinite(n) && n >= min && n <= max ? n : def;
  };
  const boolVal = (id, def = false) => {
    const el = byId(id);
    return el ? Boolean(el.checked) : def;
  };
  const strVal = (id, def = '') => {
    const el = byId(id);
    if (!el || el.value === undefined || el.value === null) return def;
    return String(el.value);
  };
  const quoteAgeMinutes = (obs) => Math.max(0, Math.round((Date.now() - (obs || Date.now())) / 60000));
  const spreadPct = (q) => (q && q.ask > 0 ? Math.max(0, ((q.ask - q.bid) / q.ask) * 100) : 0);

  const normalizeText = (s) => String(s || '').trim().toLowerCase().replace(/colloseum/g, 'colosseum');

  const RAIDS_COLOSSEUM_NAMES = new Set([
    'chambers of xeric (cox · solo/trio)',
    'theatre of blood (tob · 3–4 man)',
    'theatre of blood (tob · 3-4 man)',
    'tombs of amascut (toa · 300+ raid level)',
    'fortis colosseum (wave clears / sol heredit)'
  ]);

  const normalizeTierChoice = (raw) => {
    const norm = normalizeText(raw);
    if (!norm || norm === 'all') return 'All';
    if (
      norm === 'raids & fortis colosseum' ||
      norm === 'raids' ||
      norm === 'fortis colosseum' ||
      norm === 'colosseum'
    ) {
      return 'Raids & Fortis Colosseum';
    }
    if (norm === 'endgame') return 'Endgame';
    if (norm === 'mid-game' || norm === 'midgame') return 'Mid-Game';
    if (norm === 'beginner') return 'Beginner';
    return 'All';
  };

  const syncTierSelectDom = (tierValue) => {
    const sel = byId('pvm-tier-select');
    if (!sel) return;
    const normalized = normalizeTierChoice(tierValue);
    const options = Array.from(sel.options || []);
    const exact = options.find((o) => o.value === normalized);
    if (exact) {
      sel.value = exact.value;
      return;
    }
    const byNorm = options.find((o) => normalizeTierChoice(o.value) === normalized);
    if (byNorm) {
      sel.value = byNorm.value;
    }
  };

  const isRaidsOrColosseumMethod = (method) => {
    const curTier = normalizeText(method?.tier);
    const curName = normalizeText(method?.name);
    if (RAIDS_COLOSSEUM_NAMES.has(curName)) return true;
    return (
      curTier === 'raids' ||
      curTier === 'raids & fortis colosseum' ||
      curTier === 'fortis colosseum' ||
      curTier === 'colosseum'
    );
  };

  const matchesTier = (method, selectedTier) => {
    const sel = normalizeTierChoice(selectedTier);
    if (sel === 'All') return true;
    if (sel === 'Raids & Fortis Colosseum') {
      return isRaidsOrColosseumMethod(method);
    }
    if (isRaidsOrColosseumMethod(method)) return false;
    return normalizeText(method?.tier) === normalizeText(sel);
  };

  const FALLBACK_PVM_METHODS = [
    {
      name: 'Chambers of Xeric (CoX · Solo/Trio)',
      tier: 'Raids',
      combatReq: '110+ Combat · Raids 1',
      defaultKph: 2.5,
      uniqueSharePct: 76,
      wikiSlug: 'Money_making_guide/Chambers_of_Xeric',
      gear: {
        weapon: 'Twisted bow / Bowfa + Trident/Shadow + Lance/Fang',
        shield: 'Dragon defender / Buckler / Elidinis ward',
        helm: 'Ancestral / Masori / Torva',
        body: 'Ancestral / Masori / Torva',
        legs: 'Ancestral / Masori / Torva',
        neck: 'Occult / Anguish / Torture',
        boots: 'Eternal / Pegasian / Primordial',
        special: 'DWH / BGS spec + 4:0 / 3:1 Olm skip'
      },
      notes: 'Twisted bow, Dex/Arcane prayers, Ancestral, and Claws carry major EV; purple variance.',
      strategyGuide: {
        gearPlan: 'Bring a balanced 3-style setup (Magic, Ranged, Melee) plus a Dragon warhammer or Bandos godsword for boss/Olm defense reduction.',
        fightFlow: 'Scout/clear demi-bosses and puzzle rooms cleanly, then run 4:0 (ranged) or 3:1 (melee) cycles on Great Olm while matching prayers to telegraphs/portals.',
        tripSetup: 'Pack stamina potions, super restores/prayer potions, Saradomin brews, ranging/combat/magic boosts, and home/raid teleports.'
      },
      loot: [
        { id: 565, qty: 240, rate: '~1/2', category: 'Regular' },
        { id: 566, qty: 260, rate: '~1/2', category: 'Regular' },
        { id: 1615, qty: 1.2, rate: '~1/3', category: 'Regular' },
        { id: 1127, qty: 0.8, rate: '~1/4', category: 'Alch' }
      ],
      flatGpPerKill: 1150000,
      supplies: [[6687, 3.5], [3024, 2.0], [3018, 0.5], [12695, 0.25], [2444, 0.25]]
    },
    {
      name: 'Theatre of Blood (ToB · 3–4 Man)',
      tier: 'Raids',
      combatReq: '115+ Combat · Raids 2',
      defaultKph: 2.8,
      uniqueSharePct: 78,
      wikiSlug: 'Money_making_guide/Theatre_of_Blood',
      gear: {
        weapon: 'Scythe of vitur / Fang / Whip + Blowpipe + Sang/Shadow',
        shield: 'Avernic defender / Dragon defender',
        helm: 'Torva / Bandos / Void / Ancestral',
        body: 'Torva / Bandos / Void / Ancestral',
        legs: 'Torva / Bandos / Void / Ancestral',
        neck: 'Torture / Anguish / Occult',
        boots: 'Primordial / Pegasian / Eternal',
        special: 'DWH / BGS + Dawnbringer / Verzik P2-P3'
      },
      notes: 'Scythe, Avernic defender, and Justiciar/Sanguinesti drive profit; high team synergy.',
      strategyGuide: {
        gearPlan: 'Prioritize high melee DPS (Scythe/Fang/Whip) + BGS/DWH defense drain, with Blowpipe/Ranged and a Magic/Dawnbringer swap for room mechanics.',
        fightFlow: 'Coordinate Maiden crabs/freeze, Bloat stun/walk, Nylocas roles, Sotetseg maze, Xarpus exhumeds/healing, and Verzik P1–P3 tanking, crab bounce, and lightning.',
        tripSetup: 'Bring Saradomin brews, super restores, super combats, ranging boost, stamina/bastion as needed, and ToB teleports.'
      },
      loot: [
        { id: 565, qty: 320, rate: '~1/2', category: 'Regular' },
        { id: 560, qty: 280, rate: '~1/2', category: 'Regular' },
        { id: 1127, qty: 1.1, rate: '~1/3', category: 'Alch' }
      ],
      flatGpPerKill: 1350000,
      supplies: [[6687, 3.0], [3024, 1.8], [12695, 0.25], [2444, 0.2]]
    },
    {
      name: 'Tombs of Amascut (ToA · 300+ Raid Level)',
      tier: 'Raids',
      combatReq: '105+ Combat · Raids 3',
      defaultKph: 2.4,
      uniqueSharePct: 74,
      wikiSlug: 'Money_making_guide/Tombs_of_Amascut',
      gear: {
        weapon: "Tumeken's shadow / Bowfa / Fang + Keris partisan",
        shield: 'Elidinis ward / Buckler / Dragon defender',
        helm: 'Ancestral / Masori / Bandos',
        body: 'Ancestral / Masori / Bandos',
        legs: 'Ancestral / Masori / Bandos',
        neck: 'Occult / Anguish / Torture',
        boots: 'Eternal / Pegasian / Primordial',
        special: 'BGS / DWH + Adrenaline / Sun Keris'
      },
      notes: "Tumeken's shadow, Masori, Lightbearer, and Fang carry EV; scales with raid invocation level.",
      strategyGuide: {
        gearPlan: 'Bring a strong 3-style setup (Magic for Akkha/Warden, Ranged for Zebak/Baba/Warden, Melee/Fang/Keris for Kephri/Baba) plus BGS/DWH and Lightbearer/ultor.',
        fightFlow: 'Adapt invocations to your comfort level, handle room mechanics cleanly (Zebak waves/jugs, Kephri swarms/solitaire, Akkha memory/quadrants, Baba boulders/monkeys, Wardens).',
        tripSetup: 'Pack ambrosia/honey locusts or brews, super restores, ranging/combat/magic boosts, anti-poison/sanfew if needed, and Menaphos/ToA teleports.'
      },
      loot: [
        { id: 565, qty: 220, rate: '~1/2', category: 'Regular' },
        { id: 566, qty: 210, rate: '~1/2', category: 'Regular' },
        { id: 1615, qty: 1.0, rate: '~1/3', category: 'Regular' },
        { id: 1127, qty: 0.7, rate: '~1/4', category: 'Alch' }
      ],
      flatGpPerKill: 1200000,
      supplies: [[6687, 2.8], [3024, 1.8], [12695, 0.2], [2444, 0.2]]
    },
    {
      name: 'Fortis Colosseum (Wave Clears / Sol Heredit)',
      tier: 'Raids',
      combatReq: '115+ Combat · Varlamore',
      defaultKph: 2.2,
      uniqueSharePct: 62,
      wikiSlug: 'Money_making_guide/Fortis_Colosseum',
      gear: {
        weapon: 'Scythe / Emberlight / Fang + Bowfa/Tbow + Shadow/Sang',
        shield: 'Avernic / Buckler / Ward',
        helm: 'Masori / Bandos / Torva / Ancestral',
        body: 'Masori / Bandos / Torva / Ancestral',
        legs: 'Masori / Bandos / Torva / Ancestral',
        neck: 'Anguish / Torture / Occult',
        boots: 'Pegasian / Primordial / Eternal',
        special: 'DWH / BGS + Pillar line-of-sight & Sol Heredit'
      },
      notes: 'Sunfire fanatic armor, echo crystals, and splinters/coins carry profit; modifiers shape wave difficulty.',
      strategyGuide: {
        gearPlan: 'Bring a multi-style setup capable of handling melee, ranged, and magic enemies plus a defense-drain or burst spec weapon for tough waves and Sol Heredit.',
        fightFlow: "Use pillars to break line-of-sight and stack/isolate enemies one by one, pick modifiers carefully (avoiding brutal combos when possible), and follow Sol Heredit's grapple/laser/slam cues.",
        tripSetup: 'Pack Saradomin brews, super restores, combat/ranging/magic boosts, and Varlamore/Colosseum teleports.'
      },
      loot: [
        { id: 565, qty: 180, rate: '~1/2', category: 'Regular' },
        { id: 1615, qty: 0.9, rate: '~1/3', category: 'Regular' },
        { id: 1127, qty: 0.65, rate: '~1/4', category: 'Alch' }
      ],
      flatGpPerKill: 980000,
      supplies: [[6687, 2.5], [3024, 1.6], [12695, 0.2], [2444, 0.2]]
    },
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
      notes: "Steady non-unique loot (Superior dragon bones + blue d'hide + rune alchs); low variance.",
      strategyGuide: {
        gearPlan: 'Equip Salve amulet (ei) over Amulet of torture for undead damage/accuracy stacking, pair DHL with Dragon defender/Avernic, and bring a BGS or DWH spec swap if you want faster kills.',
        fightFlow: "Camp Protect from Magic + Piety. Walk (don't run) during acid phase to avoid skipping tiles, Crumble Undead the spawning zombie immediately, and step back two tiles on dragonfire bomb.",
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
        special: 'DWH / BGS / Emberlight spec'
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
        gearPlan: "Wear an Ancient item so Ancient spiritual creatures don't aggro; bring Ranged (ZCB/Bowfa + Ruby bolts) and Melee switches.",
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
      notes: "Guaranteed Zulrah's scales every kill; steady mid-game GP.",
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
        gearPlan: "Wear Zamorak + Saradomin protection so minions don't aggro during KC; Bowfa kite or melee + BGS/DWH works well.",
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
        fightFlow: "Kite around the room perimeter so Zilyana's melee doesn't connect, pray Protect from Magic, and clear minions after each kill.",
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
      name: "Kree'arra (Armadyl GWD)",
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
      name: "K'ril Tsutsaroth (Zamorak GWD)",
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
        fightFlow: "Pray Protect from Melee and keep HP healthy against K'ril's prayer-draining slam.",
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
      notes: "Beginner boss for red spiders' eggs, rune items, and Sarachnis cudgel.",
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
      notes: "Dragon bones, black d'hide, and Dragon pickaxe/visage chance.",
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
        body: "Blessed d'hide / Masori top",
        legs: "Blessed d'hide / Masori chaps",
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
      name: "Gargoyles (75 Slayer · AFK)",
      tier: 'Beginner',
      combatReq: "75 Slayer · Guthan's/SGS",
      defaultKph: 95,
      uniqueSharePct: 2,
      wikiSlug: 'Money_making_guide/Killing_gargoyles',
      gear: {
        weapon: "Abyssal whip / Guthan's warspear",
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

  const FALLBACK_RECIPES = [
    { skill: 'Smithing', name: 'Cannonballs (Steel bar)', lvl: 35, out: 2, outQty: 4, isCannonball: true, xp: 25.6, buyLimit: 10000, ingredients: [[2353, 1]] },
    { skill: 'Smithing', name: 'Rune platebody', lvl: 99, out: 1127, outQty: 1, xp: 375, cycle: 2.4, invActions: 5, buyLimit: 40, ingredients: [[2363, 5]] },
    { skill: 'Herblore', name: 'Prayer potion (3)', lvl: 38, out: 139, outQty: 1, doses: 3, chemistryEligible: true, xp: 87.5, buyLimit: 2000, ingredients: [[99, 1], [231, 1]] },
    { skill: 'Herblore', name: 'Super combat potion (4)', lvl: 90, out: 12695, outQty: 1, doses: 4, chemistryEligible: false, xp: 150, buyLimit: 2000, ingredients: [[269, 1], [2436, 1], [2440, 1], [2442, 1]] },
    { skill: 'Crafting', name: 'Diamond bracelet', lvl: 56, out: 11092, outQty: 1, xp: 140, buyLimit: 10000, ingredients: [[2357, 1], [1601, 1]] },
    { skill: 'Fletching', name: 'Yew longbow (u)', lvl: 70, out: 66, outQty: 1, xp: 75, buyLimit: 11000, ingredients: [[1515, 1]] },
    { skill: 'Cooking', name: 'Manta ray', lvl: 91, out: 391, outQty: 1, isCookable: true, baseBurnLvl: 99, gauntletsStopLvl: 94, xp: 216.3, buyLimit: 13000, ingredients: [] }
  ];

  const FALLBACK_ITEMS = {
    2: { bid: 185, ask: 192, vol24h: 1850000, observedAt: Date.now() - 120000 },
    139: { bid: 7450, ask: 7650, vol24h: 240000, observedAt: Date.now() - 180000 },
    223: { bid: 1750, ask: 1850, vol24h: 95000, observedAt: Date.now() - 240000 },
    231: { bid: 220, ask: 245, vol24h: 310000, observedAt: Date.now() - 180000 },
    269: { bid: 5800, ask: 6100, vol24h: 88000, observedAt: Date.now() - 240000 },
    379: { bid: 210, ask: 235, vol24h: 420000, observedAt: Date.now() - 180000 },
    385: { bid: 790, ask: 830, vol24h: 610000, observedAt: Date.now() - 180000 },
    391: { bid: 1240, ask: 1295, vol24h: 540000, observedAt: Date.now() - 180000 },
    449: { bid: 1180, ask: 1240, vol24h: 210000, observedAt: Date.now() - 300000 },
    451: { bid: 10900, ask: 11250, vol24h: 145000, observedAt: Date.now() - 300000 },
    532: { bid: 310, ask: 340, vol24h: 290000, observedAt: Date.now() - 240000 },
    536: { bid: 2450, ask: 2560, vol24h: 720000, observedAt: Date.now() - 180000 },
    560: { bid: 192, ask: 204, vol24h: 1950000, observedAt: Date.now() - 120000 },
    561: { bid: 105, ask: 114, vol24h: 1500000, observedAt: Date.now() - 120000 },
    562: { bid: 88, ask: 96, vol24h: 1600000, observedAt: Date.now() - 120000 },
    563: { bid: 148, ask: 158, vol24h: 980000, observedAt: Date.now() - 180000 },
    565: { bid: 298, ask: 312, vol24h: 2400000, observedAt: Date.now() - 120000 },
    566: { bid: 142, ask: 151, vol24h: 1700000, observedAt: Date.now() - 180000 },
    1127: { bid: 38200, ask: 38700, vol24h: 82000, observedAt: Date.now() - 240000 },
    1149: { bid: 59500, ask: 62000, vol24h: 24000, observedAt: Date.now() - 300000 },
    1515: { bid: 1120, ask: 1180, vol24h: 850000, observedAt: Date.now() - 180000 },
    1601: { bid: 2320, ask: 2450, vol24h: 190000, observedAt: Date.now() - 240000 },
    1615: { bid: 10400, ask: 10850, vol24h: 135000, observedAt: Date.now() - 240000 },
    1747: { bid: 7900, ask: 8250, vol24h: 165000, observedAt: Date.now() - 240000 },
    1751: { bid: 2150, ask: 2290, vol24h: 215000, observedAt: Date.now() - 240000 },
    2353: { bid: 545, ask: 575, vol24h: 920000, observedAt: Date.now() - 180000 },
    2357: { bid: 145, ask: 160, vol24h: 760000, observedAt: Date.now() - 240000 },
    2363: { bid: 11600, ask: 12050, vol24h: 125000, observedAt: Date.now() - 240000 },
    2434: { bid: 8200, ask: 8500, vol24h: 340000, observedAt: Date.now() - 180000 },
    2436: { bid: 2450, ask: 2620, vol24h: 120000, observedAt: Date.now() - 240000 },
    2440: { bid: 7950, ask: 8300, vol24h: 140000, observedAt: Date.now() - 240000 },
    2442: { bid: 1650, ask: 1800, vol24h: 95000, observedAt: Date.now() - 240000 },
    2444: { bid: 4950, ask: 5200, vol24h: 210000, observedAt: Date.now() - 180000 },
    3018: { bid: 2250, ask: 2450, vol24h: 65000, observedAt: Date.now() - 300000 },
    3024: { bid: 11400, ask: 11850, vol24h: 290000, observedAt: Date.now() - 180000 },
    4740: { bid: 95, ask: 110, vol24h: 410000, observedAt: Date.now() - 240000 },
    6687: { bid: 6850, ask: 7150, vol24h: 270000, observedAt: Date.now() - 180000 },
    7416: { bid: 3900, ask: 4150, vol24h: 85000, observedAt: Date.now() - 240000 },
    7418: { bid: 1650, ask: 1820, vol24h: 110000, observedAt: Date.now() - 240000 },
    11092: { bid: 3150, ask: 3350, vol24h: 75000, observedAt: Date.now() - 240000 },
    11951: { bid: 3450, ask: 3700, vol24h: 90000, observedAt: Date.now() - 240000 },
    12695: { bid: 16800, ask: 17400, vol24h: 180000, observedAt: Date.now() - 180000 },
    12913: { bid: 14200, ask: 14900, vol24h: 55000, observedAt: Date.now() - 300000 },
    12934: { bid: 168, ask: 178, vol24h: 2600000, observedAt: Date.now() - 120000 },
    12938: { bid: 6400, ask: 6800, vol24h: 85000, observedAt: Date.now() - 240000 },
    21944: { bid: 540, ask: 580, vol24h: 490000, observedAt: Date.now() - 180000 },
    21946: { bid: 510, ask: 550, vol24h: 460000, observedAt: Date.now() - 180000 },
    22124: { bid: 4850, ask: 5050, vol24h: 390000, observedAt: Date.now() - 180000 },
    22786: { bid: 5200, ask: 5500, vol24h: 120000, observedAt: Date.now() - 240000 },
    27616: { bid: 92, ask: 102, vol24h: 1400000, observedAt: Date.now() - 180000 }
  };

  const ITEM_NAMES = {
    2: 'Cannonball', 66: 'Yew longbow (u)', 99: 'Ranarr potion (unf)', 139: 'Prayer potion (3)',
    223: "Red spiders' eggs", 231: 'Snape grass', 269: 'Torstol', 379: 'Lobster', 385: 'Shark',
    391: 'Manta ray', 449: 'Adamantite ore', 451: 'Runite ore', 532: 'Big bones', 536: 'Dragon bones',
    560: 'Death rune', 561: 'Nature rune', 562: 'Chaos rune', 563: 'Law rune', 565: 'Blood rune',
    566: 'Soul rune', 1127: 'Rune platebody', 1149: 'Dragon med helm', 1515: 'Yew logs',
    1601: 'Diamond', 1615: 'Dragonstone', 1747: 'Black dragonhide', 1751: 'Blue dragonhide',
    2353: 'Steel bar', 2357: 'Gold bar', 2363: 'Runite bar', 2434: 'Prayer potion (4)',
    2436: 'Super attack (4)', 2440: 'Super strength (4)', 2442: 'Super defence (4)',
    2444: 'Ranging potion (4)', 3018: 'Super energy (3)', 3024: 'Super restore (4)', 4740: 'Bolt rack',
    6687: 'Saradomin brew (3)', 7416: 'Mole claw', 7418: 'Mole skin', 11092: 'Diamond bracelet',
    11951: 'Extended super antifire (4)', 12695: 'Super combat potion (4)', 12913: 'Anti-venom+ (4)',
    12934: "Zulrah's scales", 12938: 'Zul-andra teleport', 21944: 'Ruby dragon bolts (e)',
    21946: 'Diamond dragon bolts (e)', 22124: 'Superior dragon bones', 22786: 'Hydra bones',
    27616: 'Ancient essence'
  };
  const itemName = (id) => ITEM_NAMES[id] || `Item #${id}`;

  const XP_FOR_LEVEL = (() => {
    const arr = [0, 0];
    let points = 0;
    for (let lvl = 1; lvl < 99; lvl++) {
      points += Math.floor(lvl + 300 * Math.pow(2, lvl / 7));
      arr.push(Math.floor(points / 4));
    }
    return arr;
  })();

  const ALLOWED_SKILLS = ['All', 'Smithing', 'Herblore', 'Crafting', 'Fletching', 'Cooking'];
  const INPUT_KEYS = ['level', 'targetlevel', 'currentxp', 'bank', 'actionrate', 'minvol', 'mingph', 'budget', 'cashstack', 'cofferfee', 'mode', 'chem', 'dosemode'];
  const CHECK_KEYS = ['doublemould', 'coalbag', 'gauntlets', 'profitable', 'nearbreakeven', 'favonly'];
  const PVM_INPUT_KEYS = ['pvm-kph-mult', 'pvm-custom-kph', 'pvm-supply-mult', 'pvm-max-unique'];
  const PVM_CHECK_KEYS = ['pvm-include-uniques', 'pvm-favonly'];
  const SESSION_KEY = 'osrs_gp_session_v48';

  let domain = 'pvm';
  let skill = 'Smithing';
  let pvmTier = 'All';
  let sortKey = 'gph';
  let sortAsc = false;
  let pvmSortKey = 'netGph';
  let pvmSortAsc = false;
  let selectedKey = null;
  let expandedPvmName = null;
  let selectedDropId = null;
  let comparedKey = null;
  let favorites = new Set();
  let pvmFavorites = new Set();
  let lastComputedRows = [];
  let lastComputedPvm = [];
  let currentInspectedRow = null;
  let historyRequestId = 0;
  let pvmHistoryRequestId = 0;
  let state = {
    items: FALLBACK_ITEMS,
    recipes: FALLBACK_RECIPES,
    pvmMethods: FALLBACK_PVM_METHODS,
    natureRuneId: 561,
    lastSuccess: null,
    refreshing: false
  };

  function resetFilterValuesOnly() {
    const setVal = (id, v) => { if (byId(id)) byId(id).value = v; };
    const setChk = (id, c) => { if (byId(id)) byId(id).checked = c; };

    setVal('level', '99');
    setVal('targetlevel', '99');
    setVal('currentxp', '0');
    setVal('bank', '9');
    setVal('actionrate', '2200');
    setVal('minvol', '0');
    setVal('mingph', '0');
    setVal('budget', '0');
    setVal('cashstack', '0');
    setVal('cofferfee', '0');
    setVal('mode', 'instant');
    setVal('chem', '0');
    setVal('dosemode', 'as_is');
    setVal('search', '');
    setChk('doublemould', false);
    setChk('coalbag', false);
    setChk('gauntlets', false);
    setChk('profitable', false);
    setChk('nearbreakeven', false);
    setChk('favonly', false);

    setVal('pvm-kph-mult', '100');
    setVal('pvm-custom-kph', '0');
    setVal('pvm-supply-mult', '100');
    setVal('pvm-max-unique', '100');
    setVal('pvm-search', '');
    setChk('pvm-include-uniques', true);
    setChk('pvm-favonly', false);
  }

  function loadSessionTabState() {
    resetFilterValuesOnly();
    try {
      for (const k of Object.keys(sessionStorage)) {
        if (k.startsWith('osrs_gp_session_') && k !== SESSION_KEY) {
          sessionStorage.removeItem(k);
        }
      }
      const raw = sessionStorage.getItem(SESSION_KEY);
      if (!raw) return;
      const p = JSON.parse(raw);
      if (p.domain === 'pvm' || p.domain === 'skilling') domain = p.domain;
      if (ALLOWED_SKILLS.includes(p.skill)) skill = p.skill;
      if (typeof p.pvmTier === 'string') pvmTier = normalizeTierChoice(p.pvmTier);
      if (typeof p.sortKey === 'string') sortKey = p.sortKey;
      if (typeof p.sortAsc === 'boolean') sortAsc = p.sortAsc;
      if (typeof p.pvmSortKey === 'string') pvmSortKey = p.pvmSortKey;
      if (typeof p.pvmSortAsc === 'boolean') pvmSortAsc = p.pvmSortAsc;
      if (typeof p.expandedPvmName === 'string' || p.expandedPvmName === null) expandedPvmName = p.expandedPvmName;
      if (Array.isArray(p.favorites)) favorites = new Set(p.favorites);
      if (Array.isArray(p.pvmFavorites)) pvmFavorites = new Set(p.pvmFavorites);
    } catch (_) {}
  }

  function saveSessionTabState() {
    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify({
        domain, skill, pvmTier, sortKey, sortAsc, pvmSortKey, pvmSortAsc,
        expandedPvmName, favorites: [...favorites], pvmFavorites: [...pvmFavorites]
      }));
    } catch (_) {}
  }

  function setDomain(nextDomain) {
    domain = nextDomain === 'skilling' ? 'skilling' : 'pvm';
    const isPvm = domain === 'pvm';
    if (byId('domain-skilling')) byId('domain-skilling').setAttribute('aria-selected', String(!isPvm));
    if (byId('domain-pvm')) byId('domain-pvm').setAttribute('aria-selected', String(isPvm));
    setHidden('skill-selector-box', isPvm);
    setHidden('pvm-selector-box', !isPvm);
    setHidden('skilling-controls', isPvm);
    setHidden('skilling-board', isPvm);
    setHidden('pvm-controls', !isPvm);
    setHidden('pvm-board', !isPvm);
    if (isPvm) setHidden('inspector', true);
    saveSessionTabState();
    render();
  }

  function setActiveSkill(nextSkill) {
    skill = ALLOWED_SKILLS.includes(nextSkill) ? nextSkill : 'Smithing';
    selectedKey = null;
    if (byId('skill-select')) byId('skill-select').value = skill;
    setText('heading', skill === 'All' ? 'All skills profit leaderboard' : (skill + ' profit leaderboard'));
    saveSessionTabState();
  }

  function toggleFavorite(rowKey) {
    if (favorites.has(rowKey)) favorites.delete(rowKey);
    else favorites.add(rowKey);
    saveSessionTabState();
    render();
  }

  function togglePvmFavorite(name) {
    if (pvmFavorites.has(name)) pvmFavorites.delete(name);
    else pvmFavorites.add(name);
    saveSessionTabState();
    render();
  }

  function applyPreset(name) {
    setDomain('skilling');
    if (name === 'flip') {
      byId('mode').value = 'patient';
      byId('profitable').checked = true;
      byId('nearbreakeven').checked = true;
      byId('mingph').value = '0';
      byId('minvol').value = '1000';
    } else if (name === 'afk') {
      byId('bank').value = '14';
      byId('actionrate').value = '1600';
      byId('profitable').checked = false;
      byId('nearbreakeven').checked = true;
      byId('mingph').value = '0';
    } else if (name === 'maxgp') {
      byId('mode').value = 'instant';
      byId('bank').value = '7';
      byId('actionrate').value = '2500';
      byId('profitable').checked = true;
      byId('nearbreakeven').checked = false;
      byId('mingph').value = '100000';
      byId('minvol').value = '5000';
    } else if (name === 'all') {
      resetFilterValuesOnly();
    }
    render();
  }

  function burnRateFor(r, lvl, hasGauntlets) {
    if (!r.isCookable || lvl >= 99) return 0;
    const stopLvl = (hasGauntlets && r.gauntletsStopLvl) ? r.gauntletsStopLvl : (r.baseBurnLvl || 99);
    if (lvl >= stopLvl) return 0;
    const startRate = hasGauntlets ? 0.16 : 0.25;
    const span = Math.max(1, stopLvl - r.lvl);
    const remaining = Math.max(0, stopLvl - lvl);
    return Math.min(0.45, (remaining / span) * startRate);
  }

  function isFreshQuote(q) {
    return !!(q && typeof q.bid === 'number' && Number.isFinite(q.bid) && typeof q.ask === 'number' && Number.isFinite(q.ask));
  }

  async function drawSparkline(itemId, svg, rangeEl, reqCounterFn) {
    if (!svg || !rangeEl) return;
    const reqId = reqCounterFn();
    svg.innerHTML = '<text x="120" y="27" text-anchor="middle" fill="#9fb8a6" font-size="11">Loading 24h history…</text>';
    rangeEl.textContent = '—';

    try {
      const res = await fetch('/api/history/' + itemId);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      if (reqId !== reqCounterFn(true)) return;
      const vals = (Array.isArray(data?.points) ? data.points : [])
        .map((p) => (typeof p.avgHigh === 'number' ? p.avgHigh : p.avgLow))
        .filter((v) => typeof v === 'number');

      if (vals.length < 2) {
        svg.innerHTML = '<text x="120" y="27" text-anchor="middle" fill="#9fb8a6" font-size="11">Demo / no live 24h history</text>';
        return;
      }
      const minV = Math.min(...vals);
      const maxV = Math.max(...vals);
      const span = Math.max(1, maxV - minV);
      const coords = vals.map((v, idx) => {
        const x = 6 + (idx / (vals.length - 1)) * 228;
        const y = 40 - ((v - minV) / span) * 32;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      });
      const trendingUp = vals[vals.length - 1] >= vals[0];
      const stroke = trendingUp ? '#8ef0a7' : '#ffd27d';
      svg.innerHTML = `<polyline fill="none" stroke="${stroke}" stroke-width="2" points="${coords.join(' ')}" />`;
      rangeEl.textContent = `${itemName(itemId)}: ${money(minV)}–${money(maxV)} gp`;
    } catch (_) {
      if (reqId !== reqCounterFn(true)) return;
      const q = state?.items?.[itemId];
      if (q && typeof q.bid === 'number') {
        svg.innerHTML = `<text x="120" y="27" text-anchor="middle" fill="#9fb8a6" font-size="11">Current GE bid: ${money(q.bid)} gp</text>`;
        rangeEl.textContent = `${itemName(itemId)}: ${money(q.bid)} gp`;
      } else {
        svg.innerHTML = '<text x="120" y="27" text-anchor="middle" fill="#9fb8a6" font-size="11">History unavailable offline</text>';
      }
    }
  }

  function renderInspector(row, allComputed) {
    const box = byId('inspector');
    if (!box) return;
    if (domain !== 'skilling' || !row || !row.completeQuotes) {
      currentInspectedRow = null;
      box.hidden = true;
      return;
    }
    currentInspectedRow = row;
    box.hidden = false;

    if (byId('pin-compare')) {
      byId('pin-compare').textContent = comparedKey === row.rowKey ? 'Unpin Compare' : 'Pin to Compare';
    }

    const limitSummary = Number.isFinite(row.maxActionsFromLimits)
      ? `4h limit actions: ${row.maxActionsFromLimits.toLocaleString('en-US')}`
      : '4h limit: Uncapped';
    setText('insp-title', `${row.name} (${row.skill} · Lv ${row.lvl})`);
    setText('insp-meta', `Pace: ${Math.round(row.perHour).toLocaleString('en-US')}/hr · Output (${itemName(row.out)}): ${money(row.unitSell)} gp (tax ${money(row.unitTax)} gp) · 24h vol: ${compactNum(row.outVol24h)} · ${limitSummary}`);

    const cmpEl = byId('compare-banner');
    const other = comparedKey && comparedKey !== row.rowKey
      ? allComputed.find((x) => x.rowKey === comparedKey && x.completeQuotes)
      : null;
    if (cmpEl) {
      if (other) {
        const diffGph = row.gph - other.gph;
        const diffXph = row.xph - other.xph;
        cmpEl.hidden = false;
        cmpEl.innerHTML = `<strong>Compare vs. ${other.name}:</strong> `
          + `GP/hr <span class="${diffGph >= 0 ? 'ok' : 'bad'}">${signedMoney(diffGph)}</span> · `
          + `XP/hr <span class="${diffXph >= 0 ? 'ok' : 'bad'}">${signedMoney(diffXph)}</span> · `
          + `Cost/action ${signedMoney(row.cost - other.cost)} gp`;
      } else {
        cmpEl.hidden = true;
      }
    }

    const goalEl = byId('goal-banner');
    if (goalEl) {
      if (row.xpNeeded > 0 && row.xpPerAction > 0) {
        const actionsNeeded = Math.ceil(row.xpNeeded / row.xpPerAction);
        const hoursNeeded = row.perHour > 0 ? (actionsNeeded / row.perHour) : 0;
        const goalGp = actionsNeeded * row.profit;
        const limitCycles4h = Number.isFinite(row.maxActionsFromLimits) && row.maxActionsFromLimits > 0
          ? (actionsNeeded / row.maxActionsFromLimits).toFixed(1) + ' (4h batches)'
          : 'Uncapped';
        goalEl.innerHTML = `<strong>Goal Lv ${row.targetLvl}:</strong> ${money(row.xpNeeded)} XP remaining · `
          + `<strong>${money(actionsNeeded)}</strong> actions · `
          + `<strong>${hoursNeeded.toFixed(1)}h</strong> at current pace · `
          + `Net goal GP: <span class="${goalGp >= 0 ? 'ok' : 'bad'}">${signedMoney(goalGp)} gp</span> · `
          + `GE limit cycles: <strong>${limitCycles4h}</strong>`;
      } else {
        goalEl.innerHTML = '<strong>Goal Planner:</strong> Set a Target level above Current level (or enter Current XP) to calculate actions, hours, and net GP to your goal.';
      }
    }

    const grid = byId('insp-grid');
    if (grid) {
      grid.replaceChildren();
      for (const ing of row.ingDetails) {
        const batchQty = Number.isFinite(row.maxActionsFromLimits)
          ? Math.round(ing.qty * row.maxActionsFromLimits).toLocaleString('en-US')
          : '—';
        const card = document.createElement('div');
        card.className = 'ing-card';
        card.innerHTML = `<strong>${itemName(ing.id)} × ${ing.qty}</strong>`
          + `Unit: ${money(ing.unitPrice)} gp (${ing.source})<br>`
          + `Subtotal: ${money(ing.subtotal)} gp · 4h qty: ${batchQty}`;
        grid.append(card);
      }

      const outCard = document.createElement('div');
      outCard.className = 'ing-card';
      outCard.innerHTML = `<strong>${itemName(row.out)} (eff. ${row.effectiveOut.toFixed(2)})</strong>`
        + `Net proceeds: ${money(row.netProceeds)} gp<br>`
        + `Net profit/action: <span class="${row.profit >= 0 ? 'ok' : 'bad'}">${signedMoney(row.profit)} gp</span>`;
      grid.append(outCard);
    }

    drawSparkline(row.out, byId('spark-svg'), byId('spark-range'), (readOnly) => (readOnly ? historyRequestId : ++historyRequestId));
  }

  function buildPvmDropdownRow(row) {
    const tr = document.createElement('tr');
    tr.className = 'dropdown-row';

    const td = document.createElement('td');
    td.colSpan = 9;

    const panel = document.createElement('div');
    panel.className = 'dropdown-panel';

    const head = document.createElement('div');
    head.className = 'dropdown-head';

    const titleWrap = document.createElement('div');
    titleWrap.innerHTML = `<strong>${row.name}</strong> · <span class="minor">${row.combatReq} · ${row.kph.toFixed(1)} kills/hr · Net/kill: ${signedMoney(row.netKill)} gp</span>`;

    const actionsWrap = document.createElement('div');
    actionsWrap.className = 'insp-btns';

    const supBtn = document.createElement('button');
    supBtn.type = 'button';
    supBtn.textContent = 'Copy 1h Supplies';
    supBtn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const lines = row.supplyDetails.length
        ? row.supplyDetails.map((s) => `- ${itemName(s.id)}: ${Math.ceil(s.qty * row.kph).toLocaleString('en-US')} (~${money(s.total * row.kph)} gp)`)
        : ['- No tradeable consumables required'];
      const text = `${row.name} — 1-Hour Supplies (${row.kph.toFixed(1)} kills/hr)\n` + lines.join('\n');
      try {
        await navigator.clipboard.writeText(text);
        setText('pvm-status', `Copied 1-hour supply list for ${row.name}.`);
      } catch (_) {
        setText('pvm-status', text);
      }
    });

    const wikiLink = document.createElement('a');
    wikiLink.className = 'link';
    wikiLink.target = '_blank';
    wikiLink.rel = 'noopener';
    wikiLink.href = `https://oldschool.runescape.wiki/w/${row.wikiSlug}`;
    wikiLink.style.alignSelf = 'center';
    wikiLink.style.fontSize = '13px';
    wikiLink.textContent = 'OSRS Wiki Guide ↗';
    wikiLink.addEventListener('click', (e) => e.stopPropagation());

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.textContent = 'Close ✕';
    closeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      expandedPvmName = null;
      saveSessionTabState();
      render();
    });

    actionsWrap.append(supBtn, wikiLink, closeBtn);
    head.append(titleWrap, actionsWrap);
    panel.append(head);

    const guide = row.strategyGuide || {};
    const guideBox = document.createElement('div');
    guideBox.className = 'pvm-box';
    guideBox.style.marginBottom = '10px';
    guideBox.innerHTML = '<h4>Strategy &amp; Gearing Guide</h4>'
      + '<ul class="strategy-list">'
      + `<li><strong>Gearing priority:</strong> ${guide.gearPlan || row.notes}</li>`
      + `<li><strong>Fight &amp; mechanics:</strong> ${guide.fightFlow || 'Follow standard OSRS Wiki boss mechanics and overhead prayers.'}</li>`
      + `<li><strong>Trip &amp; inventory prep:</strong> ${guide.tripSetup || 'Bring appropriate combat boosts, prayer/restore potions, food, and escape/bank teleports.'}</li>`
      + '</ul>';
    panel.append(guideBox);

    const grid = document.createElement('div');
    grid.className = 'dropdown-grid';

    const lootBox = document.createElement('div');
    lootBox.className = 'pvm-box';
    lootBox.innerHTML = '<h4>Drops &amp; Loot Table (Click a drop for 24h chart)</h4>';

    const dropTableWrap = document.createElement('div');
    dropTableWrap.className = 'table';
    const dropTable = document.createElement('table');
    dropTable.className = 'drop-table';
    dropTable.innerHTML = '<thead><tr><th>Drop</th><th>Type</th><th>Rate</th><th>Avg / Kill</th><th>Est. / Hr</th></tr></thead>';
    const dropBody = document.createElement('tbody');

    for (const l of row.lootDetails) {
      const dTr = document.createElement('tr');
      if (selectedDropId === l.id) dTr.classList.add('active-drop');
      dTr.addEventListener('click', (e) => {
        e.stopPropagation();
        selectedDropId = l.id;
        render();
      });
      dTr.innerHTML = `<td>${itemName(l.id)} (${l.qty >= 1 ? l.qty : '×' + l.qty})</td>`
        + `<td>${l.category || 'Regular'}</td>`
        + `<td>${l.rate || '—'}</td>`
        + `<td class="ok">+${money(l.total)} gp</td>`
        + `<td>+${money(l.total * row.kph)} gp</td>`;
      dropBody.append(dTr);
    }

    const flatTr = document.createElement('tr');
    flatTr.innerHTML = `<td>Alchs, Coins &amp; Uniques</td><td>${row.includeUniques ? 'EV Pool' : 'Steady'}</td><td>Wiki Avg</td><td class="ok">+${money(row.adjustedFlat)} gp</td><td>+${money(row.adjustedFlat * row.kph)} gp</td>`;
    dropBody.append(flatTr);

    dropTable.append(dropBody);
    dropTableWrap.append(dropTable);
    lootBox.append(dropTableWrap);

    if (row.supplyDetails.length) {
      const supGrid = document.createElement('div');
      supGrid.className = 'inspector-grid';
      supGrid.style.marginTop = '10px';
      for (const s of row.supplyDetails) {
        const card = document.createElement('div');
        card.className = 'ing-card';
        card.innerHTML = `<strong>Supply: ${itemName(s.id)} × ${s.qty}/kill</strong>`
          + `Buy: ${money(s.unitBuy)} gp · <span class="bad">-${money(s.total)}/kill</span> · <span class="bad">-${money(s.total * row.kph)}/hr</span>`;
        supGrid.append(card);
      }
      lootBox.append(supGrid);
    }

    const sideBox = document.createElement('div');
    sideBox.className = 'pvm-box';

    const sparkBox = document.createElement('div');
    sparkBox.className = 'spark-box';
    const sparkLabel = document.createElement('div');
    sparkLabel.className = 'spark-label';
    const spanLeft = document.createElement('span');
    spanLeft.textContent = '24h Drop Price';
    const spanRight = document.createElement('span');
    spanRight.textContent = '—';
    sparkLabel.append(spanLeft, spanRight);

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 240 46');
    svg.setAttribute('width', '100%');
    svg.setAttribute('height', '46');
    svg.innerHTML = '<text x="120" y="27" text-anchor="middle" fill="#9fb8a6" font-size="11">Loading 24h history…</text>';

    sparkBox.append(sparkLabel, svg);
    sideBox.append(sparkBox);

    const gearHeading = document.createElement('h4');
    gearHeading.style.marginTop = '10px';
    gearHeading.textContent = 'Recommended Gear';
    sideBox.append(gearHeading);

    const gearList = document.createElement('div');
    gearList.className = 'gear-list';
    const g = row.gear || {};
    const slots = [
      ['Weapon', g.weapon],
      ['Offhand', g.shield],
      ['Head', g.helm],
      ['Body', g.body],
      ['Legs', g.legs],
      ['Neck', g.neck],
      ['Feet', g.boots],
      ['Setup / Spec', g.special]
    ];
    for (const [label, val] of slots) {
      const div = document.createElement('div');
      div.className = 'gear-item';
      div.innerHTML = `<span class="gear-slot">${label}</span>${val || '—'}`;
      gearList.append(div);
    }
    sideBox.append(gearList);

    grid.append(lootBox, sideBox);
    panel.append(grid);
    td.append(panel);
    tr.append(td);

    const activeDropId = row.lootDetails.some((d) => d.id === selectedDropId) ? selectedDropId : row.lootDetails[0]?.id;
    if (activeDropId) {
      drawSparkline(activeDropId, svg, spanRight, (readOnly) => (readOnly ? pvmHistoryRequestId : ++pvmHistoryRequestId));
    }

    return tr;
  }

  function renderPvm() {
    const itemsMap = state?.items || FALLBACK_ITEMS;
    const list = (() => {
  const base = Array.isArray(FALLBACK_PVM_METHODS) ? FALLBACK_PVM_METHODS : [];
  if (!Array.isArray(state?.pvmMethods) || !state.pvmMethods.length) return base;
  const seen = new Set(state.pvmMethods.map((m) => normalizeText(m?.name)));
  const missingFallback = base.filter((m) => !seen.has(normalizeText(m?.name)));
  return [...state.pvmMethods, ...missingFallback];
})();
    const tierFilter = normalizeTierChoice(pvmTier);
    pvmTier = tierFilter;
    syncTierSelectDom(tierFilter);

    const kphMult = numVal('pvm-kph-mult', 25, 200, 100) / 100;
    const customKph = numVal('pvm-custom-kph', 0, 500, 0);
    const supplyMult = numVal('pvm-supply-mult', 0, 300, 100) / 100;
    const maxUniquePct = numVal('pvm-max-unique', 0, 100, 100);
    const includeUniques = boolVal('pvm-include-uniques', true);
    const favOnly = boolVal('pvm-favonly', false);
    const query = normalizeText(strVal('pvm-search', ''));

    const computed = list.map((p) => {
      const kph = customKph > 0 ? customKph : (p.defaultKph * kphMult);
      let liveLootKill = 0;
      const lootDetails = [];
      const rawLoot = Array.isArray(p.loot) ? p.loot : [];
      for (const entry of rawLoot) {
        const id = Array.isArray(entry) ? entry[0] : entry.id;
        const qty = Array.isArray(entry) ? entry[1] : entry.qty;
        const rate = Array.isArray(entry) ? 'Drop' : (entry.rate || 'Drop');
        const category = Array.isArray(entry) ? 'Regular' : (entry.category || 'Regular');
        const q = itemsMap[id];
        const bid = isFreshQuote(q) ? q.bid : 0;
        const tax = bid < 50 ? 0 : Math.min(5000000, Math.floor(bid * 0.02));
        const netUnit = Math.max(0, bid - tax);
        const total = netUnit * qty;
        liveLootKill += total;
        lootDetails.push({ id, qty, rate, category, unitSell: netUnit, total });
      }

      let supplyKill = 0;
      const supplyDetails = [];
      for (const [id, qty] of (p.supplies || [])) {
        const q = itemsMap[id];
        const ask = isFreshQuote(q) ? q.ask : 0;
        const total = ask * qty * supplyMult;
        supplyKill += total;
        supplyDetails.push({ id, qty: +(qty * supplyMult).toFixed(2), unitBuy: ask, total });
      }

      const rawGross = liveLootKill + (p.flatGpPerKill || 0);
      const nonUniqueRatio = Math.max(0, 1 - ((p.uniqueSharePct || 0) / 100));
      const adjustedGross = includeUniques ? rawGross : (rawGross * nonUniqueRatio);
      const adjustedFlat = Math.max(0, adjustedGross - liveLootKill);
      const netKill = adjustedGross - supplyKill;
      const netGph = netKill * kph;
      const gearText = normalizeText(Object.values(p.gear || {}).join(' '));
      const guideText = normalizeText(Object.values(p.strategyGuide || {}).join(' '));

      return {
        ...p,
        includeUniques,
        isFav: pvmFavorites.has(p.name),
        kph,
        grossKill: adjustedGross,
        adjustedFlat,
        supplyKill,
        netKill,
        netGph,
        lootDetails,
        supplyDetails,
        gearText,
        guideText
      };
    });

    const tierMatchesCount = computed.filter((r) => matchesTier(r, tierFilter)).length;

    const rows = computed
      .filter((r) => {
        if (!matchesTier(r, tierFilter)) return false;
        if (favOnly && !r.isFav) return false;
        if ((r.uniqueSharePct || 0) > maxUniquePct) return false;
        if (query) {
          const matchName = normalizeText(r.name).includes(query);
          const matchReq = normalizeText(r.combatReq).includes(query);
          const matchGear = r.gearText.includes(query);
          const matchGuide = r.guideText.includes(query);
          if (!matchName && !matchReq && !matchGear && !matchGuide) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const av = a[pvmSortKey] ?? 0;
        const bv = b[pvmSortKey] ?? 0;
        return pvmSortAsc ? (av - bv) : (bv - av);
      });

    lastComputedPvm = rows;
    setText('pvm-heading', tierFilter === 'All' ? 'PvM & Bossing profit leaderboard' : `${tierFilter} PvM profit leaderboard`);
    setText('pvm-row-count', `${rows.length} of ${computed.length} encounters shown`);

    const tbody = byId('pvm-results');
    if (!tbody) return;
    tbody.replaceChildren();

    for (const [i, r] of rows.entries()) {
      const isOpen = expandedPvmName === r.name;
      const tr = document.createElement('tr');
      tr.className = 'data-row' + (isOpen ? ' selected-row' : '');
      tr.addEventListener('click', () => {
        expandedPvmName = isOpen ? null : r.name;
        selectedDropId = null;
        saveSessionTabState();
        render();
      });

      const tdRank = document.createElement('td');
      tdRank.textContent = String(i + 1);
      tr.append(tdRank);

      const tdName = document.createElement('td');
      const starBtn = document.createElement('button');
      starBtn.type = 'button';
      starBtn.className = 'star-btn' + (r.isFav ? ' is-fav' : '');
      starBtn.textContent = r.isFav ? '★' : '☆';
      starBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        togglePvmFavorite(r.name);
      });
      tdName.append(starBtn);

      const tag = document.createElement('span');
      tag.className = 'skill-tag';
      tag.textContent = r.tier;
      tdName.append(tag);
      tdName.append(document.createTextNode(r.name));

      const caret = document.createElement('span');
      caret.className = 'caret';
      caret.textContent = isOpen ? '▾' : '▸';
      tdName.append(caret);
      tr.append(tdName);

      const cells = [
        money(r.netGph),
        r.kph.toFixed(1),
        money(r.grossKill),
        '-' + money(r.supplyKill),
        signedMoney(r.netKill),
        `${r.uniqueSharePct}%`,
        r.combatReq
      ];

      cells.forEach((txt, idx) => {
        const td = document.createElement('td');
        if (idx === 4) {
          const span = document.createElement('span');
          span.textContent = txt;
          span.className = 'badge ' + (r.netKill >= 0 ? 'b-good' : 'b-bad');
          td.append(span);
        } else {
          td.textContent = txt;
        }
        if (idx === 5 && r.uniqueSharePct >= 50) td.className = 'warn';
        tr.append(td);
      });

      tbody.append(tr);
      if (isOpen) {
        tbody.append(buildPvmDropdownRow(r));
      }
    }

    if (!rows.length) {
      const tr = document.createElement('tr');
      const td = document.createElement('td');
      td.colSpan = 9;
      td.textContent = `No PvM encounters match current filters (${tierMatchesCount} in tier before search/unique%/favorites filters).`;
      tr.append(td);
      tbody.append(tr);
    }

    const bestKph = [...rows].sort((a, b) => b.kph - a.kph)[0];
    setText('kpi3-label', 'Fastest Kill Pace');
    setText('best', rows[0] ? money(rows[0].netGph) + ' gp' : '—');
    setText('best-sub', rows[0] ? `${rows[0].kph.toFixed(1)} kills/hr · ${includeUniques ? 'With uniques' : 'Steady loot'}` : 'Adjust filters');
    setText('method', rows[0]?.name || 'Not available');
    setText('method-sub', rows[0] ? `${signedMoney(rows[0].netKill)} gp/kill net` : 'No matching boss');
    setText('bestxp', bestKph ? `${bestKph.kph.toFixed(1)} kills/hr` : '—');
    setText('bestxp-sub', bestKph ? bestKph.name : 'No pace data');
    setText('pvm-status', `Tier: ${tierFilter} · Showing ${rows.length} of ${computed.length} PvM encounters · Click any row to expand strategy, drops & gear.`);
  }

  function render() {
    const itemsMap = state?.items || FALLBACK_ITEMS;
    const freshList = Object.values(itemsMap).filter(isFreshQuote);
    const maxAge = freshList.length ? Math.max(...freshList.map((v) => quoteAgeMinutes(v.observedAt))) : 0;
    setText('fresh', state?.lastSuccess ? new Date(state.lastSuccess).toLocaleTimeString() : 'Fallback GE');
    setText('fresh-sub', freshList.length ? `${freshList.length} items ready · oldest ${maxAge}m` : 'No quotes');

    if (domain === 'pvm') {
      renderPvm();
      return;
    }

    const recipes = Array.isArray(state?.recipes) && state.recipes.length ? state.recipes : FALLBACK_RECIPES;
    setText('kpi3-label', 'Best XP / Hour');

    const min = numVal('level', 1, 99, 99);
    const targetLvl = Math.max(min, numVal('targetlevel', 1, 99, min));
    const customXp = numVal('currentxp', 0, 13034431, 0);
    const startXp = customXp > 0 ? Math.min(customXp, XP_FOR_LEVEL[targetLvl]) : XP_FOR_LEVEL[min];
    const xpNeeded = Math.max(0, XP_FOR_LEVEL[targetLvl] - startXp);

    const bank = numVal('bank', 0, 300, 9);
    const actionRate = numVal('actionrate', 1, 4000, 2200);
    const minVol = numVal('minvol', 0, 1e9, 0);
    const minGph = numVal('mingph', -1e7, 1e8, 0);
    const budget = numVal('budget', 0, 1e11, 0);
    const cashStack = numVal('cashstack', 0, 1e12, 0);
    const cofferFee = numVal('cofferfee', 0, 500000, 0);
    const patient = strVal('mode', 'instant') === 'patient';
    const chemRate = Number(strVal('chem', '0')) || 0;
    const perDoseMode = strVal('dosemode', 'as_is') === 'per_dose';
    const doubleMould = boolVal('doublemould', false);
    const coalBag = boolVal('coalbag', false);
    const gauntlets = boolVal('gauntlets', false);
    const onlyProfitable = boolVal('profitable', false);
    const allowMinorLoss = boolVal('nearbreakeven', false);
    const favOnly = boolVal('favonly', false);
    const query = strVal('search', '').trim().toLowerCase();

    const natQuote = isFreshQuote(itemsMap[state.natureRuneId || 561]) ? itemsMap[state.natureRuneId || 561] : null;
    const natPrice = natQuote ? (patient ? natQuote.bid : natQuote.ask) : null;

    let missingRecipeQuotes = 0;
    const scopedRecipes = recipes.filter((x) => (skill === 'All' || x.skill === skill) && x.lvl <= min);

    const availableForSkill = scopedRecipes.map((r) => {
      const rawOut = itemsMap[r.out];
      const hasOut = isFreshQuote(rawOut);
      const outVol24h = hasOut && typeof rawOut.vol24h === 'number' ? rawOut.vol24h : 0;
      let hasAllIngs = true;
      let cost = 0;
      let maxActionsFromLimits = Infinity;
      let maxSpread = hasOut ? spreadPct(rawOut) : 0;
      let oldestAge = hasOut ? quoteAgeMinutes(rawOut.observedAt) : 0;
      const ingDetails = [];

      for (const [id, qty] of r.ingredients) {
        const v = itemsMap[id];
        if (!isFreshQuote(v)) {
          hasAllIngs = false;
          ingDetails.push({ id, qty, unitPrice: 0, subtotal: 0, source: 'Missing' });
          continue;
        }
        const unitPrice = patient ? v.bid : v.ask;
        const subtotal = unitPrice * qty;
        maxSpread = Math.max(maxSpread, spreadPct(v));
        oldestAge = Math.max(oldestAge, quoteAgeMinutes(v.observedAt));
        cost += subtotal;
        ingDetails.push({ id, qty, unitPrice, subtotal, source: v.source || 'GE' });
        if (r.buyLimit && qty > 0) {
          maxActionsFromLimits = Math.min(maxActionsFromLimits, Math.floor(r.buyLimit / qty));
        }
      }

      const completeQuotes = hasOut && hasAllIngs;
      if (!completeQuotes) missingRecipeQuotes++;

      const burnRate = burnRateFor(r, min, gauntlets);
      const goodRate = 1 - burnRate;

      const outQty = r.isCannonball && doubleMould ? 8 : (r.outQty || 1);
      const bonusMult = r.skill === 'Herblore' && r.chemistryEligible ? (1 + chemRate) : 1;
      const doseMult = (r.skill === 'Herblore' && perDoseMode && r.doses) ? r.doses : 1;
      const effectiveOut = outQty * bonusMult * doseMult * goodRate;

      const unitSell = hasOut ? (patient ? rawOut.ask : rawOut.bid) : 0;
      const unitTax = unitSell < 50 ? 0 : Math.min(5000000, Math.floor(unitSell * 0.02));
      const netProceeds = (unitSell - unitTax) * effectiveOut;
      const profit = completeQuotes ? (netProceeds - cost) : 0;

      const isAnvil = r.skill === 'Smithing' && Number.isFinite(r.cycle);
      const bfSpeedMult = (r.isBlastFurnace && coalBag) ? 1.15 : 1;
      const bars = r.ingredients.reduce((n, x) => n + x[1], 0);
      const batch = r.invActions || Math.max(1, Math.floor(27 / Math.max(1, bars)));
      const perHour = isAnvil ? (3600 / (r.cycle + bank / batch)) * bfSpeedMult : actionRate;

      const xpPerAction = r.xp * goodRate;
      const feeDeductionHr = r.isBlastFurnace ? cofferFee : 0;
      const gph = completeQuotes ? ((profit * perHour) - feeDeductionHr) : 0;
      const xph = xpPerAction * perHour;
      const gpPerXp = (completeQuotes && xpPerAction > 0) ? (profit / xpPerAction) : null;
      const alchNet = (r.highAlch && natPrice !== null) ? ((r.highAlch * outQty * goodRate) - natPrice) : null;
      const stock4h = (completeQuotes && Number.isFinite(maxActionsFromLimits)) ? (maxActionsFromLimits * cost) : null;
      const limitHours = Number.isFinite(maxActionsFromLimits) && perHour > 0 ? (maxActionsFromLimits / perHour) : null;
      const fitsStack = stock4h === null || cashStack <= 0 ? null : (stock4h <= cashStack);
      const rowKey = `${r.skill}:${r.name}`;

      return {
        ...r,
        rowKey,
        targetLvl,
        xpNeeded,
        xpPerAction,
        isFav: favorites.has(rowKey),
        maxActionsFromLimits,
        outVol24h,
        completeQuotes,
        ingDetails,
        effectiveOut,
        unitSell,
        unitTax,
        netProceeds,
        perHour,
        cost,
        profit,
        gph,
        xph,
        gpXp: gpPerXp,
        alchNet,
        stock4h,
        limitHours,
        maxSpread,
        oldestAge,
        fitsStack,
        gpXpText: gpPerXp !== null ? gpPerXp.toFixed(2) : '—',
        alchNetText: alchNet !== null ? signedMoney(alchNet) : '—',
        stock4hText: stock4h !== null ? money(stock4h) : '—',
        vol24hText: hasOut ? compactNum(outVol24h) : '—',
        limitText: limitHours !== null ? limitHours.toFixed(1) + 'h' : '—',
        spreadAgeText: completeQuotes ? `${maxSpread.toFixed(1)}% · ${oldestAge}m` : 'Missing quote'
      };
    });

    const profitableCount = availableForSkill.filter((r) => r.completeQuotes && r.profit > 0).length;

    const rows = availableForSkill
      .filter((r) => {
        if (favOnly && !r.isFav) return false;
        if (query) {
          const ingMatch = r.ingDetails.some((ing) => itemName(ing.id).toLowerCase().includes(query));
          if (!r.name.toLowerCase().includes(query) && !r.skill.toLowerCase().includes(query) && !ingMatch) return false;
        }
        if (budget > 0 && r.completeQuotes && r.cost > budget) return false;
        if (minVol > 0 && r.outVol24h < minVol) return false;
        if (minGph !== 0 && (!r.completeQuotes || r.gph < minGph)) return false;
        if (!onlyProfitable) return true;
        if (!r.completeQuotes) return false;
        if (r.profit > 0) return true;
        if (allowMinorLoss && r.profit >= -250) return true;
        return false;
      })
      .sort((a, b) => {
        const av = a[sortKey];
        const bv = b[sortKey];
        const aNum = typeof av === 'number' && Number.isFinite(av) ? av : (sortAsc ? Infinity : -Infinity);
        const bNum = typeof bv === 'number' && Number.isFinite(bv) ? bv : (sortAsc ? Infinity : -Infinity);
        return sortAsc ? (aNum - bNum) : (bNum - aNum);
      });

    lastComputedRows = rows;
    setText('row-count', `${rows.length} of ${availableForSkill.length} methods shown`);

    const tbody = byId('results');
    if (tbody) {
      tbody.replaceChildren();
      for (const [i, r] of rows.entries()) {
        const tr = document.createElement('tr');
        tr.className = 'data-row' + (r.rowKey === selectedKey ? ' selected-row' : '');
        tr.addEventListener('click', () => {
          selectedKey = selectedKey === r.rowKey ? null : r.rowKey;
          render();
        });

        const tdRank = document.createElement('td');
        tdRank.textContent = String(i + 1);
        tr.append(tdRank);

        const tdMethod = document.createElement('td');
        const starBtn = document.createElement('button');
        starBtn.type = 'button';
        starBtn.className = 'star-btn' + (r.isFav ? ' is-fav' : '');
        starBtn.textContent = r.isFav ? '★' : '☆';
        starBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          toggleFavorite(r.rowKey);
        });
        tdMethod.append(starBtn);

        if (skill === 'All') {
          const tag = document.createElement('span');
          tag.className = 'skill-tag';
          tag.textContent = r.skill;
          tdMethod.append(tag);
        }
        tdMethod.append(document.createTextNode(`${r.name} · Lv ${r.lvl}`));
        tr.append(tdMethod);

        const restCells = [
          r.completeQuotes ? money(r.gph) : '—',
          money(r.xph),
          r.completeQuotes ? money(r.cost) : '—',
          r.completeQuotes ? signedMoney(r.profit) : '—',
          r.gpXpText,
          r.alchNetText,
          r.stock4hText,
          r.vol24hText,
          r.fitsStack === null ? '—' : (r.fitsStack ? 'Fits' : 'Over'),
          r.limitText,
          r.spreadAgeText
        ];

        restCells.forEach((s, idx) => {
          const td = document.createElement('td');
          if (idx === 3 && r.completeQuotes) {
            const span = document.createElement('span');
            span.textContent = s;
            span.className = 'badge ' + (r.profit > 0 ? 'b-good' : (r.profit >= -250 ? 'b-warn' : 'b-bad'));
            td.append(span);
          } else {
            td.textContent = s;
          }
          if (idx === 7) {
            if (r.outVol24h >= 25000) td.className = 'ok';
            else if (r.outVol24h > 0 && r.outVol24h < 2500) td.className = 'warn';
          } else if (idx === 8 && r.fitsStack !== null) {
            td.className = r.fitsStack ? 'ok' : 'bad';
          } else if (idx === 9 && r.limitHours !== null) {
            if (r.limitHours < 0.5) td.className = 'bad';
            else if (r.limitHours < 1.0) td.className = 'warn';
          } else if (idx === 10) {
            if (!r.completeQuotes || r.maxSpread >= 30 || r.oldestAge > 240) td.className = 'bad';
            else if (r.maxSpread >= 15 || r.oldestAge > 60) td.className = 'warn';
          }
          tr.append(td);
        });
        tbody.append(tr);
      }

      if (!rows.length) {
        const tr = document.createElement('tr');
        const td = document.createElement('td');
        td.colSpan = 13;
        td.textContent = `No ${skill} methods match current filters (${profitableCount}/${availableForSkill.length} quoted methods are net-profitable).`;
        tr.append(td);
        tbody.append(tr);
      }
    }

    const activeRow = rows.find((r) => r.rowKey === selectedKey) || rows[0] || null;
    renderInspector(activeRow, availableForSkill);

    const topXpRow = [...rows].sort((a, b) => b.xph - a.xph)[0];
    setText('method', rows[0]?.name || 'Not available');
    setText('method-sub', rows[0] ? `${rows[0].skill} · ${signedMoney(rows[0].profit)} gp/action` : 'No matching method');
    setText('best', rows.length && rows[0].completeQuotes ? money(rows[0].gph) + ' gp' : '—');
    setText('best-sub', rows.length ? `${skill} · ${patient ? 'Slow offers' : 'Instant GE'}` : 'Adjust filters');
    setText('bestxp', topXpRow ? money(topXpRow.xph) + ' xp' : '—');
    setText('bestxp-sub', topXpRow ? topXpRow.name : 'No XP data');

    setText('status', [
      state?.lastError || '',
      state?.lastSuccess ? 'Last batch: ' + new Date(state.lastSuccess).toLocaleString() : 'Using built-in GE fallback prices.',
      `${skill} profitable: ${profitableCount}/${availableForSkill.length}`,
      missingRecipeQuotes ? `Missing quotes in ${skill}: ${missingRecipeQuotes}` : ''
    ].filter(Boolean).join(' · '));
  }

  async function poll() {
    try {
    const mergePvmMethods = (incoming) => {
      const base = Array.isArray(FALLBACK_PVM_METHODS) ? FALLBACK_PVM_METHODS : [];
      if (!Array.isArray(incoming) || !incoming.length) return base;
      const seen = new Set(incoming.map((m) => normalizeText(m?.name)));
      const missingFallback = base.filter((m) => !seen.has(normalizeText(m?.name)));
      return [...incoming, ...missingFallback];
    };

    const res = await fetch('/api/state', { cache: 'no-store' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const live = await res.json();
    state = {
      ...state,
      ...live,
      items: { ...FALLBACK_ITEMS, ...(live?.items || {}) },
      recipes: (Array.isArray(live?.recipes) && live.recipes.length) ? live.recipes : FALLBACK_RECIPES,
      pvmMethods: mergePvmMethods(live?.pvmMethods)
    };
  } catch (_) {
    const mergePvmMethods = (incoming) => {
      const base = Array.isArray(FALLBACK_PVM_METHODS) ? FALLBACK_PVM_METHODS : [];
      if (!Array.isArray(incoming) || !incoming.length) return base;
      const seen = new Set(incoming.map((m) => normalizeText(m?.name)));
      const missingFallback = base.filter((m) => !seen.has(normalizeText(m?.name)));
      return [...incoming, ...missingFallback];
    };

    state = {
      ...state,
      items: state?.items || FALLBACK_ITEMS,
      recipes: state?.recipes || FALLBACK_RECIPES,
      pvmMethods: mergePvmMethods(state?.pvmMethods)
    };
  }
  syncTierSelectDom(pvmTier);
  render();
}
  }

  async function triggerRefresh() {
    setText('pvm-status', 'Checking /api/refresh…');
    try {
      await fetch('/api/refresh', { method: 'POST' });
    } catch (_) {}
    await poll();
  }

  function bindEvents() {
    byId('refresh')?.addEventListener('click', triggerRefresh);
    byId('pvm-refresh')?.addEventListener('click', triggerRefresh);

    document.querySelectorAll('[data-domain]').forEach((btn) => {
      btn.addEventListener('click', () => setDomain(btn.getAttribute('data-domain')));
    });

    byId('skill-select')?.addEventListener('change', (e) => {
      setActiveSkill(e.target.value);
      render();
    });

    const handleTierChange = (e) => {
      pvmTier = normalizeTierChoice(e.target.value);
      syncTierSelectDom(pvmTier);
      expandedPvmName = null;
      saveSessionTabState();
      render();
    };
    byId('pvm-tier-select')?.addEventListener('change', handleTierChange);

    byId('pin-compare')?.addEventListener('click', () => {
      if (!currentInspectedRow) return;
      comparedKey = comparedKey === currentInspectedRow.rowKey ? null : currentInspectedRow.rowKey;
      render();
    });

    byId('reset-filters')?.addEventListener('click', () => {
      resetFilterValuesOnly();
      comparedKey = null;
      render();
    });

    byId('pvm-clear-filters')?.addEventListener('click', () => {
      resetFilterValuesOnly();
      pvmTier = 'All';
      syncTierSelectDom('All');
      saveSessionTabState();
      render();
    });

    document.addEventListener('keydown', (e) => {
      const tag = document.activeElement?.tagName;
      if ((e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) {
        e.preventDefault();
        (domain === 'pvm' ? byId('pvm-search') : byId('search'))?.focus();
      }
    });

    byId('copy-buylist')?.addEventListener('click', async () => {
      const r = currentInspectedRow;
      if (!r || !r.completeQuotes) return;
      const mult = Number.isFinite(r.maxActionsFromLimits) && r.maxActionsFromLimits > 0 ? r.maxActionsFromLimits : 1000;
      const lines = r.ingDetails.map((ing) => `- ${itemName(ing.id)}: ${Math.round(ing.qty * mult).toLocaleString('en-US')} @ ~${money(ing.unitPrice)} gp/ea`);
      const text = `${r.name}\n` + lines.join('\n');
      try { await navigator.clipboard.writeText(text); setText('status', `Copied GE buy list for ${r.name}.`); }
      catch (_) { setText('status', text); }
    });

    byId('export-csv')?.addEventListener('click', () => {
      if (!lastComputedRows.length) return;
      const headers = ['Rank', 'Skill', 'Method', 'Level', 'GP/hr', 'XP/hr', 'Cost/action', 'Profit/action', 'GP/XP', '4h Stock', '24h Volume'];
      const esc = (v) => `"${String(v ?? '').replaceAll('"', '""')}"`;
      const lines = [
        headers.map(esc).join(','),
        ...lastComputedRows.map((r, i) => [
          i + 1, r.skill, r.name, r.lvl, Math.round(r.gph), Math.round(r.xph),
          Math.round(r.cost), Math.round(r.profit), r.gpXp !== null ? r.gpXp.toFixed(2) : '',
          r.stock4h !== null ? Math.round(r.stock4h) : '', r.outVol24h
        ].map(esc).join(','))
      ];
      const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `osrs-${skill.toLowerCase()}-profits.csv`;
      a.click();
      URL.revokeObjectURL(url);
    });

    byId('copy-summary')?.addEventListener('click', async () => {
      const top = lastComputedRows.slice(0, 3);
      if (!top.length) return;
      const text = top.map((r, i) => `#${i + 1} [${r.skill}] ${r.name}: ${money(r.gph)} gp/hr (${signedMoney(r.profit)}/action, ${money(r.xph)} xp/hr)`).join('\n');
      try { await navigator.clipboard.writeText(text); setText('status', `Copied top ${top.length} ${skill} methods.`); }
      catch (_) { setText('status', text); }
    });

    byId('pvm-copy-top')?.addEventListener('click', async () => {
      const top = lastComputedPvm.slice(0, 3);
      if (!top.length) return;
      const text = top.map((r, i) => `#${i + 1} ${r.name}: ${money(r.netGph)} gp/hr (${r.kph.toFixed(1)} kills/hr, ${signedMoney(r.netKill)}/kill)`).join('\n');
      try { await navigator.clipboard.writeText(text); setText('pvm-status', `Copied top ${top.length} PvM encounters.`); }
      catch (_) { setText('pvm-status', text); }
    });

    document.querySelectorAll('[data-preset]').forEach((btn) => {
      btn.addEventListener('click', () => applyPreset(btn.getAttribute('data-preset')));
    });

    document.querySelectorAll('th.sortable[data-sort]').forEach((th) => {
      th.addEventListener('click', () => {
        const key = th.getAttribute('data-sort');
        sortAsc = (sortKey === key) ? !sortAsc : false;
        sortKey = key;
        saveSessionTabState();
        render();
      });
    });

    document.querySelectorAll('th.sortable-pvm[data-pvmsort]').forEach((th) => {
      th.addEventListener('click', () => {
        const key = th.getAttribute('data-pvmsort');
        pvmSortAsc = (pvmSortKey === key) ? !pvmSortAsc : false;
        pvmSortKey = key;
        saveSessionTabState();
        render();
      });
    });

    [...INPUT_KEYS, ...CHECK_KEYS, 'search'].forEach((k) => {
      byId(k)?.addEventListener('input', () => render());
    });

    [...PVM_INPUT_KEYS, ...PVM_CHECK_KEYS, 'pvm-search'].forEach((k) => {
      byId(k)?.addEventListener('input', () => render());
    });
  }

  function init() {
    loadSessionTabState();
    setActiveSkill(skill);
    syncTierSelectDom(pvmTier);
    bindEvents();
    setDomain(domain);
    poll();
    setInterval(poll, 30000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
