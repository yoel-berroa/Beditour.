-- Restore the single scheduler only after deploying the Edge Function to the existing Beditour project.
begin;
select cron.schedule('beditours-growth','0,5,15,35 * * * *','select bt_growth.dispatch()');
update bt_growth.config set enabled=true where not enabled;
select jobname,active,schedule from cron.job where jobname='beditours-growth';
commit;
