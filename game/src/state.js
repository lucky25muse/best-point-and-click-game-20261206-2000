// Game state and rules for "The Clockmaker's Confession". The story is solved from what objects
// say, not by trying everything on everything: Mara's diary names the hour the watch stopped, the
// brass key opens the watch, and the watch set to that hour ends the night.

import { ITEMS } from './config.js';

/** A fresh state. `seed` fixes the dust motes so two runs draw the same frame. */
export function createState(seed = 1) {
  return {
    seed,
    t: 0,
    view: 'title', // title | play | ending
    inventory: [],
    selected: null, // id of the item held in the cursor
    flags: {
      gotKey: false,
      gotWatch: false,
      readDiary: false,
      caseOpen: false,
      handsSet: false,
    },
    hover: null, // hotspot id under the pointer
    speaker: 'Mara',
    line: 'The shop is closed, but the night is long. Click what draws your eye.',
    ending: '',
    chime: 0, // seconds remaining on the ending chime animation
  };
}

/** True once the watch has been wound and set to the hour the diary names. */
export function isSolved(state) {
  return state.flags.handsSet;
}

/** Add an item once; returns true when it was newly added. */
function give(state, id) {
  if (state.inventory.includes(id)) return false;
  state.inventory.push(id);
  return true;
}

/** Whether the player holds an item. */
export function held(state, id) {
  return state.inventory.includes(id);
}

/**
 * The line Mara says right now. She remembers what the player has done, so her words change as
 * the diary is read and the watch is found: this is the memory the brief asks a good game to have.
 */
export function maraLines(state) {
  if (state.flags.handsSet) return 'Listen — it is running again. She always said it would, on the night someone cared enough to wind it.';
  if (state.flags.readDiary) return 'You read her diary, didn’t you. I can tell by how you are standing. She left at ten past midnight, and the watch has been still since.';
  if (state.flags.gotWatch) return 'That is her watch. It stopped the night she went. Wind it only if you are ready to hear what it says.';
  return 'Everything in this shop has a history. Pick up what the light falls on.';
}

/** What a click on a hotspot does, returning the line to show. */
export function clickHotspot(state, id) {
  const f = state.flags;
  if (id === 'bench') {
    if (!f.gotKey) {
      f.gotKey = true;
      give(state, 'key');
      return 'A brass key glints beneath a loose floorboard by the bench. You pocket it.';
    }
    if (!f.gotWatch) {
      f.gotWatch = true;
      give(state, 'watch');
      return 'Under a drift of gears lies a pocket watch, its lid shut. You lift it gently.';
    }
    return 'Gears, springs and half-finished movements. Nothing else catches the lamp.';
  }
  if (id === 'shelf') {
    if (!f.readDiary) {
      f.readDiary = true;
      return 'Her diary falls open at the last page: “I shall go at ten past midnight. Wind the watch, and it will remember me.”';
    }
    return 'The other volumes are ledgers and almanacs. Only the diary mattered.';
  }
  if (id === 'clock') {
    if (!held(state, 'watch')) return 'The tall clock is stopped. Its hands will not turn by hand.';
    if (!held(state, 'key')) return 'The watch in your satchel is sealed. You would need something small to open it.';
    if (state.selected !== 'key') return 'The watch case is locked. Select the brass key, then click here to wind it.';
    if (!f.readDiary) return 'You could wind it, but you do not yet know what hour it should show. Perhaps her diary says.';
    // Solve: open the case with the key, set the hands to 12:10, and the watch chimes.
    f.caseOpen = true;
    f.handsSet = true;
    state.selected = null;
    give(state, 'letter');
    state.chime = 3.2;
    return 'You fit the key, coax the case open, and set the hands to ten past midnight. The watch shivers — then chimes, clear as a bell, and a drawer in the bench slides out holding a sealed letter.';
  }
  return 'Nothing there.';
}

/** The result of clicking an inventory slot: hold it, or put it away if held. */
export function selectItem(state, id) {
  if (!state.inventory.includes(id)) return;
  state.selected = state.selected === id ? null : id;
}

/** The item's display definition. */
export function itemDef(id) {
  return ITEMS[id] ?? { name: id, icon: 'letter' };
}
