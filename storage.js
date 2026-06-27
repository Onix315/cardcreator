const STORAGE_KEY = "hextactics-cardcreator-v1";

export function loadLibrary() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLibrary(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

export function saveItem(type, title, data) {
  const items = loadLibrary();
  const item = {
    id: crypto.randomUUID(),
    type,
    title,
    data,
    updatedAt: Date.now(),
  };
  items.unshift(item);
  saveLibrary(items);
  return item;
}

export function updateItem(id, title, data) {
  const items = loadLibrary();
  const index = items.findIndex((item) => item.id === id);
  if (index === -1) return null;
  items[index] = { ...items[index], title, data, updatedAt: Date.now() };
  saveLibrary(items);
  return items[index];
}

export function deleteItem(id) {
  const items = loadLibrary().filter((item) => item.id !== id);
  saveLibrary(items);
}

export function getItem(id) {
  return loadLibrary().find((item) => item.id === id) ?? null;
}

export function loadSettings() {
  try {
    return JSON.parse(localStorage.getItem(`${STORAGE_KEY}-settings`) || "{}");
  } catch {
    return {};
  }
}

export function saveSettings(settings) {
  localStorage.setItem(`${STORAGE_KEY}-settings`, JSON.stringify(settings));
}
