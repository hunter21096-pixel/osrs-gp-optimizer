'use strict';
// OSRS GE Tracker dashboard. Requires Node 20+. No dependencies or credentials for public item pricing.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const PORT = Number(process.env.PORT) || 8765;
const INTERVAL = 15 * 60 * 1000;
const NATURE_RUNE_ID = 561;
const items = new Map();

// Verified OSRS item IDs, 4-hour GE buy limits, High Alch values, XP, output quantities, and cycle times.
const recipes = [
  // Smithing: Anvil items (5-tick / 3.0s per action; 27 inventory slots available with hammer)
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

  // Smithing: Blast Furnace bar smelting
  { skill: 'Smithing', name: 'Steel bar (Blast Furnace)', lvl: 30, xp: 17.5, out: 2353, outQty: 1, highAlch: 60, buyLimit: 10000, invActions: 27, ingredients: [[440, 1], [453, 1]], cycle: 0.7, isBlastFurnace: true },
  { skill: 'Smithing', name: 'Gold bar (Blast Furnace)', lvl: 40, xp: 56.2, out: 2357, outQty: 1, highAlch: 90, buyLimit: 10000, invActions: 27, ingredients: [[444, 1]], cycle: 0.7, isBlastFurnace: true },
  { skill: 'Smithing', name: 'Mithril bar (Blast Furnace)', lvl: 50, xp: 30, out: 2359, outQty: 1, highAlch: 180, buyLimit: 10000, invActions: 27, ingredients: [[447, 1], [453, 2]], cycle: 0.8, isBlastFurnace: true },
  { skill: 'Smithing', name: 'Adamantite bar (Blast Furnace)', lvl: 70, xp: 37.5, out: 2361, outQty: 1, highAlch: 450, buyLimit: 10000, invActions: 27, ingredients: [[449, 1], [453, 3]], cycle: 0.9, isBlastFurnace: true },
  { skill: 'Smithing', name: 'Runite bar (Blast Furnace)', lvl: 85, xp: 50, out: 2363, outQty: 1, highAlch: 1920, buyLimit: 10000, invActions: 27, ingredients: [[451, 1], [453, 4]], cycle: 1.0, isBlastFurnace: true },

  // Herblore: Unfinished potions (0 XP)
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

  // Herblore: Finished (3)-dose potions (eligible for chemistry bonus & dose scaling)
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

  // Crafting: Battlestaves & Dragonhide bodies
  { skill: 'Crafting', name: 'Water battlestaff', lvl: 54, xp: 100, out: 1395, outQty: 1, highAlch: 9300, buyLimit: 11000, ingredients: [[1391, 1], [571, 1]] },
  { skill: 'Crafting', name: 'Earth battlestaff', lvl: 58, xp: 112.5, out: 1399, outQty: 1, highAlch: 9300, buyLimit: 11000, ingredients: [[1391, 1], [575, 1]] },
  { skill: 'Crafting', name: 'Fire battlestaff', lvl: 62, xp: 125, out: 1393, outQty: 1, highAlch: 9300, buyLimit: 11000, ingredients: [[1391, 1], [569, 1]] },
  { skill: 'Crafting', name: 'Air battlestaff', lvl: 66, xp: 137.5, out: 1397, outQty: 1, highAlch: 9300, buyLimit: 11000, ingredients: [[1391, 1], [573, 1]] },
  { skill: 'Crafting', name: "Blue d'hide body", lvl: 71, xp: 210, out: 2499, outQty: 1, highAlch: 5616, buyLimit: 11000, ingredients: [[1751, 3], [1734, 1]] },
  { skill: 'Crafting', name: "Red d'hide body", lvl: 77, xp: 234, out: 2501, outQty: 1, highAlch: 6708, buyLimit: 11000, ingredients: [[1749, 3], [1734, 1]] },
  { skill: 'Crafting', name: "Black d'hide body", lvl: 84, xp: 258, out: 2503, outQty: 1, highAlch: 8088, buyLimit: 11000, ingredients: [[1747, 3], [1734, 1]] },

  // Fletching: Stringing longbows
  { skill: 'Fletching', name: 'Maple longbow (strung)', lvl: 50, xp: 58.2, out: 851, outQty: 1, highAlch: 384, buyLimit: 18000, ingredients: [[64, 1], [1777, 1]] },
  { skill: 'Fletching', name: 'Yew longbow (strung)', lvl: 65, xp: 75, out: 855, outQty: 1, highAlch: 768, buyLimit: 18000, ingredients: [[66, 1], [1777, 1]] },
  { skill: 'Fletching', name: 'Magic longbow (strung)', lvl: 80, xp: 91.5, out: 859, outQty: 1, highAlch: 1536, buyLimit: 18000, ingredients: [[70, 1], [1777, 1]] },

  // Cooking: Raw -> Cooked (base burn rate modeled below level 99 / without gauntlets)
  { skill: 'Cooking', name: 'Cooked karambwan', lvl: 30, xp: 190, out: 3144, outQty: 1, highAlch: 150, buyLimit: 10000, ingredients: [[3142, 1]], isCookable: true, baseBurnLvl: 75 },
  { skill: 'Cooking', name: 'Lobster', lvl: 40, xp: 120, out: 379, outQty: 1, highAlch: 120, buyLimit: 13000, ingredients: [[377, 1]], isCookable: true, baseBurnLvl: 74, gauntletsStopLvl: 64 },
  { skill: 'Cooking', name: 'Swordfish', lvl: 45, xp: 140, out: 373, outQty: 1, highAlch: 240, buyLimit: 13000, ingredients: [[371, 1]], isCookable: true, baseBurnLvl: 86, gauntletsStopLvl: 81 }
];

const ids = [...new Set([
  NATURE_RUNE_ID,
  ...recipes.flatMap((r) => [r.out, ...r.ingredients.map((x) => x[0])])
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

function unwrap(json) {
  return json?.data?.item ?? json?.data ?? json?.item ?? json;
}

function parseItem(body, id) {
  const x = unwrap(body);
  const v = x?.latest ?? x;
  const bid = price(v?.buying ?? v?.buy_price ?? v?.buyPrice);
  const ask = price(v?.selling ?? v?.sell_price ?? v?.sellPrice);
  if (bid === null || ask === null) {
    throw Error('No validated buying/selling quotes returned for item ' + id);
  }
  return { id, bid, ask, source: 'GE Tracker', observedAt: Date.now() };
}

async function one(id) {
  const controller = new AbortController();
  const t = setTimeout(() => controller.abort(), 11000);
  try {
    const res = await fetch('https://www.ge-tracker.com/api/items/' + id, {
      headers: {
        Accept: 'application/x.getracker.v2.1+json',
        'User-Agent': 'OSRS-Skill-Profit-Monitor/1.0'
      },
      signal: controller.signal
    });
    if (!res.ok) throw Error('HTTP ' + res.status);
    return parseItem(await res.json(), id);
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
  const failed = [];
  const errors = [];

  try {
    for (const id of ids) {
      try {
        items.set(id, await one(id));
        success++;
      } catch (e) {
        failed.push(id);
        errors.push(id + ': ' + e.message);
      }
      completedCount++;
      await new Promise((resolve) => setTimeout(resolve, 150));
    }

    // Retry failed IDs once after a short backoff to reduce transient timeouts/throttling.
    if (failed.length) {
      await new Promise((resolve) => setTimeout(resolve, 800));
      const stillFailed = [];
      errors.length = 0;
      for (const id of failed) {
        try {
          items.set(id, await one(id));
          success++;
        } catch (e) {
          stillFailed.push(id);
          errors.push(id + ': ' + e.message);
        }
        await new Promise((resolve) => setTimeout(resolve, 200));
      }
      lastFailedIds = stillFailed;
    } else {
      lastFailedIds = [];
    }

    if (success) lastSuccess = Date.now();
    lastError = errors.length
      ? `${errors.length} item quotes unavailable after retry. Example: ${errors.slice(0, 3).join('; ')}`
      : '';
    console.log(new Date().toISOString(), 'GE Tracker update', success + '/' + ids.length, lastError);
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
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname === '/ping') {
    return respond(res, 200, {
      ok: true,
      service: 'OSRS Skill Profit Monitor',
      now: Date.now(),
      refreshing,
      lastSuccess
    });
  }
  if (url.pathname === '/api/state') {
    return respond(res, 200, {
      provider: 'GE Tracker',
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
      recipes
    });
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
    return respond(
      res,
      200,
      fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8'),
      'text/html; charset=utf-8'
    );
  }
  return respond(res, 404, { error: 'Not found' });
});

server.listen(PORT, '0.0.0.0', () => console.log(`Dashboard: http://localhost:${PORT}`));
update();
setInterval(update, INTERVAL);
