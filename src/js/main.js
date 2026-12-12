import { initQuantity } from "./core/quantity.js";
import { initNav } from "./core/nav.js";
import { initFilters } from "./core/filters.js";
import { CatalogPage } from "./pages/CatalogPage.js";
import { ProductPage } from "./pages/ProductPage.js";
import { CartPage } from "./pages/CartPage.js";

initQuantity();
initNav();
initFilters();

const pages = { catalog: CatalogPage, product: ProductPage, cart: CartPage };
const root = document.querySelector("[data-page]");
if (root && pages[root.dataset.page]) {
  new pages[root.dataset.page](root).init().catch((error) => {
    console.error(error);
    const message = document.createElement("p");
    message.textContent = "Failed to load data. Please try again later.";
    root.prepend(message);
  });
}
