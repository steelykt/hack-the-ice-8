# 🚀 Figma Quickstart & AI Generation Guide

> Чек-лист быстрого развертывания макетов и генерации интерфейсов для хакатона HACK-the-ICE 8.0.

---

## 1. Чек-лист стартовых фреймов в Figma

Создайте в Figma новый файл и зафиксируйте 3 ключевых артборда (Desktop 1440px / Mobile 390px):

1. **Экран №1: Карта / Главный экран + Bottom Sheet**
   - Интерактивная карта (или заглушка с сателлитами).
   - Выезжающая нижняя шторка (Bottom Sheet) с основными действиями и поиском.
   - Плашка быстрого статуса / фильтров с скруглениями по токенам (`borderRadius.card`).

2. **Экран №2: AI-Помощник / Интерактивный диалог**
   - Блок диалога с AI-ассистентом.
   - Быстрые подсказки-чипсы (Chips) для отправки готовых запросов.
   - Состояния ввода сообщения (Default, Typing, Success).

3. **Экран №3: Дашборд статусов и метрик**
   - Bento Grid карточки с ключевыми показателями.
   - Список активных заявок / поездок / обращений с цветными бейджами статусов.

---

## 2. Промпт для плагинов AI (UX Pilot / Text to Design)

Скопируйте этот текст в плагин генерации экранов в Figma, предварительно выбрав нужный файл токенов:

```text
Prompt for UX Pilot / AI Generator:
Modern mobile & desktop UI screen for a hackathon MVP, designed in "Tactile Clean UI" style (80/20 balance: clean utility with subtle frosted glass, 1px crisp borders, Manrope font, and generous 8px grid spacing). Include interactive card modules (Bento Grid), accessible contrast (WCAG AA), and clear Call-to-Action buttons.
```
