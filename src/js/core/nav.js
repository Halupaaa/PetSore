import { qs } from "./utils.js";

function initMenu() {
  const toggle = qs(".nav__toggle");
  const menu = qs("#nav-menu");
  if (!toggle || !menu) {
    return null;
  }

  const setOpen = (open) => {
    menu.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
  };

  toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));
  return () => setOpen(false);
}

function initSearch() {
  const button = qs(".nav__search");
  const form = qs(".nav__search-form");
  const input = qs(".nav__search-input");
  if (!button || !form || !input) {
    return null;
  }

  const show = (visible) => {
    form.hidden = !visible;
    button.setAttribute("aria-expanded", String(visible));
    if (visible) {
      input.focus();
    }
  };

  const query = new URLSearchParams(window.location.search).get("name");
  if (query) {
    input.value = query;
    form.hidden = false;
    button.setAttribute("aria-expanded", "true");
  }

  button.addEventListener("click", () => show(form.hidden));
  form.addEventListener("submit", (event) => {
    if (qs('main[data-page="catalog"]')) {
      event.preventDefault();
    }
  });

  return () => {
    if (!form.hidden) {
      show(false);
      button.focus();
    }
  };
}

export function initNav() {
  const closeMenu = initMenu();
  const closeSearch = initSearch();

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMenu?.();
      closeSearch?.();
    }
  });
}
