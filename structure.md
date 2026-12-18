# Structure de La Saison des Radis

```text
saison-des-radis-game-development/
├── e2e/
│   ├── saison-des-radis.spec.ts     # tests Playwright (boucle, sauvegarde, 320 px)
│   └── serve.mjs                    # serveur statique sous /saison-des-radis/
├── public/
│   ├── apple-touch-icon.png         # icône Apple 180 x 180
│   ├── favicon.png                  # favicon 32 x 32
│   ├── icon.webp                    # icône menu 128 x 128
│   ├── images/
│   │   ├── menu-potager.webp        # illustration du menu générée en local
│   │   └── recettes/                # huit illustrations de recettes (WebP)
│   └── og-image.png                 # image Open Graph 1200 x 630
├── src/
│   ├── App.tsx                      # écrans, potager et sauvegarde
│   ├── components/
│   │   ├── CropIcon.tsx             # icônes SVG des huit légumes
│   │   └── Modal.tsx                # modale accessible (focus, Échap)
│   ├── game/
│   │   ├── audio.ts                 # sons et musique synthétisés en Web Audio
│   │   ├── garden.ts                # règles du potager, météo et récoltes
│   │   ├── garden.test.ts           # tests Vitest du potager
│   │   ├── music.ts                 # séquenceur de la musique d'ambiance
│   │   ├── music.test.ts            # tests Vitest de la musique
│   │   ├── save.ts                  # sauvegarde locale versionnée
│   │   ├── save.test.ts             # tests Vitest de la sauvegarde
│   │   ├── version.ts               # version affichée, alignée sur package.json
│   │   └── version.test.ts          # test de cohérence de version
│   ├── game.css                     # styles du menu et du potager
│   ├── index.css                    # import Tailwind
│   └── main.tsx                     # point d'entrée
├── index.html                       # SEO complet et icônes
├── package.json
├── playwright.config.ts
├── vite.config.ts
└── vitest.config.mts
```
