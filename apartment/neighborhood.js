(() => {
  const canvas = document.getElementById("map-canvas");
  const context = canvas.getContext("2d");
  const map = document.getElementById("neighborhood-map");
  const markers = document.getElementById("map-markers");
  const caption = document.getElementById("active-place");
  const categories = [...document.querySelectorAll("[data-category]")];
  const {streets, parks, home, tepper, route} = neighborhoodMap;
  const t = window.language.text;
  const places = {};

  for (const {dataset: {category}} of categories) {
    const panel = document.getElementById(`${category}-map`);
    places[category] = [...panel.querySelectorAll("[data-place]")].map((button, index) => {
      const number = String(index + 1);
      const heading = button.querySelector("strong");
      const name = heading.querySelector("[data-en]") ?? heading;
      heading.prepend(`${number}. `);
      return {button, name, point: button.dataset.point.split(",").map(Number), number};
    });
  }

  const titles = {
    food: ["Food near Melwood Avenue", "Melwood Avenue 附近的餐馆"],
    walk: ["Walk to Tepper via North Craig Street and Forbes Avenue", "经 North Craig Street 和 Forbes Avenue 步行到 Tepper"],
    groceries: ["Groceries and convenience stores", "超市和便利店"],
  };
  let selectedCategory = "food";
  let selectedPlace;

  function draw() {
    if (!context) return;
    const width = map.clientWidth;
    const height = map.clientHeight;
    if (!width || !height) return;
    const density = window.devicePixelRatio || 1;
    canvas.width = Math.round(width * density);
    canvas.height = Math.round(height * density);
    context.setTransform(density, 0, 0, density, 0, 0);

    const walking = selectedCategory === "walk";
    const current = places[selectedCategory];
    const points = walking ? route : [home, ...current.map(({point}) => point)];
    const east = points.map(([lon]) => lon);
    const north = points.map(([, lat]) => lat);
    const westLon = Math.min(...east), eastLon = Math.max(...east);
    const southLat = Math.min(...north), northLat = Math.max(...north);
    const centerLon = (eastLon + westLon) / 2, centerLat = (northLat + southLat) / 2;
    const lonFactor = Math.cos(centerLat * Math.PI / 180);
    const scale = Math.min(width * .75 / Math.max((eastLon - westLon) * lonFactor, .0029),
      height * .73 / Math.max(northLat - southLat, .0029));
    const project = ([lon, lat]) => [width / 2 + (lon - centerLon) * lonFactor * scale, height / 2 - (lat - centerLat) * scale];

    function trace(line) {
      context.beginPath();
      line.forEach((point, index) => {
        const [x, y] = project(point);
        if (index === 0) context.moveTo(x, y);
        else context.lineTo(x, y);
      });
    }

    context.fillStyle = "#e9ece4";
    context.fillRect(0, 0, width, height);
    context.fillStyle = "#ccdcbc";
    for (const park of parks) {
      trace(park);
      context.fill();
    }
    context.lineCap = "round";
    context.lineJoin = "round";
    for (const [priority, , line] of streets) {
      trace(line);
      context.lineWidth = [1.4, 3, 5][priority];
      context.strokeStyle = ["#f1f3ed", "#fffefa", "#fff1d4"][priority];
      context.stroke();
    }

    if (walking) {
      trace(route);
      context.strokeStyle = "#fffefa";
      context.lineWidth = 7;
      context.stroke();
      context.strokeStyle = "#2e6553";
      context.lineWidth = 4;
      context.stroke();
    }

    const labels = new Set();
    context.font = "10px system-ui, sans-serif";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillStyle = "#59675e";
    context.strokeStyle = "#f8f6ee";
    context.lineWidth = 2.5;
    for (const [, name, line] of streets) {
      if (!name || labels.has(name)) continue;
      const [x, y] = project(line[Math.floor(line.length / 2)]);
      const label = name.replace(" Avenue", " Ave").replace(" Street", " St").replace(" Boulevard", " Blvd");
      if (x < 49 || x > width - 49 || y < 20 || y > height - 22 ||
          points.some((point) => { const [px, py] = project(point); return Math.abs(px - x) < 55 && Math.abs(py - y) < 21; })) continue;
      context.strokeText(label, x, y - 6);
      context.fillText(label, x, y - 6);
      labels.add(name);
    }

    function pin(text, label, point, place, offset = 0) {
      const node = document.createElement(place ? "button" : "span");
      node.className = place ? "map-pin" : "map-pin landmark";
      node.textContent = text;
      node.title = label;
      const [x, y] = project(point);
      node.style.left = `${x + offset}px`;
      node.style.top = `${y}px`;
      if (offset) {
        context.beginPath();
        context.moveTo(x, y);
        context.lineTo(x + offset, y);
        context.strokeStyle = "#ac5638";
        context.lineWidth = 1;
        context.stroke();
      }
      if (place) {
        node.type = "button";
        node.setAttribute("aria-label", label);
        node.setAttribute("aria-pressed", String(selectedPlace === place));
        node.addEventListener("click", () => selectPlace(place));
      }
      markers.append(node);
    }

    markers.replaceChildren();
    pin(t("Apt", "公寓"), t("Royal Windsor apartment", "Royal Windsor 公寓"), home);
    if (walking) pin("Tepper", t("Tepper School of Business", "Tepper 商学院"), tepper);
    for (const place of current) {
      const id = place.button.dataset.place;
      const offset = id === "Northeastern Kitchen" ? 13 : id === "EGE Mediterranean" ? -13 : 0;
      pin(place.number, place.name.textContent, place.point, place, offset);
    }
    const description = walking
      ? t("Highlighted walking route to Tepper.", "图中标出步行到 Tepper 的路线。")
      : t("Numbered markers correspond to the places listed beside the map.", "地图上的编号与旁边列表中的地点对应。");
    canvas.setAttribute("aria-label", `${t(...titles[selectedCategory])} — ${description}`);
  }

  function selectPlace(place) {
    selectedPlace = place;
    for (const item of places[selectedCategory]) item.button.setAttribute("aria-pressed", String(item === place));
    caption.textContent = place.name.textContent;
    for (const pin of markers.querySelectorAll("button")) {
      pin.setAttribute("aria-pressed", String(pin.getAttribute("aria-label") === place.name.textContent));
    }
  }

  for (const category of categories) {
    category.addEventListener("click", () => {
      selectedCategory = category.dataset.category;
      selectedPlace = undefined;
      for (const option of categories) {
        const active = option === category;
        option.setAttribute("aria-pressed", String(active));
        document.getElementById(`${option.dataset.category}-map`).hidden = !active;
      }
      for (const place of places[selectedCategory]) place.button.setAttribute("aria-pressed", "false");
      caption.textContent = t(...titles[selectedCategory]);
      draw();
    });
  }
  for (const place of Object.values(places).flat()) {
    place.button.addEventListener("click", () => selectPlace(place));
  }

  document.addEventListener("site-language-change", () => {
    caption.textContent = selectedPlace?.name.textContent ?? t(...titles[selectedCategory]);
    draw();
  });

  new ResizeObserver(draw).observe(map);
  draw();

  const video = document.getElementById("walkthrough");
  for (const chapter of document.querySelectorAll("[data-seek]")) {
    chapter.addEventListener("click", () => {
      video.currentTime = Number(chapter.dataset.seek);
      video.play().catch(() => video.focus());
    });
  }
})();
