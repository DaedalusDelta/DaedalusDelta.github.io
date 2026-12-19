(() => {
  const byId = (id) => document.getElementById(id);
  const filters = byId("category-filters");
  const grid = byId("listing-grid");
  const dialog = byId("item-dialog");
  const {isChinese, text: t} = window.language;
  const money = new Intl.NumberFormat("en-US", {
    style: "currency", currency: "USD", minimumFractionDigits: 0,
  });
  const retailMoney = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
  const categories = [...new Set(items.map((item) => item.category))];
  const categoryNames = {
    "": "全部",
    Seating: "椅子",
    "Home essentials": "家居用品",
    Kitchen: "厨房用品",
    Tables: "桌子",
    Bedroom: "卧室用品",
  };

  let currentCategory = "";
  let currentItem;

  function element(tag, className, content) {
    const node = document.createElement(tag);
    node.className = className;
    node.textContent = content;
    return node;
  }

  function formatPrice(price) {
    if (price == null) return t("Ask on WeChat", "微信询价");
    return price === 0 ? t("Free", "免费") : money.format(price);
  }

  function statusLabel(status) {
    switch (status) {
      case "sold": return t("Sold", "已售出");
      case "reserved": return t("Reserved", "已预留");
      default: return t("Available for pickup", "可自取");
    }
  }

  function retailLabel(item) {
    const price = retailMoney.format(item.comparable);
    return t(`${price} retail reference`, `新品参考价 ${price}`);
  }

  function savingsLabel(item) {
    const discount = Math.round((1 - item.price / item.comparable) * 100);
    return t(`${discount}% less`, `便宜 ${discount}%`);
  }

  function translate(item) {
    return isChinese() ? item.zh : item;
  }

  function render() {
    const filtered = items.filter((item) => !currentCategory || item.category === currentCategory);
    grid.replaceChildren(...filtered.map(card));
    byId("item-count").textContent = t(`${filtered.length} ${filtered.length === 1 ? "item" : "items"}`, `共 ${filtered.length} 件`);
    byId("empty-state").hidden = filtered.length > 0;
  }

  function card(item) {
    const localized = translate(item);
    const node = document.createElement("article");
    node.className = "listing";
    node.dataset.status = item.status ?? "available";
    const photo = document.createElement("div");
    photo.className = "listing-photo";
    const image = document.createElement("img");
    image.src = `assets/${item.photo}`;
    image.alt = localized.alt;
    image.loading = "lazy";
    photo.append(image);
    if (item.status === "sold" || item.status === "reserved") {
      const status = element("span", "status", statusLabel(item.status));
      status.dataset.status = item.status;
      photo.append(status);
    }
    const info = document.createElement("div");
    info.className = "listing-info";
    const heading = document.createElement("div");
    heading.className = "item-heading";
    const title = document.createElement("h3");
    const button = element("button", "", localized.name);
    button.type = "button";
    button.setAttribute("aria-haspopup", "dialog");
    button.addEventListener("click", () => {
      currentItem = item;
      fillDetails();
      dialog.showModal();
    });
    title.append(button);
    heading.append(title, element("p", "price", formatPrice(item.price)));
    info.append(heading);
    if (item.comparable) {
      const comparison = element("p", "comparison-line", `${retailLabel(item)} · `);
      comparison.append(element("strong", "discount", savingsLabel(item)));
      info.append(comparison);
    }
    if (localized.summary) {
      info.append(element("p", "comparison-line", localized.summary));
    }
    node.append(photo, info);
    return node;
  }

  function fillDetails() {
    const item = currentItem;
    const localized = translate(item);
    const image = byId("detail-image");
    image.src = `assets/${item.photo}`;
    image.alt = localized.alt;
    const status = item.status ?? "available";
    const badge = byId("detail-status");
    badge.textContent = statusLabel(status);
    badge.dataset.status = status;
    byId("detail-title").textContent = localized.name;
    byId("detail-price").textContent = formatPrice(item.price);
    byId("detail-description").textContent = localized.detail;
    const retailer = byId("detail-retailer");
    retailer.closest(".comparison").hidden = !item.comparable;
    if (item.comparable) {
      byId("detail-comparison").textContent = `${retailLabel(item)} · ${savingsLabel(item)}`;
      retailer.href = item.url;
      retailer.textContent = `${localized.reference ?? t("Comparable item", "同类商品")} · ${localized.retailer}`;
    }
    const copy = byId("copy-item");
    copy.hidden = status !== "available";
    copy.dataset.message = t(
      `Hi Ray, I saw your Pittsburgh moving sale on WeChat. Is the ${localized.name} still available? I can pick up around [day and time].`,
      `你好 Ray，我在微信群看到你的搬家转卖。请问${localized.name}还在吗？我可以在［日期和时间］来取。`
    );
    byId("copy-status").hidden = true;
  }

  const filterButtons = new Map();
  for (const category of ["", ...categories]) {
    const button = element("button", "", "");
    button.type = "button";
    button.setAttribute("aria-pressed", String(!category));
    button.addEventListener("click", () => {
      filterButtons.get(currentCategory).setAttribute("aria-pressed", "false");
      button.setAttribute("aria-pressed", "true");
      currentCategory = category;
      render();
    });
    filters.append(button);
    filterButtons.set(category, button);
  }

  function localize() {
    for (const [category, button] of filterButtons) {
      button.textContent = t(category || "All items", categoryNames[category]);
    }
    render();
    if (dialog.open && currentItem) fillDetails();
  }

  byId("close-dialog").addEventListener("click", () => dialog.close());
  const copy = byId("copy-item");
  copy.addEventListener("click", async () => {
    const status = byId("copy-status");
    try {
      await navigator.clipboard.writeText(copy.dataset.message);
      status.textContent = t("Copied. Paste it into your WeChat conversation.", "已复制，可以粘贴到微信聊天。");
    } catch {
      status.textContent = copy.dataset.message;
    }
    status.hidden = false;
  });
  document.addEventListener("site-language-change", localize);
  localize();
})();
