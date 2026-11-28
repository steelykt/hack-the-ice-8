#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
optimize_images.py — Скрипт оптимизации и сжатия ассетов интерфейса.
Берет исходные файлы из assets/raw/ и сохраняет оптимизированные WebP/PNG в assets/optimized/.
Безопасно проверяет наличие библиотеки Pillow (PIL).
"""

import os
import sys

def check_pillow():
    try:
        from PIL import Image
        return Image
    except ImportError:
        print("\n[Внимание] Библиотека 'Pillow' не установлена в текущем Python окружении.", file=sys.stderr)
        print("Для запуска компрессии изображений установите её командой:", file=sys.stderr)
        print("    pip install Pillow\n", file=sys.stderr)
        return None

def optimize_images():
    Image = check_pillow()
    if Image is None:
        print("Пропуск оптимизации: Pillow не обнаружен. Скрипт завершил работу без ошибок.")
        return

    script_dir = os.path.dirname(os.path.abspath(__file__))
    root_dir = os.path.abspath(os.path.join(script_dir, ".."))
    raw_dir = os.path.join(root_dir, "assets", "raw")
    opt_dir = os.path.join(root_dir, "assets", "optimized")

    os.makedirs(raw_dir, exist_ok=True)
    os.makedirs(opt_dir, exist_ok=True)

    supported_exts = {".png", ".jpg", ".jpeg", ".webp"}
    raw_files = [f for f in os.listdir(raw_dir) if os.path.splitext(f.lower())[1] in supported_exts]

    if not raw_files:
        print(f"В папке {raw_dir} нет изображений для обработки.")
        print(f"Поместите исходные PNG/JPG файлы в {raw_dir} и перезапустите скрипт.")
        return

    print(f"Найдено {len(raw_files)} файлов в {raw_dir}. Начинаем оптимизацию...")

    for file_name in raw_files:
        src_path = os.path.join(raw_dir, file_name)
        base_name, _ = os.path.splitext(file_name)
        dest_path = os.path.join(opt_dir, f"{base_name}.webp")

        try:
            with Image.open(src_path) as img:
                orig_size = os.path.getsize(src_path)
                # Конвертация в RGB при необходимости (для сохранения в WebP без искажений)
                if img.mode in ("RGBA", "LA") or (img.mode == "P" and "transparency" in img.info):
                    img.save(dest_path, "WEBP", quality=85, method=6)
                else:
                    img_rgb = img.convert("RGB")
                    img_rgb.save(dest_path, "WEBP", quality=85, method=6)

                opt_size = os.path.getsize(dest_path)
                savings = (1 - (opt_size / orig_size)) * 100 if orig_size > 0 else 0
                print(f"✓ {file_name} -> {base_name}.webp ({orig_size // 1024} KB -> {opt_size // 1024} KB, -{savings:.1f}%)")
        except Exception as e:
            print(f"✗ Ошибка при обработке {file_name}: {e}", file=sys.stderr)

    print(f"Готово! Оптимизированные файлы сохранены в: {opt_dir}")

if __name__ == "__main__":
    optimize_images()
