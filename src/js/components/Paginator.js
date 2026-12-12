import { el } from "../core/utils.js";

export class Paginator {
  constructor(container, pageSize, onChange) {
    this.container = container;
    this.pageSize = pageSize;
    this.onChange = onChange;
    this.page = 1;

    container.addEventListener("click", (event) => {
      const button = event.target.closest("[data-page]");
      if (button) {
        this.page = Number(button.dataset.page);
        this.onChange();
      }
    });
  }

  goToFirstPage() {
    this.page = 1;
  }

  slice(items) {
    const start = (this.page - 1) * this.pageSize;
    return items.slice(start, start + this.pageSize);
  }

  render(total) {
    const pages = Math.ceil(total / this.pageSize);
    if (this.page > pages) {
      this.page = Math.max(1, pages);
    }

    this.container.hidden = pages <= 1;
    const fragment = document.createDocumentFragment();
    fragment.append(this.button("‹", this.page - 1, this.page === 1));
    for (let number = 1; number <= pages; number++) {
      fragment.append(this.button(String(number), number, false));
    }
    fragment.append(this.button("›", this.page + 1, this.page === pages));
    this.container.replaceChildren(fragment);
  }

  label(text) {
    if (text === "‹") {
      return "Previous page";
    }
    if (text === "›") {
      return "Next page";
    }
    return "Page " + text;
  }

  button(text, page, disabled) {
    const button = el("button", { type: "button", className: "catalog__page", textContent: text, disabled });
    button.dataset.page = page;
    button.setAttribute("aria-label", this.label(text));
    if (text === String(this.page)) {
      button.setAttribute("aria-current", "page");
    }
    return button;
  }
}
