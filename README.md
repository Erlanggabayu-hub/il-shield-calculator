# Impermanent Loss & Yield Calculator

A stateless, frontend-only Web3 tool that simulates and visualizes impermanent loss for AMM liquidity pool positions. No wallet connection required.

## Features

- **Token Price Inputs** — Set initial and final prices for both tokens in a 50/50 liquidity pair
- **Interactive Sliders** — Quickly adjust final prices and see results update in real time
- **IL Calculation Engine** — Client-side math using the standard constant-product AMM formula
- **Dual Chart Views** — Toggle between the IL percentage curve and LP vs HODL value comparison
- **Educational Context** — Built-in explanations of impermanent loss mechanics

## Tech Stack

- React + TypeScript (Vite)
- Tailwind CSS (CDN)
- Recharts
- Lucide React Icons

## Project Structure

```
├── index.html
├── package.json
├── vite.config.js
├── tsconfig.json
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── vite-env.d.ts
    ├── lib/
    │   └── impermanentLoss.ts
    └── components/
        ├── Calculator.tsx
        └── ui/
            ├── Button.tsx
            ├── Card.tsx
            ├── Input.tsx
            └── Slider.tsx
```