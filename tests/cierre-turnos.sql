-- Cierre por turno. Se corre tras la migración; no guarda nada.
do $$
declare c record; got text;
begin
 for c in select * from (values
  ('Buggy',1,'Punta Cana','2027-01-05 06:09',null),('Buggy',1,'Punta Cana','2027-01-05 06:10','cutoff'),
  ('Buggy',2,'Punta Cana','2027-01-05 09:09',null),('Buggy',2,'Punta Cana','2027-01-05 09:10','cutoff'),
  ('Buggy',3,'Punta Cana','2027-01-05 12:09',null),('Buggy',3,'Punta Cana','2027-01-05 12:10','cutoff'),
  ('Adventure Park · Zip Line',1,'Punta Cana','2027-01-05 05:59',null),('Adventure Park · Zip Line',1,'Punta Cana','2027-01-05 06:00','cutoff'),
  ('Adventure Park · Zip Line',3,'Punta Cana','2027-01-05 10:59',null),('Adventure Park · Zip Line',3,'Punta Cana','2027-01-05 11:00','cutoff'),
  ('Adventure Park · Zip Line',1,'Bayahibe','2027-01-04 23:58',null),('Adventure Park · Zip Line',1,'Bayahibe','2027-01-04 23:59','cutoff'),
  ('Adventure Park · Catamarán privado',1,'Punta Cana','2027-01-04 23:59','cutoff'),
  ('Adventure Park · Polaris de noche',4,'Punta Cana','2027-01-05 16:29',null),('Adventure Park · Polaris de noche',4,'Punta Cana','2027-01-05 16:30','cutoff'),
  ('Adventure Park · Polaris de noche',null,null,'2027-01-05 16:29',null),
  ('Jet ski en Cañitas',1,'Punta Cana','2027-01-05 06:00','cutoff'),('Jet ski en Cañitas',2,'Punta Cana','2027-01-05 09:59',null),('Jet ski en Cañitas',2,'Punta Cana','2027-01-05 10:00','cutoff'),
  ('Isla Saona',null,'Punta Cana','2027-01-04 23:58',null),('Isla Saona',null,'Punta Cana','2027-01-04 23:59','cutoff'),
  ('Samaná',null,'Punta Cana','2027-01-04 20:00','cutoff'),('Lancha privada',null,'Bayahibe','2027-01-04 22:00','cutoff')
 ) x(t,s,o,rd,want) loop
  got:=beditour_private.reason(c.t,'2027-01-05',c.rd::timestamp,false,beditour_private.closes_at(c.t,'2027-01-05',c.s,c.o));
  if got is distinct from c.want then raise exception '% turno % a las %: %',c.t,c.s,c.rd,got; end if;
 end loop;
 if beditour_private.closes_at('Delfines en Punta Cana','2027-01-05',null,null,'Dreams Macao','{"requested":"3"}')<>'2027-01-05 08:35' then raise exception 'delfines'; end if;
 if beditour_private.closes_at('Buggy','2027-01-05',2,'Punta Cana',null,null,true)<>'2027-01-05 10:10' then raise exception 'pago'; end if;
 if (public.beditour_window('Buggy')->'shifts'->>'2')<>'09:10' or public.beditour_window('Isla Saona')->>'shifts' is not null then raise exception 'ventana'; end if;
end $$;
