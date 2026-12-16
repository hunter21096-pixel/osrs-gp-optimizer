'use strict';
// OSRS GE Tracker dashboard. Requires Node 20+. No dependencies or credentials for public item pricing.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const PORT = Number(process.env.PORT) || 8765;
const INTERVAL = 15 * 60 * 1000;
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
  { skill: 'Smithing', name: 'Rune dagger', lvl: 85, xp: 75, out: 1
