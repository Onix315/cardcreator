export const DOMAINS = [
  { id: "arcana", label: "Arcana", labelRu: "Аркана" },
  { id: "blade", label: "Blade", labelRu: "Клинок" },
  { id: "bone", label: "Bone", labelRu: "Кость" },
  { id: "codex", label: "Codex", labelRu: "Кодекс" },
  { id: "grace", label: "Grace", labelRu: "Благодать" },
  { id: "midnight", label: "Midnight", labelRu: "Полночь" },
  { id: "sage", label: "Sage", labelRu: "Мудрец" },
  { id: "splendor", label: "Splendor", labelRu: "Великолепие" },
  { id: "valor", label: "Valor", labelRu: "Доблесть" },
];

export const CARD_TYPES = {
  ability: "Способность",
  spell: "Заклинание",
  grimoire: "Гримуар",
  ancestry: "Наследие",
  equipment: "Снаряжение",
};

export const ADV_ROLES = {
  bruiser: "Боец",
  horde: "Орда",
  leader: "Лидер",
  minion: "Миньон",
  ranged: "Стрелок",
  skulk: "Скрытный",
  social: "Социальный",
  solo: "Соло",
  standard: "Стандарт",
  support: "Поддержка",
};

export const CARD_TEMPLATES = [
  {
    id: "blank",
    title: "Пустая карта",
    subtitle: "Начать с нуля",
    data: {
      title: "",
      domain: "arcana",
      level: 1,
      cardType: "ability",
      cost: "",
      description: "",
      footer: "Daggerheart™ Compatible",
    },
  },
  {
    id: "hope-boost",
    title: "Всплеск надежды",
    subtitle: "Способность · Valor",
    data: {
      title: "Всплеск надежды",
      domain: "valor",
      level: 1,
      cardType: "ability",
      cost: "1 Hope",
      description: "Потрать 1 Hope: дай союзнику в пределах ближней дистанции +1 к следующему броску.",
      footer: "Daggerheart™ Compatible",
    },
  },
  {
    id: "arcane-bolt",
    title: "Магический заряд",
    subtitle: "Заклинание · Arcana",
    data: {
      title: "Магический заряд",
      domain: "arcana",
      level: 2,
      cardType: "spell",
      cost: "Cast",
      description: "Сделай заклинательную атаку на дистанции. При успехе нанеси d8+2 магического урона.",
      footer: "Daggerheart™ Compatible",
    },
  },
  {
    id: "ancestry-trait",
    title: "Наследие",
    subtitle: "Ancestry feature",
    data: {
      title: "Дар предков",
      domain: "bone",
      level: 1,
      cardType: "ancestry",
      cost: "Passive",
      description: "Один раз за сцену перебрось проваленный бросок, связанный с выживанием.",
      footer: "Daggerheart™ Compatible",
    },
  },
];

export const ADVERSARY_TEMPLATES = [
  {
    id: "blank-adv",
    title: "Пустой блок",
    subtitle: "С нуля",
    data: defaultAdversary(),
  },
  {
    id: "bandit",
    title: "Бандит",
    subtitle: "Tier 1 · Standard",
    data: {
      name: "Бандит",
      tier: "1",
      role: "standard",
      difficulty: 12,
      hp: 5,
      stress: 2,
      thresholdMinor: 5,
      thresholdMajor: 9,
      motives: "ограбить, сбежать, запугать",
      attackName: "Кинжал",
      attackBonus: "+1",
      attackRange: "Ближняя",
      attackDamage: "d6+1 физ",
      features: "Групповая атака — если рядом есть другой бандит, +1 к урону.",
    },
  },
  {
    id: "wolf",
    title: "Лесной волк",
    subtitle: "Tier 1 · Skulk",
    data: {
      name: "Лесной волк",
      tier: "1",
      role: "skulk",
      difficulty: 11,
      hp: 4,
      stress: 2,
      thresholdMinor: 4,
      thresholdMajor: 8,
      motives: "охотиться, окружить, укусить",
      attackName: "Укус",
      attackBonus: "+2",
      attackRange: "Ближняя",
      attackDamage: "d8 физ",
      features: "Стая — получает +1 к атаке, если рядом другой волк.\nБыстрый — может переместиться на дальнюю дистанцию без траты действия.",
    },
  },
];

export function defaultCard() {
  return {
    title: "Новая карта",
    domain: "arcana",
    level: 1,
    cardType: "ability",
    cost: "",
    description: "Опишите эффект карты…",
    footer: "Daggerheart™ Compatible",
  };
}

export function defaultAdversary() {
  return {
    name: "Новый противник",
    tier: "1",
    role: "standard",
    difficulty: 12,
    hp: 6,
    stress: 3,
    thresholdMinor: 5,
    thresholdMajor: 10,
    motives: "",
    attackName: "",
    attackBonus: "",
    attackRange: "",
    attackDamage: "",
    features: "",
  };
}

export function defaultCharacter() {
  return {
    name: "",
    ancestry: "",
    community: "",
    element: "",
    level: 1,
    evasion: 10,
    armor: 0,
    str: 0,
    con: 0,
    agi: 0,
    wis: 0,
    int: 0,
    cha: 0,
    mag: 0,
    spi: 0,
    hpMax: 6,
    stressMax: 6,
    thresholdMinor: 4,
    thresholdMajor: 9,
    thresholdSevere: 14,
  };
}

export function domainLabel(id) {
  return DOMAINS.find((d) => d.id === id)?.labelRu ?? id;
}

export function cardTypeLabel(id) {
  return CARD_TYPES[id] ?? id;
}

export function roleLabel(id) {
  return ADV_ROLES[id] ?? id;
}
