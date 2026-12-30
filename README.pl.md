# Logiclet

[English](README.md) | **Polski**

Codzienna łamigłówka logiczna: nonogram 10×10 albo labirynt z trzema kluczami. Ziarnem jest data, więc wszyscy dostają tę samą planszę bez serwera. Interfejs po polsku i angielsku.

## Funkcje

- każdy nonogram da się rozwiązać samą logiką; każdy labirynt ma pułapkę na zachłanną trasę
- wyniki, seria i niedokończona plansza zostają w przeglądarce; aplikacja działa offline
- plansze z archiwum to trening i nie zmieniają serii

Zobacz [plan](docs/PLAN.md) i [prototyp wyglądu](prototype/README.md).

## Instalacja

Wymaga Node.js 24.

```bash
git clone https://github.com/jynq/jyn-logiclet.git
cd jyn-logiclet
npm install
npm run dev
```

## Testy i build

```bash
npm run lint
npm test
npm run build
```
