-- Delfines por su cuenta: la actividad empieza una hora después de la llegada (propietario, 1/1/2027): 9:30, 11:30 y 2:10 p. m.
update beditour_private.dolphin_routes set route=jsonb_set(route,'{starts,5}','"14:10"') where route->>'own'='true';
