import { el } from "../core/utils.js";

export class Paginator {
  constructor(container, pageSize, onChange) {
    this.container = container;
    this.pageSize = pageSize;
    this.onChange = onChange;
    this.page = 1;

    container.addEventListener("click", (event) => {
      const page = event.target.dataset.page;
      if (page) {
        this.page = Number(page);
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
    this.container.replaceChildren();
    this.container.append(this.button("‹", this.page - 1, this.page === 1));
    for (let number = 1; number <= pages; number++) {
      this.container.append(this.button(String(number), number, false));
    }
    this.container.append(this.button("›", this.page + 1, this.page === pages));
  }

  button(text, page, disabled) {
    const button = el("button", { type: "button", className: "catalog__page", textContent: text, disabled });
    button.dataset.page = page;
    button.setAttribute("aria-label", "Page " + text);
    if (text === String(this.page)) {
      button.setAttribute("aria-current", "page");
    }
    return button;
  }
}
