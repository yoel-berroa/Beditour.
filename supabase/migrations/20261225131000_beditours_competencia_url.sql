-- PostgreSQL no admite repeticiones de más de 255 en una expresión regular: el largo se limita aparte.
alter table bt_growth.rivals drop constraint rivals_url_check;
alter table bt_growth.rivals add constraint rivals_url_check check(url ~ '^https://[^?#[:space:]]+$' and length(url)<=400);
