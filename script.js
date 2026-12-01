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

function getFabIcon(url, isStatic) {
  if (isStatic) {
    return `${url}/favicon.ico`;
  }
  try {
    const { hostname } = new URL(url);
    return `https://www.google.com/s2/favicons?sz=64&domain=${hostname}`;
  } catch (e) {
    return `${url}/favicon.ico`;
  }
}

async function init() {
  try {
    const [
      sidebarRes,
      documentationRes,
      codingRes,
      jobsRes,
      librariesRes,
      uiuxRes,
      othersRes,
    ] = await Promise.all([
      fetchJson("data/sidebar.json"),
      fetchJson("data/documentations.json"),
      fetchJson("data/coding.json"),
      fetchJson("data/job-search.json"),
      fetchJson("data/libraries.json"),
      fetchJson("data/ui-ux.json"),
      fetchJson("data/others.json"),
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
        src="${getFabIcon(sidebar.link, false)}"
        alt="${sidebar.name}"
        onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"
      />
      <div class="favicon-fallback" style="display:none">${sidebar.title.charAt(0).toUpperCase()}</div>
    `;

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
          src="${getFabIcon(bookmark.link, false)}"
          alt="${bookmark.title}"
          onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"
        />
        <div class="icon-fallback" style="display:none">${bookmark.title.charAt(0).toUpperCase()}</div>
      </div>
      <p class="card-title">${bookmark.title}</p>
    `;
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
