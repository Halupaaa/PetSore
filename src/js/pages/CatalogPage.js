import { ItemService } from "../api/ItemService.js";
import { ListView } from "../components/ListView.js";
import { Paginator } from "../components/Paginator.js";
import { debounce, qs, qsa, setJsonLd, productUrl } from "../core/utils.js";

const PAGE_SIZE = 6;

export class CatalogPage {
  constructor(root) {
    this.title = qs(".catalog__title", root);
    this.form = qs(".catalog__filters-form", root);
    this.searchInput = qs(".nav__search-input");

    this.service = new ItemService();
    this.listView = new ListView(qs(".catalog__items", root));
    this.paginator = new Paginator(qs(".catalog__pagination", root), PAGE_SIZE, () => this.onPage());
    this.params = this.readUrl();
  }

  async init() {
    await this.service.getAll();
    this.showParams();

    // typing sends many events, so the list is redrawn only when the user stops for a moment
    const updateSoon = debounce(() => this.update(true));
    const onForm = (event) => {
      if (event.detail === "restore") {
        return;
      }
      const isNumber = event.target.type === "number";
      if (event.type === "input") {
        if (isNumber) {
          updateSoon();
        }
        return;
      }
      this.update(false);
    };
    this.form.addEventListener("change", onForm);
    this.form.addEventListener("input", onForm);
    this.searchInput.addEventListener("input", updateSoon);

    // back / forward buttons: read the filters from the address again
    window.addEventListener("popstate", () => {
      this.params = this.readUrl();
      this.showParams();
    });
  }

  // ?name=royal&pet=Dogs&pet=Cats&food=Dry%20food&min=100&max=900&page=2
  readUrl() {
    const query = new URLSearchParams(window.location.search);
    return {
      name: query.get("name") || "",
      pets: query.getAll("pet"),
      foods: query.getAll("food"),
      min: Math.max(0, Number(query.get("min")) || 0),
      max: Math.max(0, Number(query.get("max")) || 0),
      page: Math.max(1, Math.floor(Number(query.get("page")) || 1))
    };
  }

  readForm() {
    return {
      name: this.searchInput.value.trim(),
      pets: this.checked("pet"),
      foods: this.checked("food"),
      min: Number(this.form.elements["price-min"].value) || 0,
      max: Number(this.form.elements["price-max"].value) || 0,
      page: 1
    };
  }

  checked(name) {
    const values = [];
    for (const input of qsa(`input[name="${name}"]:checked`, this.form)) {
      values.push(input.value);
    }
    return values;
  }

  urlFor(params) {
    const query = new URLSearchParams();
    if (params.name) {
      query.set("name", params.name);
    }
    for (const pet of params.pets) {
      query.append("pet", pet);
    }
    for (const food of params.foods) {
      query.append("food", food);
    }
    if (params.min) {
      query.set("min", params.min);
    }
    if (params.max) {
      query.set("max", params.max);
    }
    if (params.page > 1) {
      query.set("page", params.page);
    }
    const text = query.toString();
    return window.location.pathname + (text ? "?" + text : "");
  }

  // puts the params from the address into the form, then draws the list
  showParams() {
    const params = this.params;
    for (const input of qsa('input[type="checkbox"]', this.form)) {
      const list = input.name === "pet" ? params.pets : params.foods;
      input.checked = list.includes(input.value);
    }
    this.form.elements["price-min"].value = params.min || "";
    this.form.elements["price-max"].value = params.max || "";
    this.searchInput.value = params.name;
    if (params.name) {
      this.searchInput.form.hidden = false;
    }
    // the mobile filter chips listen to this event
    this.form.dispatchEvent(new CustomEvent("change", { bubbles: true, detail: "restore" }));

    this.paginator.page = params.page;
    this.render();
  }

  // filter or search changed: new params go to the address, the list starts from page 1
  update(replace) {
    this.params = this.readForm();
    this.paginator.goToFirstPage();
    this.saveUrl(replace);
    this.render();
  }

  onPage() {
    this.params.page = this.paginator.page;
    this.saveUrl(false);
    this.render();
    qs(".catalog__items").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  saveUrl(replace) {
    const url = this.urlFor(this.params);
    if (replace) {
      window.history.replaceState(null, "", url);
    } else if (url !== window.location.pathname + window.location.search) {
      window.history.pushState(null, "", url);
    }
  }

  render() {
    if (this.params.pets.length === 1) {
      this.title.textContent = this.params.pets[0].slice(0, -1) + " Food";
    } else {
      this.title.textContent = "All Products";
    }

    const items = this.service.search(this.params);
    this.paginator.render(items.length);
    const visible = this.paginator.slice(items);
    this.listView.render(visible);
    this.renderJsonLd(visible);
  }

  renderJsonLd(products) {
    const list = [];
    for (let i = 0; i < products.length; i++) {
      list.push({ "@type": "ListItem", position: i + 1, name: products[i].shortName, url: productUrl(products[i].id) });
    }
    setJsonLd("catalog-jsonld", { "@type": "ItemList", name: this.title.textContent, itemListElement: list });
  }
}
