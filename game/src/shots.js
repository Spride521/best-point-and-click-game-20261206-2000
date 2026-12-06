// The Last Light — screenshot presets.
import { WREN_LINES } from './dialogue.js';
// ?shot=start  title screen (the cover's backdrop is the play state instead;
//               see shots.json — the cover is the mid-game scene)
// ?shot=play   mid-game: oil + matches in the satchel, Bram mid-dialogue
// ?shot=puzzle lamp room open, lamp oiled, one match away from the ending
// ?shot=end    the lit lamp and the ending panel
// Every preset is a fixed, deterministic game state — no randomness involved.
export function readShotParam() {
  const params = new URLSearchParams(window.location.search);
  return params.get('shot');
}

export function applyShotPreset(shot, game) {
  if (!shot) return false;
  game.hideTitle();
  if (shot === 'start') {
    game.showTitle();
    return true;
  }
  if (shot === 'play') {
    // A playable mid-game state: the clock runs and every hotspot works.
    // The oil and matches are already collected, so their pickup points are
    // spent (faded, and clicking one says so instead of handing out more).
    game.state.started = true;
    game.state.startTime = Date.now();
    game.state.inventory.add('oil');
    game.state.inventory.add('matches');
    game.state.inventory.clearSelection();
    game.state.flags.metBram = true;
    game.state.flags.oilTaken = true;
    game.state.flags.matchesTaken = true;
    game.hotspots.markUsed('oilcan');
    game.hotspots.markUsed('matchbox');
    document.getElementById('hs-oilcan-art').style.opacity = '0.25';
    document.getElementById('hs-matchbox-art').style.opacity = '0.25';
    // Cover only: calm the two flavour labels so the seven rings read clean.
    document.body.classList.add('shot-play');
    game.say('Bram', 'The lamp room door? Locked, and the key\'s gone walkabout. I had it on my watch chain — lost the whole lot in the tide pool this morning.');
    game.refreshInventory();
    game.updateObjective('Find Bram\'s pocket watch in the tide pool');
    return true;
  }
  if (shot === 'puzzle') {
    // A playable one-match-from-the-ending state. The key was already spent
    // unlocking the door, so it is NOT in the satchel any more — exactly as
    // a real playthrough leaves it. The watch is long since handed over.
    game.state.started = true;
    game.state.startTime = Date.now();
    game.state.inventory.add('matches');
    game.state.inventory.clearSelection();
    game.state.flags.metBram = true;
    game.state.flags.watchFound = true;
    game.state.flags.watchGiven = true;
    game.hotspots.markUsed('tidepool');
    // The oil was picked up and spent oiling the lamp, the matches were
    // picked up: both crate pickups are spent, exactly as a real playthrough
    // leaves them — clicking one says so instead of handing out more.
    game.state.flags.oilTaken = true;
    game.state.flags.matchesTaken = true;
    game.hotspots.markUsed('oilcan');
    game.hotspots.markUsed('matchbox');
    document.getElementById('hs-oilcan-art').style.opacity = '0.25';
    document.getElementById('hs-matchbox-art').style.opacity = '0.25';
    game.state.flags.doorOpen = true;
    game.openDoorVisual();
    game.state.flags.lampOiled = true;
    game.oilLampVisual();
    game.say('Wren', 'The wick drinks the oil. Now it only needs a flame.');
    game.refreshInventory();
    game.updateObjective('Light the lamp — use the matches on the great lamp');
    return true;
  }
  if (shot === 'end') {
    game.state.flags.lampLit = true;
    game.state.flags.doorOpen = true;
    game.openDoorVisual();
    game.lightLampVisual();
    // The dialogue line matches the lit scene, not the intro.
    game.say('Wren', WREN_LINES.lampLit.text);
    // a real playthrough's numbers, so the ending panel reads true
    game.state.startTime = Date.now() - 214000;
    game.state.steps = 14;
    game.showEnding();
    return true;
  }
  return false;
}
