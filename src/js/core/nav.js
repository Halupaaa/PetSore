import { qs } from "./utils.js";

export function initNav() {
  const toggle = qs(".nav__toggle");
  const menu = qs("#nav-menu");
  if (!toggle || !menu) {
    return;
  }

  const setOpen = (open) => {
    menu.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
  };

  toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));

  const searchButton = qs(".nav__search");
  const searchForm = qs(".nav__search-form");
  const searchInput = qs(".nav__search-input");
  if (searchButton && searchForm && searchInput) {
    const showSearch = (show) => {
      searchForm.hidden = !show;
      searchButton.setAttribute("aria-expanded", String(show));
      if (show) {
        searchInput.focus();
      }
    };

    const query = new URLSearchParams(window.location.search).get("name");
    if (query) {
      searchInput.value = query;
      searchForm.hidden = false;
      searchButton.setAttribute("aria-expanded", "true");
    }

    searchButton.addEventListener("click", () => showSearch(searchForm.hidden));
    searchForm.addEventListener("submit", (event) => {
      if (qs('main[data-page="catalog"]')) {
        event.preventDefault();
      }
    });
  }
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      setOpen(false);
    }
  });
}
