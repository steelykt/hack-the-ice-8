# 🔮 Шаблоны визуальных промптов для генерации ассетов

Коллекция проверенных системных промптов для создания UI-графики, иконок и элементов интерфейса в едином стиле **Tactile Clean UI**.

---

## 1. 3D-иконки для интерфейсов (Midjourney v6 / Flux.1)

### Базовый стиль: Matte Clay & Frosted Glass
Используется для иллюстраций фичей в Bento-карточках, пустых состояний (Empty States) и акцентных плашек.

```text
Prompt:
[OBJECT/METAPHOR, e.g., floating padlock with a glowing keyhole / isometric layered calendar card / origami paper airplane], 3D tactile icon, modern minimalist UI asset, frosted glass elements, smooth matte porcelain ceramic material, translucent colored resin accents, pastel studio lighting, soft diffused drop shadow, orthographic front perspective, 8k render, Octane render style, clean isolated on neutral solid background --no realistic photo, complex background, text, watermark, noise --v 6.0 --stylize 120
```

### Примеры объектов:
- **Безопасность/Ключ:** `a minimalist 3D security shield with a glowing cyan tick, frosted glass edge, matte white ceramic base, soft ambient occlusion, isolated background`.
- **Аналитика/Дашборд:** `isometric 3D rising bento bar chart with translucent glass pillars, soft rounded edges, lavender and mint green tones, clean UI render`.
- **Психология/Дыхание:** `3D abstract sphere expanding into gentle calming ripple waves, frosted translucent glass, lavender and soft jade ceramic gradient, zen tranquility feeling, clean UI illustration`.

---

## 2. Векторные SVG-иллюстрации (Recraft AI)

Подходит для Recraft AI в режимах `Vector Illustration` или `Icon Clean`.

```text
Prompt (Recraft AI):
Minimalist clean vector illustration of [TOPIC/ACTION], tactile clean UI aesthetic, consistent 1.5px stroke weight, duotone color scheme with soft sage green and deep slate navy, rounded joins and caps, modern geometric shapes, ample negative space, scalable vector graphics, no gradients, clean anchor points.
```

### Пресеты стилей для Recraft:
- **Style:** Vector Art / Line Color
- **Palette:** `Primary: #2C3E50`, `Accent: #4E878C`, `Background: Transparent`
- **Keywords:** `clean contours`, `flat design 2.0`, `accessible contrast`, `pixel-crisp vectors`.

---

## 3. Элементы 2D Game UI & Интерактивных Виджетов

Для игровых дашбордов, геймификации обучения и интерактивных тренажеров.

```text
Prompt:
2D flat game UI component, [BUTTON/DIALOG/INVENTORY SLOT], tactile casual game design, rounded rectangle with 1px crisp outline, subtle inner bevel highlight, satin finish surface, juicy responsive tactile feel, clean typography placeholder, SVG asset style, sprite sheet friendly, isolated on dark neutral background --no skeuomorphic realism, excessive grunge, clutter
```

### Чек-лист проверки генераций:
- [ ] Четкий контур без размытых пикселей по краям.
- [ ] Однородный источник света (сверху-слева под углом 45°).
- [ ] Прозрачный или легко отделяемый монохромный фон.
- [ ] Соответствие цветовой гамме дизайн-системы DS Core v1.0.
