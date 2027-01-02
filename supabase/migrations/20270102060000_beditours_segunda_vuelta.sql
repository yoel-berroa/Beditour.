-- Cada vez que vuelve una excursión, preguntas nuevas (propietario, 2-ene-2027). Aquí, la portada y la descripción del carrusel;
-- las historias y las otras cuatro fotos, scripts/social/vueltas.py; el video, guiones.rotacion. Fuente: scripts/social/vuelta2.json.
create table if not exists bt_social.textos_vuelta(tema text not null references bt_social.editorial_topics(code),vuelta integer not null,idioma text not null check(idioma in('es','en')),textos jsonb not null,primary key(tema,vuelta,idioma));
alter table bt_social.textos_vuelta enable row level security;
revoke all on bt_social.textos_vuelta from public,anon,authenticated;
insert into bt_social.textos_vuelta values
('zipline',1,'es','{"title": "¿Primera vez en zip line?", "tips": ["Desliza y te respondo"], "caption": "¿Primera vez en zip line? 🌿 Aquí tienes lo que todos preguntan: cuánto dura, qué llevar, dónde se queda el celular y qué incluye."}'::jsonb),
('saona',1,'en','{"title": "Going to Saona?", "tips": ["Swipe for the answers"], "caption": "Going to Saona Island? 🌴 Quick answers: what to bring, how long it takes, which boat you ride and what you eat."}'::jsonb),
('buggy',1,'es','{"title": "¿Qué saber antes del buggy?", "tips": ["Desliza y te respondo"], "caption": "Antes de subirte al buggy 🚙 Te respondo qué calzado llevar, si te enseñan a manejar y dónde te puedes bañar."}'::jsonb),
('city',1,'en','{"title": "Santo Domingo in one day?", "tips": ["Swipe for the answers"], "caption": "Santo Domingo in one day? 🏛️ See what you walk into, what to wear and who lived in the Alcázar."}'::jsonb),
('delfines',1,'es','{"title": "¿Dudas antes de ir?", "tips": ["Desliza y te respondo"], "caption": "¿Dudas antes de nadar con delfines? 🐬 Embarazo, programas, recogida y turnos, explicado fácil."}'::jsonb),
('samana',1,'en','{"title": "Is Samaná worth the trip?", "tips": ["Swipe for the answers"], "caption": "Is Samaná worth the trip? 💦 Beach, waterfall, lunch and departure time, answered. Whale season runs from January 15 to March 30; sightings are not guaranteed."}'::jsonb),
('sacred',1,'es','{"title": "¿Un río dentro de la roca?", "tips": ["Desliza y te respondo"], "caption": "¿Un río dentro de la roca? 💧 Te respondo si pueden ir niños, qué equipo te dan y dónde te bañas."}'::jsonb),
('private',1,'en','{"title": "How does a private boat work?", "tips": ["Swipe for the answers"], "caption": "How does a private boat day work? 🚤 Group size, islands and food, explained."}'::jsonb),
('polaris',1,'es','{"title": "¿Dudas sobre el Polaris?", "tips": ["Desliza y te respondo"], "caption": "¿Dudas sobre el Polaris? 🌿 Cuánto dura, qué llevar, cuántos turnos hay y si se come allí."}'::jsonb),
('catalina',1,'en','{"title": "Never been to Catalina?", "tips": ["Swipe for the answers"], "caption": "Never been to Catalina Island? 🐠 How far it is, what kids pay, what to bring and what you eat."}'::jsonb),
('caballo',1,'es','{"title": "¿Cómo es el paseo?", "tips": ["Desliza y te respondo"], "caption": "¿Cómo es el paseo a caballo? 🐎 Cuánto dura, qué llevar y qué haces después."}'::jsonb),
('barco',1,'en','{"title": "Planning a party at sea?", "tips": ["Swipe for the answers"], "caption": "Planning a party at sea? 🎉 How to book, who decides the stops and what you eat on board."}'::jsonb),
('sacrednoche',1,'es','{"title": "¿Un río de noche?", "tips": ["Desliza y te respondo"], "caption": "¿Un río de noche? 🔥 Te digo si dan chaleco, qué ropa llevar y qué se cena. De martes a sábado."}'::jsonb),
('vip',1,'en','{"title": "Why choose Saona VIP?", "tips": ["Swipe for the answers"], "caption": "Why choose Saona VIP? 🏝️ Snorkeling, lunch in a fishing village, a turtle sanctuary and unlimited drinks."}'::jsonb),
('jetski',1,'es','{"title": "¿Primera vez en jet ski?", "tips": ["Desliza y te respondo"], "caption": "¿Primera vez en jet ski? 🌊 Qué llevar, adónde se va y dónde se para. Reserva y te confirmamos la disponibilidad."}'::jsonb),
('park',1,'en','{"title": "The whole park in one day?", "tips": ["Swipe for the answers"], "caption": "The whole park in one day? 🌴 How long it takes, height and weight limits, and which time slot to pick."}'::jsonb),
('buggyvip',1,'es','{"title": "¿Dudas sobre el Buggy VIP?", "tips": ["Desliza y te respondo"], "caption": "¿Dudas sobre el Buggy VIP? 🚙 Niños, duración, traje de baño y qué más puedes sumar."}'::jsonb),
('polarisnoche',1,'en','{"title": "A night in the jungle?", "tips": ["Swipe for the answers"], "caption": "A night in the jungle? 🌙 What to wear, where it is, when it ends and what happens to your phone. Tuesday to Saturday."}'::jsonb)
on conflict(tema,vuelta,idioma) do update set textos=excluded.textos;
-- Vueltas pares, los textos de siempre; impares, los nuevos (igual que vueltas.py). Sin día, los de siempre.
create or replace function bt_social.textos(p_tema text,p_dia date,p_idioma text) returns jsonb language sql stable set search_path to '' as $f$
 select (case when p_idioma='es' then t.es else t.en end)||coalesce((select v.textos from bt_social.textos_vuelta v where v.tema=t.code and v.idioma=p_idioma and v.vuelta=1 and p_dia>=date '2027-01-01' and mod((p_dia-date '2027-01-01')/18,2)=1),'{}'::jsonb)
 from bt_social.editorial_topics t where t.code=p_tema $f$;
revoke all on function bt_social.textos(text,date,text) from public,anon,authenticated;
do $m$
declare f text;g text;
begin
 f:=pg_get_functiondef('bt_social.plan_dia(date)'::regprocedure);
 g:=replace(f,'ds:=case when ln=''es'' then t.es else t.en end;','ds:=bt_social.textos(t.code,p_day,ln);');
 if g=f then raise exception 'plan_dia cambió';end if;execute g;
 f:=pg_get_functiondef('public.beditour_social_editorial(uuid,text,jsonb)'::regprocedure);
 g:=replace(f,'v_design:=case j.language when ''es'' then t.es else t.en end;','v_design:=bt_social.textos(t.code,substring(j.job_key from ''^[a-z]+:([0-9]{4}-[0-9]{2}-[0-9]{2}):'')::date,j.language);');
 if g=f then raise exception 'beditour_social_editorial cambió';end if;execute g;
end $m$;
