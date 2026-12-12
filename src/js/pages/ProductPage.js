import { ItemService } from "../api/ItemService.js";
import { CartStore } from "../core/CartStore.js";
import { el, qs, imageUrl, withFallback, formatPrice, setJsonLd, absoluteUrl, productUrl } from "../core/utils.js";

export class ProductPage {
  constructor(root) {
    this.image = qs("[data-product-image]", root);
    this.title = qs("[data-product-title]", root);
    this.price = qs("[data-product-price]", root);
    this.packs = qs("[data-product-packs]", root);
    this.composition = qs("[data-product-composition]", root);
    this.notes = qs("[data-product-notes]", root);
    this.nutrition = qs("[data-product-nutrition]", root);
    this.nutritionList = qs("[data-product-nutrition-list]", root);
    this.addToCart = qs("[data-add-to-cart]", root);
    this.quantity = qs("[data-quantity-value]", root);

    this.service = new ItemService();
    this.cart = new CartStore();
    this.product = null;
  }

  async init() {
    const id = new URLSearchParams(window.location.search).get("id");
    this.product = await this.service.getById(id);

    if (!this.product) {
      const products = await this.service.getAll();
      this.product = products[0];
    }
    if (!this.product) {
      this.title.textContent = "Product not found";
      return;
    }

    this.render();
  }

  render() {
    const product = this.product;
    document.title = product.shortName;

    this.image.alt = product.name;
    this.image.src = imageUrl(product.image);
    withFallback(this.image);

    this.title.textContent = product.name;
    this.composition.textContent = product.ingredients?.composition ?? "";
    this.notes.textContent = product.ingredients?.notes ?? "";

    this.renderPacks();
    this.renderNutrition();
    this.renderJsonLd();

    this.packs.addEventListener("change", () => this.updatePrice());
    this.addToCart.addEventListener("click", () => this.addSelectedToCart());
  }

  renderJsonLd() {
    const product = this.product;
    const offers = [];
    for (const pack of product.packs) {
      offers.push({
        "@type": "Offer",
        name: pack.size,
        price: pack.price,
        priceCurrency: "UAH",
        availability: pack.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
        url: productUrl(product.id)
      });
    }
    setJsonLd("product-jsonld", {
      "@type": "Product",
      name: product.name,
      sku: product.id,
      image: absoluteUrl(imageUrl(product.image)),
      description: product.ingredients?.composition ?? product.name,
      offers
    });
  }

  renderPacks() {
    const fragment = document.createDocumentFragment();

    for (const pack of this.product.packs) {
      const input = el("input", {
        className: "product-details__radio",
        type: "radio",
        name: "pack-size",
        value: pack.size,
        checked: pack.size === this.product.defaultPackSize,
        disabled: !pack.inStock
      });

      let text = pack.size;
      if (!pack.inStock) {
        text = pack.size + " (out of stock)";
      }
      const caption = el("span", { className: "button-secondary product-details__pill", textContent: text });

      const label = el("label", { className: "product-details__pack" });
      label.append(input, caption);
      fragment.append(label);
    }

    this.packs.replaceChildren(fragment);
    this.updatePrice();
  }

  selectedPack() {
    const selected = this.packs.querySelector("input:checked");
    for (const pack of this.product.packs) {
      if (selected && pack.size === selected.value) {
        return pack;
      }
    }
    return null;
  }

  updatePrice() {
    const pack = this.selectedPack();
    if (pack) {
      this.price.textContent = formatPrice(pack.price);
    } else {
      this.price.textContent = formatPrice(this.product.basePrice);
    }
  }

  renderNutrition() {
    const rows = this.product.nutritionalValue ?? [];

    this.nutrition.hidden = rows.length === 0;
    const fragment = document.createDocumentFragment();

    for (const row of rows) {
      const label = el("p", { className: "product-details__nutritional-value-item-label", textContent: row.label });
      const value = el("p", { className: "product-details__nutritional-value-item-value", textContent: row.value });
      const item = el("div", { className: "product-details__nutritional-value-item" });
      item.append(label, value);
      fragment.append(item);
    }
    this.nutritionList.replaceChildren(fragment);
  }

  addSelectedToCart() {
    const pack = this.selectedPack();
    if (pack) {
      this.cart.add(this.product.id, pack.size, Number(this.quantity.textContent));
      window.location.href = "./cart.html";
    }
  }
}
