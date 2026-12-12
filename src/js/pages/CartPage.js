import { ItemService } from "../api/ItemService.js";
import { CartStore } from "../core/CartStore.js";
import { el, qs, imageUrl, withFallback, formatPrice } from "../core/utils.js";

const SHIPPING = 85;

export class CartPage {
  constructor(root) {
    this.list = qs("[data-cart-items]", root);
    this.subtotal = qs("[data-cart-subtotal]", root);
    this.shipping = qs("[data-cart-shipping]", root);
    this.total = qs("[data-cart-total]", root);
    this.buy = qs("[data-cart-buy]", root);

    this.cart = new CartStore();
    this.service = new ItemService();
  }

  async init() {
    await this.service.getAll();

    this.list.addEventListener("quantity:change", (event) => {
      const row = event.target.closest("[data-cart-item]");
      this.cart.setQty(row.dataset.id, row.dataset.size, event.detail.value);
      this.render();
    });

    this.list.addEventListener("click", (event) => {
      const button = event.target.closest("[data-cart-remove]");
      if (button) {
        const row = button.closest("[data-cart-item]");
        this.cart.remove(row.dataset.id, row.dataset.size);
        this.render();
      }
    });

    this.buy.addEventListener("click", (event) => {
      event.preventDefault();
      if (this.cart.items.length > 0) {
        this.cart.clear();
        this.render("Your order has been placed.");
      }
    });

    this.render();
  }

  findPack(product, size) {
    for (const pack of product.packs) {
      if (pack.size === size) {
        return pack;
      }
    }
    return null;
  }

  render(message) {
    this.list.replaceChildren();
    this.list.append(el("h2", { className: "visually-hidden", textContent: "Cart items" }));

    let subtotal = 0;
    let count = 0;

    for (const item of this.cart.items) {
      const product = this.service.findById(item.id);
      const pack = product ? this.findPack(product, item.size) : null;
      if (!pack) {
        continue;
      }
      this.list.append(this.row(item, product, pack));
      subtotal += pack.price * item.qty;
      count++;
    }

    if (count === 0) {
      this.list.append(this.emptyMessage(message));
    }

    const shipping = count > 0 ? SHIPPING : 0;
    this.subtotal.textContent = formatPrice(subtotal);
    this.shipping.textContent = formatPrice(shipping);
    this.total.textContent = formatPrice(subtotal + shipping);

    if (count === 0) {
      this.buy.setAttribute("aria-disabled", "true");
    } else {
      this.buy.removeAttribute("aria-disabled");
    }
  }

  emptyMessage(message) {
    return el("p", { className: "cart__empty", textContent: message || "Your cart is empty. " });
  }

  row(item, product, pack) {
    const row = el("article", { className: "product-details__cart-item" });
    row.dataset.cartItem = "";
    row.dataset.id = item.id;
    row.dataset.size = item.size;

    const image = withFallback(el("img", { className: "product-details__image", src: imageUrl(product.image), alt: product.name }));

    const info = el("div", { className: "product-details__cart-item-info" });
    info.append(
      el("h2", { className: "product-details__title", textContent: product.name }),
      el("p", { className: "product-details__size", textContent: "Size: " + item.size })
    );

    const price = el("p", { className: "product-details__price", textContent: formatPrice(pack.price * item.qty) });

    const remove = el("button", { type: "button", className: "product-details__button button-secondary" });
    remove.dataset.cartRemove = "";
    remove.setAttribute("aria-label", "Remove " + product.name + " from cart");
    remove.innerHTML = '<span aria-hidden="true">X</span>';

    row.append(image, info, this.quantityButtons(item.qty), price, remove);
    return row;
  }

  quantityButtons(qty) {
    const box = el("div", { className: "product-details__button button-count", role: "group" });
    box.dataset.quantity = "";
    box.setAttribute("aria-label", "Quantity");
    box.innerHTML =
      '<button class="button-count__btn" type="button" data-quantity-minus aria-label="Decrease quantity">−</button>' +
      '<output class="button-count__value" data-quantity-value aria-live="polite">' + qty + "</output>" +
      '<button class="button-count__btn" type="button" data-quantity-plus aria-label="Increase quantity">+</button>';
    box.querySelector("[data-quantity-minus]").disabled = qty <= 1;
    return box;
  }
}
