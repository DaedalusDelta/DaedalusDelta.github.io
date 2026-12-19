(() => {
  const toggle = document.getElementById("language-toggle");
  const attributes = { "data-en-alt": "alt", "data-en-label": "aria-label", "data-en-content": "content" };
  const translations = [...document.querySelectorAll("[data-en], [data-en-alt], [data-en-label], [data-en-content]")].flatMap((node) => {
    const values = Object.entries(attributes).filter(([key]) => node.hasAttribute(key))
      .map(([key, attr]) => ({ zh: node.getAttribute(attr), en: node.getAttribute(key), set: (value) => node.setAttribute(attr, value) }));
    if (node.hasAttribute("data-en")) {
      values.push({ zh: node.textContent, en: node.dataset.en, set: (value) => { node.textContent = value; } });
    }
    return values;
  });

  function isChinese() { return document.documentElement.lang === "zh-CN"; }

  window.language = {
    isChinese,
    text(en, zh) { return isChinese() ? zh : en; },
  };

  toggle.addEventListener("click", () => {
    const next = isChinese() ? "en" : "zh";
    document.documentElement.lang = next === "zh" ? "zh-CN" : "en";
    for (const entry of translations) entry.set(entry[next]);
    toggle.textContent = next === "zh" ? "English" : "简体中文";
    toggle.lang = next === "zh" ? "en" : "zh-CN";
    toggle.setAttribute("aria-label", next === "zh" ? "Switch to English" : "切换到简体中文");
    document.dispatchEvent(new Event("site-language-change"));
  });
})();
