// The Last Light — main game: state, the puzzle chain, and the win.
// The story in one line: oil the lamp, then light it — but the lamp room is
// locked, the key went down with Bram's watch, and the watch is in the tide pool.
import { BRAM_LINES, WREN_LINES } from './dialogue.js';
import { Inventory } from './inventory.js';
import { Hotspots } from './hotspots.js';
import * as sfx from './audio.js';
import { readShotParam, applyShotPreset } from './shots.js';

const $ = (id) => document.getElementById(id);

class Game {
  constructor() {
    this.state = {
      started: false,
      won: false,
      startTime: null,
      steps: 0,
      inventory: new Inventory(),
      flags: {
        metBram: false,
        watchFound: false,
        watchGiven: false,
        doorOpen: false,
        lampOiled: false,
        lampLit: false,
        oilTaken: false, // per-pickup memory: oiling the lamp must not
        matchesTaken: false, // make the spent pickup collectible again
      },
      bramLine: 0, // which line of the current Bram script we are on
    };
    this.hotspots = new Hotspots((id, held) => this.onHotspot(id, held));
    this.bindChrome();
    this.bindKeyboard();
    this.refreshInventory();
    this.tickClock();
    setInterval(() => this.tickClock(), 1000);
    this.fitStage();
    window.addEventListener('resize', () => this.fitStage());
  }

  // Scale the whole 1280x800 stage to fit the viewport, scene and hit areas
  // together. At 1280x800 or larger the scale is 1, so screenshots are
  // unaffected; narrower viewports shrink the stage instead of clipping it.
  fitStage() {
    const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 800, 1);
    $('stage').style.transform = `scale(${scale})`;
    const wrap = $('stage-wrap');
    wrap.style.width = `${1280 * scale}px`;
    wrap.style.height = `${800 * scale}px`;
  }

  // ---------- chrome: title / help / sound / restart ----------
  bindChrome() {
    $('btn-start').addEventListener('click', () => this.startGame());
    $('btn-help').addEventListener('click', () => this.openHelp());
    $('btn-close-help').addEventListener('click', () => this.closeHelp());
    $('btn-again').addEventListener('click', () => this.restart());
    $('btn-sound').addEventListener('click', () => {
      const muted = sfx.toggleMute();
      $('btn-sound').textContent = muted ? '♪ Muted' : '♪ Sound on';
    });
    // first click anywhere wakes the audio context (browser autoplay rule)
    document.addEventListener('pointerdown', () => sfx.startSea(), { once: true });
  }

  // ---------- overlays: focus moves in, background leaves the tab order ----------
  setBackgroundInert(on) {
    for (const id of ['scene', 'topbar', 'hud']) {
      const el = $(id);
      if (on) el.setAttribute('inert', '');
      else el.removeAttribute('inert');
    }
    // `inert` on the SVG does not take its <g> hotspots out of the tab order
    // in Chromium, so their tabindex is managed directly while an overlay
    // is open. Programmatic focus (startGame / restart) still works on
    // tabindex="-1" elements, and it runs after the overlay closes anyway.
    document.querySelectorAll('.hotspot').forEach((el) => {
      el.setAttribute('tabindex', on ? '-1' : '0');
    });
  }

  openOverlay(id) {
    this.lastTrigger = document.activeElement;
    $(id).hidden = false;
    this.setBackgroundInert(true);
    const panel = $(id).querySelector('.panel');
    if (panel) panel.focus();
  }

  closeOverlay(id) {
    $(id).hidden = true;
    this.setBackgroundInert(false);
    if (this.lastTrigger && document.contains(this.lastTrigger)) this.lastTrigger.focus();
  }

  openHelp() { sfx.playClick(); this.openOverlay('help-screen'); }
  closeHelp() { sfx.playClick(); this.closeOverlay('help-screen'); }

  bindKeyboard() {
    document.addEventListener('keydown', (e) => {
      if (e.key === 'h' || e.key === 'H') {
        // Tab is deliberately NOT intercepted: the natural tab order reaches
        // every control (hotspots, dialogue choices, satchel, Sound, Help).
        if ($('help-screen').hidden) this.openHelp();
        else this.closeHelp();
      } else if (e.key === 'm' || e.key === 'M') {
        const muted = sfx.toggleMute();
        $('btn-sound').textContent = muted ? '♪ Muted' : '♪ Sound on';
      } else if (/^[1-4]$/.test(e.key)) {
        const id = this.state.inventory.items[Number(e.key) - 1];
        if (id) this.selectItem(id);
      } else if (e.key === 'Escape') {
        if (!$('help-screen').hidden) this.closeHelp();
        this.state.inventory.clearSelection();
        this.refreshInventory();
      }
    });
  }

  startGame() {
    sfx.startSea();
    sfx.playWin();
    this.state.started = true;
    this.state.startTime = Date.now();
    this.hideTitle();
    this.hotspots.focus('lamp');
    this.say('Wren', WREN_LINES.intro.text);
  }

  restart() {
    // a fresh night: rebuild state in place, no page reload needed
    this.state = {
      started: true,
      won: false,
      startTime: Date.now(),
      steps: 0,
      inventory: new Inventory(),
      flags: { metBram: false, watchFound: false, watchGiven: false, doorOpen: false, lampOiled: false, lampLit: false, oilTaken: false, matchesTaken: false },
      bramLine: 0,
    };
    $('ending-screen').hidden = true;
    this.hideTitle();
    document.querySelectorAll('.hotspot.used').forEach((el) => el.classList.remove('used'));
    $('door-lock').setAttribute('opacity', '1');
    $('lamp-halo').setAttribute('opacity', '0');
    $('lamp-beam').setAttribute('opacity', '0');
    $('lamp-glass').setAttribute('fill', '#454a68');
    // restore the art the last run changed: the door back shut, the supplies
    // back on the crate at full strength, so the opening scene matches a new game
    const door = document.querySelector('#hs-door-art path');
    door.setAttribute('fill', '#6b4423');
    door.removeAttribute('transform');
    document.getElementById('hs-oilcan-art').style.opacity = '';
    document.getElementById('hs-matchbox-art').style.opacity = '';
    $('dialogue-choices').innerHTML = '';
    this.hotspots.focus('lamp');
    this.say('Wren', WREN_LINES.intro.text);
    this.updateObjective('Light the great lamp before the storm');
    this.refreshInventory();
    sfx.playClick();
  }

  showTitle() {
    $('title-screen').hidden = false;
    this.state.started = false;
    this.setBackgroundInert(true);
    const panel = $('title-screen').querySelector('.panel');
    if (panel) panel.focus();
  }
  hideTitle() { $('title-screen').hidden = true; this.setBackgroundInert(false); }

  // ---------- dialogue ----------
  say(speaker, text, kind = '') {
    $('speaker').textContent = speaker;
    const line = $('dialogue-line');
    line.innerHTML = '';
    const span = document.createElement('span');
    if (kind) span.className = kind;
    span.textContent = text;
    line.appendChild(span);
  }

  showChoices(choices) {
    const box = $('dialogue-choices');
    box.innerHTML = '';
    for (const c of choices) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = c.label;
      b.addEventListener('click', () => { box.innerHTML = ''; c.onPick(); });
      box.appendChild(b);
    }
  }

  clearChoices() { $('dialogue-choices').innerHTML = ''; }

  // The objective as the flags say it should be right now — used when an old
  // choice is picked late, so it can never rewind the objective backwards.
  currentObjective() {
    const f = this.state.flags;
    if (f.lampLit) return 'The light is back — Gull Rock is safe';
    if (f.lampOiled) return 'Light the lamp — use the matches on it';
    if (f.doorOpen) return 'Oil the great lamp';
    if (f.watchGiven) return 'Unlock the lamp room door with the brass key';
    if (f.watchFound) return 'Return the pocket watch to Bram';
    return 'Light the great lamp before the storm';
  }

  updateObjective(text) { $('objective').textContent = `Objective: ${text}`; }

  tickClock() {
    if (!this.state.startTime) { $('clock').textContent = '00:00'; return; }
    const s = Math.floor((Date.now() - this.state.startTime) / 1000);
    $('clock').textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }

  // ---------- inventory ----------
  refreshInventory() {
    window.__heldItem = this.state.inventory.selected;
    this.state.inventory.render($('inventory-slots'), (id) => this.selectItem(id));
  }

  selectItem(id) {
    this.state.inventory.select(id);
    this.refreshInventory();
    sfx.playClick();
    const held = this.state.inventory.selected;
    if (held) {
      const names = { oil: 'Oil Can', matches: 'Matches', watch: 'Pocket Watch', key: 'Brass Key' };
      this.say('Wren', `Holding the ${names[held]}. Now click where to use it.`, 'action');
    }
  }

  // ---------- hotspot logic: the puzzle chain ----------
  onHotspot(id, held) {
    if (!this.state.started || this.state.won) return;
    // Leaving the conversation: any dialogue choice on screen is stale now.
    if (id !== 'sailor') this.clearChoices();
    this.state.steps++;
    if (held) { this.useItemOn(id, held); return; }
    switch (id) {
      case 'oilcan': this.takeOil(); break;
      case 'matchbox': this.takeMatches(); break;
      case 'tidepool': this.searchTidepool(); break;
      case 'sailor': this.talkToBram(); break;
      case 'door': this.tryDoor(); break;
      case 'lamp': this.tryLamp(); break;
      case 'toolbox':
        sfx.playClick();
        this.say('Wren', WREN_LINES.toolbox.text);
        break;
    }
  }

  takeOil() {
    if (this.state.flags.oilTaken) {
      sfx.playClick();
      this.say('Wren', WREN_LINES.oilAlready.text);
      return;
    }
    this.state.flags.oilTaken = true;
    this.state.inventory.add('oil');
    this.hotspots.markUsed('oilcan');
    document.getElementById('hs-oilcan-art').style.opacity = '0.25';
    sfx.playPickup();
    this.say('Wren', WREN_LINES.oilTaken.text);
    this.refreshInventory();
  }

  takeMatches() {
    if (this.state.flags.matchesTaken) {
      sfx.playClick();
      this.say('Wren', WREN_LINES.matchesAlready.text);
      return;
    }
    this.state.flags.matchesTaken = true;
    this.state.inventory.add('matches');
    this.hotspots.markUsed('matchbox');
    document.getElementById('hs-matchbox-art').style.opacity = '0.25';
    sfx.playPickup();
    this.say('Wren', WREN_LINES.matchesTaken.text);
    this.refreshInventory();
  }

  searchTidepool() {
    if (this.state.flags.watchFound) {
      sfx.playClick();
      this.say('Wren', WREN_LINES.tidepoolEmpty.text);
      return;
    }
    this.state.flags.watchFound = true;
    this.state.inventory.add('watch');
    this.hotspots.markUsed('tidepool');
    sfx.playPickup();
    this.say('Wren', WREN_LINES.watchFound.text);
    this.updateObjective('Return the pocket watch to Bram');
    this.refreshInventory();
  }

  talkToBram() {
    sfx.playTalk();
    const f = this.state.flags;
    // Any choice left on screen from an earlier exchange is stale.
    this.clearChoices();
    // handing the watch over is a choice, offered whenever the player holds it
    if (f.watchFound && !f.watchGiven) {
      this.say('Bram', BRAM_LINES.hasWatch[0].text);
      this.showChoices([
        {
          label: '↩ Hand over the pocket watch',
          onPick: () => this.giveWatch(),
        },
        {
          label: '“Tell me about the lamp.”',
          onPick: () => this.say('Bram', BRAM_LINES.first[0].text),
        },
      ]);
      return;
    }
    if (f.watchGiven && f.lampOiled && !f.lampLit) {
      this.say('Bram', BRAM_LINES.oiled[0].text);
      return;
    }
    if (f.watchGiven) {
      this.say('Bram', BRAM_LINES.afterKey[0].text);
      return;
    }
    // first meeting: walk the three lines in order, then repeat the hint
    const lines = BRAM_LINES.first;
    const line = lines[Math.min(this.state.bramLine, lines.length - 1)];
    this.say(line.speaker, line.text);
    this.state.bramLine++;
    this.state.flags.metBram = true;
    if (this.state.bramLine >= lines.length) {
      this.updateObjective('Find Bram\'s pocket watch in the tide pool');
    }
  }

  giveWatch() {
    const f = this.state.flags;
    f.watchGiven = true;
    this.state.inventory.remove('watch');
    this.state.inventory.add('key');
    sfx.playUse();
    this.say('Bram', BRAM_LINES.watchGiven[0].text);
    // The objective moves the moment the key is awarded — it no longer waits
    // for the player to pick the follow-up choice.
    this.updateObjective('Unlock the lamp room door with the brass key');
    this.showChoices([{
      label: '“The key, then?” ▸',
      onPick: () => {
        this.say('Bram', BRAM_LINES.watchGiven[1].text);
        // State-aware: a late pick can never rewind the objective backwards.
        this.updateObjective(this.currentObjective());
      },
    }]);
    this.refreshInventory();
  }

  tryDoor() {
    const f = this.state.flags;
    if (f.doorOpen) {
      sfx.playClick();
      this.say('Wren', WREN_LINES.doorOpen.text);
      return;
    }
    if (this.state.inventory.has('key')) {
      f.doorOpen = true;
      this.state.inventory.remove('key');
      this.openDoorVisual();
      sfx.playUse();
      this.say('Wren', WREN_LINES.doorUnlocked.text);
      this.updateObjective('Oil the great lamp');
      this.refreshInventory();
      return;
    }
    sfx.playLocked();
    this.say('Wren', WREN_LINES.doorLocked.text);
  }

  openDoorVisual() {
    $('door-lock').setAttribute('opacity', '0');
    const door = document.querySelector('#hs-door-art path');
    door.setAttribute('fill', '#2c1c10');
    door.setAttribute('transform', 'translate(-14 0) skewY(-4)');
  }

  tryLamp() {
    const f = this.state.flags;
    if (f.lampLit) {
      sfx.playClick();
      this.say('Wren', WREN_LINES.lampLit.text);
      return;
    }
    if (!f.doorOpen) {
      sfx.playLocked();
      this.say('Wren', WREN_LINES.lampBeforeDoor.text);
      return;
    }
    if (!f.lampOiled) {
      sfx.playClick();
      this.say('Wren', WREN_LINES.lampDry.text);
      return;
    }
    sfx.playClick();
    this.say('Wren', WREN_LINES.lampOiled.text);
  }

  useItemOn(id, held) {
    const f = this.state.flags;
    this.state.inventory.clearSelection();
    this.refreshInventory();
    if (id === 'sailor' && held === 'watch' && f.watchFound && !f.watchGiven) {
      this.giveWatch();
      return;
    }
    if (id === 'door' && held === 'key') { this.tryDoor(); return; }
    if (id === 'lamp' && held === 'oil') {
      if (!f.doorOpen) {
        sfx.playLocked();
        this.say('Wren', WREN_LINES.lampBeforeDoor.text);
        return;
      }
      if (f.lampOiled) {
        sfx.playClick();
        this.say('Wren', WREN_LINES.lampOiled.text);
        return;
      }
      f.lampOiled = true;
      this.state.inventory.remove('oil');
      this.oilLampVisual();
      sfx.playUse();
      this.say('Wren', WREN_LINES.lampOiled.text);
      this.updateObjective('Light the lamp — use the matches on it');
      this.refreshInventory();
      return;
    }
    if (id === 'lamp' && held === 'matches') {
      if (!f.doorOpen) {
        sfx.playLocked();
        this.say('Wren', WREN_LINES.lampBeforeDoor.text);
        return;
      }
      if (!f.lampOiled) {
        sfx.playLocked();
        this.say('Wren', WREN_LINES.needOilFirst.text);
        return;
      }
      this.lightLamp();
      return;
    }
    sfx.playClick();
    this.say('Wren', WREN_LINES.wrongItem.text);
  }

  oilLampVisual() {
    // Oiled, not lit: a dull oily amber sheen. The bright gold (#fff3c4) plus
    // halo and beam are reserved for the lit lamp, so the two states read apart.
    $('lamp-glass').setAttribute('fill', '#a8894a');
  }

  lightLampVisual() {
    $('lamp-halo').setAttribute('opacity', '1');
    $('lamp-beam').setAttribute('opacity', '1');
    $('lamp-glass').setAttribute('fill', '#fff3c4');
  }

  lightLamp() {
    const f = this.state.flags;
    f.lampLit = true;
    this.state.inventory.remove('matches');
    this.lightLampVisual();
    sfx.playWin();
    this.say('Wren', WREN_LINES.lampLit.text);
    this.refreshInventory();
    this.showEnding();
  }

  showEnding() {
    this.state.won = true;
    const secs = this.state.startTime ? Math.floor((Date.now() - this.state.startTime) / 1000) : 0;
    const mm = String(Math.floor(secs / 60)).padStart(2, '0');
    const ss = String(secs % 60).padStart(2, '0');
    $('ending-stats').textContent = `Lit in ${mm}:${ss} · ${this.state.steps} clicks · Bram's watch returned, door unlocked, lamp oiled and lit.`;
    this.updateObjective('The light is back — Gull Rock is safe');
    this.openOverlay('ending-screen');
  }
}

// boot: title screen first, unless a ?shot= preset says otherwise
const game = new Game();
window.__game = game;
if (!applyShotPreset(readShotParam(), game)) {
  game.showTitle();
}
