-- Recogidas de Delfines según las hojas Dolphin Explorer del propietario (21/12/2026). Bayahíbe sin cambios; las reservas existentes conservan su ruta.
set local lock_timeout='4s';
with src as (select string_to_array(line,'|') f from regexp_split_to_table($d$Aqua|U|||0900||1040
Secrets Excellence|U|||0905||1040
Sirenis|U|m||0915||1040
Excellence del Carmen|U|||0920||1040
The Finest|U|||0920||1040
Breathless|U|||0925||1040
Dreams Onyx|U|||0930||1040
Live Aqua|U|||0930||1040
Sensatori|U|||0940||1040
Nickelodeon|U|||0940||1040
Chic|U|||0945||1040
Ocean El Faro|U|||0950||1040
Dreams Macao|M||0735|0935|1205|1040,0840,1310
Majestic Mirage|M||0750|0950|1220|1040,0840,1310
Majestic Elegance|M||0755|0955|1225|1040,0840,1310
Majestic Colonial|M||0755|0955|1225|1040,0840,1310
Bahía Príncipe Punta Cana|M||0805|1005|1235|1040,0840,1310
Bahía Príncipe Fantasía|M||0805|1005|1235|1040,0840,1310
Bahía Príncipe Bávaro|M||0810|1010|1240|1040,0840,1310
Bahía Príncipe Aquamarina|M||0810|1010|1240|1040,0840,1310
Hard Rock|B||0740|0940|1210|1040,0840,1310
Riu República|B||0750|0950|1220|1040,0840,1310
Occidental Caribe Grand|B||0800|1000|1230|1040,0840,1310
Royalton|B||0810|1010|1240|1040,0840,1310
Memories|B||0810|1010|1240|1040,0840,1310
Royalton Bávaro|B||0815|1015|1245|1040,0840,1310
Riu Bambu|B||0735|0935|1205|1040,0840,1310
RIU Palace Punta Cana|B||0740|0940|1210|1040,0840,1310
Meeting Point Riu|B|m|0745|0945|1215|1040,0840,1310
Riu Naiboa|B||0745|0945|1215|1040,0840,1310
Riu Palace Bávaro|B||0750|0950|1220|1040,0840,1310
Iberostar Punta Cana|B||0800|1000|1230|1040,0840,1310
Iberostar Dominicana|B||0805|1005|1235|1040,0840,1310
Iberostar Bávaro|B||0810|1010|1240|1040,0840,1310
Iberostar Grand|B||0810|1010|1240|1040,0840,1310
Urban Whalas|B||0820|1020|1250|1040,0840,1310
Punta Cana Princess|B||0715|0915|1145|1040,0840,1310
VICK|B||0720|0920|1150|1040,0840,1310
Ocean Blue|B||0730|0930|1200|1040,0840,1310
Caribe Club Princess|B||0740|0940|1210|1040,0840,1310
Paradisus|B||0755|0955|1225|1040,0840,1310
Princess Bávaro|B||0805|1005|1235|1040,0840,1310
Occidental Punta Cana|B||0810|1010|1240|1040,0840,1310
Palladium Royal|B||0750|0950|1220|1040,0840,1310
Palladium TRS Turquesa|B||0750|0950|1220|1040,0840,1310
Palladium Punta Cana|B|c|0755|0955|1225|1040,0840,1310
Palladium Palace|B|c|0800|1000|1230|1040,0840,1310
Palladium Bávaro|B|m|0805|1005|1235|1040,0840,1310
Vista Sol|B||0815|1015|1245|1040,0840,1310
Presidential Suites|B||0815|1015|1245|1040,0840,1310
Impressive Bávaro|B||0800|1000|1230|1050,0850,1320
Impressive Premium|B|b|0800|1000|1230|1050,0850,1320
Whalas Bávaro|B||0805|1005|1235|1050,0850,1320
Secrets Royal|B||0820|1020|1250|1050,0850,1320
Dreams Royal|B||0820|1020|1250|1050,0850,1320
Lopesan|B|m|0830|1030|1300|1050,0850,1320
Meliá Punta Cana|B||0800|1000|1230|1040,0840,1310
Meliá Caribe|B||0800|1000|1230|1040,0840,1310
Palma Real|B||0805|1005|1235|1040,0840,1310
Barceló Bávaro Beach|B||0815|1015|1245|1040,0840,1310
Barceló Palace|B||0820|1020|1250|1040,0840,1310
Catalonia Bávaro/Royal|T||0840|1040|1310|1055,0855,1325
Serenade|T||0850|1050|1320|1055,0855,1325
Radisson Blue|T||0850|1050|1325|1055,0855,1330
Jewel Palm Beach|T||0840|1040|1315|1055,0855,1330
Dreams Flora|T||0835|1035|1310|1055,0855,1330
Sanctuary Cap Cana|C||0755|0955|1225|1040,0840,1310
Secrets Cap Cana|C||0805|1005|1235|1040,0840,1310
Hyatt Ziva Zilara|C||0810|1010|1240|1040,0840,1310
Sport Illustrated (ex Ancora)|C||0815|1015|1245|1040,0840,1310
TRS Cap Cana|C||0815|1015|1245|1040,0840,1310
Club Med|P|g|0755|0955|1225|1040,0840,1310
Tortuga Bay|P||0805|1005|1235|1040,0840,1310
Westin|P||0815|1015|1245|1040,0840,1310
JW Marriott|U|||0905||1040
Secrets Tides|U|||0925||1040
Wyndham Alltra|U|||0935||1040
Meliá Zel|B||0805|1005|1235|1040,0840,1310
Meliá Grand Cana|B||0805|1005|1235|1040,0840,1310
Sunscape Coco|T||0845|1045|1320|1055,0855,1330
Dreams Cap Cana|C||0800|1000|1230|1040,0840,1310$d$,E'\n') line),
r as (select f,string_to_array(f[7],',') a,(select jsonb_object_agg(k,jsonb_build_array(to_char(to_timestamp(p,'HH24MI'),'HH24:MI'),to_char(to_timestamp(q,'HH24MI'),'HH24:MI'))) from (values('3',f[5],split_part(f[7],',',1)),('1',f[4],split_part(f[7],',',2)),('5',f[6],split_part(f[7],',',3))) x(k,p,q) where p<>'') slots from src)
insert into beditour_private.dolphin_routes(hotel,route)
select f[1],jsonb_build_object('zone',case f[2] when 'U' then 'Uvero Alto' when 'M' then 'Macao / Bávaro' when 'B' then 'Bávaro' when 'T' then 'Cabeza de Toro' when 'C' then 'Cap Cana' when 'P' then 'Punta Cana' end,
 'meeting',case f[3] when 'm' then 'Meeting Point' when 'c' then 'Casino' when 'b' then 'Barrera' when 'g' then 'Main gate' else 'Recepción' end,'slots',slots) from r
on conflict(hotel) do update set route=excluded.route;
