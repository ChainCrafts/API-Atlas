# 🗺️ API Atlas

> **Interactive Client-Side OpenAPI & Swagger Specification Visualizer**

API Atlas is a sleek, developer-tool Web Application built with **React**, **TypeScript**, **Vite**, and **React Flow**. It transforms complex OpenAPI 3.x and Swagger 2.0 specifications into interactive, top-down visual node diagrams. Explore API routes, controller tags, parameters, request bodies, response status codes, and security requirements instantly—**100% in your browser**.

---

## ✨ Key Features

- **⚡ Client-Side Parser**: Accepts OpenAPI 3.x and Swagger 2.0 documents in JSON format defensively with automatic fallbacks for missing optional fields and untagged routes.
- **🎨 Interactive React Flow Graph**: Custom node hierarchy featuring Root Node, Controller Nodes, and Endpoint Nodes with conventional HTTP method color coding (GET, POST, PUT, DELETE, PATCH).
- **🔍 Multi-Property Search & Live Filtering**: Search routes, summaries, descriptions, operation IDs, or tags. Filter by HTTP method, controller tag, or toggle deprecated routes only.
- **📊 Real-Time Statistics Bar**: Live counts for total endpoints, active controllers, GET/POST breakdown, and deprecated routes, with a clear subset indicator when filters are active.
- **🔍 Endpoint Inspector Drawer**: Click any endpoint node to inspect grouped parameters (path, query, header, cookie), request bodies, response schemas, and copy routes with 1-click clipboard actions.
- **💾 LocalStorage Persistence**: Automatically persists valid raw specifications in `localStorage` and restores state seamlessly on page refresh.
- **🔒 100% Private**: All specification parsing and graph generation occur entirely within your browser. Zero server data transmission.

---

## 🛠️ Tech Stack

- **Core**: React 19, TypeScript, Vite
- **Graph Engine**: `@xyflow/react` (React Flow v12)
- **Styling**: Vanilla CSS with Dark Navy/Slate Developer Tool Theme & CSS Variable Design System
- **Icons**: `lucide-react`
- **Testing**: Vitest (`npx vitest run`)
- **Linting**: Oxlint (`npx oxlint`)

---

## 📁 Project Architecture

```
G:/Projects/API Atlas/
├── public/
├── src/
│   ├── components/
│   │   ├── common/        # Button, Badge components
│   │   ├── drawer/        # DetailDrawer component & CSS
│   │   ├── layout/        # AppShell, Header, StatsBar, Toolbar
│   │   ├── modals/        # PasteJsonModal, AboutModal
│   │   ├── nodes/         # ApiRootNode, ApiControllerNode, ApiEndpointNode, MethodLegend
│   │   └── workspace/     # WorkspaceCanvas, EmptyState, ParsedSpecSummary
│   ├── data/              # Realistic 12+ endpoint E-commerce demo specification
│   ├── styles/            # Dark Navy developer theme CSS design tokens & reset
│   ├── types/             # Normalized API specification & graph data contracts
│   ├── utils/             # openApiParser, graphBuilder, filterUtils
│   │   └── __tests__/     # Vitest unit test suites
│   ├── App.tsx
│   └── main.tsx
├── package.json
├── tsconfig.json
├── vercel.json            # Vercel SPA routing configuration
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher

### Installation & Local Run

```bash
# 1. Clone or navigate to directory
cd "G:\Projects\API Atlas"

# 2. Install dependencies
npm install

# 3. Start development server (Port 3000)
npm run dev

# 4. Run automated test suite
npm test

# 5. Type-check TypeScript code
npx tsc --noEmit

# 6. Build production bundle
npm run build
```

---

## 🔒 Privacy & Data Processing

API Atlas is built as a **privacy-first, client-side application**. 
- No specification data, route paths, headers, or API tokens leave your device.
- All JSON parsing, validation, normalized graph generation, and filter computations execute inside the local browser JavaScript engine.

---

## 💼 Portfolio & CV Project Description

> **API Atlas — Interactive OpenAPI Dependency Map Visualizer**  
> *React, TypeScript, Vite, React Flow, Vitest, Vanilla CSS*  
> Developed a high-performance developer tool that parses OpenAPI 3.x & Swagger 2.0 specifications into interactive, top-down visual graph maps. Implemented a defensive client-side parser, custom React Flow node components (Root, Controller, Endpoint), real-time multi-property search/filtering, live subset statistics, and an accessible endpoint inspection drawer with 1-click clipboard actions. Unit tested with Vitest (20 tests passed, 100% type-safe, sub-second production builds).

---

## 🌐 Vercel Deployment

API Atlas is fully configured for zero-setup deployment on **Vercel**.

```bash
# Deploy to Vercel via CLI
npx vercel
```

### Build & Project Settings:
- **Framework Preset**: Vite
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Install Command**: `npm install`

---

## 🔮 Future Enhancements

- **Reliable Canvas Export**: High-resolution PNG/SVG graph export via canvas rasterization.
- **JSON Schema Visualizer**: Nested interactive tree visualization for complex request & response JSON schema objects.
- **Diff Spec Comparison**: Side-by-side spec comparison highlighting added, modified, or removed API routes across versions.
