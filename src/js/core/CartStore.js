import { Store } from "./store.js";

const KEY = "petstore-cart";
const MAX = 99;

export class CartStore extends Store {
  constructor() {
    super({ items: loadItems() });
  }

  get items() {
    return this.get().items;
  }

  save(items) {
    localStorage.setItem(KEY, JSON.stringify(items));
    this.set({ items });
  }

  find(id, size) {
    for (const item of this.items) {
      if (item.id === id && item.size === size) {
        return item;
      }
    }
    return null;
  }

  add(id, size, qty) {
    const item = this.find(id, size);
    if (item) {
      item.qty = Math.min(MAX, item.qty + qty);
    } else {
      this.items.push({ id, size, qty });
    }
    this.save(this.items);
  }

  setQty(id, size, qty) {
    const item = this.find(id, size);
    if (item) {
      item.qty = qty;
      this.save(this.items);
    }
  }

  remove(id, size) {
    const rest = [];
    for (const item of this.items) {
      if (item.id !== id || item.size !== size) {
        rest.push(item);
      }
    }
    this.save(rest);
  }

  clear() {
    this.save([]);
  }
}

function loadItems() {
  try {
    const items = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(items) ? items : [];
  } catch {
    return [];
  }
}
