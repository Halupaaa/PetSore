import { el, qsa, imageUrl, withFallback, formatPrice } from "../core/utils.js";

export class ListView {
  constructor(container) {
    this.container = container;
  }

  render(products) {
    for (const node of qsa(".catalog__item, .catalog__empty", this.container)) {
      node.remove();
    }

    const fragment = document.createDocumentFragment();
    if (products.length === 0) {
      fragment.append(el("p", { className: "catalog__empty", textContent: "No products found." }));
    }
    for (const product of products) {
      fragment.append(this.card(product));
    }
    this.container.append(fragment);
  }

  card(product) {
    const image = withFallback(el("img", { className: "catalog__item-image", src: imageUrl(product.image), alt: product.name, loading: "lazy", decoding: "async" }));

    const price = el("p", { className: "catalog__item-price", textContent: formatPrice(product.basePrice) });
    const link = el("a", {
      className: "catalog__item-button button-secondary",
      href: "./product-details.html?id=" + encodeURIComponent(product.id),
      textContent: "Details"
    });
    link.setAttribute("aria-label", "Details: " + product.shortName);
    const details = el("div", { className: "catalog__item-details" });
    details.append(price, link);

    const title = el("h3", { className: "catalog__item-title", textContent: product.shortName });
    const card = el("article", { className: "catalog__item anim-appear" });
    card.append(image, title, details);
    return card;
  }
}
