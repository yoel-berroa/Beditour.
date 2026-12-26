-- Llegadas de personas desde una inteligencia artificial, por página de entrada. Sumas anónimas de bt_growth.hits; solo para el bot.
create or replace function public.bt_notify_ai(p_days integer default 7, p_back integer default 0) returns jsonb
language sql stable security definer set search_path to '' as $$
 with b as (select (now() at time zone 'America/Santo_Domingo')::date-greatest(p_back,0) fin),
 h as (select x.channel,x.page,sum(x.visits) visits,sum(x.starts) starts,sum(x.submits) submits,sum(x.contacts) contacts from bt_growth.hits x,b
  where x.day between b.fin-least(greatest(p_days,1),365)+1 and b.fin and x.channel in ('chatgpt','perplexity','claude','gemini','copilot') group by 1,2)
 select coalesce(jsonb_agg(to_jsonb(h) order by visits desc,channel,page),'[]'::jsonb) from h where visits+starts+submits+contacts>0
$$;
revoke all on function public.bt_notify_ai(integer,integer) from public,anon,authenticated;
grant execute on function public.bt_notify_ai(integer,integer) to service_role;
