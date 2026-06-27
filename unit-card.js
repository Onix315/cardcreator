export const UNIT_CARD_TEMPLATES = [
  {
    id: "gold-angle",
    title: "Золотая рамка",
    subtitle: "Угол + бейдж справа",
    data: {
      template: "gold-angle",
      title: "КАВАЛЕРИЯ",
      tag: "ЮНИТ",
      accentColor: "#f0c020",
      body: "Здоровье 20\n3 ОХ\nКость урона к6\n\nПрорыв (-3 ОХ, +2 к атаке)\nЗащита (+2 к защите, -2 к атаке)",
    },
  },
  {
    id: "gold-bar",
    title: "Золотая полоса",
    subtitle: "Центральный бейдж",
    data: {
      template: "gold-bar",
      title: "КАТАНА ЧОРИЗО",
      tag: "ОРУЖИЕ",
      accentColor: "#e8b820",
      body: "Урон колющий или режущий 1к10+2\n(При владении +2)\n\nПри критическом попадании есть\nвозможность отсечь голову противнику.",
    },
  },
  {
    id: "orange-badge",
    title: "Оранжевый бейдж",
    subtitle: "Центр разделителя",
    data: {
      template: "orange-badge",
      title: 'ОТРЯД "АКВИЛА"',
      tag: "ЮНИТ",
      accentColor: "#e87820",
      body: "30хп\nКость урона к6\n\nПостроения:\nАтака (+3 к атаке, -2 к защите)\nЗащита (+3 к защите, -2 к атаке)",
    },
  },
  {
    id: "blank",
    title: "Пустая карта",
    subtitle: "С нуля",
    data: defaultUnitCard(),
  },
];

export function defaultUnitCard() {
  return {
    template: "gold-angle",
    title: "НОВАЯ КАРТА",
    tag: "ЮНИТ",
    accentColor: "#f0c020",
    body: "Опишите характеристики и способности…",
    imageSrc: "",
    imageScale: 1,
    imageX: 0,
    imageY: 0,
    splitRatio: 0.5,
  };
}

export function coerceUnitCard(data) {
  let splitRatio = Number(data.splitRatio);
  if (Number.isNaN(splitRatio)) splitRatio = 0.5;
  else if (splitRatio > 1) splitRatio /= 100;

  let imageScale = Number(data.imageScale);
  if (Number.isNaN(imageScale)) imageScale = 1;
  else if (imageScale > 4) imageScale /= 100;

  return {
    template: data.template || "gold-angle",
    title: data.title ?? "",
    tag: data.tag ?? "ЮНИТ",
    accentColor: data.accentColor || "#f0c020",
    body: data.body ?? "",
    imageSrc: data.imageSrc ?? "",
    imageScale: clamp(imageScale, 0.3, 4),
    imageX: Number(data.imageX) || 0,
    imageY: Number(data.imageY) || 0,
    splitRatio: clamp(splitRatio, 0.25, 0.75),
  };
}

export function renderUnitCard(container, data, { interactive = false } = {}) {
  const card = coerceUnitCard(data);
  const splitPct = `${Math.round(card.splitRatio * 100)}%`;

  container.className = `unit-card template-${card.template}`;
  container.style.setProperty("--split", splitPct);
  container.style.setProperty("--accent", card.accentColor);
  container.dataset.interactive = interactive ? "true" : "false";

  const imageHtml = card.imageSrc
    ? `<img class="unit-image" src="${escapeAttr(card.imageSrc)}" alt="" draggable="false"
         style="transform: translate(${card.imageX}px, ${card.imageY}px) scale(${card.imageScale})">`
    : `<div class="unit-image-placeholder"><span>Загрузите изображение</span></div>`;

  container.innerHTML = `
    <div class="unit-image-area" data-drag-image="${interactive ? "true" : "false"}">
      ${imageHtml}
    </div>
    ${renderDivider(card)}
    <div class="unit-text-area">
      <h2 class="unit-title">${escapeHtml(card.title || "Без названия")}</h2>
      <div class="unit-body" data-fit-text>${escapeHtml(card.body || "")}</div>
    </div>
  `;

  requestAnimationFrame(() => fitTextInContainer(container.querySelector(".unit-body")));
}

function renderDivider(card) {
  if (card.template === "gold-bar") {
    return `
      <div class="unit-divider unit-divider-bar">
        <div class="unit-divider-bar-inner"></div>
        <span class="unit-tag unit-tag-center">${escapeHtml(card.tag)}</span>
      </div>`;
  }
  if (card.template === "orange-badge") {
    return `
      <div class="unit-divider unit-divider-simple">
        <span class="unit-tag unit-tag-pill">${escapeHtml(card.tag)}</span>
      </div>`;
  }
  return `
    <div class="unit-divider unit-divider-angle">
      <svg class="unit-divider-svg" viewBox="0 0 280 24" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 22 L40 8 L248 8 L280 22 L280 24 L0 24 Z" fill="#fff" stroke="var(--accent)" stroke-width="2"/>
      </svg>
      <span class="unit-tag unit-tag-corner">${escapeHtml(card.tag)}</span>
    </div>`;
}

export function fitTextInContainer(element) {
  if (!element) return;
  const area = element.closest(".unit-text-area");
  if (!area) return;

  const title = area.querySelector(".unit-title");
  const maxBodyHeight = area.clientHeight - (title?.offsetHeight ?? 0) - 16;
  if (maxBodyHeight <= 0) return;

  let min = 6;
  let max = 16;
  let best = min;

  element.style.fontSize = `${max}px`;
  element.style.lineHeight = "1.35";

  while (min <= max) {
    const mid = Math.floor((min + max) / 2);
    element.style.fontSize = `${mid}px`;
    if (element.scrollHeight <= maxBodyHeight) {
      best = mid;
      min = mid + 1;
    } else {
      max = mid - 1;
    }
  }

  element.style.fontSize = `${best}px`;
}

export function bindImageDrag(container, onChange) {
  const area = container.querySelector("[data-drag-image='true']");
  if (!area) return () => {};

  let dragging = false;
  let startX = 0;
  let startY = 0;
  let originX = 0;
  let originY = 0;

  const onPointerDown = (event) => {
    if (event.button !== 0) return;
    dragging = true;
    startX = event.clientX;
    startY = event.clientY;
    originX = onChange.getX();
    originY = onChange.getY();
    area.setPointerCapture(event.pointerId);
    area.classList.add("dragging");
    event.preventDefault();
  };

  const onPointerMove = (event) => {
    if (!dragging) return;
    const dx = event.clientX - startX;
    const dy = event.clientY - startY;
    onChange.setPosition(originX + dx, originY + dy);
  };

  const onPointerUp = (event) => {
    if (!dragging) return;
    dragging = false;
    area.classList.remove("dragging");
    try {
      area.releasePointerCapture(event.pointerId);
    } catch {
      /* ignore */
    }
  };

  area.addEventListener("pointerdown", onPointerDown);
  area.addEventListener("pointermove", onPointerMove);
  area.addEventListener("pointerup", onPointerUp);
  area.addEventListener("pointercancel", onPointerUp);

  return () => {
    area.removeEventListener("pointerdown", onPointerDown);
    area.removeEventListener("pointermove", onPointerMove);
    area.removeEventListener("pointerup", onPointerUp);
    area.removeEventListener("pointercancel", onPointerUp);
  };
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function escapeAttr(text) {
  return escapeHtml(text).replaceAll("'", "&#39;");
}
