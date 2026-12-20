# Arquitectura verificada (referencia inicial)
Sitio estático HTML/CSS/JS en raíz y assets; no framework de compilación ni manifiesto npm en el árbol inicial. Cloudflare sirve el sitio; Supabase contiene la lógica transaccional y la autenticación. GitHub es el origen de código.
```mermaid
flowchart TD
  G[GitHub main] --> CF[Cloudflare · sitio estático]
  CF --> WEB[Catálogo y guías]
  CF --> ADM[Panel admin-reservas]
  WEB --> RES[create-reservation / saona-availability]
  WEB --> PAY[paypal-live / sandbox-checkout]
  PAY --> PP[PayPal]
  RES --> DB[(Supabase Postgres)]
  PAY --> DB
  DB --> NOT[beditours-dispatch / booking-notices]
  NOT --> EM[Resend]
  NOT --> TG[Telegram]
  TG --> BOT[beditours-operations]
  BOT --> DB
  ADM --> CC[Centro de Control · RPC admin]
  BOT --> CC
  CC --> DB
  ADM --> DB
  CR[Supabase Cron existente] --> AI[growth-cycle / SEO]
  CR --> SO[social-cycle]
  CR --> NOT
  AI --> DB
  SO --> DB
  SO --> META[Meta / TikTok asistido]
  G --> DC[DEV CORE · memoria y scripts]
  DC --> SNAP[Snapshot privado]
  SNAP --> ADM
  SNAP --> BOT
```
La lista exacta de rutas, tablas y funciones está en PROJECT_MAP.json, DATABASE_MAP.json e INTEGRATIONS.json. Los documentos preexistentes en supabase/ y .github/beditours-notifications/ conservan procedimientos detallados. No hay un segundo cron de DEV CORE.
