"use strict";

const cards = document.querySelector("#listings");
const sort = document.querySelector("#sort");
const gallery = document.querySelector("#gallery");
const galleryTitle = document.querySelector("#gallery-title");
const credit = document.querySelector("#gallery-credit");
const mainPhoto = document.querySelector("#gallery-image");
const galleryError = document.querySelector("#gallery-error");
const photoCount = document.querySelector("#photo-count");
const thumbnails = document.querySelector("#thumbnails");
const closeGallery = document.querySelector("#close-gallery");
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

const furnishingLabels = {
  furnished: "Furnished",
  unfurnished: "Unfurnished",
  unconfirmed: "Furnishing unconfirmed"
};

let activeListing;
let activePhoto = 0;
let opener;

function element(tag, className, value) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (value !== undefined) node.textContent = value;
  return node;
}

function externalLink(label, url) {
  const link = element("a", "", label);
  link.href = url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  return link;
}

function photoUrl(listing, index) {
  return sources[listing.id]?.[index] ?? "./assets/" + listing.id + "-" + (index + 1) + ".jpg";
}

function commuteTime(minutes) {
  return minutes.join("–") + " min";
}

function commuteCell(label, value) {
  const cell = element("div");
  cell.append(element("dt", "", label), element("dd", "", value));
  return cell;
}

const incidentTable = document.querySelector(".incident-table");
const incidentRows = [...incidentTable.querySelectorAll("tr[data-incident-address]")];

function scoreIncidents() {
  const weightedColumns = [...incidentTable.querySelectorAll("[data-incident-weight]")].map((header) => {
    const weight = Number(header.dataset.incidentWeight);
    header.append(element("small", "", "×" + weight));
    return { index: header.cellIndex, weight };
  });

  return new Map(incidentRows.map((row) => {
    const score = weightedColumns.reduce((total, { index, weight }) => {
      return total + Number(row.cells[index].textContent) * weight;
    }, 0);
    return [row.dataset.incidentAddress, score];
  }));
}

const incidentScores = scoreIncidents();
// Keep the same endpoints as the full housing comparison.
const logLow = Math.log1p(25);
const logSpan = Math.log1p(711) - logLow;

function incidentBadge(score) {
  const badge = element("span", "incident-badge", score ?? "—");
  if (score !== undefined) {
    const position = Math.min(1, Math.max(0, (Math.log1p(score) - logLow) / logSpan));
    badge.style.setProperty("--incident-hue", String(145 - 141 * position));
  }
  return badge;
}

for (const row of incidentRows) {
  const score = incidentScores.get(row.dataset.incidentAddress);
  row.querySelector("td.incident-score").append(incidentBadge(score));
}

function incidentScore(listing) {
  return incidentScores.get(listing.address.split(" #")[0]);
}

function createCard(listing) {
  const card = element("article", "listing");
  card.dataset.listing = listing.id;

  const cover = element("button", "cover");
  cover.type = "button";
  cover.setAttribute("aria-label", "Open photos for " + (listing.galleryName ?? listing.name));

  const image = element("img");
  image.alt = "";
  image.loading = "lazy";
  image.decoding = "async";
  image.src = photoUrl(listing, 0);
  image.addEventListener("error", () => { image.hidden = true; }, { once: true });

  cover.append(image, element("span", "photo-label", listing.photoCount + " photos"));
  cover.addEventListener("click", () => showGallery(listing, cover));

  const content = element("div", "card-content");
  const metadata = element("p", "neighborhood", listing.area);
  const furnishing = element("p", "furnishing");
  furnishing.append(element("span", "furnishing-status " + listing.furnishing, furnishingLabels[listing.furnishing]));

  const price = element("p", "price-row", listing.priceText ?? money.format(listing.price));
  price.append(element("span", "", " / mo"));

  const drive = commuteCell("Morning drive", commuteTime(listing.drive));
  const score = commuteCell("Safety score");
  score.lastElementChild.append(incidentBadge(incidentScore(listing)));
  const commute = element("dl", "commute");
  commute.append(drive, commuteCell("Walk", commuteTime([listing.walk])), score);

  const mapUrl = new URL("https://www.google.com/maps/search/");
  mapUrl.search = new URLSearchParams({ api: "1", query: listing.addressDetail });
  const links = element("div", "links");
  links.append(externalLink("Open in Maps", mapUrl), externalLink("View listing", listing.listing));
  if (listing.propertyLink) {
    links.append(externalLink("Building website", listing.propertyLink));
  }

  const details = element("div", "housing-details");
  details.append(
    element("p", "lease", listing.lease),
    element("p", "", listing.features)
  );

  content.append(
    metadata,
    element("h2", "", listing.name),
    element("p", "address", listing.addressDetail),
    element("p", "unit-detail", listing.unitDetail),
    furnishing,
    price,
    element("p", "price-note", listing.priceNote),
    commute,
    details,
    links
  );
  if (listing.alternate) content.append(alternateUnit(listing.alternate));
  card.append(cover, content);
  return card;
}

function alternateUnit(listing) {
  const section = element("details", "alternate");
  const photos = element("button", "inline-button", "Photos for #2099");
  photos.type = "button";
  photos.addEventListener("click", () => showGallery(listing, photos));
  const links = element("div", "links");
  links.append(photos, externalLink("View #2099 listing", listing.listing));
  section.append(
    element("summary", "", "Also at The Landing · #2099"),
    element("p", "alternate-unit-detail", listing.unitDetail + " · Furnished"),
    element("p", "price-note", listing.priceNote),
    links
  );
  return section;
}

const ranking = {
  shortlist: () => 0,
  price: (a, b) => a.price - b.price,
  "price-desc": (a, b) => b.price - a.price,
  drive: (a, b) => Math.max(...a.drive) - Math.max(...b.drive) || a.drive[0] - b.drive[0],
  walk: (a, b) => a.walk - b.walk,
  incidents: (a, b) => incidentScore(a) - incidentScore(b)
};

const cardById = new Map(apartments.map((listing) => [listing.id, createCard(listing)]));

function renderListings() {
  const results = [...apartments].sort(ranking[sort.value]);
  cards.replaceChildren(...results.map((listing) => cardById.get(listing.id)));
}

function displayPhoto(index) {
  activePhoto = (index + activeListing.photoCount) % activeListing.photoCount;
  mainPhoto.hidden = false;
  galleryError.hidden = true;
  mainPhoto.alt = activeListing.name + ", listing photo " + (activePhoto + 1);
  mainPhoto.src = photoUrl(activeListing, activePhoto);
  photoCount.textContent = (activePhoto + 1) + " of " + activeListing.photoCount;

  [...thumbnails.children].forEach((button, position) => {
    button.setAttribute("aria-pressed", String(position === activePhoto));
  });
}

function showGallery(listing, button) {
  activeListing = listing;
  opener = button;
  galleryTitle.textContent = listing.galleryName ?? listing.name;
  const sourceLink = externalLink(listing.source, listing.photoSource ?? listing.listing);
  credit.replaceChildren(listing.propertyGallery ? "Property gallery · " : "Listing photos · ", sourceLink);

  const previews = Array.from({ length: listing.photoCount }, (_, index) => {
    const thumbnail = element("button");
    thumbnail.type = "button";
    thumbnail.setAttribute("aria-label", "Show photo " + (index + 1));
    const image = element("img");
    image.alt = "";
    image.src = photoUrl(listing, index);
    thumbnail.append(image);
    thumbnail.addEventListener("click", () => displayPhoto(index));
    return thumbnail;
  });
  thumbnails.replaceChildren(...previews);
  displayPhoto(0);
  gallery.showModal();
  closeGallery.focus();
}

sort.addEventListener("change", renderListings);
mainPhoto.addEventListener("error", () => {
  mainPhoto.hidden = true;
  galleryError.hidden = false;
});
document.querySelector("#previous").addEventListener("click", () => displayPhoto(activePhoto - 1));
document.querySelector("#next").addEventListener("click", () => displayPhoto(activePhoto + 1));
closeGallery.addEventListener("click", () => gallery.close());
gallery.addEventListener("close", () => opener?.focus());
gallery.addEventListener("keydown", (event) => {
  const steps = { ArrowLeft: -1, ArrowRight: 1 };
  if (event.key in steps) {
    event.preventDefault();
    displayPhoto(activePhoto + steps[event.key]);
  }
});

renderListings();
