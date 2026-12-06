// The Last Light — hotspots: the clickable things in the painted scene.
// Each hotspot knows its name, its hint, and what happens when the player
// clicks it (plain, or while holding an inventory item). The game logic in
// game.js supplies the handlers; this file owns hover, focus and keyboard.
export const HOTSPOT_ORDER = ['lamp', 'door', 'sailor', 'tidepool', 'oilcan', 'matchbox', 'toolbox'];

export const HOTSPOT_INFO = {
  lamp: { name: 'The Great Lamp', hint: 'The lamp, dark and waiting' },
  door: { name: 'Lamp Room Door', hint: 'The door to the lamp room' },
  sailor: { name: 'Old Sailor Bram', hint: 'Bram, keeper of stories' },
  tidepool: { name: 'Tide Pool', hint: 'Something glints under the water' },
  oilcan: { name: 'Oil Can', hint: 'A full can of lamp oil' },
  matchbox: { name: 'Matchbox', hint: 'Dry matches — handle with care' },
  toolbox: { name: 'Toolbox', hint: 'Bram\'s rusted toolbox' },
};

export class Hotspots {
  constructor(onActivate) {
    this.onActivate = onActivate; // (id, heldItemId | null) => void
    this.elements = new Map();
    this.tooltip = document.getElementById('tooltip');
    for (const id of HOTSPOT_ORDER) {
      const el = document.querySelector(`.hotspot[data-hotspot="${id}"]`);
      if (!el) continue;
      this.elements.set(id, el);
      el.addEventListener('click', () => this.activate(id));
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.activate(id); }
      });
      el.addEventListener('mouseenter', (e) => this.showTooltip(id, e));
      el.addEventListener('mousemove', (e) => this.moveTooltip(e));
      el.addEventListener('mouseleave', () => this.hideTooltip());
    }
  }

  activate(id) {
    this.hideTooltip();
    this.onActivate(id, window.__heldItem || null);
  }

  showTooltip(id, e) {
    const info = HOTSPOT_INFO[id];
    const held = window.__heldItem;
    this.tooltip.textContent = held
      ? `Use ${heldName(held)} on ${info.name}`
      : `${info.name} — ${info.hint}`;
    this.tooltip.hidden = false;
    this.moveTooltip(e);
  }

  moveTooltip(e) {
    if (this.tooltip.hidden) return;
    const stage = document.getElementById('stage').getBoundingClientRect();
    // The tooltip lives inside the stage, so pointer coords (viewport space,
    // scaled with the stage) must be un-scaled back to stage space.
    const scale = stage.width / 1280;
    this.tooltip.style.left = `${(e.clientX - stage.left) / scale}px`;
    this.tooltip.style.top = `${(e.clientY - stage.top) / scale}px`;
  }

  hideTooltip() { this.tooltip.hidden = true; }

  // Focus one hotspot by id (used when play starts, so keyboard players land
  // in the scene). Tab order itself is the natural DOM order — nothing here
  // intercepts Tab any more.
  focus(id) {
    const el = this.elements.get(id);
    if (el) el.focus();
  }

  // Mark a hotspot as spent (taken / solved) so it fades in the scene.
  markUsed(id, used = true) {
    const el = this.elements.get(id);
    if (el) el.classList.toggle('used', used);
  }
}

function heldName(id) {
  const names = { oil: 'Oil Can', matches: 'Matches', watch: 'Pocket Watch', key: 'Brass Key' };
  return names[id] || id;
}
