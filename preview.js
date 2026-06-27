import { domainLabel, cardTypeLabel, roleLabel } from "./data.js";

export function renderCardPreview(container, data) {
  const domainClass = `domain-${data.domain || "arcana"}`;
  container.className = `card-preview ${domainClass}`;
  container.innerHTML = `
    <div class="card-header">
      <div class="card-domain-badge">${escapeHtml(domainLabel(data.domain))}</div>
      <div class="card-level">${escapeHtml(String(data.level ?? 1))}</div>
    </div>
    <h3 class="card-title">${escapeHtml(data.title || "Без названия")}</h3>
    <div class="card-meta">
      <span>${escapeHtml(cardTypeLabel(data.cardType))}</span>
      ${data.cost ? `<span>${escapeHtml(data.cost)}</span>` : ""}
    </div>
    <div class="card-body">${escapeHtml(data.description || "")}</div>
    <div class="card-footer">${escapeHtml(data.footer || "")}</div>
  `;
}

export function renderAdversaryPreview(container, data) {
  const features = String(data.features || "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  const featuresHtml = features.length
    ? `<ul>${features.map((f) => `<li>${escapeHtml(f)}</li>`).join("")}</ul>`
    : "<p>—</p>";

  const attackLine = [data.attackName, data.attackBonus, data.attackRange, data.attackDamage]
    .filter(Boolean)
    .join(" · ");

  container.innerHTML = `
    <div class="adv-header">
      <div>
        <h3>${escapeHtml(data.name || "Без имени")}</h3>
        <div class="adv-tags">
          <span>Tier ${escapeHtml(String(data.tier || "1"))}</span>
          <span>${escapeHtml(roleLabel(data.role))}</span>
        </div>
      </div>
      <div class="adv-tier">${escapeHtml(String(data.tier || "1"))}</div>
    </div>
    <div class="adv-stats">
      <div class="stat-box"><strong>${escapeHtml(String(data.difficulty ?? "—"))}</strong><span>Diff</span></div>
      <div class="stat-box"><strong>${escapeHtml(String(data.hp ?? "—"))}</strong><span>HP</span></div>
      <div class="stat-box"><strong>${escapeHtml(String(data.stress ?? "—"))}</strong><span>Stress</span></div>
      <div class="stat-box"><strong>${escapeHtml(`${data.thresholdMinor ?? "—"}/${data.thresholdMajor ?? "—"}`)}</strong><span>Porogi</span></div>
    </div>
    <div class="adv-section">
      <h4>Мотивы и тактика</h4>
      <p>${escapeHtml(data.motives || "—")}</p>
    </div>
    <div class="adv-section">
      <h4>Атака</h4>
      <div class="adv-attack">${escapeHtml(attackLine || "—")}</div>
    </div>
    <div class="adv-section">
      <h4>Особенности</h4>
      ${featuresHtml}
    </div>
  `;
}

export function renderCharacterPreview(container, data) {
  const hpBoxes = Array.from({ length: Number(data.hpMax) || 6 }, (_, i) =>
    `<span class="hp-box${i >= 6 ? " dashed" : ""}"></span>`
  ).join("");

  const stat = (label, value) => `
    <div class="stat-shield">
      <div class="label">${escapeHtml(label)}</div>
      <div class="shield">${escapeHtml(formatStat(value))}</div>
    </div>
  `;

  container.innerHTML = `
    <div class="sheet-top">
      <div class="sheet-field"><label>Имя</label><div class="value">${escapeHtml(data.name || "")}</div></div>
      <div class="sheet-field"><label>Раса</label><div class="value">${escapeHtml(data.ancestry || "")}</div></div>
      <div class="sheet-field"><label>Происхождение</label><div class="value">${escapeHtml(data.community || "")}</div></div>
      <div class="sheet-field"><label>Стихия</label><div class="value">${escapeHtml(data.element || "")}</div></div>
      <div class="sheet-level">
        <div class="shield">${escapeHtml(String(data.level ?? 1))}</div>
        <div class="label">LEVEL</div>
      </div>
    </div>
    <div class="sheet-mid">
      <div class="sheet-defense">
        <div class="defense-box evasion">
          <div class="label">Уклонение</div>
          <div class="shape">${escapeHtml(String(data.evasion ?? 10))}</div>
          <div class="label">Start at 10</div>
        </div>
        <div class="defense-box armor">
          <div class="label">Броня</div>
          <div class="shape">${escapeHtml(String(data.armor ?? 0))}</div>
        </div>
      </div>
      <div>
        <div class="sheet-stats">
          ${stat("Сила", data.str)}
          ${stat("Телосложение", data.con)}
          ${stat("Ловкость", data.agi)}
          ${stat("Мудрость", data.wis)}
          ${stat("Интеллект", data.int)}
          ${stat("Харизма", data.cha)}
        </div>
        <div class="sheet-stats-row2">
          ${stat("Магия", data.mag)}
          ${stat("Духи", data.spi)}
        </div>
      </div>
    </div>
    <div class="sheet-hp">
      <h4>HIT POINTS &amp; STRESS</h4>
      <div class="thresholds">
        <div class="threshold">Лёгкий · Mark 1 HP · ${escapeHtml(String(data.thresholdMinor ?? 4))}</div>
        <div class="threshold">Средний · Mark 2 HP · ${escapeHtml(String(data.thresholdMajor ?? 9))}</div>
        <div class="threshold">Тяжёлый · Mark 3 HP · ${escapeHtml(String(data.thresholdSevere ?? 14))}</div>
      </div>
      <div class="hp-track"><strong>HP</strong>${hpBoxes}</div>
    </div>
  `;
}

function formatStat(value) {
  const n = Number(value);
  if (Number.isNaN(n) || n === 0) return "0";
  return n > 0 ? `+${n}` : String(n);
}

function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function readForm(form) {
  const data = {};
  const formData = new FormData(form);
  for (const [key, value] of formData.entries()) {
    data[key] = value;
  }
  return data;
}

export function writeForm(form, data) {
  for (const [key, value] of Object.entries(data)) {
    const field = form.elements.namedItem(key);
    if (field && "value" in field) {
      field.value = value ?? "";
    }
  }
}

export function coerceCard(data) {
  return {
    ...data,
    level: Number(data.level) || 1,
  };
}

export function coerceAdversary(data) {
  return {
    ...data,
    difficulty: Number(data.difficulty) || 0,
    hp: Number(data.hp) || 0,
    stress: Number(data.stress) || 0,
    thresholdMinor: Number(data.thresholdMinor) || 0,
    thresholdMajor: Number(data.thresholdMajor) || 0,
  };
}

export function coerceCharacter(data) {
  const numeric = [
    "level", "evasion", "armor", "str", "con", "agi", "wis", "int", "cha", "mag", "spi",
    "hpMax", "stressMax", "thresholdMinor", "thresholdMajor", "thresholdSevere",
  ];
  const out = { ...data };
  for (const key of numeric) {
    out[key] = Number(out[key]) || 0;
  }
  return out;
}
