import { el, qs } from "./utils.js";

export function initFilters() {
  const toggle = qs(".catalog__filters-toggle");
  const panel = qs("#filters");
  const chips = qs(".catalog__chips");
  if (!toggle || !panel || !chips) {
    return;
  }

  const checkboxes = panel.querySelectorAll('input[type="checkbox"]');

  function renderChips() {
    const fragment = document.createDocumentFragment();

    for (const box of checkboxes) {
      if (!box.checked) {
        continue;
      }
      const name = box.parentElement.textContent.trim();

      const button = el("button", { type: "button", className: "catalog__chip", textContent: name });
      button.setAttribute("aria-label", "Remove filter " + name);
      button.addEventListener("click", () => {
        box.checked = false;
        box.dispatchEvent(new Event("change", { bubbles: true }));
      });

      const item = el("li");
      item.append(button);
      fragment.append(item);
    }
    chips.replaceChildren(fragment);
  }

  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") !== "true";
    toggle.setAttribute("aria-expanded", String(open));
    panel.classList.toggle("is-open", open);
  });

  panel.addEventListener("change", renderChips);
  renderChips();
}
