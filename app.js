import {
  UNIT_CARD_TEMPLATES,
  bindImageDrag,
  coerceUnitCard,
  defaultUnitCard,
  fitTextInContainer,
  renderUnitCard,
} from "./unit-card.js";
import {
  addToPool,
  cardsForPage,
  loadPool,
  pageCount,
  removeFromPool,
} from "./unit-pool.js";
import {
  exportElementAsPdf,
  exportElementAsPng,
  exportMultiplePagesAsPdf,
  sanitizeFilename,
} from "./export.js";
import { readForm, writeForm } from "./preview.js";

const state = {
  unitCard: defaultUnitCard(),
  settings: loadSettings(),
  imageDragCleanup: null,
};

const els = {
  unitForm: document.getElementById("unit-form"),
  unitPreview: document.getElementById("unit-preview"),
  unitTemplates: document.getElementById("unit-templates"),
  poolList: document.getElementById("pool-list"),
  poolEmpty: document.getElementById("pool-empty"),
  poolSheet: document.getElementById("pool-sheet"),
  poolPageInfo: document.getElementById("pool-page-info"),
  imageInput: document.getElementById("unit-image-input"),
  toast: document.getElementById("toast"),
  settingsDialog: document.getElementById("settings-dialog"),
  exportScale: document.getElementById("export-scale"),
};

init();

function init() {
  renderTemplates();
  bindForm();
  bindActions();
  bindTabs();
  bindSettings();
  syncForm();
  renderPool();
}

function loadSettings() {
  try {
    return JSON.parse(localStorage.getItem("hextactics-unit-settings") || '{"exportScale":3}');
  } catch {
    return { exportScale: 3 };
  }
}

function saveSettingsLocal() {
  localStorage.setItem("hextactics-unit-settings", JSON.stringify(state.settings));
}

function renderTemplates() {
  els.unitTemplates.innerHTML = UNIT_CARD_TEMPLATES.map(
    (tpl) => `
      <button type="button" class="template-btn" data-unit-template="${tpl.id}">
        <strong>${tpl.title}</strong>
        <span>${tpl.subtitle}</span>
      </button>
    `
  ).join("");

  els.unitTemplates.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-unit-template]");
    if (!btn) return;
    const tpl = UNIT_CARD_TEMPLATES.find((t) => t.id === btn.dataset.unitTemplate);
    if (!tpl) return;
    state.unitCard = { ...state.unitCard, ...tpl.data };
    syncForm();
    showToast(`Шаблон: ${tpl.title}`);
  });
}

function bindForm() {
  els.unitForm.addEventListener("input", () => {
    state.unitCard = coerceUnitCard({
      ...state.unitCard,
      ...readForm(els.unitForm),
    });
    refreshPreview();
  });

  els.imageInput.addEventListener("change", async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const dataUrl = await readFileAsDataUrl(file);
    state.unitCard.imageSrc = dataUrl;
    state.unitCard.imageScale = 1;
    state.unitCard.imageX = 0;
    state.unitCard.imageY = 0;
    syncForm();
    showToast("Изображение загружено");
  });
}

function bindActions() {
  document.getElementById("btn-reset-image").addEventListener("click", () => {
    state.unitCard.imageScale = 1;
    state.unitCard.imageX = 0;
    state.unitCard.imageY = 0;
    syncForm();
    showToast("Позиция сброшена");
  });

  document.getElementById("btn-clear-image").addEventListener("click", () => {
    state.unitCard.imageSrc = "";
    els.imageInput.value = "";
    syncForm();
    showToast("Изображение удалено");
  });

  document.getElementById("btn-add-pool").addEventListener("click", () => {
    state.unitCard = coerceUnitCard({
      ...state.unitCard,
      ...readForm(els.unitForm),
    });
    addToPool(state.unitCard, state.unitCard.title);
    renderPool();
    showToast("Карта добавлена в пул");
  });

  document.getElementById("btn-export-unit-png").addEventListener("click", () =>
    exportCurrent("png")
  );
  document.getElementById("btn-export-unit-pdf").addEventListener("click", () =>
    exportCurrent("pdf")
  );

  document.getElementById("btn-export-pool-png").addEventListener("click", () =>
    exportPool("png")
  );
  document.getElementById("btn-export-pool-pdf").addEventListener("click", () =>
    exportPool("pdf")
  );

  document.getElementById("btn-clear-pool").addEventListener("click", () => {
    if (!loadPool().length) return;
    if (!confirm("Очистить весь пул?")) return;
    localStorage.setItem("hextactics-unit-pool-v1", "[]");
    renderPool();
    showToast("Пул очищен");
  });
}

function bindTabs() {
  document.querySelectorAll(".tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      const id = tab.dataset.tab;
      document.querySelectorAll(".tab").forEach((t) => {
        const active = t.dataset.tab === id;
        t.classList.toggle("active", active);
        t.setAttribute("aria-selected", active ? "true" : "false");
      });
      document.querySelectorAll("[data-workspace]").forEach((ws) => {
        ws.classList.toggle("hidden", ws.dataset.workspace !== id);
      });
      if (id === "pool") renderPoolSheet();
    });
  });
}

function bindSettings() {
  document.getElementById("btn-settings")?.addEventListener("click", () => {
    els.exportScale.value = String(state.settings.exportScale || 3);
    els.settingsDialog.showModal();
  });

  els.settingsDialog?.addEventListener("close", () => {
    if (!els.settingsDialog.returnValue) return;
    state.settings.exportScale = Number(els.exportScale.value) || 3;
    saveSettingsLocal();
    showToast("Настройки сохранены");
  });
}

function syncForm() {
  const card = state.unitCard;
  writeForm(els.unitForm, {
    template: card.template,
    title: card.title,
    tag: card.tag,
    accentColor: card.accentColor,
    body: card.body,
    splitRatio: Math.round(card.splitRatio * 100),
    imageScale: Math.round(card.imageScale * 100),
  });
  refreshPreview();
}

function refreshPreview() {
  if (state.imageDragCleanup) {
    state.imageDragCleanup();
    state.imageDragCleanup = null;
  }

  renderUnitCard(els.unitPreview, state.unitCard, { interactive: true });

  state.imageDragCleanup = bindImageDrag(els.unitPreview, {
    getX: () => state.unitCard.imageX,
    getY: () => state.unitCard.imageY,
    setPosition: (x, y) => {
      state.unitCard.imageX = x;
      state.unitCard.imageY = y;
      const img = els.unitPreview.querySelector(".unit-image");
      if (img) {
        img.style.transform = `translate(${x}px, ${y}px) scale(${state.unitCard.imageScale})`;
      }
    },
  });

  fitTextInContainer(els.unitPreview.querySelector(".unit-body"));
}

function renderPool() {
  const items = loadPool();
  els.poolEmpty.classList.toggle("hidden", items.length > 0);
  els.poolList.innerHTML = items
    .map(
      (item, index) => `
        <article class="pool-item">
          <div class="pool-item-preview" data-pool-preview="${item.id}"></div>
          <div class="pool-item-meta">
            <strong>${escapeHtml(item.title)}</strong>
            <span>#${index + 1}</span>
          </div>
          <button type="button" class="btn danger small" data-remove-pool="${item.id}">Удалить</button>
        </article>
      `
    )
    .join("");

  items.forEach((item) => {
    const host = els.poolList.querySelector(`[data-pool-preview="${item.id}"]`);
    if (!host) return;
    const card = document.createElement("div");
    card.className = "unit-card unit-card-thumb";
    renderUnitCard(card, item.data);
    host.appendChild(card);
  });

  els.poolList.querySelectorAll("[data-remove-pool]").forEach((btn) => {
    btn.addEventListener("click", () => {
      removeFromPool(btn.dataset.removePool);
      renderPool();
      renderPoolSheet();
      showToast("Удалено из пула");
    });
  });
}

function renderPoolSheet() {
  const items = loadPool();
  const pages = pageCount(items.length);
  els.poolPageInfo.textContent = items.length
    ? `${items.length} карт · ${pages} стр. A4 (3×2)`
    : "Пул пуст";

  els.poolSheet.innerHTML = "";
  if (!items.length) return;

  for (let p = 0; p < pages; p += 1) {
    const pageCards = cardsForPage(items, p);
    const page = document.createElement("div");
    page.className = "a4-page";
    page.dataset.exportPage = "true";

    pageCards.forEach((item) => {
      const slot = document.createElement("div");
      slot.className = "a4-slot";
      const card = document.createElement("div");
      card.className = "unit-card unit-card-print";
      renderUnitCard(card, item.data);
      slot.appendChild(card);
      page.appendChild(slot);
    });

    els.poolSheet.appendChild(page);
  }
}

async function exportCurrent(format) {
  const card = coerceUnitCard({
    ...state.unitCard,
    ...readForm(els.unitForm),
  });
  renderUnitCard(els.unitPreview, card, { interactive: false });
  fitTextInContainer(els.unitPreview.querySelector(".unit-body"));

  const name = sanitizeFilename(card.title || "card");
  const scale = Number(state.settings.exportScale) || 3;

  try {
    if (format === "pdf") {
      els.unitPreview.dataset.pdfWidth = "63";
      els.unitPreview.dataset.pdfHeight = "126";
      await exportElementAsPdf(els.unitPreview, `${name}.pdf`, scale);
      showToast("PDF экспортирован");
    } else {
      await exportElementAsPng(els.unitPreview, `${name}.png`, scale);
      showToast("PNG экспортирован");
    }
  } catch (error) {
    showToast(error.message || "Ошибка экспорта", true);
  } finally {
    refreshPreview();
  }
}

async function exportPool(format) {
  renderPoolSheet();
  const pages = [...els.poolSheet.querySelectorAll(".a4-page")];
  if (!pages.length) {
    showToast("Пул пуст", true);
    return;
  }

  const scale = Number(state.settings.exportScale) || 3;
  const name = sanitizeFilename("hextactics-cards");

  try {
    if (format === "pdf") {
      await exportMultiplePagesAsPdf(pages, `${name}.pdf`, scale);
      showToast("PDF лист(ы) экспортированы");
    } else {
      for (let i = 0; i < pages.length; i += 1) {
        await exportElementAsPng(pages[i], `${name}-page-${i + 1}.png`, scale);
      }
      showToast(`Экспортировано ${pages.length} PNG`);
    }
  } catch (error) {
    showToast(error.message || "Ошибка экспорта", true);
  }
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

let toastTimer;
function showToast(message, isError = false) {
  els.toast.textContent = message;
  els.toast.style.borderColor = isError ? "rgba(239,68,68,0.6)" : "";
  els.toast.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.add("hidden"), 2400);
}

function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
