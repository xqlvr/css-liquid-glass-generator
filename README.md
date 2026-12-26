# CSS Liquid Glass Generator

![License](https://img.shields.io/badge/License-MIT-blue.svg)
![HTML5](https://img.shields.io/badge/HTML5-Semantic-E34F26?logo=html5&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-Play_CDN-38B2AC?logo=tailwindcss&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla_ES6-F7DF1E?logo=javascript&logoColor=black)
![Responsive](https://img.shields.io/badge/Responsive-360px%2B-0aac23)
![Offline Ready](https://img.shields.io/badge/Mode-Offline_%2F_file%3A%2F%2F-0f766e)

> **English:** A floating workspace studio for crafting modern CSS liquid glassmorphism surfaces with angled specular rim lighting, saturation control, interactive draggable preview, WCAG contrast estimation, and instant CSS/Tailwind export.
>
> **Bahasa Indonesia:** Studio floating workspace untuk merancang efek kaca cair CSS (liquid glassmorphism) dengan pencahayaan specular miring, kontrol saturasi, pratinjau kartu yang dapat digeser, estimasi kontras WCAG, dan ekspor CSS/Tailwind instan.

---

## Preview / Showcase

- **Floating Workspace Stage**: Full-viewport mesh backdrop stage (`Aurora`, `Teal Botanical`, `Coral Prism`, `Studio Grid`) with a draggable glass card and floating translucent inspector docks.
- **Studio Teal & Light/Dark Support**: Persistent theme toggle, `Space Mono` CSS readout, and zero-build `file://` execution.

## Features / Fitur Utama

### English
- **Optics & Material Sliders**: Tune backdrop blur, color saturation, tint opacity, corner radius, specular rim intensity, light angle, elevation shadow, ink color, and surface grain.
- **Draggable Preview & Scene Switcher**: Drag the glass card with mouse, touch, or arrow keys over 4 curated atmospheric backdrops.
- **CSS & Tailwind Output + WCAG Meter**: Switch between clean CSS and Tailwind utility syntax with 1-click copy and live contrast ratio estimation.
- **Optical Balance Chart & Exports**: Interactive Chart.js bar visualization (plus accessible Table View), custom recipe bookmarking, CSV (UTF-8 BOM), JSON Import/Export, print-ready PDF (`@media print`), and Web Audio SFX.

### Bahasa Indonesia
- **Kontrol Optik & Material**: Atur backdrop blur, saturasi warna, opasitas tint, radius sudut, intensitas rim specular, sudut cahaya, bayangan elevasi, warna teks, dan grain permukaan.
- **Pratinjau Draggable & Pilihan Latar**: Geser kartu kaca dengan mouse, sentuhan, atau tombol panah di atas 4 latar atmosferik.
- **Output CSS & Tailwind + Meter WCAG**: Beralih antara CSS standar dan utilitas Tailwind dengan salin 1-klik serta estimasi rasio kontras.
- **Grafik Keseimbangan Optik & Ekspor**: Grafik batang Chart.js (plus Table View aksesibel), simpan resep kustom, ekspor CSV (UTF-8 BOM), Import/Export JSON, cetak PDF (`@media print`), dan efek suara Web Audio.

## How to Use / Cara Pakai

1. Double-click `index.html` to run directly in any browser (`file://`).
2. Pick a curated recipe (`Liquid Frost`, `Obsidian Tint`, `Aqua Prism`, `Warm Mica`), drag the card across scenes, and copy the generated CSS or Tailwind snippet.

## Tech Stack

- Semantic HTML5, Custom CSS Semantic Tokens (`styles.css`), Vanilla JavaScript (`app.js`)
- Tailwind CSS Play CDN, Lucide Icons (`0.475.0`), Chart.js (`4.4.3`), Web Audio API

## Project Structure

```text
css-liquid-glass-generator/
├── index.html      # Floating workspace layout & inspector docks
├── styles.css      # Studio teal Light/Dark tokens, backdrops & print rules
├── app.js          # Optics calculator, draggable stage, chart & exporters
├── README.md       # Bilingual documentation (EN & ID)
└── .gitignore      # Standard ignore rules
```
