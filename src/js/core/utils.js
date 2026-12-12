import placeholder from "../../../assets/catalog/item-temp.svg";

const photos = import.meta.glob("/assets/catalog/*/*", { eager: true, query: "?url", import: "default" });

export const qs = (sel, el = document) => el.querySelector(sel);
export const qsa = (sel, el = document) => [...el.querySelectorAll(sel)];
export const el = (tag, attrs = {}) => Object.assign(document.createElement(tag), attrs);

export const withFallback = (image) => {
  image.addEventListener("error", () => {
    image.src = placeholder;
  }, { once: true });
  return image;
};

export const debounce = (fn, delay = 300) => {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
};

// "assets/catalog/dog/x.jpg" -> the file url that the build copied (or the same path in dev)
export const imageUrl = (path) => photos["/" + path] || path;

const absolute = (path) => new URL(path, window.location.href).href;

// puts (or replaces) one schema.org block in the head, search engines read it, users do not see it
export const setJsonLd = (id, data) => {
  let script = document.getElementById(id);
  if (!script) {
    script = el("script", { id, type: "application/ld+json" });
    document.head.append(script);
  }
  script.textContent = JSON.stringify({ "@context": "https://schema.org", ...data });
};

export const productUrl = (id) => absolute("product-details.html?id=" + encodeURIComponent(id));
export const absoluteUrl = absolute;

export const formatPrice = (value) => `₴${Number(value).toLocaleString("en-US")}`;
