# opensig Web Application

Interface utilisateur web pour la plateforme opensig, construite avec Next.js 15.

## Stack technique

- **Framework**: Next.js 15 (App Router)
- **UI**: React 19 + TypeScript
- **Styling**: Tailwind CSS 4 + shadcn/ui
- **Cartographie**: MapLibre GL JS
- **State Management**: Zustand
- **Data Fetching**: TanStack Query

## Développement

```bash
npm run dev
```

Ouvrez [http://localhost:3000](http://localhost:3000)

## Structure

```
src/
├── app/                 # Pages (App Router)
│   ├── raw/            # Gestion datasets RAW
│   ├── map/            # Définitions MAP
│   ├── view/           # Visualisations VIEW
│   └── layout.tsx      # Layout principal
├── components/         # Composants React
│   ├── ui/            # Composants shadcn/ui
│   ├── map-viewer.tsx # Composant carte MapLibre
│   └── header.tsx     # En-tête navigation
└── lib/               # Utilitaires
    ├── store.ts       # Store Zustand
    └── utils.ts       # Helpers
```

## Architecture

L'application respecte la séparation stricte **RAW → MAP → VIEW** :

- **RAW** : Import et gestion des données géospatiales sources
- **MAP** : Définition de transformations cartographiques logiques
- **VIEW** : Visualisation et interaction avec styles personnalisés

Chaque niveau opère uniquement sur ses données et consomme le niveau précédent sans le modifier.

## Scripts

- `npm run dev` - Serveur de développement
- `npm run build` - Build de production
- `npm run start` - Serveur de production
- `npm run lint` - Linting ESLint
- `npm run format` - Formatage avec Prettier
