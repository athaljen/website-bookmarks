const bookmarkTabs = {
  "jobs-search": { name: "Job Search", icon: "🔍", bookmarks: [] },
  coding: { name: "Coding", icon: "💻", bookmarks: [] },
  libraries: { name: "Libraries", icon: "📚", bookmarks: [] },
  documentation: { name: "Documentation", icon: "📄", bookmarks: [] },
  "ui-ux": { name: "UI UX", icon: "🎨", bookmarks: [] },
  others: { name: "Others", icon: "🌐", bookmarks: [] },
};

const WORKSPACE_ICONS = {
  work: { emoji: "💼", label: "Work" },
  social: { emoji: "👥", label: "Social" },
  entertainment: { emoji: "🎮", label: "Entertainment" },
  personal: { emoji: "🏠", label: "Personal" },
  others: { emoji: "🌐", label: "Others" },
  coding: { emoji: "💻", label: "Coding" },
  design: { emoji: "🎨", label: "Design" },
  finance: { emoji: "💰", label: "Finance" },
  education: { emoji: "🎓", label: "Education" },
  health: { emoji: "🏥", label: "Health" },
  travel: { emoji: "✈️", label: "Travel" },
  food: { emoji: "🍔", label: "Food" },
  sports: { emoji: "⚽", label: "Sports" },
  music: { emoji: "🎵", label: "Music" },
  news: { emoji: "📰", label: "News" },
  jobs: { emoji: "💼", label: "Jobs" },
};

let sidebarData = [];
let activeWorkspace = null;

async function fetchJson(path) {
  const response = await fetch(path);
  if (!response.ok) {
    throw new Error(`Failed to load ${path}: ${response.status}`);
  }
  return response.json();
}

function setFavicon(image, fallback, url) {
  try {
    const siteUrl = new URL(url);
    const googleIconUrl = new URL("https://www.google.com/s2/favicons");
    googleIconUrl.searchParams.set("sz", "64");
    googleIconUrl.searchParams.set("domain", siteUrl.hostname);

    image.onerror = () => {
      if (image.dataset.siteFaviconAttempted) {
        image.style.display = "none";
        fallback.style.display = "flex";
        return;
      }

      image.dataset.siteFaviconAttempted = "true";
      image.src = new URL("/favicon.ico", siteUrl).href;
    };
    image.src = googleIconUrl.href;
  } catch {
    image.style.display = "none";
    fallback.style.display = "flex";
  }
}

async function init() {
  try {
    const dataDirectory = new URL("./data/", import.meta.url);
    const [
      sidebarRes,
      documentationRes,
      codingRes,
      jobsRes,
      librariesRes,
      uiuxRes,
      othersRes,
    ] = await Promise.all([
      fetchJson(new URL("sidebar.json", dataDirectory)),
      fetchJson(new URL("documentations.json", dataDirectory)),
      fetchJson(new URL("coding.json", dataDirectory)),
      fetchJson(new URL("job-search.json", dataDirectory)),
      fetchJson(new URL("libraries.json", dataDirectory)),
      fetchJson(new URL("ui-ux.json", dataDirectory)),
      fetchJson(new URL("others.json", dataDirectory)),
    ]);
    sidebarData = sidebarRes;

    bookmarkTabs.documentation.bookmarks = documentationRes;
    bookmarkTabs.coding.bookmarks = codingRes;
    bookmarkTabs["jobs-search"].bookmarks = jobsRes;
    bookmarkTabs.libraries.bookmarks = librariesRes;
    bookmarkTabs["ui-ux"].bookmarks = uiuxRes;
    bookmarkTabs.others.bookmarks = othersRes;
  } catch (e) {
    console.error("Failed to load bookmark data:", e);
  }

  activeWorkspace = Object.keys(bookmarkTabs)[0];

  renderTopTab();
  renderSidebar();
  renderContent();
}

function renderSidebar() {
  const grid = document.getElementById("sidebar-grid");

  sidebarData.forEach((sidebar) => {
    const item = document.createElement("a");
    item.className = "sidebar-item";
    item.href = sidebar.link;
    item.target = "_blank";
    item.rel = "noopener noreferrer";

    item.innerHTML = `
      <img
        alt="${sidebar.title}"
      />
      <div class="favicon-fallback" style="display:none">${sidebar.title.charAt(0).toUpperCase()}</div>
    `;
    setFavicon(
      item.querySelector("img"),
      item.querySelector(".favicon-fallback"),
      sidebar.link,
    );

    grid.appendChild(item);
  });
}

function renderTopTab() {
  const tabPill = document.getElementById("tab-pill");
  tabPill.innerHTML = "";

  Object.entries(bookmarkTabs).forEach(([key, ws]) => {
    const wrap = document.createElement("div");
    wrap.className = "tab-btn-wrap";

    const btn = document.createElement("button");
    btn.className = "tab-btn" + (key === activeWorkspace ? " active" : "");
    btn.setAttribute("data-workspace", key);
    btn.setAttribute("aria-label", ws.name);
    btn.innerHTML = `<span class="tab-emoji">${ws.icon}</span>`;
    btn.addEventListener("click", () => selectWorkspace(key));

    const tooltip = document.createElement("div");
    tooltip.className = "tab-tooltip";
    tooltip.textContent = ws.name;

    wrap.appendChild(btn);
    wrap.appendChild(tooltip);
    tabPill.appendChild(wrap);
  });
}

function renderContent() {
  const grid = document.getElementById("bookmarks-grid");

  const bookmarkData = bookmarkTabs[activeWorkspace]?.bookmarks || [];

  grid.innerHTML = "";

  if (bookmarkData.length === 0) {
    grid.innerHTML = "";
    return;
  }

  bookmarkData.forEach((bookmark, index) => {
    const card = document.createElement("a");
    card.className = "bookmark-card";
    card.href = bookmark.link;
    card.target = "_blank";
    card.rel = "noopener noreferrer";
    card.style.animationDelay = `${index * 25}ms`;

    card.innerHTML = `
      <div class="card-icon">
        <img
          alt="${bookmark.title}"
        />
        <div class="icon-fallback" style="display:none">${bookmark.title.charAt(0).toUpperCase()}</div>
      </div>
      <p class="card-title">${bookmark.title}</p>
    `;
    setFavicon(
      card.querySelector("img"),
      card.querySelector(".icon-fallback"),
      bookmark.link,
    );
    grid.appendChild(card);
  });
}

function selectWorkspace(key) {
  if (activeWorkspace === key) return;
  activeWorkspace = key;

  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-workspace") === key);
  });

  renderContent();
}
function capitalize(str) {
  return str ? str.charAt(0).toUpperCase() + str.slice(1) : "";
}

document.addEventListener("DOMContentLoaded", init);
