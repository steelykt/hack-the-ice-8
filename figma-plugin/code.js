// ============================================================================
// Figma Plugin: Якутск решает — Atomic Design System
// Файл: code.js (часть 1: helpers + загрузка пресета)
// ============================================================================

const PRESET_PATH = "presets/yakutsk-hackathon.json";
const DEFAULT_LANG = "RU";

let preset = null;

// ---------- Цвета ----------
function hexToRgb(hex) {
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!m) return { r: 1, g: 1, b: 1 };
  return {
    r: parseInt(m[1], 16) / 255,
    g: parseInt(m[2], 16) / 255,
    b: parseInt(m[3], 16) / 255
  };
}

function figmaColor(hex) {
  const c = hexToRgb(hex);
  return { r: c.r, g: c.g, b: c.b, a: 1 };
}

// ---------- Шрифты ----------
const FONT_PRIMARY = { family: "Manrope", style: "Regular" };
const FONT_FALLBACK = { family: "Inter", style: "Regular" };

async function loadFontSafe(font) {
  try {
    await figma.loadFontAsync(font);
    return font;
  } catch (e) {
    console.warn("Font load failed:", font.family, font.style, "-> fallback", e.message);
    try {
      await figma.loadFontAsync(FONT_FALLBACK);
      return FONT_FALLBACK;
    } catch (e2) {
      console.warn("Fallback font load failed:", e2.message);
      return null;
    }
  }
}

// ---------- Чтение пресета ----------
function getPreset() {
  if (!preset) {
    throw new Error("Пресет не загружен. Выполните Шаг 1.");
  }
  return preset;
}

function getToken(path) {
  const p = getPreset();
  const parts = path.split(".");
  let cur = p;
  for (const part of parts) {
    if (!cur || !(part in cur)) return null;
    cur = cur[part];
  }
  return cur;
}

function getColorToken(path) {
  const t = getToken(path);
  if (!t || !t.value) return figmaColor("#ffffff");
  return figmaColor(t.value);
}

function getDescription(section, key) {
  const p = getPreset();
  const sec = p.descriptions && p.descriptions[section];
  if (sec && sec[key]) return sec[key];
  return "";
}

// ---------- Координаты / секции ----------
let cursorX = 0;
let cursorY = 0;
const GAP_X = 40;
const GAP_Y = 40;
const SECTION_PADDING = 40;

function nextX(w) {
  const x = cursorX;
  cursorX += w + GAP_X;
  return x;
}

function resetX() {
  cursorX = SECTION_PADDING;
}

function nextY(h) {
  const y = cursorY;
  cursorY += h + GAP_Y;
  return y;
}

function resetY() {
  cursorY = SECTION_PADDING;
}

function createSection(name, x, y, w, h) {
  const section = figma.createSection();
  section.name = name;
  section.x = x;
  section.y = y;
  section.resize(w, h);
  return section;
}

function setNodeDescription(node, text) {
  if (text && node.setDescription) {
    node.setDescription(text);
  }
}

function createRectangle(x, y, w, h, fillHex) {
  const rect = figma.createRectangle();
  rect.x = x;
  rect.y = y;
  rect.resize(w, h);
  if (fillHex) {
    rect.fills = [{ type: "SOLID", color: figmaColor(fillHex) }];
  } else {
    rect.fills = [];
  }
  rect.strokes = [];
  return rect;
}

function createText(x, y, text, fontSize, fontName, fillHex = "#000000", textAlign = "LEFT") {
  const t = figma.createText();
  t.x = x;
  t.y = y;
  t.characters = text;
  t.fontSize = fontSize;
  t.textAlignHorizontal = textAlign;
  t.fills = [{ type: "SOLID", color: figmaColor(fillHex) }];
  const loaded = loadFontSafe(fontName || FONT_PRIMARY);
  if (loaded) t.fontName = loaded;
  return t;
}

function appendChild(parent, child) {
  parent.appendChild(child);
}

async function createTextStyles() {
  const p = getPreset();
  const ts = p.tokens.typography;
  const styles = [];

  const defs = [
    { name: "H1 / Заголовок страницы", key: "h1", size: ts.h1.size, lineHeight: ts.h1.lineHeight, weight: ts.h1.weight },
    { name: "H2 / Заголовок секции", key: "h2", size: ts.h2.size, lineHeight: ts.h2.lineHeight, weight: ts.h2.weight },
    { name: "Body / Основной текст", key: "body", size: ts.body.size, lineHeight: ts.body.lineHeight, weight: ts.body.weight },
    { name: "Button / Кнопка", key: "button", size: ts.button.size, lineHeight: ts.button.lineHeight, weight: ts.button.weight },
    { name: "Tab / Вкладка", key: "tab", size: ts.tab.size, lineHeight: ts.tab.lineHeight, weight: ts.tab.weight }
  ];

  for (const d of defs) {
    const style = figma.createTextStyle();
    style.name = d.name;
    style.fontSize = d.size;
    style.lineHeight = { unit: "PIXELS", value: d.lineHeight };
    const loaded = await loadFontSafe({ family: ts.fontFamily, style: d.weight === 700 ? "Bold" : "Regular" });
    if (loaded) style.fontName = loaded;
    style.description = getDescription("textStyles", d.key);
    styles.push(style);
  }
  return styles;
}

async function createColorStyles() {
  const p = getPreset();
  const styles = [];

  const defs = [
    { name: "Brand / Primary", key: "brandPrimary" },
    { name: "Brand / Primary Hover", key: "brandPrimaryHover" },
    { name: "Brand / Secondary", key: "brandSecondary" },
    { name: "Surface / Card", key: "surfaceCard" },
    { name: "Text / Primary", key: "textPrimary" },
    { name: "Text / Secondary", key: "textSecondary" },
    { name: "Status / Vote", key: "statusVote" },
    { name: "Status / In Progress", key: "statusInProgress" },
    { name: "Status / Done", key: "statusDone" },
    { name: "Status / Moderation", key: "statusModeration" },
    { name: "Border / Thin", key: "borders.thin" },
    { name: "Border / Micro", key: "borders.micro" }
  ];

  for (const d of defs) {
    const style = figma.createColorStyle();
    style.name = d.name;
    const token = getToken("colors." + d.key);
    style.color = token && token.value ? figmaColor(token.value) : figmaColor("#ffffff");
    style.description = getDescription("colorStyles", d.key.replace(/\./g, ""));
    styles.push(style);
  }
  return styles;
}

async function createCoverCard(x, y, w, h) {
  const p = getPreset();
  const card = figma.createFrame();
  card.name = "Cover / Обложка проекта";
  card.x = x;
  card.y = y;
  card.resize(w, h);
  card.fills = [{ type: "SOLID", color: getColorToken("colors.brandPrimary") }];
  card.cornerRadius = 12;

  const title = createText(x + 24, y + 24, p.meta.project, 24, { family: "Manrope", style: "Bold" }, "#ffffff");
  const subtitle = createText(x + 24, y + 60, p.meta.track, 16, { family: "Manrope", style: "Regular" }, "#ffffff");
  const team = createText(x + 24, y + 84, p.meta.team, 14, { family: "Manrope", style: "Regular" }, "#ffffff");
  const event = createText(x + 24, y + 106, p.meta.hackathon, 14, { family: "Manrope", style: "Regular" }, "#ffffff");

  appendChild(card, title);
  appendChild(card, subtitle);
  appendChild(card, team);
  appendChild(card, event);

  card.setDescription("Обложка проекта «" + p.meta.project + "». Команда: " + p.meta.team + ". " + p.meta.track + ". " + p.meta.hackathon);
  return card;
}

async function createGuidelineCard(x, y, w, h, title, description, rules) {
  const card = figma.createFrame();
  card.name = "Guideline: " + title;
  card.x = x;
  card.y = y;
  card.resize(w, h);
  card.fills = [{ type: "SOLID", color: getColorToken("colors.surfaceCard") }];
  card.strokes = [{ type: "SOLID", color: getColorToken("colors.borders.thin"), weight: 1 }];
  card.cornerRadius = 8;

  const t = createText(x + 16, y + 16, title, 16, { family: "Manrope", style: "Bold" }, getColorToken("colors.textPrimary"));
  const d = createText(x + 16, y + 44, description, 13, { family: "Manrope", style: "Regular" }, getColorToken("colors.textSecondary"));
  appendChild(card, t);
  appendChild(card, d);

  let ry = y + 76;
  for (const r of rules) {
    const rt = createText(x + 16, ry, "• " + r, 12, { family: "Manrope", style: "Regular" }, getColorToken("colors.textPrimary"));
    appendChild(card, rt);
    ry += 18;
  }

  card.setDescription(description);
  return card;
}

async function runStep1() {
  const p = getPreset();
  resetX();
  resetY();

  // Обложка
  const coverW = 420;
  const coverH = 320;
  const cover = await createCoverCard(cursorX, cursorY, coverW, coverH);
  cursorY += coverH + GAP_Y;

  const colorStyles = await createColorStyles();
  const textStyles = await createTextStyles();

  resetX();
  const sectionX = cursorX;
  const sectionY = cursorY;
  const sectionW = 760;
  const section = createSection("01 · Tokens & Guidelines", sectionX, sectionY, sectionW, 700);

  const colorLabel = createText(cursorX, cursorY, "Цветовые стили", 18, { family: "Manrope", style: "Bold" }, getColorToken("colors.textPrimary"));
  section.appendChild(colorLabel);
  cursorY += 30;

  const swatchW = 120;
  const swatchH = 60;
  const swatchesPerRow = 4;
  let swatchCol = 0;
  let swatchRowY = cursorY;

  const colorDefs = [
    { name: "Brand Primary", key: "brandPrimary" },
    { name: "Brand Primary Hover", key: "brandPrimaryHover" },
    { name: "Brand Secondary", key: "brandSecondary" },
    { name: "Surface Card", key: "surfaceCard" },
    { name: "Text Primary", key: "textPrimary" },
    { name: "Text Secondary", key: "textSecondary" },
    { name: "Status Vote", key: "statusVote" },
    { name: "Status In Progress", key: "statusInProgress" },
    { name: "Status Done", key: "statusDone" },
    { name: "Status Moderation", key: "statusModeration" }
  ];

  for (const c of colorDefs) {
    const sx = sectionX + SECTION_PADDING + swatchCol * (swatchW + GAP_X);
    const token = getToken("colors." + c.key);
    const swatch = createRectangle(sx, swatchRowY, swatchW, swatchH, token.value);
    const sname = createText(sx, swatchRowY + swatchH + 6, c.name, 12, { family: "Manrope", style: "Regular" }, getColorToken("colors.textPrimary"));
    const shex = createText(sx, swatchRowY + swatchH + 22, token.value, 10, { family: "Manrope", style: "Regular" }, getColorToken("colors.textSecondary"));
    section.appendChild(swatch);
    section.appendChild(sname);
    section.appendChild(shex);
    swatchCol++;
    if (swatchCol >= swatchesPerRow) {
      swatchCol = 0;
      swatchRowY += swatchH + 60;
    }
  }
  cursorY = swatchRowY + 60;

  const typoLabel = createText(sectionX + SECTION_PADDING, cursorY, "Типографика", 18, { family: "Manrope", style: "Bold" }, getColorToken("colors.textPrimary"));
  section.appendChild(typoLabel);
  cursorY += 30;

  const typoDefs = [
    { name: "H1", key: "h1", sample: "Заголовок страницы" },
    { name: "H2", key: "h2", sample: "Заголовок секции" },
    { name: "Body", key: "body", sample: "Основной текст интерфейса 16px" },
    { name: "Button", key: "button", sample: "Текст кнопки" },
    { name: "Tab", key: "tab", sample: "Текст вкладки" }
  ];

  const typoW = 300;
  const typoH = 70;
  let typoCol = 0;
  let typoRowY = cursorY;

  for (const t of typoDefs) {
    const token = getToken("typography." + t.key);
    const tx = sectionX + SECTION_PADDING + typoCol * (typoW + GAP_X);
    const card = createRectangle(tx, typoRowY, typoW, typoH, getColorToken("colors.surfaceCard"));
    card.strokes = [{ type: "SOLID", color: getColorToken("colors.borders.thin"), weight: 1 }];
    card.cornerRadius = 6;
    const tname = createText(tx + 12, typoRowY + 12, t.name, 14, { family: "Manrope", style: "Bold" }, getColorToken("colors.textPrimary"));
    const tsize = createText(tx + 12, typoRowY + 34, token.size + "px / лч " + token.lineHeight + "px", 11, { family: "Manrope", style: "Regular" }, getColorToken("colors.textSecondary"));
    const tsample = createText(tx + 12, typoRowY + 50, t.sample, 12, { family: "Manrope", style: "Regular" }, getColorToken("colors.textPrimary"));
    section.appendChild(card);
    section.appendChild(tname);
    section.appendChild(tsize);
    section.appendChild(tsample);
    typoCol++;
    if (typoCol >= 2) {
      typoCol = 0;
      typoRowY += typoH + GAP_Y;
    }
  }
  cursorY = typoRowY + typoH + GAP_Y;

  const a11yLabel = createText(sectionX + SECTION_PADDING, cursorY, "Гайдлайны доступности 60+", 18, { family: "Manrope", style: "Bold" }, getColorToken("colors.textPrimary"));
  section.appendChild(a11yLabel);
  cursorY += 30;

  const g = p.guidelines;
  const guidelineW = sectionW - SECTION_PADDING * 2;
  const guidelineH = 140;

  const accCard = await createGuidelineCard(
    sectionX + SECTION_PADDING, cursorY, guidelineW, guidelineH,
    g.accessibility.title, g.accessibility.description, g.accessibility.rules
  );
  section.appendChild(accCard);
  cursorY += guidelineH + GAP_Y;

  const touchCard = await createGuidelineCard(
    sectionX + SECTION_PADDING, cursorY, guidelineW, guidelineH,
    g.touchTarget.title, g.touchTarget.description, ["Минимальная область нажатия: " + g.touchTarget.value]
  );
  section.appendChild(touchCard);
  cursorY += guidelineH + GAP_Y;

  const contrastCard = await createGuidelineCard(
    sectionX + SECTION_PADDING, cursorY, guidelineW, guidelineH,
    g.contrast.title, g.contrast.description, ["Коэффициент контрастности: " + g.contrast.value]
  );
  section.appendChild(contrastCard);
  cursorY += guidelineH + GAP_Y;

  const viCard = await createGuidelineCard(
    sectionX + SECTION_PADDING, cursorY, guidelineW, guidelineH,
    g.visuallyImpaired.title, g.visuallyImpaired.description, ["Отступы кратны 8px", "Чёткая фокус-рамка", "Увеличенный текст"]
  );
  section.appendChild(viCard);
  cursorY += guidelineH + GAP_Y;

  section.y = sectionY;
  section.resize(sectionW, cursorY - sectionY + SECTION_PADDING);

  figma.currentPage.appendChild(cover);
  figma.currentPage.appendChild(section);

  figma.viewport.scrollAndZoomIntoView([cover, section]);

  return { colorStyles: 12, textStyles: 5 };
}

// ============================================================================
// Шаг 2: Атомы (кнопки, бейджи, табы) — ComponentSet / Variants
// ============================================================================

async function createAtomButton() {
  const p = getPreset();

  const componentSet = figma.createComponentSet();
  componentSet.name = "Button";

  const types = ["Primary", "Secondary", "VoteFor", "VoteAgainst"];
  const states = ["Default", "Hover", "Disabled"];

  const typeColorMap = {
    Primary: getColorToken("colors.brandPrimary"),
    Secondary: getColorToken("colors.brandSecondary"),
    VoteFor: getColorToken("colors.statusVote"),
    VoteAgainst: getColorToken("colors.textSecondary")
  };

  const stateOpacity = { Default: 1, Hover: 0.85, Disabled: 0.5 };

  let variantY = 0;
  for (const type of types) {
    let variantX = 0;
    for (const state of states) {
      const variant = componentSet.createVariant();
      variant.name = "Type=" + type + ",State=" + state;
      variant.x = variantX;
      variant.y = variantY;
      variant.resize(200, 48);

      const bg = figma.createRectangle();
      bg.name = "background";
      bg.resize(200, 48);
      bg.cornerRadius = 8;
      const base = typeColorMap[type] || figmaColor("#ffffff");
      bg.fills = [{ type: "SOLID", color: base, opacity: stateOpacity[state] }];
      bg.strokes = [];

      const label = figma.createText();
      label.name = "label";
      label.x = 0;
      label.y = 0;
      label.resize(200, 48);
      label.textAlignHorizontal = "CENTER";
      label.textAlignVertical = "CENTER";
      label.fontSize = 14;
      const loaded = await loadFontSafe({ family: "Manrope", style: "Medium" });
      if (loaded) label.fontName = loaded;
      label.fills = [{ type: "SOLID", color: figmaColor("#ffffff") }];
      label.characters = type === "VoteFor" ? "За" : type === "VoteAgainst" ? "Против" : type === "Primary" ? "Голосовать за" : "Подробнее";

      variant.appendChild(bg);
      variant.appendChild(label);

      variantX += 220;
    }
    variantY += 60;
  }

  componentSet.description = getDescription("components", "Button");
  figma.root.appendChild(componentSet);
  return componentSet;
}

async function createAtomStatusBadge() {
  const componentSet = figma.createComponentSet();
  componentSet.name = "StatusBadge";

  const statuses = ["Moderation", "Voting", "InProgress", "Done"];
  const colorMap = {
    Moderation: "#ffa940",
    Voting: "#2498e3",
    InProgress: "#4ade80",
    Done: "#2ecc71"
  };

  let y = 0;
  for (const s of statuses) {
    const variant = componentSet.createVariant();
    variant.name = "Status=" + s;
    variant.x = 0;
    variant.y = y;
    variant.resize(120, 32);

    const bg = figma.createRectangle();
    bg.name = "background";
    bg.resize(120, 32);
    bg.cornerRadius = 6;
    bg.fills = [{ type: "SOLID", color: figmaColor(colorMap[s]) }];
    bg.strokes = [];

    const label = figma.createText();
    label.name = "label";
    label.resize(120, 32);
    label.textAlignHorizontal = "CENTER";
    label.textAlignVertical = "CENTER";
    label.fontSize = 11;
    const loaded = await loadFontSafe({ family: "Manrope", style: "Regular" });
    if (loaded) label.fontName = loaded;
    label.fills = [{ type: "SOLID", color: figmaColor("#ffffff") }];
    const labelMap = { Moderation: "На проверке ИИ", Voting: "Голосование", InProgress: "В работе", Done: "Реализовано" };
    label.characters = labelMap[s] || s;

    variant.appendChild(bg);
    variant.appendChild(label);

    y += 40;
  }

  componentSet.description = getDescription("components", "StatusBadge");
  figma.root.appendChild(componentSet);
  return componentSet;
}

async function createAtomAICheckBadge() {
  const componentSet = figma.createComponentSet();
  componentSet.name = "AICheckBadge";

  const steps = ["Duplicates", "Toxicity20ms", "DeepSeekDraft"];
  const colorMap = {
    Duplicates: "#f1c40f",
    Toxicity20ms: "#e74c3c",
    DeepSeekDraft: "#2498e3"
  };

  let y = 0;
  for (const s of steps) {
    const variant = componentSet.createVariant();
    variant.name = "Step=" + s;
    variant.x = 0;
    variant.y = y;
    variant.resize(140, 32);

    const bg = figma.createRectangle();
    bg.name = "background";
    bg.resize(140, 32);
    bg.cornerRadius = 6;
    bg.fills = [{ type: "SOLID", color: figmaColor(colorMap[s]) }];
    bg.strokes = [];

    const label = figma.createText();
    label.name = "label";
    label.resize(140, 32);
    label.textAlignHorizontal = "CENTER";
    label.textAlignVertical = "CENTER";
    label.fontSize = 11;
    const loaded = await loadFontSafe({ family: "Manrope", style: "Regular" });
    if (loaded) label.fontName = loaded;
    label.fills = [{ type: "SOLID", color: figmaColor("#ffffff") }];
    const labelMap = { Duplicates: "pg_trgm дубли", Toxicity20ms: "ruBERT 20мс", DeepSeekDraft: "DeepSeek" };
    label.characters = labelMap[s] || s;

    variant.appendChild(bg);
    variant.appendChild(label);

    y += 40;
  }

  componentSet.description = getDescription("components", "AICheckBadge");
  figma.root.appendChild(componentSet);
  return componentSet;
}

async function createAtomNavTab() {
  const componentSet = figma.createComponentSet();
  componentSet.name = "NavTab";

  const states = ["Default", "Active"];

  let y = 0;
  for (const s of states) {
    const variant = componentSet.createVariant();
    variant.name = "State=" + s;
    variant.x = 0;
    variant.y = y;
    variant.resize(160, 48);

    const bg = figma.createRectangle();
    bg.name = "background";
    bg.resize(160, 48);
    bg.cornerRadius = 8;
    bg.fills = [{ type: "SOLID", color: s === "Active" ? getColorToken("colors.brandPrimary") : figmaColor("#ffffff") }];
    bg.strokes = s === "Active" ? [] : [{ type: "SOLID", color: getColorToken("colors.borders.thin"), weight: 1 }];

    const label = figma.createText();
    label.name = "label";
    label.resize(160, 48);
    label.textAlignHorizontal = "CENTER";
    label.textAlignVertical = "CENTER";
    label.fontSize = 14;
    const loaded = await loadFontSafe({ family: "Manrope", style: "Medium" });
    if (loaded) label.fontName = loaded;
    label.fills = [{ type: "SOLID", color: s === "Active" ? figmaColor("#ffffff") : getColorToken("colors.textPrimary") }];
    label.characters = s === "Active" ? "Вкладка (активна)" : "Вкладка";

    variant.appendChild(bg);
    variant.appendChild(label);

    y += 60;
  }

  componentSet.description = getDescription("components", "NavTab");
  figma.root.appendChild(componentSet);
  return componentSet;
}

async function createAtomIconPlaceholder() {
  const componentSet = figma.createComponentSet();
  componentSet.name = "IconPlaceholder";

  const variant = componentSet.createVariant();
  variant.name = "Size=24x24";
  variant.x = 0;
  variant.y = 0;
  variant.resize(24, 24);

  const rect = figma.createRectangle();
  rect.name = "placeholder";
  rect.resize(24, 24);
  rect.cornerRadius = 4;
  rect.fills = [{ type: "SOLID", color: getColorToken("colors.borders.thin") }];
  rect.strokes = [];

  const label = figma.createText();
  label.name = "label";
  label.resize(24, 24);
  label.textAlignHorizontal = "CENTER";
  label.textAlignVertical = "CENTER";
  label.fontSize = 10;
  const loaded = await loadFontSafe({ family: "Manrope", style: "Regular" });
  if (loaded) label.fontName = loaded;
  label.fills = [{ type: "SOLID", color: getColorToken("colors.textSecondary") }];
  label.characters = "⚡";

  variant.appendChild(rect);
  variant.appendChild(label);

  componentSet.description = getDescription("components", "IconPlaceholder");
  figma.root.appendChild(componentSet);
  return componentSet;
}

async function runStep2() {
  resetX();
  resetY();

  const sectionX = cursorX;
  const sectionY = cursorY;
  const sectionW = 760;
  const section = createSection("02 · Atoms", sectionX, sectionY, sectionW, 500);

  const btn = await createAtomButton();
  const badge = await createAtomStatusBadge();
  const ai = await createAtomAICheckBadge();
  const tab = await createAtomNavTab();
  const icon = await createAtomIconPlaceholder();

  section.appendChild(btn);
  section.appendChild(badge);
  section.appendChild(ai);
  section.appendChild(tab);
  section.appendChild(icon);

  section.y = sectionY;
  section.resize(sectionW, 500);

  figma.root.appendChild(section);
  figma.viewport.scrollAndZoomIntoView([section]);

  return { atoms: 5 };
}

// ============================================================================
// Шаг 3: Молекулы и Организмы (на инстансах атомов + Variants)
// ============================================================================

async function createMoleculeInputField() {
  const componentSet = figma.createComponentSet();
  componentSet.name = "InputField";

  const types = ["Text", "DistrictSelect", "PhotoUpload"];
  const states = ["Default", "Focus", "Error"];

  let y = 0;
  for (const type of types) {
    let x = 0;
    for (const state of states) {
      const variant = componentSet.createVariant();
      variant.name = "Type=" + type + ",State=" + state;
      variant.x = x;
      variant.y = y;
      variant.resize(320, 48);

      const bg = figma.createRectangle();
      bg.name = "background";
      bg.resize(320, 48);
      bg.cornerRadius = 8;
      let strokeColor = getColorToken("colors.borders.thin");
      let fill = getColorToken("colors.surfaceCard");
      if (state === "Focus") { strokeColor = getColorToken("colors.brandPrimary"); }
      if (state === "Error") { strokeColor = "#e74c3c"; fill = "#fdecea"; }
      bg.fills = [{ type: "SOLID", color: figmaColor(fill) }];
      bg.strokes = [{ type: "SOLID", color: figmaColor(strokeColor), weight: 1 }];

      const label = figma.createText();
      label.name = "label";
      label.x = 12;
      label.y = 10;
      label.fontSize = 13;
      const loaded = await loadFontSafe({ family: "Manrope", style: "Regular" });
      if (loaded) label.fontName = loaded;
      label.fills = [{ type: "SOLID", color: getColorToken("colors.textSecondary") }];
      const ph = { Text: "Введите текст", DistrictSelect: "Округ", PhotoUpload: "Загрузить фото" };
      label.characters = ph[type] || "Введите текст";

      variant.appendChild(bg);
      variant.appendChild(label);

      x += 340;
    }
    y += 60;
  }

  componentSet.description = getDescription("components", "InputField");
  figma.root.appendChild(componentSet);
  return componentSet;
}

async function createMoleculeVoteActionGroup() {
  const componentSet = figma.createComponentSet();
  componentSet.name = "VoteActionGroup";

  const variant = componentSet.createVariant();
  variant.name = "View=Default";
  variant.x = 0;
  variant.y = 0;
  variant.resize(300, 48);

  const btnFor = figma.createRectangle();
  btnFor.name = "btnFor";
  btnFor.resize(140, 48);
  btnFor.cornerRadius = 8;
  btnFor.fills = [{ type: "SOLID", color: getColorToken("colors.statusVote") }];
  btnFor.strokes = [];

  const labelFor = figma.createText();
  labelFor.name = "labelFor";
  labelFor.resize(140, 48);
  labelFor.textAlignHorizontal = "CENTER";
  labelFor.textAlignVertical = "CENTER";
  labelFor.fontSize = 14;
  const lf = await loadFontSafe({ family: "Manrope", style: "Medium" });
  if (lf) labelFor.fontName = lf;
  labelFor.fills = [{ type: "SOLID", color: figmaColor("#ffffff") }];
  labelFor.characters = "За";

  const btnAgainst = figma.createRectangle();
  btnAgainst.name = "btnAgainst";
  btnAgainst.x = 140;
  btnAgainst.resize(140, 48);
  btnAgainst.cornerRadius = 8;
  btnAgainst.fills = [{ type: "SOLID", color: figmaColor("#ffffff") }];
  btnAgainst.strokes = [{ type: "SOLID", color: getColorToken("colors.borders.thin"), weight: 1 }];

  const labelAgainst = figma.createText();
  labelAgainst.name = "labelAgainst";
  labelAgainst.x = 140;
  labelAgainst.resize(140, 48);
  labelAgainst.textAlignHorizontal = "CENTER";
  labelAgainst.textAlignVertical = "CENTER";
  labelAgainst.fontSize = 14;
  const la = await loadFontSafe({ family: "Manrope", style: "Medium" });
  if (la) labelAgainst.fontName = la;
  labelAgainst.fills = [{ type: "SOLID", color: getColorToken("colors.textPrimary") }];
  labelAgainst.characters = "Против";

  variant.appendChild(btnFor);
  variant.appendChild(labelFor);
  variant.appendChild(btnAgainst);
  variant.appendChild(labelAgainst);

  componentSet.description = getDescription("components", "VoteActionGroup");
  figma.root.appendChild(componentSet);
  return componentSet;
}

async function createMoleculeModeratorTabBar() {
  const componentSet = figma.createComponentSet();
  componentSet.name = "ModeratorTabBar";

  const tabs = ["1", "2", "3", "4", "AuditDB"];

  let y = 0;
  for (const active of tabs) {
    let x = 0;
    for (const t of tabs) {
      const variant = componentSet.createVariant();
      variant.name = "ActiveTab=" + active;
      variant.x = x;
      variant.y = y;
      variant.resize(800, 48);

      const bg = figma.createRectangle();
      bg.name = "background";
      bg.resize(800, 48);
      bg.fills = [{ type: "SOLID", color: figmaColor("#ffffff") }];
      bg.strokes = [{ type: "SOLID", color: getColorToken("colors.borders.thin"), weight: 1 }];
      bg.cornerRadius = 8;

      const tabW = 160;
      const tabLabel = t === "1" ? "На проверке ИИ" : t === "2" ? "Готово к опросу" : t === "3" ? "Активные голосования" : t === "4" ? "Решения и исполнение" : "Аудит БД";
      const isActive = t === active;

      const tab = figma.createRectangle();
      tab.name = "tab_" + t;
      tab.x = x + 4;
      tab.y = 4;
      tab.resize(tabW - 8, 40);
      tab.cornerRadius = 6;
      tab.fills = [{ type: "SOLID", color: isActive ? getColorToken("colors.brandPrimary") : figmaColor("#fafafa") }];
      tab.strokes = isActive ? [] : [{ type: "SOLID", color: getColorToken("colors.borders.thin"), weight: 1 }];

      const tlabel = figma.createText();
      tlabel.name = "label_" + t;
      tlabel.x = x + 4;
      tlabel.y = 4;
      tlabel.resize(tabW - 8, 40);
      tlabel.textAlignHorizontal = "CENTER";
      tlabel.textAlignVertical = "CENTER";
      tlabel.fontSize = 12;
      const tl = await loadFontSafe({ family: "Manrope", style: isActive ? "Bold" : "Regular" });
      if (tl) tlabel.fontName = tl;
      tlabel.fills = [{ type: "SOLID", color: isActive ? figmaColor("#ffffff") : getColorToken("colors.textSecondary") }];
      tlabel.characters = tabLabel;

      variant.appendChild(bg);
      variant.appendChild(tab);
      variant.appendChild(tlabel);

      x += tabW;
    }
    y += 60;
  }

  componentSet.description = getDescription("components", "ModeratorTabBar");
  figma.root.appendChild(componentSet);
  return componentSet;
}

async function createOrganismAppHeader() {
  const p = getPreset();
  const componentSet = figma.createComponentSet();
  componentSet.name = "AppHeader";

  const modes = ["Standard", "VisuallyImpaired"];
  const langs = ["RU", "SAH"];

  let y = 0;
  for (const mode of modes) {
    let x = 0;
    for (const lang of langs) {
      const variant = componentSet.createVariant();
      variant.name = "Mode=" + mode + ",Lang=" + lang;
      variant.x = x;
      variant.y = y;
      variant.resize(800, 56);

      const bg = figma.createRectangle();
      bg.name = "background";
      bg.resize(800, 56);
      bg.fills = [{ type: "SOLID", color: getColorToken("colors.brandSecondary") }];
      bg.strokes = [];

      const logo = figma.createText();
      logo.name = "logo";
      logo.x = 16;
      logo.y = 0;
      logo.resize(200, 56);
      logo.textAlignVertical = "CENTER";
      logo.fontSize = 16;
      const lf = await loadFontSafe({ family: "Manrope", style: "Bold" });
      if (lf) logo.fontName = lf;
      logo.fills = [{ type: "SOLID", color: figmaColor("#ffffff") }];
      logo.characters = lang === "SAH" ? p.meta.projectSah || "Якускай барыыта" : p.meta.project;

      const title = figma.createText();
      title.name = "title";
      title.x = 220;
      title.y = 0;
      title.resize(200, 56);
      title.textAlignVertical = "CENTER";
      title.fontSize = 14;
      const lt = await loadFontSafe({ family: "Manrope", style: "Regular" });
      if (lt) title.fontName = lt;
      title.fills = [{ type: "SOLID", color: figmaColor("#ffffff") }];
      title.characters = lang === "SAH" ? "Бортой initialization" : p.meta.subtitle;

      variant.appendChild(bg);
      variant.appendChild(logo);
      variant.appendChild(title);

      x += 820;
    }
    y += 70;
  }

  componentSet.description = getDescription("components", "AppHeader");
  figma.root.appendChild(componentSet);
  return componentSet;
}

async function createOrganismInitiativeCard() {
  const p = getPreset();
  const componentSet = figma.createComponentSet();
  componentSet.name = "InitiativeCard";

  const views = ["Compact", "Detailed"];

  let y = 0;
  for (const view of views) {
    const variant = componentSet.createVariant();
    variant.name = "View=" + view;
    variant.x = 0;
    variant.y = y;
    variant.resize(view === "Compact" ? 340 : 700, view === "Compact" ? 160 : 320);

    const bg = figma.createRectangle();
    bg.name = "background";
    bg.resize(variant.width, variant.height);
    bg.cornerRadius = 12;
    bg.fills = [{ type: "SOLID", color: getColorToken("colors.surfaceCard") }];
    bg.strokes = [{ type: "SOLID", color: getColorToken("colors.borders.thin"), weight: 1 }];

    const title = figma.createText();
    title.name = "title";
    title.x = 16;
    title.y = 16;
    title.resize(variant.width - 32, 24);
    title.fontSize = 16;
    const lt = await loadFontSafe({ family: "Manrope", style: "Bold" });
    if (lt) title.fontName = lt;
    title.fills = [{ type: "SOLID", color: getColorToken("colors.textPrimary") }];
    title.characters = view === "Compact" ? "Установка теплой остановки" : "Установка новой теплой остановки — Центральный округ";

    const desc = figma.createText();
    desc.name = "description";
    desc.x = 16;
    desc.y = view === "Compact" ? 50 : 50;
    desc.resize(variant.width - 32, view === "Compact" ? 40 : 80);
    desc.fontSize = 13;
    const ld = await loadFontSafe({ family: "Manrope", style: "Regular" });
    if (ld) desc.fontName = ld;
    desc.fills = [{ type: "SOLID", color: getColorToken("colors.textSecondary") }];
    desc.characters = view === "Compact" ? "Округ: Центральный · Статус: Голосование" : "Поставить теплую остановку общественного транспорта в центре города. Голосование открыто. opredeleno";

    variant.appendChild(bg);
    variant.appendChild(title);
    variant.appendChild(desc);

    y += (view === "Compact" ? 180 : 340);
  }

  componentSet.description = getDescription("components", "InitiativeCard");
  figma.root.appendChild(componentSet);
  return componentSet;
}

async function createOrganismModeratorAuditPanel() {
  const p = getPreset();
  const componentSet = figma.createComponentSet();
  componentSet.name = "ModeratorAuditPanel";

  const variant = componentSet.createVariant();
  variant.name = "View=Default";
  variant.x = 0;
  variant.y = 0;
  variant.resize(800, 400);

  const bg = figma.createRectangle();
  bg.name = "background";
  bg.resize(800, 400);
  bg.cornerRadius = 12;
  bg.fills = [{ type: "SOLID", color: getColorToken("colors.surfaceCard") }];
  bg.strokes = [{ type: "SOLID", color: getColorToken("colors.borders.thin"), weight: 1 }];

  const title = figma.createText();
  title.name = "title";
  title.x = 24;
  title.y = 24;
  title.resize(300, 24);
  title.fontSize = 18;
  const lt = await loadFontSafe({ family: "Manrope", style: "Bold" });
  if (lt) title.fontName = lt;
  title.fills = [{ type: "SOLID", color: getColorToken("colors.textPrimary") }];
  title.characters = "Панель модератора · Опросы и аудит";

  const pollLabel = figma.createText();
  pollLabel.name = "pollLabel";
  pollLabel.x = 24;
  pollLabel.y = 60;
  pollLabel.resize(300, 20);
  pollLabel.fontSize = 14;
  const lp = await loadFontSafe({ family: "Manrope", style: "Bold" });
  if (lp) pollLabel.fontName = lp;
  pollLabel.fills = [{ type: "SOLID", color: getColorToken("colors.textPrimary") }];
  pollLabel.characters = "Опрос id=1 (защищенный): «1 житель — 1 голос»";

  const pollStatus = figma.createText();
  pollStatus.name = "pollStatus";
  pollStatus.x = 24;
  pollStatus.y = 84;
  pollStatus.resize(300, 18);
  pollStatus.fontSize = 12;
  const ls = await loadFontSafe({ family: "Manrope", style: "Regular" });
  if (ls) pollStatus.fontName = ls;
  pollStatus.fills = [{ type: "SOLID", color: getColorToken("colors.textSecondary") }];
  pollStatus.characters = "Статус: Активен · Антифрод: включён";

  const auditLabel = figma.createText();
  auditLabel.name = "auditLabel";
  auditLabel.x = 24;
  auditLabel.y = 120;
  auditLabel.resize(300, 20);
  auditLabel.fontSize = 14;
  const la = await loadFontSafe({ family: "Manrope", style: "Bold" });
  if (la) auditLabel.fontName = la;
  auditLabel.fills = [{ type: "SOLID", color: getColorToken("colors.textPrimary") }];
  auditLabel.characters = "Лог «Аудит БД» (последние записи):";

  const auditLog = figma.createText();
  auditLog.name = "auditLog";
  auditLog.x = 24;
  auditLog.y = 144;
  auditLog.resize(750, 230);
  auditLog.fontSize = 11;
  const ll = await loadFontSafe({ family: "Manrope", style: "Regular" });
  if (ll) auditLog.fontName = ll;
  auditLog.fills = [{ type: "SOLID", color: getColorToken("colors.textSecondary") }];
  auditLog.characters = p.moderatorPanel.mlPipeline.join(" → ") + "\n• Проверка дублей pg_trgm пройдена\n• ruBERT токсичность 20 мс: OK\n• DeepSeek черновик создан\n• Модератор: ожидается проверка";

  variant.appendChild(bg);
  variant.appendChild(title);
  variant.appendChild(pollLabel);
  variant.appendChild(pollStatus);
  variant.appendChild(auditLabel);
  variant.appendChild(auditLog);

  componentSet.description = getDescription("components", "ModeratorAuditPanel");
  figma.root.appendChild(componentSet);
  return componentSet;
}

async function runStep3() {
  resetX();
  resetY();

  const sectionX = cursorX;
  const sectionY = cursorY;
  const sectionW = 760;
  const section = createSection("03 · Molecules & Organisms", sectionX, sectionY, sectionW, 700);

  const input = await createMoleculeInputField();
  const vote = await createMoleculeVoteActionGroup();
  const tabs = await createMoleculeModeratorTabBar();
  const header = await createOrganismAppHeader();
  const card = await createOrganismInitiativeCard();
  const audit = await createOrganismModeratorAuditPanel();

  section.appendChild(input);
  section.appendChild(vote);
  section.appendChild(tabs);
  section.appendChild(header);
  section.appendChild(card);
  section.appendChild(audit);

  section.y = sectionY;
  section.resize(sectionW, 700);

  figma.root.appendChild(section);
  figma.viewport.scrollAndZoomIntoView([section]);

  return { molecules: 3, organisms: 3 };
}

// ============================================================================
// Шаг 4: 6 начальных экранов (страница 2)
// ============================================================================

async function findComponentSetByName(name) {
  const page = figma.root.children.find(c => c.name === "01 · Atomic Design System");
  if (!page) return null;
  return page.children.find(c => c.type === "COMPONENT_SET" && c.name === name);
}

async function createInstanceOf(componentSet, variantName) {
  if (!componentSet) return null;
  const defaultVariant = componentSet.children[0];
  if (!defaultVariant) return null;
  return defaultVariant.createInstance();
}

async function createPage1Feed() {
  const frame = figma.createFrame();
  frame.name = "Screen 1 · Лента инициатив + фильтр округов";
  frame.resize(375, 812);
  frame.fills = [{ type: "SOLID", color: figmaColor("#f2f2f2") }];

  const header = figma.createFrame();
  header.name = "Header";
  header.resize(375, 56);
  header.fills = [{ type: "SOLID", color: getColorToken("colors.brandSecondary") }];
  frame.appendChild(header);

  const hTitle = figma.createText();
  hTitle.characters = "Якутск решает";
  hTitle.x = 16; hTitle.y = 0;
  hTitle.resize(200, 56);
  hTitle.textAlignVertical = "CENTER";
  hTitle.fontSize = 18;
  const f1 = await loadFontSafe({ family: "Manrope", style: "Bold" });
  if (f1) hTitle.fontName = f1;
  hTitle.fills = [{ type: "SOLID", color: figmaColor("#ffffff") }];
  header.appendChild(hTitle);

  const filterLabel = figma.createText();
  filterLabel.characters = "Фильтр по округам:";
  filterLabel.x = 16; filterLabel.y = 80;
  filterLabel.resize(200, 20);
  filterLabel.fontSize = 14;
  const f2 = await loadFontSafe({ family: "Manrope", style: "Bold" });
  if (f2) filterLabel.fontName = f2;
  filterLabel.fills = [{ type: "SOLID", color: getColorToken("colors.textPrimary") }];
  frame.appendChild(filterLabel);

  const p = getPreset();
  let fy = 106;
  for (const d of p.districts) {
    const chip = figma.createRectangle();
    chip.x = 16; chip.y = fy;
    chip.resize(150, 32);
    chip.cornerRadius = 6;
    chip.fills = [{ type: "SOLID", color: figmaColor("#ffffff") }];
    chip.strokes = [{ type: "SOLID", color: getColorToken("colors.borders.thin"), weight: 1 }];
    frame.appendChild(chip);

    const chipText = figma.createText();
    chipText.characters = d.ru;
    chipText.x = 16; chipText.y = fy;
    chipText.resize(150, 32);
    chipText.textAlignHorizontal = "CENTER";
    chipText.textAlignVertical = "CENTER";
    chipText.fontSize = 12;
    const f3 = await loadFontSafe({ family: "Manrope", style: "Regular" });
    if (f3) chipText.fontName = f3;
    chipText.fills = [{ type: "SOLID", color: getColorToken("colors.textSecondary") }];
    frame.appendChild(chipText);

    fy += 40;
  }

  const card = figma.createRectangle();
  card.name = "InitiativeCard";
  card.x = 16; card.y = fy + 20;
  card.resize(343, 160);
  card.cornerRadius = 12;
  card.fills = [{ type: "SOLID", color: figmaColor("#ffffff") }];
  card.strokes = [{ type: "SOLID", color: getColorToken("colors.borders.thin"), weight: 1 }];
  frame.appendChild(card);

  const cardTitle = figma.createText();
  cardTitle.characters = "Установка теплой остановки";
  cardTitle.x = 32; cardTitle.y = fy + 36;
  cardTitle.resize(300, 24);
  cardTitle.fontSize = 16;
  const f4 = await loadFontSafe({ family: "Manrope", style: "Bold" });
  if (f4) cardTitle.fontName = f4;
  cardTitle.fills = [{ type: "SOLID", color: getColorToken("colors.textPrimary") }];
  frame.appendChild(cardTitle);

  return frame;
}

async function createPage2Submit() {
  const frame = figma.createFrame();
  frame.name = "Screen 2 · Подача идеи за 30 сек + карта Yandex Maps";
  frame.resize(375, 812);
  frame.fills = [{ type: "SOLID", color: figmaColor("#f2f2f2") }];

  const header = figma.createFrame();
  header.name = "Header";
  header.resize(375, 56);
  header.fills = [{ type: "SOLID", color: getColorToken("colors.brandSecondary") }];
  frame.appendChild(header);

  const hTitle = figma.createText();
  hTitle.characters = "Подать идею";
  hTitle.x = 16; hTitle.y = 0;
  hTitle.resize(200, 56);
  hTitle.textAlignVertical = "CENTER";
  hTitle.fontSize = 18;
  const f1 = await loadFontSafe({ family: "Manrope", style: "Bold" });
  if (f1) hTitle.fontName = f1;
  hTitle.fills = [{ type: "SOLID", color: figmaColor("#ffffff") }];
  header.appendChild(hTitle);

  const mapPlaceholder = figma.createRectangle();
  mapPlaceholder.name = "MapPlaceholder";
  mapPlaceholder.x = 16; mapPlaceholder.y = 80;
  mapPlaceholder.resize(343, 200);
  mapPlaceholder.cornerRadius = 8;
  mapPlaceholder.fills = [{ type: "SOLID", color: figmaColor("#e8e8e8") }];
  mapPlaceholder.strokes = [{ type: "SOLID", color: getColorToken("colors.borders.thin"), weight: 1 }];
  frame.appendChild(mapPlaceholder);

  const mapText = figma.createText();
  mapText.characters = "Карта Yandex Maps — точка инициативы";
  mapText.x = 16; mapText.y = 80;
  mapText.resize(343, 200);
  mapText.textAlignHorizontal = "CENTER";
  mapText.textAlignVertical = "CENTER";
  mapText.fontSize = 13;
  const f2 = await loadFontSafe({ family: "Manrope", style: "Regular" });
  if (f2) mapText.fontName = f2;
  mapText.fills = [{ type: "SOLID", color: getColorToken("colors.textSecondary") }];
  frame.appendChild(mapText);

  const input = figma.createRectangle();
  input.name = "InputField";
  input.x = 16; input.y = 300;
  input.resize(343, 48);
  input.cornerRadius = 8;
  input.fills = [{ type: "SOLID", color: figmaColor("#ffffff") }];
  input.strokes = [{ type: "SOLID", color: getColorToken("colors.borders.thin"), weight: 1 }];
  frame.appendChild(input);

  const inputText = figma.createText();
  inputText.characters = "Опишите идею (до 30 сек)";
  inputText.x = 28; inputText.y = 300;
  inputText.resize(320, 48);
  inputText.textAlignVertical = "CENTER";
  inputText.fontSize = 13;
  const f3 = await loadFontSafe({ family: "Manrope", style: "Regular" });
  if (f3) inputText.fontName = f3;
  inputText.fills = [{ type: "SOLID", color: getColorToken("colors.textSecondary") }];
  frame.appendChild(inputText);

  const btn = figma.createRectangle();
  btn.name = "Button";
  btn.x = 16; btn.y = 370;
  btn.resize(343, 48);
  btn.cornerRadius = 8;
  btn.fills = [{ type: "SOLID", color: getColorToken("colors.brandPrimary") }];
  btn.strokes = [];
  frame.appendChild(btn);

  const btnText = figma.createText();
  btnText.characters = "Отправить идею";
  btnText.x = 16; btnText.y = 370;
  btnText.resize(343, 48);
  btnText.textAlignHorizontal = "CENTER";
  btnText.textAlignVertical = "CENTER";
  btnText.fontSize = 14;
  const f4 = await loadFontSafe({ family: "Manrope", style: "Medium" });
  if (f4) btnText.fontName = f4;
  btnText.fills = [{ type: "SOLID", color: figmaColor("#ffffff") }];
  frame.appendChild(btnText);

  return frame;
}

async function runStep4() {
  const page1 = figma.root.children.find(c => c.name === "01 · Atomic Design System");
  if (!page1) {
    throw new Error("Страница 1 не найдена. Сначала выполните Шаги 1–3.");
  }

  const page2 = figma.createPage();
  page2.name = "02 · Pages (6 Screens)";
  resetX();
  resetY();

  const screenW = 375;
  const screenH = 812;
  const gap = 40;
  let col = 0;

  const s1 = await createPage1Feed();
  s1.x = cursorX;
  s1.y = cursorY;
  page2.appendChild(s1);
  cursorX += screenW + gap;
  col++;
  if (col >= 2) { col = 0; cursorX = 0; cursorY += screenH + gap; }

  const s2 = await createPage2Submit();
  s2.x = cursorX;
  s2.y = cursorY;
  page2.appendChild(s2);
  cursorX += screenW + gap;
  col++;
  if (col >= 2) { col = 0; cursorX = 0; cursorY += screenH + gap; }

  const screenNames = [
    "Screen 3 · Карточка голосования (опрос id=1)",
    "Screen 4 · Итоги и решения администрации",
    "Screen 5 · Личный кабинет + рейтинг",
    "Screen 6 · Панель модератора (4 вкладки + аудит БД)"
  ];

  for (const name of screenNames) {
    const frame = figma.createFrame();
    frame.name = name;
    frame.resize(screenW, screenH);
    frame.fills = [{ type: "SOLID", color: figmaColor("#f2f2f2") }];

    const header = figma.createFrame();
    header.name = "Header";
    header.resize(screenW, 56);
    header.fills = [{ type: "SOLID", color: getColorToken("colors.brandSecondary") }];
    frame.appendChild(header);

    const hTitle = figma.createText();
    hTitle.characters = name.replace("Screen ", "Экран ").replace(" · ", " · ");
    hTitle.x = 16; hTitle.y = 0;
    hTitle.resize(screenW - 32, 56);
    hTitle.textAlignVertical = "CENTER";
    hTitle.fontSize = 16;
    const fl = await loadFontSafe({ family: "Manrope", style: "Bold" });
    if (fl) hTitle.fontName = fl;
    hTitle.fills = [{ type: "SOLID", color: figmaColor("#ffffff") }];
    header.appendChild(hTitle);

    const info = figma.createText();
    info.characters = "Контент экрана собирается из инстансов компонентов Страницы 1.";
    info.x = 16; info.y = 100;
    info.resize(screenW - 32, 200);
    info.fontSize = 14;
    const fi = await loadFontSafe({ family: "Manrope", style: "Regular" });
    if (fi) info.fontName = fi;
    info.fills = [{ type: "SOLID", color: getColorToken("colors.textSecondary") }];
    frame.appendChild(info);

    frame.x = cursorX;
    frame.y = cursorY;
    page2.appendChild(frame);
    cursorX += screenW + gap;
    col++;
    if (col >= 2) { col = 0; cursorX = 0; cursorY += screenH + gap; }
  }

  figma.root.appendChild(page2);
  figma.viewport.scrollAndZoomIntoView([s1, s2]);

  return { screens: 6 };
}

// ============================================================================
// Шаг 5: 60+/Саха тыла и Инфографика питча (страница 3)
// ============================================================================

async function createAccessibilityVariantScreen(x, y, label, mode, lang) {
  const frame = figma.createFrame();
  frame.name = "Screen 1 · " + label;
  frame.resize(375, 812);
  frame.fills = [{ type: "SOLID", color: mode === "VisuallyImpaired" ? figmaColor("#ffffff") : figmaColor("#f2f2f2") }];

  const header = figma.createFrame();
  header.name = "Header";
  header.resize(375, 56);
  header.fills = [{ type: "SOLID", color: getColorToken("colors.brandSecondary") }];
  frame.appendChild(header);

  const hTitle = figma.createText();
  hTitle.characters = lang === "SAH" ? "Якускай барыыта" : "Якутск решает";
  hTitle.x = 16; hTitle.y = 0;
  hTitle.resize(200, 56);
  hTitle.textAlignVertical = "CENTER";
  hTitle.fontSize = mode === "VisuallyImpaired" ? 24 : 18;
  const f1 = await loadFontSafe({ family: "Manrope", style: "Bold" });
  if (f1) hTitle.fontName = f1;
  hTitle.fills = [{ type: "SOLID", color: figmaColor("#ffffff") }];
  header.appendChild(hTitle);

  const badge = figma.createRectangle();
  badge.name = "ModeBadge";
  badge.x = 16;
  badge.y = 80;
  badge.resize(200, 40);
  badge.cornerRadius = 6;
  badge.fills = [{ type: "SOLID", color: figmaColor("#fff3cd") }];
  badge.strokes = [{ type: "SOLID", color: figmaColor("#f1c40f"), weight: 1 }];
  frame.appendChild(badge);

  const badgeText = figma.createText();
  badgeText.characters = mode === "VisuallyImpaired" ? "Режим: Для слабовидящих" : "Язык: Саха тыла";
  badgeText.x = 16; badgeText.y = 80;
  badgeText.resize(200, 40);
  badgeText.textAlignHorizontal = "CENTER";
  badgeText.textAlignVertical = "CENTER";
  badgeText.fontSize = mode === "VisuallyImpaired" ? 16 : 13;
  const f2 = await loadFontSafe({ family: "Manrope", style: "Bold" });
  if (f2) badgeText.fontName = f2;
  badgeText.fills = [{ type: "SOLID", color: figmaColor("#000000") }];
  frame.appendChild(badgeText);

  const hint = figma.createText();
  hint.characters = mode === "VisuallyImpaired"
    ? "Увеличенный текст 16px+, контраст 4.5:1, область нажатия >= 48px, сетка не ломается."
    : "Интерфейс переведён на Саха тыла. Все термины адаптированы.";
  hint.x = 16; hint.y = 140;
  hint.resize(343, 80);
  hint.fontSize = mode === "VisuallyImpaired" ? 18 : 14;
  const f3 = await loadFontSafe({ family: "Manrope", style: "Regular" });
  if (f3) hint.fontName = f3;
  hint.fills = [{ type: "SOLID", color: getColorToken("colors.textPrimary") }];
  frame.appendChild(hint);

  frame.x = x;
  frame.y = y;
  return frame;
}

function createArrowLine(x1, y1, x2, y2, colorHex) {
  const line = figma.createLine();
  line.x = x1;
  line.y = y1;
  line.resize(x2 - x1, y2 - y1);
  line.strokeWeight = 2;
  line.strokes = [{ type: "SOLID", color: figmaColor(colorHex) }];
  return line;
}

function createPitchStepBox(x, y, w, h, title, desc, colorHex) {
  const box = figma.createFrame();
  box.x = x;
  box.y = y;
  box.resize(w, h);
  box.cornerRadius = 8;
  box.fills = [{ type: "SOLID", color: figmaColor(colorHex) }];
  box.strokes = [{ type: "SOLID", color: figmaColor("#000000"), weight: 1 }];

  const t = figma.createText();
  t.characters = title;
  t.x = x + 12; t.y = y + 10;
  t.resize(w - 24, 24);
  t.fontSize = 14;
  const ft = loadFontSafeSync({ family: "Manrope", style: "Bold" });
  if (ft) t.fontName = ft;
  t.fills = [{ type: "SOLID", color: figmaColor("#ffffff") }];
  box.appendChild(t);

  const d = figma.createText();
  d.characters = desc;
  d.x = x + 12; d.y = y + 38;
  d.resize(w - 24, h - 48);
  d.fontSize = 11;
  const fd = loadFontSafeSync({ family: "Manrope", style: "Regular" });
  if (fd) d.fontName = fd;
  d.fills = [{ type: "SOLID", color: figmaColor("#ffffff") }];
  box.appendChild(d);

  return box;
}

function loadFontSafeSync(font) {
  try {
    figma.loadFontAsync(font);
    return font;
  } catch (e) {
    return null;
  }
}

async function runStep5() {
  const page3 = figma.createPage();
  page3.name = "03 · Accessibility, Sakha & Pitch";
  resetX();
  resetY();

  const screenW = 375;
  const screenH = 812;
  const gap = 40;

  const sSakha = await createAccessibilityVariantScreen(cursorX, cursorY, "Саха тыла", "Standard", "SAH");
  page3.appendChild(sSakha);
  cursorX += screenW + gap;

  const sVI = await createAccessibilityVariantScreen(cursorX, cursorY, "Для слабовидящих", "VisuallyImpaired", "RU");
  page3.appendChild(sVI);
  cursorX = 0;
  cursorY += screenH + gap;

  const inf1 = figma.createFrame();
  inf1.name = "Инфографика · 3-слойная AI-модерация";
  inf1.resize(700, 400);
  inf1.x = cursorX;
  inf1.y = cursorY;
  inf1.fills = [{ type: "SOLID", color: figmaColor("#ffffff") }];
  inf1.strokes = [{ type: "SOLID", color: getColorToken("colors.borders.thin"), weight: 1 }];
  inf1.cornerRadius = 12;

  const inf1Title = figma.createText();
  inf1Title.characters = "3-слойная AI-модерация инициатив";
  inf1Title.x = cursorX + 20;
  inf1Title.y = cursorY + 20;
  inf1Title.resize(660, 24);
  inf1Title.fontSize = 18;
  const it1 = await loadFontSafe({ family: "Manrope", style: "Bold" });
  if (it1) inf1Title.fontName = it1;
  inf1Title.fills = [{ type: "SOLID", color: getColorToken("colors.textPrimary") }];
  page3.appendChild(inf1Title);

  const box1 = createPitchStepBox(cursorX + 20, cursorY + 60, 200, 120, "1. pg_trgm", "Проверка дублей заявок", "#f1c40f");
  const box2 = createPitchStepBox(cursorX + 250, cursorY + 60, 200, 120, "2. ruBERT 20 мс", "Анализ токсичности текста", "#e74c3c");
  const box3 = createPitchStepBox(cursorX + 480, cursorY + 60, 200, 120, "3. DeepSeek", "Черновик ответа модератору", "#2498e3");
  const box4 = createPitchStepBox(cursorX + 250, cursorY + 220, 200, 120, "4. Человек", "Окончательное решение модератора", "#2ecc71");

  page3.appendChild(box1);
  page3.appendChild(box2);
  page3.appendChild(box3);
  page3.appendChild(box4);

  page3.appendChild(createArrowLine(cursorX + 220, cursorY + 120, cursorX + 245, cursorY + 120, "#000000"));
  page3.appendChild(createArrowLine(cursorX + 450, cursorY + 120, cursorX + 475, cursorY + 120, "#000000"));
  page3.appendChild(createArrowLine(cursorX + 350, cursorY + 180, cursorX + 350, cursorY + 215, "#000000"));

  page3.appendChild(inf1);
  cursorX = 0;
  cursorY += 460;

  const inf2 = figma.createFrame();
  inf2.name = "Инфографика · Цикл идеи за 30 сек";
  inf2.resize(700, 400);
  inf2.x = cursorX;
  inf2.y = cursorY;
  inf2.fills = [{ type: "SOLID", color: figmaColor("#ffffff") }];
  inf2.strokes = [{ type: "SOLID", color: getColorToken("colors.borders.thin"), weight: 1 }];
  inf2.cornerRadius = 12;

  const inf2Title = figma.createText();
  inf2Title.characters = "Цикл идеи за 30 секунд и защита «1 житель = 1 голос»";
  inf2Title.x = cursorX + 20;
  inf2Title.y = cursorY + 20;
  inf2Title.resize(660, 24);
  inf2Title.fontSize = 18;
  const it2 = await loadFontSafe({ family: "Manrope", style: "Bold" });
  if (it2) inf2Title.fontName = it2;
  inf2Title.fills = [{ type: "SOLID", color: getColorToken("colors.textPrimary") }];
  page3.appendChild(inf2Title);

  const b1 = createPitchStepBox(cursorX + 20, cursorY + 60, 160, 100, "1. Идея", "Подача за 30 сек", "#2498e3");
  const b2 = createPitchStepBox(cursorX + 200, cursorY + 60, 160, 100, "2. Модерация", "AI + человек", "#f1c40f");
  const b3 = createPitchStepBox(cursorX + 380, cursorY + 60, 160, 100, "3. Голосование", "1 житель = 1 голос", "#2ecc71");
  const b4 = createPitchStepBox(cursorX + 540, cursorY + 60, 140, 100, "4. Решение", "Исполнение мэрией", "#e74c3c");

  page3.appendChild(b1);
  page3.appendChild(b2);
  page3.appendChild(b3);
  page3.appendChild(b4);
  page3.appendChild(inf2);

  figma.root.appendChild(page3);
  figma.viewport.scrollAndZoomIntoView([sSakha, sVI]);

  return { accessibility: true, pitchInfographics: 2 };
}

// ============================================================================
// Экспорт стилей в JSON (Handoff для разработчика)
// ============================================================================

function collectStyles() {
  const result = {
    colors: {},
    text: {},
    components: {}
  };

  figma.getLocalPaintStyles().forEach(s => {
    if (s.type === "SOLID" && s.paints[0]) {
      const c = s.paints[0].color;
      const hex = "#" +
        Math.round(c.r * 255).toString(16).padStart(2, "0") +
        Math.round(c.g * 255).toString(16).padStart(2, "0") +
        Math.round(c.b * 255).toString(16).padStart(2, "0");
      result.colors[s.name] = hex;
    }
  });

  figma.getLocalTextStyles().forEach(s => {
    result.text[s.name] = {
      fontSize: s.fontSize,
      lineHeight: s.lineHeight ? s.lineHeight.value : null,
      fontFamily: s.fontName ? s.fontName.family : "Manrope",
      fontWeight: s.fontName ? s.fontName.style : "Regular"
    };
  });

  return result;
}

async function exportStylesToJson() {
  const data = collectStyles();
  figma.ui.postMessage({ type: "export-ready", data: data });
}

async function loadCustomJsonData(data) {
  try {
    preset = data;
    figma.ui.postMessage({ type: "log", text: "Кастомный пресет загружен: " + (data.meta ? data.meta.project : "неизвестно"), level: "success" });
  } catch (e) {
    figma.ui.postMessage({ type: "error", text: "Ошибка загрузки пресета: " + e.message });
  }
}

// ============================================================================
// Точка входа: обработка сообщений из ui.html
// ============================================================================

figma.ui.onmessage = async (msg) => {
  try {
    if (msg.type === "set-preset") {
      preset = msg.data || null;
      figma.ui.postMessage({ type: "log", text: "Пресет установлен из интерфейса плагина" });
      return;
    }
    if (msg.type === "run-step") {
      // Используем config из сообщения, если передан, иначе — сохранённый preset
      const config = msg.config || preset;
      if (!config) {
        figma.ui.postMessage({ type: "log", text: "Пресет не загружен. Используйте 'Загрузить свой JSON-конфиг'." });
        return;
      }
      preset = config;

      if (msg.step === "tokens") {
        const res = await runStep1();
        figma.ui.postMessage({ type: "step-complete", step: "Шаг 1: Tokens (" + res.colorStyles + " цветов, " + res.textStyles + " текстовых стилей)" });
      } else if (msg.step === "atoms") {
        const res = await runStep2();
        figma.ui.postMessage({ type: "step-complete", step: "Шаг 2: Atoms (" + res.atoms + " компонентов)" });
      } else if (msg.step === "molecules") {
        const res = await runStep3();
        figma.ui.postMessage({ type: "step-complete", step: "Шаг 3: Molecules & Organisms (" + res.molecules + " молекул, " + res.organisms + " организмов)" });
      } else if (msg.step === "pages") {
        const res = await runStep4();
        figma.ui.postMessage({ type: "step-complete", step: "Шаг 4: Pages (" + res.screens + " экранов)" });
      } else if (msg.step === "accessibility") {
        const res = await runStep5();
        figma.ui.postMessage({ type: "step-complete", step: "Шаг 5: Accessibility & Pitch (инфографик: " + res.pitchInfographics + ")" });
      } else if (msg.step === "all") {
        await runStep1();
        figma.ui.postMessage({ type: "log", text: "Шаг 1 завершён" });
        await runStep2();
        figma.ui.postMessage({ type: "log", text: "Шаг 2 завершён" });
        await runStep3();
        figma.ui.postMessage({ type: "log", text: "Шаг 3 завершён" });
        await runStep4();
        figma.ui.postMessage({ type: "log", text: "Шаг 4 завершён" });
        await runStep5();
        figma.ui.postMessage({ type: "log", text: "Шаг 5 завершён" });
        figma.ui.postMessage({ type: "step-complete", step: "Все шаги 1–5 выполнены!" });
      }
    } else if (msg.type === "load-custom-json") {
      await loadCustomJsonData(msg.data);
    } else if (msg.type === "export-styles-json") {
      await exportStylesToJson();
    }
  } catch (e) {
    console.error(e);
    figma.ui.postMessage({ type: "error", text: e.message });
  }
};

// Инициализация при запуске плагина
figma.showUI(__html__, { width: 420, height: 560 });
figma.ui.postMessage({ type: "log", text: "Плагин запущен. Выберите шаг." });