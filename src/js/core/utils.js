import placeholder from "../../../assets/catalog/item-temp.svg";

const photos = import.meta.glob("/assets/catalog/*/*", { eager: true, query: "?url", import: "default" });

export const qs = (sel, el = document) => el.querySelector(sel);
export const qsa = (sel, el = document) => [...el.querySelectorAll(sel)];
export const el = (tag, attrs = {}) => Object.assign(document.createElement(tag), attrs);

export const withFallback = (image) => {
  image.onerror = () => {
    image.src = placeholder;
  };
  return image;
};

// "assets/catalog/dog/x.jpg" -> the file url that the build copied (or the same path in dev)
export const imageUrl = (path) => photos["/" + path] || path;

export const formatPrice = (value) => `₴${Number(value).toLocaleString("en-US")}`;
