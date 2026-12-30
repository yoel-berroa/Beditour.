-- Botón «Ya se la pedí» en el aviso de reseña: el propietario la pidió por su cuenta.
alter table bt_notify.reviews drop constraint if exists reviews_choice_check;
alter table bt_notify.reviews add constraint reviews_choice_check check(choice in ('mail','wa','done','no'));
