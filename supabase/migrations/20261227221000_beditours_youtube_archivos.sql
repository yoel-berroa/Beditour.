-- Los videos esperan en la rama «videos-youtube» del repositorio (aparte de main, así no pesan en la web).
alter table bt_social.youtube_videos drop constraint youtube_videos_archivo_check, drop constraint youtube_videos_portada_check;
alter table bt_social.youtube_videos
 add constraint youtube_videos_archivo_check check(archivo ~ '^https://raw\.githubusercontent\.com/yoel-berroa/Beditour\./videos-youtube/[A-Za-z0-9._-]+\.mp4$'),
 add constraint youtube_videos_portada_check check(portada ~ '^https://raw\.githubusercontent\.com/yoel-berroa/Beditour\./videos-youtube/[A-Za-z0-9._-]+\.jpg$');
