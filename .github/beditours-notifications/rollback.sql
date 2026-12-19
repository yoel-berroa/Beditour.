-- Pause routing for new bookings and recovery. Keep the audit trail.
begin;
set local lock_timeout='2s';
update bt_notify.config set active=false where id;
select cron.unschedule(jobid) from cron.job where jobname='bt-notify-recovery';
drop trigger if exists bt_notify_new on public.beditour_reservations;
drop trigger if exists bt_notify_enqueue on public.beditour_reservations;
commit;
-- Revert the web commits using GitHub. Never replay accepted messages.
-- Leave the authenticated bot endpoint available until its webhook is disconnected.
