// The Last Light — the satchel (inventory): what the player carries,
// which item is held in hand, and the small SVG icon drawn for each item.
export const ITEMS = {
  oil: {
    id: 'oil',
    name: 'Oil Can',
    icon: '<svg viewBox="0 0 32 32"><path d="M6 26 L6 14 Q6 10 10 10 L20 10 Q24 10 24 14 L24 26 Z" fill="#3f6d8e"/><rect x="11" y="5" width="8" height="6" rx="2" fill="#2e5068"/><path d="M24 14 L29 10 L29 16 L24 18 Z" fill="#2e5068"/><rect x="6" y="22" width="18" height="4" fill="#ffd166"/></svg>',
  },
  matches: {
    id: 'matches',
    name: 'Matches',
    icon: '<svg viewBox="0 0 32 32"><rect x="4" y="10" width="24" height="14" rx="2" fill="#b3402e"/><rect x="4" y="10" width="24" height="14" rx="2" fill="none" stroke="#7c2418" stroke-width="2"/><rect x="8" y="14" width="16" height="6" fill="#f4e3c2"/><line x1="11" y1="17" x2="21" y2="17" stroke="#b3402e" stroke-width="2"/></svg>',
  },
  watch: {
    id: 'watch',
    name: 'Pocket Watch',
    icon: '<svg viewBox="0 0 32 32"><circle cx="16" cy="18" r="10" fill="#d8b25a"/><circle cx="16" cy="18" r="7" fill="#fdf6e3"/><path d="M16 18 L16 12 M16 18 L20 20" stroke="#333" stroke-width="1.6"/><path d="M16 8 Q16 3 20 3" stroke="#d8b25a" stroke-width="2" fill="none"/></svg>',
  },
  key: {
    id: 'key',
    name: 'Brass Key',
    icon: '<svg viewBox="0 0 32 32"><circle cx="11" cy="16" r="6" fill="none" stroke="#d8b25a" stroke-width="3.4"/><path d="M16 16 L29 16 M25 16 L25 21 M29 16 L29 20" stroke="#d8b25a" stroke-width="3.4" fill="none"/></svg>',
  },
};

export class Inventory {
  constructor() {
    this.items = []; // ordered list of item ids
    this.selected = null; // id of the item held in hand, or null
  }

  has(id) { return this.items.includes(id); }
  add(id) {
    if (!this.has(id)) this.items.push(id);
    // deliberately NOT auto-selected: the player picks an item up in the
    // satchel to hold it. Auto-selecting made the next hotspot click try
    // to *use* the new item instead of taking what was clicked.
  }
  remove(id) {
    this.items = this.items.filter((x) => x !== id);
    if (this.selected === id) this.selected = null;
  }
  select(id) { this.selected = this.selected === id ? null : id; }
  clearSelection() { this.selected = null; }

  // Render the satchel strip into #inventory-slots.
  render(slotsEl, onSelect) {
    slotsEl.innerHTML = '';
    if (this.items.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'inv-empty';
      empty.textContent = 'Empty — look around the cliff';
      slotsEl.appendChild(empty);
      return;
    }
    for (const id of this.items) {
      const item = ITEMS[id];
      const slot = document.createElement('div');
      slot.className = 'inv-slot filled' + (this.selected === id ? ' selected' : '');
      slot.tabIndex = 0;
      slot.setAttribute('role', 'button');
      slot.setAttribute('aria-label', item.name);
      slot.title = `Use ${item.name}: click to hold it, then click a hotspot`;
      slot.innerHTML = item.icon + `<span class="inv-name">${item.name}</span>`;
      slot.addEventListener('click', () => onSelect(id));
      slot.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(id); }
      });
      slotsEl.appendChild(slot);
    }
    // pad the strip to four slots so it always reads as an inventory
    for (let i = this.items.length; i < 4; i++) {
      const pad = document.createElement('div');
      pad.className = 'inv-slot';
      slotsEl.appendChild(pad);
    }
  }
}
