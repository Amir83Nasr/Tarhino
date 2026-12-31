const KIND_LABELS = {
  video: "ویدیو",
  audio: "صوتی",
  pdf: "پی‌دی‌اف",
  image: "تصویر",
  other: "فایل",
};

const numberFormatter = new Intl.NumberFormat("fa-IR");
const dateFormatter = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
  year: "numeric",
  month: "long",
  day: "numeric",
});

const state = {
  files: [],
  query: "",
  kind: "all",
  uploading: false,
};

const tabs = Array.from(document.querySelectorAll("[data-tab]"));
const panels = {
  upload: document.getElementById("panel-upload"),
  files: document.getElementById("panel-files"),
};

const uploadForm = document.getElementById("upload-form");
const dropzone = document.getElementById("dropzone");
const fileInput = document.getElementById("file-input");
const pickFilesButton = document.getElementById("pick-files-button");
const uploadButton = document.getElementById("upload-button");
const uploadStatus = document.getElementById("upload-status");
const uploadProgress = document.getElementById("upload-progress");
const uploadProgressBar = document.getElementById("upload-progress-bar");
const selectedFiles = document.getElementById("selected-files");

const searchInput = document.getElementById("search-input");
const kindFilterRoot = document.getElementById("kind-filter-root");
const kindFilterButton = document.getElementById("kind-filter-button");
const kindFilterLabel = document.getElementById("kind-filter-label");
const kindFilterMenu = document.getElementById("kind-filter-menu");
const kindOptions = Array.from(kindFilterMenu.querySelectorAll('[role="option"]'));

const fileList = document.getElementById("file-list");
const summaryCount = document.getElementById("summary-count");
const summarySize = document.getElementById("summary-size");

const sheetBackdrop = document.getElementById("sheet-backdrop");
const fileSheet = document.getElementById("file-sheet");
const sheetTitle = document.getElementById("sheet-title");
const sheetKind = document.getElementById("sheet-kind");
const sheetSize = document.getElementById("sheet-size");
const sheetDate = document.getElementById("sheet-date");
const sheetOpen = document.getElementById("sheet-open");
const sheetNoPreview = document.getElementById("sheet-no-preview");
const sheetDownload = document.getElementById("sheet-download");
const sheetRename = document.getElementById("sheet-rename");
const sheetDelete = document.getElementById("sheet-delete");

const previewBackdrop = document.getElementById("preview-backdrop");
const previewDialog = document.getElementById("preview-dialog");
const previewTitle = document.getElementById("preview-title");
const previewMeta = document.getElementById("preview-meta");
const previewClose = document.getElementById("preview-close");
const previewBody = document.getElementById("preview-body");
const previewFooter = document.getElementById("preview-footer");
const previewNewTab = document.getElementById("preview-newtab");

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function fileUrl(id) {
  return `/files/${encodeURIComponent(id)}`;
}

function formatSize(bytes) {
  if (bytes < 1024) return `${numberFormatter.format(bytes)} بایت`;
  if (bytes < 1024 * 1024) return `${numberFormatter.format(Math.round(bytes / 1024))} کیلوبایت`;
  if (bytes < 1024 * 1024 * 1024) {
    return `${numberFormatter.format(Math.round(bytes / (1024 * 1024)))} مگابایت`;
  }
  return `${numberFormatter.format((bytes / (1024 * 1024 * 1024)).toFixed(1))} گیگابایت`;
}

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : dateFormatter.format(date);
}

async function errorMessage(response, fallback) {
  try {
    const body = await response.json();
    if (body && typeof body.error === "string") return body.error;
  } catch {
    // ignore non-JSON responses
  }
  return fallback;
}

// ── TABS ────────────────────────────────────────────────────────────────

function syncTabUrl(name) {
  const url = new URL(window.location.href);
  if (name === "files") url.searchParams.delete("tab");
  else url.searchParams.set("tab", name);
  const next = `${url.pathname}${url.search}${url.hash}`;
  if (next === `${window.location.pathname}${window.location.search}${window.location.hash}`)
    return;
  history.replaceState(history.state, "", next);
}

function activateTab(name) {
  if (!Object.hasOwn(panels, name)) return;
  for (const tab of tabs) {
    const active = tab.dataset.tab === name;
    tab.dataset.active = String(active);
    if (tab.getAttribute("role") === "tab") {
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
    } else if (active) {
      tab.setAttribute("aria-current", "page");
    } else {
      tab.removeAttribute("aria-current");
    }
  }
  for (const [key, panel] of Object.entries(panels)) {
    const isHidden = key !== name;
    panel.hidden = isHidden;
    panel.classList.toggle("hidden", isHidden);
    panel.classList.toggle("flex", !isHidden);
  }
  syncTabUrl(name);
}

const roleTabs = tabs.filter((tab) => tab.getAttribute("role") === "tab");

for (const tab of tabs) {
  tab.addEventListener("click", () => activateTab(tab.dataset.tab));
  tab.addEventListener("keydown", (event) => {
    if (tab.getAttribute("role") !== "tab") return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const index = roleTabs.indexOf(tab);
    const direction = event.key === "ArrowLeft" ? 1 : -1;
    const next = roleTabs[(index + direction + roleTabs.length) % roleTabs.length];
    if (!next) return;
    next.focus();
    activateTab(next.dataset.tab);
  });
}

// ── KIND FILTER (CUSTOM SELECT) ─────────────────────────────────────────

function setMenuOpen(open) {
  kindFilterMenu.hidden = !open;
  kindFilterButton.setAttribute("aria-expanded", String(open));
  if (open) {
    const selected =
      kindOptions.find((option) => option.getAttribute("aria-selected") === "true") ??
      kindOptions[0];
    selected?.focus();
  }
}

function selectKind(option) {
  state.kind = option.dataset.value;
  kindFilterLabel.textContent = option.dataset.label ?? option.textContent.trim();
  for (const item of kindOptions) {
    const selected = item === option;
    item.setAttribute("aria-selected", String(selected));
    const check = item.querySelector("[data-check]");
    if (check) {
      check.hidden = !selected;
      check.classList.toggle("hidden", !selected);
      check.classList.toggle("flex", selected);
    }
  }
  render();
}

kindFilterButton.addEventListener("click", () => {
  setMenuOpen(kindFilterMenu.hidden);
});

kindFilterButton.addEventListener("keydown", (event) => {
  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    setMenuOpen(true);
  } else if (event.key === "Escape") {
    setMenuOpen(false);
  }
});

for (const option of kindOptions) {
  option.addEventListener("click", () => {
    selectKind(option);
    setMenuOpen(false);
    kindFilterButton.focus();
  });
  option.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const index = kindOptions.indexOf(option);
      const direction = event.key === "ArrowDown" ? 1 : -1;
      const next = kindOptions[(index + direction + kindOptions.length) % kindOptions.length];
      next.focus();
    } else if (event.key === "Escape") {
      event.preventDefault();
      setMenuOpen(false);
      kindFilterButton.focus();
    } else if (event.key === "Tab") {
      setMenuOpen(false);
    }
  });
}

document.addEventListener("click", (event) => {
  if (!kindFilterMenu.hidden && !kindFilterRoot.contains(event.target)) {
    setMenuOpen(false);
  }
});

// ── FILE CARDS ──────────────────────────────────────────────────────────

function splitExtension(name) {
  const dot = name.lastIndexOf(".");
  if (dot <= 0 || dot === name.length - 1) return { base: name, ext: "" };
  return { base: name.slice(0, dot), ext: name.slice(dot) };
}

function displayName(name) {
  return splitExtension(name).base;
}

let activeFile = null;
let lastFocused = null;
let sheetCloseTimer = null;
let sheetOpenFrame = null;

const sheetHandle = document.getElementById("sheet-handle");
const sheetHeader = document.getElementById("sheet-header");

let historyBackGuard = 0;

function modalHistoryState() {
  return history.state && history.state.tarhinoLibraryModal
    ? history.state.tarhinoLibraryModal
    : null;
}

function pushModalHistory(name) {
  history.pushState({ tarhinoLibraryModal: name }, "");
}

function dismissModalHistory(name) {
  if (modalHistoryState() !== name) return;
  historyBackGuard += 1;
  history.back();
}

function openFileSheet(file) {
  window.clearTimeout(sheetCloseTimer);
  if (sheetOpenFrame !== null) cancelAnimationFrame(sheetOpenFrame);
  activeFile = file;
  pushModalHistory("sheet");
  lastFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  sheetTitle.textContent = displayName(file.name);
  sheetKind.textContent = KIND_LABELS[file.kind] ?? KIND_LABELS.other;
  sheetSize.textContent = formatSize(file.size);
  sheetDate.textContent = formatDate(file.createdAt);
  sheetDownload.href = `${fileUrl(file.id)}?download=1`;
  const canPreview = previewType(file) !== null;
  sheetOpen.hidden = !canPreview;
  sheetOpen.classList.toggle("hidden", !canPreview);
  sheetOpen.classList.toggle("inline-flex", canPreview);
  sheetNoPreview.classList.toggle("hidden", canPreview);
  sheetBackdrop.classList.remove("hidden");
  fileSheet.classList.remove("hidden");
  fileSheet.classList.add("flex");
  fileSheet.style.transform = "";
  fileSheet.style.transitionDuration = "";
  sheetBackdrop.style.opacity = "";
  sheetBackdrop.style.transitionDuration = "";
  void fileSheet.offsetWidth;
  sheetOpenFrame = requestAnimationFrame(() => {
    sheetOpenFrame = null;
    if (!activeFile) return;
    sheetBackdrop.setAttribute("data-open", "");
    fileSheet.setAttribute("data-open", "");
  });
  fileSheet.focus();
}

function closeFileSheet(fromHistory = false) {
  if (!activeFile && fileSheet.classList.contains("hidden")) return;
  if (sheetOpenFrame !== null) {
    cancelAnimationFrame(sheetOpenFrame);
    sheetOpenFrame = null;
  }
  const previewWasOpen = !previewDialog.classList.contains("hidden");
  closePreview(true);
  if (!fromHistory) {
    if (previewWasOpen && modalHistoryState() === "preview") {
      historyBackGuard += 1;
      history.go(-2);
    } else {
      dismissModalHistory("sheet");
    }
  }
  activeFile = null;
  sheetBackdrop.removeAttribute("data-open");
  fileSheet.removeAttribute("data-open");
  fileSheet.style.transform = "";
  fileSheet.style.transitionDuration = "";
  sheetBackdrop.style.opacity = "";
  sheetBackdrop.style.transitionDuration = "";
  window.clearTimeout(sheetCloseTimer);
  sheetCloseTimer = window.setTimeout(() => {
    sheetBackdrop.classList.add("hidden");
    fileSheet.classList.add("hidden");
    fileSheet.classList.remove("flex");
    fileSheet.style.transform = "";
  }, 460);
  if (lastFocused && lastFocused.isConnected) lastFocused.focus();
  lastFocused = null;
}

let sheetDragStartY = null;
let sheetDragStartTime = 0;
let sheetDragDistance = 0;
let sheetDragPointer = null;

function beginSheetDrag(event) {
  if (fileSheet.classList.contains("hidden")) return;
  if (event.pointerType === "mouse" && event.button !== 0) return;
  sheetDragStartY = event.clientY;
  sheetDragStartTime = event.timeStamp;
  sheetDragDistance = 0;
  sheetDragPointer = event.pointerId;
  event.currentTarget.setPointerCapture(event.pointerId);
  sheetBackdrop.style.transitionDuration = "0ms";
  fileSheet.style.transitionDuration = "0ms";
}

function moveSheetDrag(event) {
  if (sheetDragStartY === null || event.pointerId !== sheetDragPointer) return;
  const rawDistance = event.clientY - sheetDragStartY;
  sheetDragDistance = rawDistance > 0 ? rawDistance : rawDistance * 0.25;
  fileSheet.style.transform = `translateY(${sheetDragDistance}px)`;
  const progress = Math.min(1, Math.max(0, sheetDragDistance) / 300);
  sheetBackdrop.style.opacity = String(1 - progress);
}

function endSheetDrag(event) {
  if (sheetDragStartY === null || event.pointerId !== sheetDragPointer) return;
  const elapsed = Math.max(1, event.timeStamp - sheetDragStartTime);
  const velocity = sheetDragDistance / elapsed;
  const shouldClose = sheetDragDistance > 80 || velocity > 0.5;
  sheetDragStartY = null;
  sheetDragPointer = null;
  sheetBackdrop.style.transitionDuration = "";
  sheetBackdrop.style.opacity = "";
  fileSheet.style.transitionDuration = "";
  fileSheet.style.transform = "";
  if (shouldClose) closeFileSheet();
}

for (const region of [sheetHandle, sheetHeader]) {
  region.addEventListener("pointerdown", beginSheetDrag);
  region.addEventListener("pointermove", moveSheetDrag);
  region.addEventListener("pointerup", endSheetDrag);
  region.addEventListener("pointercancel", endSheetDrag);
}

// ── IN-PAGE PREVIEW ─────────────────────────────────────────────────────

const EXTENSION_PREVIEW = {
  mp4: "video",
  m4v: "video",
  webm: "video",
  mov: "video",
  mkv: "video",
  avi: "video",
  mp3: "audio",
  m4a: "audio",
  aac: "audio",
  wav: "audio",
  ogg: "audio",
  oga: "audio",
  opus: "audio",
  flac: "audio",
  pdf: "pdf",
  png: "image",
  jpg: "image",
  jpeg: "image",
  gif: "image",
  webp: "image",
  bmp: "image",
  svg: "image",
};

function previewType(file) {
  const mime = (file.mime || "").toLowerCase();
  if (mime.startsWith("video/")) return "video";
  if (mime.startsWith("audio/")) return "audio";
  if (mime === "application/pdf") return "pdf";
  if (mime.startsWith("image/")) return "image";
  if (["video", "audio", "pdf", "image"].includes(file.kind)) return file.kind;
  const ext = splitExtension(file.name).ext.slice(1).toLowerCase();
  return EXTENSION_PREVIEW[ext] ?? null;
}

let previewReturnFocus = null;

function buildPreviewBody(type, file) {
  const url = fileUrl(file.id);
  previewBody.replaceChildren();

  if (type === "video") {
    const video = document.createElement("video");
    video.controls = true;
    video.playsInline = true;
    video.preload = "metadata";
    video.src = url;
    video.className = "max-h-full max-w-full";
    video.setAttribute("aria-label", file.name);
    previewBody.append(video);
    return;
  }

  if (type === "audio") {
    const wrap = el("div", "flex w-full max-w-md flex-col items-center gap-4 px-5 text-center");
    const label = el("p", "text-sm font-medium text-white", displayName(file.name));
    label.dir = "auto";
    const audio = document.createElement("audio");
    audio.controls = true;
    audio.autoplay = true;
    audio.preload = "metadata";
    audio.src = url;
    audio.className = "w-full";
    audio.setAttribute("aria-label", file.name);
    wrap.append(label, audio);
    previewBody.append(wrap);
    return;
  }

  if (type === "image") {
    const img = document.createElement("img");
    img.src = url;
    img.alt = file.name;
    img.className = "max-h-full max-w-full object-contain";
    previewBody.append(img);
    return;
  }

  if (type === "pdf") {
    const frame = document.createElement("iframe");
    frame.src = `${url}#view=FitH`;
    frame.title = file.name;
    frame.className = "h-full w-full border-0 bg-white";
    previewBody.append(frame);
  }
}

function openPreview(file) {
  const type = previewType(file);
  if (!type) return;
  previewReturnFocus =
    document.activeElement instanceof HTMLElement ? document.activeElement : null;
  previewTitle.textContent = displayName(file.name);
  previewTitle.title = file.name;
  previewMeta.textContent = `${KIND_LABELS[type] ?? ""} · ${formatSize(file.size)}`;
  previewNewTab.href = fileUrl(file.id);
  previewFooter.classList.toggle("hidden", type !== "pdf");
  previewFooter.classList.toggle("flex", type === "pdf");
  buildPreviewBody(type, file);
  pushModalHistory("preview");
  previewBackdrop.classList.remove("hidden");
  previewDialog.classList.remove("hidden");
  previewDialog.classList.add("flex");
  previewClose.focus();
}

function closePreview(fromHistory = false) {
  if (previewDialog.classList.contains("hidden")) return;
  if (!fromHistory) dismissModalHistory("preview");
  for (const media of previewBody.querySelectorAll("video, audio")) {
    media.pause();
  }
  previewBody.replaceChildren();
  previewBackdrop.classList.add("hidden");
  previewDialog.classList.add("hidden");
  previewDialog.classList.remove("flex");
  if (previewReturnFocus && previewReturnFocus.isConnected) previewReturnFocus.focus();
  previewReturnFocus = null;
}

async function renameFile(file) {
  const { base, ext } = splitExtension(file.name);
  const next = prompt("نام جدید فایل:", base);
  if (next === null) return;
  const trimmed = next.trim();
  if (!trimmed || trimmed === base) return;

  const response = await fetch(`/api/files/${encodeURIComponent(file.id)}`, {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ name: `${trimmed}${ext}` }),
  });
  if (!response.ok) {
    alert(await errorMessage(response, "تغییر نام فایل ناموفق بود."));
    return;
  }
  closeFileSheet();
  await loadFiles();
}

async function deleteFile(file) {
  if (!confirm(`فایل «${displayName(file.name)}» برای همیشه حذف شود؟`)) return;
  const response = await fetch(`/api/files/${encodeURIComponent(file.id)}`, {
    method: "DELETE",
  });
  if (!response.ok) {
    alert(await errorMessage(response, "حذف فایل ناموفق بود."));
    return;
  }
  closeFileSheet();
  await loadFiles();
}

function chevronLeftIcon() {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("class", "size-4");
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", "m15 18-6-6 6-6");
  svg.append(path);
  return svg;
}

function renderFileCard(file) {
  const card = el(
    "button",
    "group bg-card text-card-foreground hover:border-ring/40 hover:shadow-sm focus-visible:ring-ring/50 flex w-full cursor-pointer items-center gap-3 rounded-2xl border p-4 text-start transition-[border-color,box-shadow] outline-none focus-visible:ring-3",
  );
  card.type = "button";

  const content = el("span", "flex min-w-0 flex-1 flex-col gap-3");
  const name = el("span", "block truncate text-sm font-bold", displayName(file.name));
  name.dir = "auto";
  name.title = displayName(file.name);

  const meta = el(
    "span",
    "text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-1 text-xs",
  );
  meta.append(
    el(
      "span",
      "bg-secondary text-secondary-foreground rounded-md px-2 py-0.5",
      KIND_LABELS[file.kind] ?? KIND_LABELS.other,
    ),
    el("span", "", formatSize(file.size)),
    el("span", "", formatDate(file.createdAt)),
  );

  content.append(name, meta);

  const arrow = el(
    "span",
    "bg-muted text-muted-foreground group-hover:bg-secondary group-hover:text-foreground flex size-8 shrink-0 items-center justify-center rounded-xl transition-colors",
  );
  arrow.append(chevronLeftIcon());

  card.append(content, arrow);
  card.addEventListener("click", () => openFileSheet(file));
  return card;
}

sheetBackdrop.addEventListener("click", () => closeFileSheet());
sheetOpen.addEventListener("click", () => {
  if (activeFile) openPreview(activeFile);
});
previewBackdrop.addEventListener("click", () => closePreview());
previewClose.addEventListener("click", () => closePreview());
sheetRename.addEventListener("click", () => {
  if (activeFile) void renameFile(activeFile);
});
sheetDelete.addEventListener("click", () => {
  if (activeFile) void deleteFile(activeFile);
});
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (!previewDialog.classList.contains("hidden")) {
    closePreview();
  } else if (!fileSheet.classList.contains("hidden")) {
    closeFileSheet();
  }
});
window.addEventListener("popstate", () => {
  if (historyBackGuard > 0) {
    historyBackGuard -= 1;
    return;
  }
  if (!previewDialog.classList.contains("hidden")) {
    closePreview(true);
  } else if (!fileSheet.classList.contains("hidden")) {
    closeFileSheet(true);
  }
});

function filteredFiles() {
  const query = state.query.trim().toLowerCase();
  return state.files.filter((file) => {
    if (state.kind !== "all" && file.kind !== state.kind) return false;
    return query === "" || file.name.toLowerCase().includes(query);
  });
}

function strokeIcon(paths, className = "size-4") {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("class", className);
  for (const d of paths) {
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", d);
    svg.append(path);
  }
  return svg;
}

function render() {
  const totalBytes = state.files.reduce((sum, file) => sum + file.size, 0);
  const count = numberFormatter.format(state.files.length);
  summaryCount.textContent = `${count} فایل`;
  summarySize.textContent = formatSize(totalBytes);

  const files = filteredFiles();
  fileList.replaceChildren();

  if (files.length === 0) {
    const isFiltered = state.files.length > 0;
    if (isFiltered) {
      const empty = el(
        "div",
        "border-border col-span-full flex flex-col items-center gap-3 rounded-2xl border border-dashed p-8 text-center",
      );
      const badge = el(
        "span",
        "bg-muted text-muted-foreground flex size-12 items-center justify-center rounded-2xl",
      );
      badge.append(
        strokeIcon(["M21 21l-4.35-4.35", "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z"], "size-5"),
      );
      const textWrap = el("div", "flex flex-col items-center gap-1");
      textWrap.append(
        el("p", "text-sm font-medium", "فایلی با این جست‌وجو پیدا نشد."),
        el("p", "text-muted-foreground text-xs leading-6", "عبارت جست‌وجو یا فیلتر را تغییر بده."),
      );
      empty.append(badge, textWrap);
      fileList.append(empty);
      return;
    }

    const empty = el(
      "div",
      "bg-card text-card-foreground col-span-full flex flex-col items-center gap-5 rounded-3xl border p-8 text-center shadow-xs sm:p-12",
    );
    const badge = el(
      "span",
      "bg-secondary text-secondary-foreground ring-foreground/5 flex size-16 items-center justify-center rounded-2xl ring-1",
    );
    badge.append(
      strokeIcon(
        ["M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", "m17 8-5-5-5 5", "M12 3v12"],
        "size-7",
      ),
    );
    const textWrap = el("div", "flex max-w-xs flex-col items-center gap-1.5");
    textWrap.append(
      el("p", "text-base font-bold tracking-tight", "هنوز فایلی آپلود نکرده‌ای."),
      el(
        "p",
        "text-muted-foreground text-sm leading-6",
        "اولین ویدیو، آزمون یا فایل کلاس را اضافه کن تا این‌جا نمایش داده شود.",
      ),
    );
    const cta = el(
      "button",
      "bg-primary text-primary-foreground hover:bg-primary/80 focus-visible:ring-ring/50 inline-flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-2xl px-5 text-sm font-medium transition-colors outline-none focus-visible:ring-3 md:h-10",
    );
    cta.type = "button";
    cta.append(
      strokeIcon(
        ["M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", "m17 8-5-5-5 5", "M12 3v12"],
        "size-4",
      ),
      document.createTextNode("آپلود اولین فایل"),
    );
    cta.addEventListener("click", () => {
      activateTab("upload");
      pickFilesButton.focus();
    });
    empty.append(badge, textWrap, cta);
    fileList.append(empty);
    return;
  }

  const fragment = document.createDocumentFragment();
  for (const file of files) {
    fragment.append(renderFileCard(file));
  }
  fileList.append(fragment);
}

async function loadFiles() {
  try {
    const response = await fetch("/api/files");
    if (!response.ok) {
      throw new Error(await errorMessage(response, "دریافت فایل‌ها ناموفق بود."));
    }
    const body = await response.json();
    state.files = Array.isArray(body.files) ? body.files : [];
    render();
  } catch (error) {
    fileList.replaceChildren(
      el(
        "p",
        "text-destructive col-span-full text-sm",
        error instanceof Error ? error.message : "خطا در دریافت فایل‌ها.",
      ),
    );
  }
}

// ── UPLOAD ──────────────────────────────────────────────────────────────

function selectedInputFiles() {
  return Array.from(fileInput.files ?? []);
}

function updateSelectedFiles() {
  const files = selectedInputFiles();
  selectedFiles.replaceChildren();

  const hasFiles = files.length > 0;
  selectedFiles.classList.toggle("hidden", !hasFiles);
  selectedFiles.classList.toggle("flex", hasFiles);
  uploadButton.hidden = !hasFiles;
  uploadButton.classList.toggle("hidden", !hasFiles);
  uploadButton.classList.toggle("inline-flex", hasFiles);

  if (!hasFiles) return;

  const list = el("ul", "flex flex-col gap-2");
  for (const file of files) {
    const { base, ext } = splitExtension(file.name);
    const row = el(
      "li",
      "bg-card flex items-center justify-between gap-3 rounded-xl border px-3 py-2 text-xs",
    );
    const details = el("span", "flex min-w-0 flex-1 items-center gap-2");
    const badge = el(
      "span",
      "bg-secondary text-secondary-foreground shrink-0 rounded-md px-2 py-0.5",
      ext ? ext.slice(1).toUpperCase() : "فایل",
    );
    const name = el("span", "min-w-0 flex-1 truncate font-medium", base);
    name.dir = "auto";
    name.title = file.name;
    details.append(badge, name);
    row.append(details, el("span", "text-muted-foreground shrink-0", formatSize(file.size)));
    list.append(row);
  }
  selectedFiles.append(list);
}

function setUploading(uploading) {
  state.uploading = uploading;
  uploadButton.disabled = uploading;
  pickFilesButton.disabled = uploading;
  fileInput.disabled = uploading;
  uploadProgress.classList.toggle("hidden", !uploading);
  if (!uploading) uploadProgressBar.style.width = "0%";
}

function putWithProgress(uploadUrl, file, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", uploadUrl);
    xhr.setRequestHeader("content-type", file.type || "application/octet-stream");
    xhr.upload.addEventListener("progress", (event) => {
      if (event.lengthComputable) onProgress(event.loaded, event.total);
    });
    xhr.addEventListener("load", () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve();
      } else {
        reject(new Error("بارگذاری فایل روی فضای ابری ناموفق بود."));
      }
    });
    xhr.addEventListener("error", () => reject(new Error("خطا در ارتباط با فضای ابری.")));
    xhr.addEventListener("abort", () => reject(new Error("بارگذاری لغو شد.")));
    xhr.send(file);
  });
}

async function uploadFiles(files) {
  const totalBytes = files.reduce((sum, file) => sum + file.size, 0) || 1;
  let completedBytes = 0;

  for (const file of files) {
    const presignResponse = await fetch("/api/files/presign", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: file.name,
        mime: file.type || "application/octet-stream",
        size: file.size,
      }),
    });
    if (presignResponse.status === 401) {
      window.location.assign("/login");
      throw new Error("نشست منقضی شده است؛ دوباره وارد شوید.");
    }
    if (!presignResponse.ok) {
      throw new Error(await errorMessage(presignResponse, "آماده‌سازی آپلود ناموفق بود."));
    }
    const { file: meta, uploadUrl } = await presignResponse.json();
    try {
      await putWithProgress(uploadUrl, file, (loaded) => {
        const percent = Math.min(100, Math.round(((completedBytes + loaded) / totalBytes) * 100));
        uploadProgressBar.style.width = `${percent}%`;
      });
    } catch (error) {
      await fetch(`/api/files/${encodeURIComponent(meta.id)}`, { method: "DELETE" }).catch(
        () => {},
      );
      throw error;
    }
    completedBytes += file.size;
    uploadProgressBar.style.width = `${Math.min(100, Math.round((completedBytes / totalBytes) * 100))}%`;
  }
}

pickFilesButton.addEventListener("click", () => fileInput.click());
fileInput.addEventListener("change", () => {
  uploadStatus.textContent = "";
  updateSelectedFiles();
});

dropzone.addEventListener("dragover", (event) => {
  event.preventDefault();
  if (!state.uploading) dropzone.dataset.dragging = "true";
});
dropzone.addEventListener("dragleave", (event) => {
  if (!dropzone.contains(event.relatedTarget)) {
    dropzone.dataset.dragging = "false";
  }
});
dropzone.addEventListener("drop", (event) => {
  event.preventDefault();
  dropzone.dataset.dragging = "false";
  if (state.uploading) return;
  const dropped = event.dataTransfer?.files;
  if (!dropped || dropped.length === 0) return;
  try {
    fileInput.files = dropped;
    uploadStatus.textContent = "";
    updateSelectedFiles();
  } catch {
    uploadStatus.textContent =
      "افزودن فایل‌های کشیده‌شده ممکن نشد؛ از دکمه‌ی انتخاب فایل استفاده کن.";
  }
});

uploadForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (state.uploading) return;
  const files = selectedInputFiles();
  if (files.length === 0) return;

  setUploading(true);
  uploadStatus.textContent = "در حال بارگذاری…";
  try {
    await uploadFiles(files);
    uploadStatus.textContent = `${numberFormatter.format(files.length)} فایل با موفقیت اضافه شد.`;
    uploadForm.reset();
    updateSelectedFiles();
    await loadFiles();
  } catch (error) {
    uploadStatus.textContent = error instanceof Error ? error.message : "بارگذاری فایل ناموفق بود.";
  } finally {
    setUploading(false);
  }
});

searchInput.addEventListener("input", () => {
  state.query = searchInput.value;
  render();
});

const initialTab = new URLSearchParams(window.location.search).get("tab");
activateTab(initialTab && Object.hasOwn(panels, initialTab) ? initialTab : "files");
updateSelectedFiles();
void loadFiles();
