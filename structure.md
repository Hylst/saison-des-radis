# Structure de La Saison des Radis

```text
saison-des-radis-game-development/
├── e2e/saison-des-radis.spec.ts     # tests Playwright (boucle, sauvegarde, 320 px)
├── public/
│   ├── apple-touch-icon.png         # icône Apple 180 x 180
│   ├── favicon.png                  # favicon 32 x 32
│   ├── icon.webp                    # icône menu 128 x 128
│   └── og-image.png                 # image Open Graph 1200 x 630
├── src/
│   ├── App.tsx                      # écrans, potager et sauvegarde
│   ├── components/CropIcon.tsx      # icônes SVG des cinq légumes
│   ├── game/
│   │   ├── audio.ts                 # sons synthétisés en Web Audio
│   │   ├── garden.ts                # règles du potager, météo et récoltes
│   │   ├── garden.test.ts           # tests Vitest du potager
│   │   ├── save.ts                  # sauvegarde locale versionnée
│   │   └── save.test.ts             # tests Vitest de la sauvegarde
│   ├── game.css                     # styles du menu et du potager
│   ├── index.css                    # import Tailwind
│   └── main.tsx                     # point d'entrée
├── index.html                       # SEO complet et icônes
├── package.json
├── playwright.config.ts
├── vite.config.ts
└── vitest.config.mts
```
