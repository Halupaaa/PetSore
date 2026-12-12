import placeholder from "../../../assets/catalog/item-temp.svg";

export const qs = (sel, el = document) => el.querySelector(sel);
export const qsa = (sel, el = document) => [...el.querySelectorAll(sel)];
export const el = (tag, attrs = {}) => Object.assign(document.createElement(tag), attrs);

export const withFallback = (image) => {
  image.onerror = () => {
    image.src = placeholder;
  };
  return image;
};

export const formatPrice = (value) => `₴${Number(value).toLocaleString("en-US")}`;
