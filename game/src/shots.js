// The Last Light — screenshot presets.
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
    game.state.inventory.add('oil');
    game.state.inventory.add('matches');
    game.state.inventory.clearSelection();
    game.state.flags.metBram = true;
    game.say('Bram', 'The lamp room door? Locked, and the key\'s gone walkabout. I had it on my watch chain — lost the whole lot in the tide pool this morning.');
    game.refreshInventory();
    game.updateObjective('Find Bram\'s pocket watch in the tide pool');
    return true;
  }
  if (shot === 'puzzle') {
    game.state.inventory.add('matches');
    game.state.inventory.add('key');
    game.state.inventory.clearSelection();
    game.state.flags.metBram = true;
    game.state.flags.watchGiven = true;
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
    // a real playthrough's numbers, so the ending panel reads true
    game.state.startTime = Date.now() - 214000;
    game.state.steps = 14;
    game.showEnding();
    return true;
  }
  return false;
}
