import { api } from "./http.js";
import { endpoints } from "./endpoints.js";

export class ItemService {
  constructor() {
    this.items = null;
  }

  async getAll() {
    if (this.items) {
      return this.items;
    }
    try {
      const response = await api.get(endpoints.products);
      this.items = response.data;
    } catch {
      const db = await import("../../../api/db.json");
      this.items = db.default.products;
    }
    return this.items;
  }

  findById(id) {
    for (const item of this.items || []) {
      if (item.id === id) {
        return item;
      }
    }
    return null;
  }

  async getById(id) {
    await this.getAll();
    return this.findById(id);
  }

  hasFoodType(item, foods) {
    for (const type of item.foodType ?? []) {
      if (foods.includes(type)) {
        return true;
      }
    }
    return false;
  }

  // filters the loaded items by { name, pets, foods, min, max }, max 0 means "any"
  search(params) {
    const text = params.name.toLowerCase();
    const max = params.max || Infinity;

    const wantGrainFree = params.foods.includes("Grain-free");
    const types = params.foods.filter((food) => food !== "Grain-free");

    const result = [];
    for (const item of this.items || []) {
      if (!item.name.toLowerCase().includes(text)) {
        continue;
      }
      if (params.pets.length > 0 && !params.pets.includes(item.petType)) {
        continue;
      }
      if (wantGrainFree && !this.hasFoodType(item, ["Grain-free"])) {
        continue;
      }
      if (types.length > 0 && !this.hasFoodType(item, types)) {
        continue;
      }
      if (item.basePrice < params.min || item.basePrice > max) {
        continue;
      }
      result.push(item);
    }
    return result;
  }
}
