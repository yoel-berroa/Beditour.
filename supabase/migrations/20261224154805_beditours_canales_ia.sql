-- Registro de las migraciones ya aplicadas en producción (20261224154330 y 20261224154805): más asistentes de IA en «¿Cómo nos encontraste?».
alter table public.beditour_reservations drop constraint if exists beditour_found_via;
alter table public.beditour_reservations add constraint beditour_found_via check (found_via in ('facebook','instagram','tiktok','friend','google','maps','chatgpt','claude','perplexity','gemini','copilot','grok','metaai','other'));
