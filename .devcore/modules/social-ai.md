# BEDITOURS SOCIAL AI 1.0
**Responsabilidad:** Biblioteca, editorial, contenido propio, conexiones, control de publicaciones
**Estado:** Modo autónomo persistido; creación original y seis QA privados comprobados; publicación pública todavía por verificar; 2026-12-20T04:47:33-04:00.
**Archivos:** social.js, social.css, supabase/functions/social-cycle, supabase/migrations/20261220033200_beditours_social_ai_core.sql, supabase/migrations/20261220043800_beditours_social_editorial_creative_engine.sql, supabase/migrations/20261220044648_beditours_social_recurring_private_qa.sql.
**Funciones/componentes:** createNext, privateTests, publishDue, makeGraphic, makeReel.
**Dependencias:** telegram, infrastructure, ai-core; APIs: Meta Graph API, Supabase Storage, Telegram, TikTok asistido.
**Configuración/automatización:** beditours-social 17 * * * *; rutas: /admin-reservas#social.
**Tablas:** bt_social.audit, bt_social.config, bt_social.connections, bt_social.creative_jobs, bt_social.delivery_claims, bt_social.drafts, bt_social.editorial_config, bt_social.editorial_topics, bt_social.media, bt_social.metrics, bt_social.post_attribution, bt_social.post_metrics, bt_social.research_snapshots, bt_social.runs, bt_social.telegram_intents.
**Pruebas disponibles:** tests/social.mjs, tests/social-telegram.mjs, tests/social-delivery.mjs, tests/social-creative.mjs (resultados en TEST_STATUS.json).
**Pendientes / problemas:** OP-04
**Documentación existente:** supabase/SOCIAL.md; no duplicar procedimientos. Consultar DECISIONS.md solo si corresponde.
