// The Last Light — dialogue lines for Bram, the old sailor.
// Bram REMEMBERS what the player has done: his lines change as flags change,
// so the same hotspot never repeats the same words twice in a row.
export const BRAM_LINES = {
  // first meeting, before the player has the watch
  first: [
    { speaker: 'Bram', text: 'Evening, keeper. Lamp\'s been dark three nights now. Ships are steering by luck out there.' },
    { speaker: 'Bram', text: 'The lamp room door? Locked, and the key\'s gone walkabout. I had it on my watch chain — lost the whole lot in the tide pool this morning.' },
    { speaker: 'Bram', text: 'Find my pocket watch in the tide pool and the key is yours. A sailor never forgets a favour.' },
  ],
  // after the player has picked up the watch but not yet handed it over
  hasWatch: [
    { speaker: 'Bram', text: 'That glint in your satchel — is that my watch? Hand it over and the brass key is yours, keeper.' },
  ],
  // the moment the watch is handed over
  watchGiven: [
    { speaker: 'Bram', text: 'My watch! Still ticking, bless her. You\'re a good soul, Wren.' },
    { speaker: 'Bram', text: 'Here — the brass key, as promised. Mind the lamp: oil her first, then a match. A dry wick never catches.' },
  ],
  // after the key is given, before the lamp is lit
  afterKey: [
    { speaker: 'Bram', text: 'Oil first, then a match — that\'s the order. Rush it and you\'ll be striking matches till dawn.' },
  ],
  // after the lamp is oiled but not yet lit
  oiled: [
    { speaker: 'Bram', text: 'She smells of oil now — that\'s the smell of a lamp ready to burn. One match, keeper. One match.' },
  ],
  // after the lamp is lit
  lit: [
    { speaker: 'Bram', text: 'There she is! The light\'s back, and the sea looks smaller already. Gull Rock remembers nights like this.' },
  ],
};

export const WREN_LINES = {
  intro: { speaker: 'Wren', text: 'The lamp is dark, the wind is rising, and a storm is coming in off the sea. I have to light it tonight.' },
  lampDry: { speaker: 'Wren', text: 'The great lamp is dry as bone. It needs oil before any match will do.' },
  lampOiled: { speaker: 'Wren', text: 'The wick drinks the oil. Now it only needs a flame.' },
  lampLit: { speaker: 'Wren', text: 'The lamp catches — light spills over the whole cliff!' },
  doorLocked: { speaker: 'Wren', text: 'Locked tight. The brass key must be somewhere on this cliff.' },
  doorUnlocked: { speaker: 'Wren', text: 'The key turns! The lamp room door swings open — I can reach the lamp now.' },
  doorOpen: { speaker: 'Wren', text: 'The lamp room is open. The lamp waits above.' },
  tidepoolEmpty: { speaker: 'Wren', text: 'Just water and weed now. Whatever was here, I already found it.' },
  watchFound: { speaker: 'Wren', text: 'Something glints under the water — a pocket watch on a brass chain! Bram will want this back.' },
  oilTaken: { speaker: 'Wren', text: 'The oil can is full. Heavy, but it will do.' },
  oilAlready: { speaker: 'Wren', text: 'The oil can is already in my satchel — one is enough.' },
  matchesTaken: { speaker: 'Wren', text: 'A box of matches, dry as tinder. Careful with these.' },
  matchesAlready: { speaker: 'Wren', text: 'I already have the matches. No need for a second box.' },
  toolbox: { speaker: 'Wren', text: 'Bram\'s toolbox, rusted shut. Nothing I need in there — the lamp needs oil and fire, not a wrench.' },
  needOilFirst: { speaker: 'Wren', text: 'A match on a dry wick is just a spark. Oil first.' },
  wrongItem: { speaker: 'Wren', text: 'That won\'t help here. The lamp needs oil, then fire.' },
  lampBeforeDoor: { speaker: 'Wren', text: 'The lamp is up in the lamp room, behind that locked door. I can\'t reach it from here.' },
};
