// Deterministic scene staging for the four screenshots (?shot=cover|diary|clock|ending). Each one
// sets the real game state and freezes the clock, so the frame is exactly what a player would see.

import { createState } from './state.js';

const FROZEN_T = 4.2;

/** Put `state` into the named screenshot state and return it. */
export function stageShot(name) {
  const state = createState(1);
  state.t = FROZEN_T;
  if (name === 'title') {
    state.view = 'title';
    return state;
  }
  state.view = 'play';
  if (name === 'cover') {
    state.flags.gotKey = true;
    state.flags.gotWatch = true;
    state.flags.readDiary = true;
    state.inventory = ['key', 'watch'];
    state.hover = null;
    state.speaker = 'Mara';
    state.line = 'That is her watch. It stopped the night she went. Wind it only if you are ready to hear what it says.';
  } else if (name === 'diary') {
    state.flags.gotKey = true;
    state.flags.readDiary = true;
    state.inventory = ['key'];
    state.hover = 'shelf';
    state.speaker = 'Mara';
    state.line = 'Her diary falls open at the last page: “I shall go at ten past midnight. Wind the watch, and it will remember me.”';
  } else if (name === 'clock') {
    state.flags.gotKey = true;
    state.flags.gotWatch = true;
    state.flags.readDiary = true;
    state.inventory = ['key', 'watch'];
    state.selected = 'key';
    state.hover = 'clock';
    state.speaker = 'Mara';
    state.line = 'Ten past midnight — the hour her diary names. The brass key turns in the watch case.';
  } else if (name === 'ending') {
    state.flags.gotKey = true;
    state.flags.gotWatch = true;
    state.flags.readDiary = true;
    state.flags.caseOpen = true;
    state.flags.handsSet = true;
    state.inventory = ['key', 'watch', 'letter'];
    state.view = 'ending';
  }
  return state;
}
