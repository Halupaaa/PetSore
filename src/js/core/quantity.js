const MIN = 1;
const MAX = 99;

export function initQuantity() {
  document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-quantity-minus], [data-quantity-plus]");
    if (!button) {return;}

    const root = button.closest("[data-quantity]");
    const value = root.querySelector("[data-quantity-value]");
    const step = button.hasAttribute("data-quantity-plus") ? 1 : -1;
    const next = Math.min(MAX, Math.max(MIN, Number(value.textContent) + step));

    value.textContent = next;
    root.querySelector("[data-quantity-minus]").disabled = next <= MIN;
    root.querySelector("[data-quantity-plus]").disabled = next >= MAX;
    root.dispatchEvent(new CustomEvent("quantity:change", { bubbles: true, detail: { value: next } }));
  });

  document.querySelectorAll("[data-quantity]").forEach((root) => {
    const value = Number(root.querySelector("[data-quantity-value]").textContent);
    root.querySelector("[data-quantity-minus]").disabled = value <= MIN;
  });
}
