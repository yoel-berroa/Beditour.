-- Delfines por su cuenta: horas a las que hay que estar en el parque para el check-in, confirmadas por el propietario (28-dic-2026): 8:30, 10:30 y 1:10 p. m.
update beditour_private.dolphin_routes set route=jsonb_set(route,'{slots,5}','["13:10"]') where route->>'own'='true';
