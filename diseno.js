// Diseño por pasos: ordena la página y convierte la reserva en cuatro pantallas cortas.
// No calcula precios ni envía nada: usa los mismos botones y formularios de siempre. Sin JavaScript la página sigue completa.
(()=>{
 const root=document.documentElement,lang=['en','fr','pt','it','de'].includes(root.lang)?root.lang:'es';
 const W={
  es:{empieza:'Empieza aquí: elige tu zona',porCuenta:'Desde otro lugar',soloRecogida:'Coordinemos tu recogida',voySolo:'Voy por mi cuenta',escribir:'Escribir por WhatsApp',mensaje:'Hola, estoy en otro lugar y quiero cuadrar la recogida',sales:'¿Desde dónde sales?',pideZona:'Elige dónde te hospedas para ver tus precios.',noSale:'Esta excursión no tiene recogida en ',verSi:'Ver las que sí salen de ',otra:'Elegir otra zona',cierra:'Cerrar',donde:'¿Dónde te hospedas o te vas a hospedar?',desde:'Desde',verMiches:'Todo sobre excursiones desde Miches',miches:'Desde Miches: solo en el primer turno, con US$180 de transporte por cada grupo de hasta 10 personas. Recogida: Secrets Miches 7:00, Dreams Miches 7:05, Club Med Miches 7:25.',aviso:'Los precios son saliendo desde ahí.',taxi:'En algunas, el taxi o transporte se suma aparte.',que:'¿Qué te gustaría hacer?',todas:'Ver las # excursiones',ver:'Ver y reservar',facil:'Reservar es sencillo',p1:'Elige la excursión, el día y cuántos van.',p2:'Paga en línea o en efectivo el mismo día.',p3:'Te escribimos por WhatsApp con la hora de recogida.',nota:'En las privadas se paga un adelanto del 40 %, que no se devuelve si cancelas.',recoge:'Te recogemos',hotel:'En tu hotel',otro:'En tu hotel, o llegas por tu cuenta',suma:'El transporte se suma al total',cancela:'Cancela a tiempo',h24:'Hasta 24 horas antes',adelanto:'Adelanto del 40 %',resto:'El resto, el día de la excursión',precios:'Precios',reservar:'Reservar',paso:'Paso # de @',t1:'Elige',t2:'Tu hotel',t3:'El día',t4:'Tu turno',t5:'Tus datos',t6:'El pago',listo:'Listo',seguir:'Continuar',atras:'Atrás',cerrar:'Cerrar',dia:'Ver los # pasos del día',menos:'Ver menos',antes:'Antes de reservar',total:'Total',foto:'Fotos',elige:'Elige un día para continuar.'},
  en:{empieza:'Start here: choose your area',porCuenta:'From somewhere else',soloRecogida:'Let’s arrange your pick-up',voySolo:'I’ll get there on my own',escribir:'Message us on WhatsApp',mensaje:'Hi, I am staying somewhere else and would like to arrange pick-up',sales:'Where are you leaving from?',pideZona:'Choose where you are staying to see your prices.',noSale:'This excursion has no pick-up in ',verSi:'See the ones leaving from ',otra:'Choose another area',cierra:'Close',donde:'Where are you staying, or where will you stay?',desde:'From',verMiches:'All about excursions from Miches',miches:'From Miches: first time slot only, plus US$180 for transport per group of up to 10 people. Pick-up: Secrets Miches 7:00, Dreams Miches 7:05, Club Med Miches 7:25.',aviso:'Prices are for departures from there.',taxi:'On some, the taxi or transport is added separately.',que:'What would you like to do?',todas:'See all # excursions',ver:'See and book',facil:'Booking is easy',p1:'Choose the excursion, the day and how many are going.',p2:'Pay online or in cash on the day.',p3:'We message you on WhatsApp with your pickup time.',nota:'Private tours require a 40% deposit, which is not refunded if you cancel.',recoge:'We pick you up',hotel:'At your hotel',otro:'At your hotel, or make your own way',suma:'Transport is added to the total',cancela:'Cancel in time',h24:'Up to 24 hours before',adelanto:'40% deposit',resto:'The rest on the day of the excursion',precios:'Prices',reservar:'Book',paso:'Step # of @',t1:'Choose',t2:'Your hotel',t3:'The day',t4:'Your time slot',t5:'Your details',t6:'Payment',listo:'Done',seguir:'Continue',atras:'Back',cerrar:'Close',dia:'See all # steps of the day',menos:'See less',antes:'Before you book',total:'Total',foto:'Photos',elige:'Choose a day to continue.'},
  fr:{empieza:'Commencez ici : choisissez votre zone',porCuenta:'Depuis un autre endroit',soloRecogida:'Organisons votre prise en charge',voySolo:'J’y vais par mes propres moyens',escribir:'Écrire sur WhatsApp',mensaje:'Bonjour, je loge ailleurs et je voudrais organiser la prise en charge',sales:'D’où partez-vous ?',pideZona:'Choisissez où vous logez pour voir vos prix.',noSale:'Cette excursion n’a pas de prise en charge à ',verSi:'Voir celles au départ de ',otra:'Choisir une autre zone',cierra:'Fermer',donde:'Où logez-vous ou allez-vous loger ?',desde:'De',verMiches:'Tout sur les excursions depuis Miches',miches:'Depuis Miches : premier créneau uniquement, avec US$180 de transport par groupe de 10 personnes maximum. Prise en charge : Secrets Miches 7:00, Dreams Miches 7:05, Club Med Miches 7:25.',aviso:'Les prix sont au départ de cet endroit.',taxi:'Pour certaines, le taxi ou le transport s’ajoute.',que:'Que souhaitez-vous faire ?',todas:'Voir les # excursions',ver:'Voir et réserver',facil:'Réserver est simple',p1:'Choisissez l’excursion, le jour et le nombre de personnes.',p2:'Payez en ligne ou en espèces le jour même.',p3:'Nous vous écrivons sur WhatsApp avec l’heure de prise en charge.',nota:'Les excursions privées demandent un acompte de 40 %, non remboursé si vous annulez.',recoge:'Nous venons vous chercher',hotel:'À votre hôtel',otro:'À votre hôtel, ou venez par vos propres moyens',suma:'Le transport s’ajoute au total',cancela:'Annulez à temps',h24:'Jusqu’à 24 heures avant',adelanto:'Acompte de 40 %',resto:'Le reste, le jour de l’excursion',precios:'Prix',reservar:'Réserver',paso:'Étape # sur @',t1:'Choisir',t2:'Votre hôtel',t3:'Le jour',t4:'Votre horaire',t5:'Vos coordonnées',t6:'Le paiement',listo:'Terminé',seguir:'Continuer',atras:'Retour',cerrar:'Fermer',dia:'Voir les # étapes de la journée',menos:'Voir moins',antes:'Avant de réserver',total:'Total',foto:'Photos',elige:'Choisissez un jour pour continuer.'},
  pt:{empieza:'Comece aqui: escolha sua região',porCuenta:'De outro lugar',soloRecogida:'Vamos combinar sua busca',voySolo:'Vou por conta própria',escribir:'Escrever no WhatsApp',mensaje:'Olá, estou em outro lugar e quero combinar a busca',sales:'De onde você sai?',pideZona:'Escolha onde está hospedado para ver seus preços.',noSale:'Este passeio não busca em ',verSi:'Ver os que saem de ',otra:'Escolher outra zona',cierra:'Fechar',donde:'Onde você está ou vai ficar hospedado?',desde:'De',verMiches:'Tudo sobre passeios saindo de Miches',miches:'Saindo de Miches: só no primeiro turno, com US$180 de transporte por grupo de até 10 pessoas. Busca: Secrets Miches 7:00, Dreams Miches 7:05, Club Med Miches 7:25.',aviso:'Os preços são saindo desse lugar.',taxi:'Em alguns, o táxi ou transporte é somado à parte.',que:'O que você gostaria de fazer?',todas:'Ver os # passeios',ver:'Ver e reservar',facil:'Reservar é simples',p1:'Escolha o passeio, o dia e quantas pessoas vão.',p2:'Pague on-line ou em dinheiro no mesmo dia.',p3:'Escrevemos pelo WhatsApp com o horário de busca.',nota:'Nos privativos, paga-se um sinal de 40 %, que não é devolvido se você cancelar.',recoge:'Buscamos você',hotel:'No seu hotel',otro:'No seu hotel, ou vá por conta própria',suma:'O transporte é somado ao total',cancela:'Cancele a tempo',h24:'Até 24 horas antes',adelanto:'Sinal de 40 %',resto:'O restante, no dia do passeio',precios:'Preços',reservar:'Reservar',paso:'Passo # de @',t1:'Escolha',t2:'Seu hotel',t3:'O dia',t4:'Seu horário',t5:'Seus dados',t6:'O pagamento',listo:'Pronto',seguir:'Continuar',atras:'Voltar',cerrar:'Fechar',dia:'Ver os # passos do dia',menos:'Ver menos',antes:'Antes de reservar',total:'Total',foto:'Fotos',elige:'Escolha um dia para continuar.'},
  it:{empieza:'Inizia qui: scegli la tua zona',porCuenta:'Da un altro posto',soloRecogida:'Organizziamo il tuo prelievo',voySolo:'Arrivo per conto mio',escribir:'Scrivici su WhatsApp',mensaje:'Ciao, alloggio altrove e vorrei organizzare il prelievo',sales:'Da dove parti?',pideZona:'Scegli dove alloggi per vedere i tuoi prezzi.',noSale:'Questa escursione non prevede il ritiro a ',verSi:'Vedi quelle in partenza da ',otra:'Scegli un’altra zona',cierra:'Chiudi',donde:'Dove alloggi o alloggerai?',desde:'Da',verMiches:'Tutto sulle escursioni da Miches',miches:'Da Miches: solo nel primo turno, con US$180 di trasporto per gruppo fino a 10 persone. Ritiro: Secrets Miches 7:00, Dreams Miches 7:05, Club Med Miches 7:25.',aviso:'I prezzi sono con partenza da lì.',taxi:'In alcune, il taxi o il trasporto si aggiunge a parte.',que:'Che cosa ti piacerebbe fare?',todas:'Vedi le # escursioni',ver:'Vedi e prenota',facil:'Prenotare è semplice',p1:'Scegli l’escursione, il giorno e quanti siete.',p2:'Paga online o in contanti il giorno stesso.',p3:'Ti scriviamo su WhatsApp con l’orario di ritiro.',nota:'Per le private si paga un acconto del 40 %, che non viene rimborsato se cancelli.',recoge:'Veniamo a prenderti',hotel:'Al tuo hotel',otro:'Al tuo hotel, oppure arrivi per conto tuo',suma:'Il trasporto si aggiunge al totale',cancela:'Cancella in tempo',h24:'Fino a 24 ore prima',adelanto:'Acconto del 40 %',resto:'Il resto, il giorno dell’escursione',precios:'Prezzi',reservar:'Prenota',paso:'Passo # di @',t1:'Scegli',t2:'Il tuo hotel',t3:'Il giorno',t4:'Il tuo turno',t5:'I tuoi dati',t6:'Il pagamento',listo:'Fatto',seguir:'Continua',atras:'Indietro',cerrar:'Chiudi',dia:'Vedi le # tappe della giornata',menos:'Vedi meno',antes:'Prima di prenotare',total:'Totale',foto:'Foto',elige:'Scegli un giorno per continuare.'},
  de:{empieza:'Hier starten: Wählen Sie Ihre Gegend',porCuenta:'Von einem anderen Ort',soloRecogida:'Klären wir Ihre Abholung',voySolo:'Ich reise selbst an',escribir:'Per WhatsApp schreiben',mensaje:'Hallo, ich wohne woanders und möchte die Abholung klären',sales:'Von wo starten Sie?',pideZona:'Wählen Sie Ihre Unterkunft, um Ihre Preise zu sehen.',noSale:'Für diesen Ausflug gibt es keine Abholung in ',verSi:'Ausflüge ansehen ab ',otra:'Andere Gegend wählen',cierra:'Schließen',donde:'Wo übernachten Sie, jetzt oder auf der Reise?',desde:'Ab',verMiches:'Alles über Ausflüge ab Miches',miches:'Ab Miches: nur im ersten Zeitfenster, zzgl. US$180 Transport pro Gruppe bis 10 Personen. Abholung: Secrets Miches 7:00, Dreams Miches 7:05, Club Med Miches 7:25.',aviso:'Die Preise gelten für die Abfahrt von dort.',taxi:'Bei einigen kommt das Taxi oder der Transport hinzu.',que:'Was möchten Sie erleben?',todas:'Alle # Ausflüge ansehen',ver:'Ansehen und buchen',facil:'Buchen ist einfach',p1:'Wählen Sie den Ausflug, den Tag und die Personenzahl.',p2:'Zahlen Sie online oder am selben Tag bar.',p3:'Wir schreiben Ihnen per WhatsApp die Abholzeit.',nota:'Bei privaten Ausflügen zahlen Sie 40 % an; bei Stornierung wird die Anzahlung nicht erstattet.',recoge:'Wir holen Sie ab',hotel:'An Ihrem Hotel',otro:'An Ihrem Hotel, oder Sie reisen selbst an',suma:'Der Transport kommt zum Gesamtpreis hinzu',cancela:'Rechtzeitig stornieren',h24:'Bis 24 Stunden vorher',adelanto:'40 % Anzahlung',resto:'Der Rest am Tag des Ausflugs',precios:'Preise',reservar:'Buchen',paso:'Schritt # von @',t1:'Auswahl',t2:'Ihr Hotel',t3:'Der Tag',t4:'Ihre Uhrzeit',t5:'Ihre Daten',t6:'Zahlung',listo:'Fertig',seguir:'Weiter',atras:'Zurück',cerrar:'Schließen',dia:'Alle # Stationen des Tages',menos:'Weniger anzeigen',antes:'Vor der Buchung',total:'Gesamt',foto:'Fotos',elige:'Wählen Sie einen Tag, um fortzufahren.'}
 }[lang];
 // Zonas: «otro lugar» (abre WhatsApp, no reserva), las que se hacen por cuenta propia y los avisos de cada salida (propietario, 1/1/2027).
 const V={
  es:{ciudadI:'Llegas por tu cuenta al Parque Nacional Los Tres Ojos y te unes al grupo.',ciudadE:'Encuentro en Los Tres Ojos, 10:20 a. m.',otro:'Estoy o estaré en otro lugar',otroT:'¿Estás o estarás en otro lugar?',otroP:'Escríbenos por WhatsApp. Coordinamos contigo la recogida y te explicamos cómo hacer tu reserva.',otroM:'Hola, Beditours. Estoy o estaré en otro lugar y quiero coordinar la recogida y mi reserva.',exc:'Excursión: ',vuelve:'Elegir una de las zonas',propia:'También puedes ir por tu cuenta',propiaP:'Estas no tienen recogida en #. Llegas tú al punto de encuentro y reservas igual.',insignia:'Llegas por tu cuenta',ciudad:'Te unes en Los Tres Ojos, 10:20 a. m.',ciudadT:'Esta excursión se hace en Santo Domingo: te unes al grupo en Los Tres Ojos, a las 10:20 a. m.',seis:'Con recogida: mínimo 6\nAl muelle: sin mínimo',parque:'Desde #: solo en el primer turno, con US$@ de transporte por cada grupo de hasta 10 personas.',taxi:'En algunas se suma el taxi o transporte; en las del parque, US$100 por cada grupo de hasta 10 personas y solo en el primer turno.'},
  en:{ciudadI:'You get to Los Tres Ojos National Park on your own and join the group.',ciudadE:'Meet at Los Tres Ojos, 10:20 a.m.',otro:'I am or will be somewhere else',otroT:'Are you, or will you be, somewhere else?',otroP:'Message us on WhatsApp. We will arrange your pick-up and explain how to book.',otroM:'Hi Beditours. I am or will be staying somewhere else and would like to arrange my pick-up and booking.',exc:'Excursion: ',vuelve:'Choose one of the areas',propia:'You can also get there on your own',propiaP:'These have no pick-up in #. You get to the meeting point on your own and book the same way.',insignia:'You get there on your own',ciudad:'Join us at Los Tres Ojos, 10:20 a.m.',ciudadT:'This excursion takes place in Santo Domingo: you join the group at Los Tres Ojos at 10:20 a.m.',seis:'With pick-up: minimum 6\nAt the pier: no minimum',parque:'From #: first time slot only, with US$@ for transport per group of up to 10 people.',taxi:'For some, the taxi or transport is added; for the park ones, US$100 per group of up to 10 people, first time slot only.'},
  fr:{ciudadI:'Vous rejoignez le groupe par vos propres moyens au parc national Los Tres Ojos.',ciudadE:'Rendez-vous à Los Tres Ojos, 10 h 20',otro:'Je suis ou serai ailleurs',otroT:'Vous êtes ou serez ailleurs ?',otroP:'Écrivez-nous sur WhatsApp. Nous organisons votre prise en charge et vous expliquons comment réserver.',otroM:'Bonjour Beditours. Je suis ou serai ailleurs et je voudrais organiser la prise en charge et ma réservation.',exc:'Excursion : ',vuelve:'Choisir une des zones',propia:'Vous pouvez aussi venir par vos propres moyens',propiaP:'Pas de prise en charge à # pour celles-ci. Vous rejoignez le point de rendez-vous et réservez de la même façon.',insignia:'Vous venez par vos propres moyens',ciudad:'Rendez-vous à Los Tres Ojos, 10 h 20',ciudadT:'Cette excursion se déroule à Saint-Domingue : vous rejoignez le groupe à Los Tres Ojos à 10 h 20.',seis:'Avec prise en charge : minimum 6\nAu quai : sans minimum',parque:'Depuis # : premier créneau uniquement, avec US$@ de transport par groupe de 10 personnes maximum.',taxi:'Pour certaines, le taxi ou le transport s’ajoute ; pour celles du parc, US$100 par groupe de 10 personnes maximum, premier créneau uniquement.'},
  pt:{ciudadI:'Você vai por conta própria ao Parque Nacional Los Tres Ojos e encontra o grupo.',ciudadE:'Encontro em Los Tres Ojos, 10:20',otro:'Estou ou estarei em outro lugar',otroT:'Você está ou estará em outro lugar?',otroP:'Escreva para nós no WhatsApp. Combinamos sua busca e explicamos como fazer a reserva.',otroM:'Olá, Beditours. Estou ou estarei em outro lugar e quero combinar a busca e minha reserva.',exc:'Passeio: ',vuelve:'Escolher uma das regiões',propia:'Você também pode ir por conta própria',propiaP:'Estes não têm busca em #. Você vai até o ponto de encontro e reserva do mesmo jeito.',insignia:'Você vai por conta própria',ciudad:'Encontro em Los Tres Ojos, 10:20',ciudadT:'Este passeio acontece em Santo Domingo: você encontra o grupo em Los Tres Ojos, às 10:20.',seis:'Com busca: mínimo 6\nNo píer: sem mínimo',parque:'De #: só no primeiro horário, com US$@ de transporte por grupo de até 10 pessoas.',taxi:'Em alguns, soma-se o táxi ou transporte; nos do parque, US$100 por grupo de até 10 pessoas e só no primeiro horário.'},
  it:{ciudadI:'Arrivi per conto tuo al Parco nazionale Los Tres Ojos e ti unisci al gruppo.',ciudadE:'Incontro a Los Tres Ojos, ore 10:20',otro:'Sono o sarò in un altro posto',otroT:'Sei o sarai in un altro posto?',otroP:'Scrivici su WhatsApp. Organizziamo il prelievo e ti spieghiamo come prenotare.',otroM:'Ciao Beditours. Sono o sarò in un altro posto e vorrei organizzare il prelievo e la prenotazione.',exc:'Escursione: ',vuelve:'Scegliere una delle zone',propia:'Puoi anche arrivare per conto tuo',propiaP:'Per queste non c’è il prelievo a #. Arrivi tu al punto di incontro e prenoti allo stesso modo.',insignia:'Arrivi per conto tuo',ciudad:'Ti unisci a Los Tres Ojos, ore 10:20',ciudadT:'Questa escursione si svolge a Santo Domingo: ti unisci al gruppo a Los Tres Ojos alle 10:20.',seis:'Con prelievo: minimo 6\nAl molo: nessun minimo',parque:'Da #: solo nel primo turno, con US$@ di trasporto per ogni gruppo fino a 10 persone.',taxi:'In alcune si aggiunge il taxi o il trasporto; in quelle del parco, US$100 per ogni gruppo fino a 10 persone e solo nel primo turno.'},
  de:{ciudadI:'Sie kommen selbst zum Nationalpark Los Tres Ojos und treffen dort die Gruppe.',ciudadE:'Treffpunkt Los Tres Ojos, 10:20 Uhr',otro:'Ich bin oder werde woanders sein',otroT:'Sind Sie oder werden Sie woanders sein?',otroP:'Schreiben Sie uns per WhatsApp. Wir vereinbaren Ihre Abholung und erklären, wie Sie buchen.',otroM:'Hallo Beditours. Ich bin oder werde woanders sein und möchte die Abholung und meine Buchung klären.',exc:'Ausflug: ',vuelve:'Eine der Gegenden wählen',propia:'Sie können auch selbst anreisen',propiaP:'Für diese gibt es keine Abholung in #. Sie kommen selbst zum Treffpunkt und buchen genauso.',insignia:'Sie reisen selbst an',ciudad:'Treffpunkt Los Tres Ojos, 10:20 Uhr',ciudadT:'Dieser Ausflug findet in Santo Domingo statt: Sie treffen die Gruppe um 10:20 Uhr bei Los Tres Ojos.',seis:'Mit Abholung: mindestens 6\nAm Anleger: keine Mindestzahl',parque:'Ab #: nur in der ersten Zeit, mit US$@ Transport je Gruppe bis 10 Personen.',taxi:'Bei einigen kommt das Taxi oder der Transport hinzu; bei denen im Park US$100 je Gruppe bis 10 Personen und nur in der ersten Zeit.'}
 }[lang];
 const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
 const make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e};
 const button=(cls,text,fn)=>{const b=make('button',cls,text);b.type='button';b.addEventListener('click',fn);return b};
 const clean=e=>{if(!e)return '';const w=document.createTreeWalker(e,NodeFilter.SHOW_TEXT),t=[];while(w.nextNode())t.push(w.currentNode.data);return t.join(' ').replace(/\s+/g,' ').replace(/ ([.,;:)])/g,'$1').trim()};
 const icon=d=>{const n='http://www.w3.org/2000/svg',s=document.createElementNS(n,'svg'),p=document.createElementNS(n,'path');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');s.classList.add('d-ico');p.setAttribute('d',d);s.append(p);return s};
 const I={hora:'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18M12 7v5l3 2',dia:'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',bus:'M3 6h12v11H3zM15 10h4l2 3v4h-6M7 19a2 2 0 1 0 0-4a2 2 0 0 0 0 4M17 19a2 2 0 1 0 0-4a2 2 0 0 0 0 4',ok:'M12 3l8 3v6c0 5-3.5 8-8 9c-4.5-1-8-4-8-9V6zM9 12l2 2l4-4',atras:'M15 5l-7 7l7 7',cerrar:'M6 6l12 12M18 6L6 18'};

 // Figuritas propias (figuras.svg): una por cada cosa que incluye la excursión.
 const EMOJI={'🚐':'bus','⛵':'cat','🏝':'estrella','🏖':'estrella','🍽':'plato','🥤':'vaso','🍹':'copa','🍷':'vino','🧭':'guia','🤿':'snorkel','🐢':'tortuga','🎟':'boleto','☕':'cafe','🚤':'lancha','🛻':'camion','🐴':'caballo','🏁':'buggy','⛑':'casco','💧':'cenote','🏊':'cascada','🐬':'delfin','🦜':'ave','🦭':'foca','🍪':'galleta','🪂':'zip','🎶':'nota','🎉':'fiesta'};
 const figure=k=>{const n='http://www.w3.org/2000/svg',s=document.createElementNS(n,'svg'),u=document.createElementNS(n,'use');s.setAttribute('viewBox','0 0 48 48');s.setAttribute('aria-hidden','true');s.classList.add('d-fig');u.setAttribute('href','/figuras.svg?v=7#'+k);s.append(u);return s};
 function figures(){
  $$('.bt-inc li').forEach(li=>{const e=$('span[aria-hidden]',li),k=EMOJI[Object.keys(EMOJI).find(x=>e?.textContent.startsWith(x))];if(k)e.replaceWith(figure(k))});
  // Cada texto con data-f (lo pone scripts/figuras.py) lleva su figurita delante; en las tarjetas, solo la figurita.
  $$('[data-f]').forEach(e=>{
   if($(':scope>.d-fig',e))return;
   if(e.closest('.d-figs')){const t=clean(e);e.textContent='';e.append(figure(e.dataset.f));if(t){e.append(make('span','',t));e.title=t}return}
   if(e.tagName==='LI'){const t=make('span');t.append(...e.childNodes);e.append(figure(e.dataset.f),t);return}
   e.classList.add('d-con');e.prepend(figure(e.dataset.f));
  });
  // Las opciones que crea formulario.js no están en el HTML.
  $$('.bf-how input').forEach(i=>i.after(figure(i.value==='own'?(/saona|catalina|jet-ski|catamaran/.test(location.pathname)?'muelle':/domingo/.test(location.pathname)?'monumento':/samana/.test(location.pathname)?'ballena':'arbol'):'bus')));
  $$('h2[data-t]').forEach(h=>{const u=h.nextElementSibling?.matches('ul')?h.nextElementSibling:$('ul',h.closest('section')||h.parentElement);if(u&&!u.dataset.t&&(h.compareDocumentPosition(u)&4))u.dataset.t=h.dataset.t});
 }

 const PARQUE=/\/(bavaro-adventure-park|buggy-vip|polaris|zip-line|paseo-a-caballo|sacred-river|catamaran-privado)-punta-cana(\.html)?$/;
 function salidasDe(card){
  const all=$$('a[href]',card).map(a=>({href:a.getAttribute('href'),price:$('b',a)?.textContent}));
  const at=s=>all.find(a=>a.href.includes(s));
  const boat=/\/(lancha|barco)-privad/.test(all[0].href),dolphin=all.some(a=>/\/delfines-punta-cana/.test(a.href)),main=dolphin?at('delfines-punta-cana'):all[0];
  const go={pc:main};
  // Desde Miches y Bayahíbe se recoge para las actividades de día de Bávaro Adventure Park (suplemento y primer turno).
  if(PARQUE.test(main.href))go.mi=go.bay=main;
  if(at('desde-bayahibe'))go.bay=at('desde-bayahibe');
  if(at('desde-santo-domingo'))go.sd=at('desde-santo-domingo');
  if(boat)go.bay=go.sd=go.mi=main;
  if(card.dataset.bay)go.bay={href:main.href,price:card.dataset.bay};
  return {go};
 }
 // La opción «otro lugar» se quitó (propietario, 30/12/2026): quien la tenga guardada vuelve a elegir zona.
 try{for(const a of [localStorage,sessionStorage])if(a.getItem('d-lugar')==='otro')a.removeItem('d-lugar')}catch{}
 const figs={pc:'palmera',bay:'faro',sd:'monumento',mi:'columpio'},zonas={pc:'Punta Cana',bay:'Bayahíbe',sd:'Santo Domingo',mi:'Miches'};
 // La zona vale 7 días desde que se elige (propietario, 1/1/2027): dura sus vacaciones y en otro viaje se pregunta de nuevo.
 const SEMANA=6048e5,guardaZona=k=>{try{localStorage.setItem('d-lugar',k);localStorage.setItem('d-lugar-t',Date.now())}catch{}};
 try{if(localStorage.getItem('d-lugar')){const t=Number(localStorage.getItem('d-lugar-t'));if(!t)localStorage.setItem('d-lugar-t',Date.now());else if(Date.now()-t>SEMANA){localStorage.removeItem('d-lugar');localStorage.removeItem('d-lugar-t');sessionStorage.removeItem('d-modo')}}}catch{}
 // «Estoy o estaré en otro lugar»: no guarda zona ni reserva; enseña el botón de WhatsApp para coordinarlo.
 function otroLugar(row,name){
  const box=make('div','d-otro-caja'),a=make('a','d-wa',W.escribir),b=button('d-otro',V.otro,()=>{box.hidden=!box.hidden;b.setAttribute('aria-expanded',!box.hidden);if(!box.hidden)box.scrollIntoView({block:'nearest',behavior:'smooth'})});
  b.setAttribute('aria-expanded','false');a.href='https://wa.me/18299772410?text='+encodeURIComponent(V.otroM+(name?' '+V.exc+name+'.':''));a.target='_blank';a.rel='noopener noreferrer';
  box.hidden=true;box.setAttribute('role','status');box.append(make('strong','',V.otroT),make('p','',V.otroP),a);row.after(b,box);
 }
 // Al cambiar de zona la página se vuelve a abrir: lo escrito pasa en esta pestaña y se borra al leerlo.
 const DATOS='d-datos',ruta=h=>new URL(h,location.href).pathname.replace(/\.html$/,''),campo=e=>e.id||e.name;
 const escritos=()=>$$('.d-res :is(input,select,textarea)').filter(e=>campo(e)&&e.id!=='origin'&&e.name!=='website'&&!/^(button|submit|hidden|file)$/.test(e.type)&&!/^(transport|bf-)/.test(e.name));
 const masDe=b=>Number((b.parentElement.textContent.match(/\d+/)||[])[0])||0;
 // Lo que el cliente ya tocó en la página nueva manda: recuperar datos nunca lo pisa (en un teléfono lento llega después).
 const tocados=new Set();let poniendo=false,falta=null,leido=false;
 const marca=e=>{if(poniendo||!e.target.closest?.('.d-res')||!e.isTrusted&&e.target!==document.activeElement)return;const t=e.target.closest('button,input,select,textarea');if(!t)return;
  if(e.type==='click'){if(t.matches('button[data-delta],.qty-btn'))[...t.parentElement.querySelectorAll('input,button')].forEach(x=>tocados.add(x))}else tocados.add(t.type==='radio'?t.name:t)};
 for(const t of ['input','change','click'])document.addEventListener(t,marca,true);
 const pone=f=>{poniendo=true;try{f()}finally{poniendo=false}};
 const deFabrica=e=>e.tagName==='SELECT'?e.selectedIndex===Math.max(0,[...e.options].findIndex(o=>o.defaultSelected)):e.value===e.defaultValue;
 function guardaDatos(to){
  // Si cambia otra vez de zona antes de recuperar lo anterior, se recupera ya.
  if(!leido)traeDatos();falta?.();
  const d={at:Date.now(),to:ruta(to),de:location.pathname.replace(/\.html$/,''),v:{},r:{},n:{}};
  escritos().forEach(e=>{if(e.type==='radio'){if(e.checked)d.r[e.name]=e.value}else if(e.type==='checkbox'){if(e.checked)d.v[campo(e)]=true}else if(e.value&&!deFabrica(e))d.v[campo(e)]=e.type==='tel'?window.beditoursPhone?.()||e.value:e.value});
  $$('.d-res .qty-btn[data-delta="1"]').forEach((b,i)=>{d.n[b.dataset.group||b.dataset.vehicle||i]=masDe(b)});
  d.fuera=!!window.beditoursOutside?.();
  try{sessionStorage.setItem(DATOS,JSON.stringify(d))}catch{}
 }
 function traeDatos(){
  if(leido)return;leido=true;
  let d=null;try{d=JSON.parse(sessionStorage.getItem(DATOS));sessionStorage.removeItem(DATOS)}catch{}
  if(!d||d.to!==location.pathname.replace(/\.html$/,'')||Date.now()-d.at>600000)return;
  const avisa=(e,...t)=>t.forEach(x=>e.dispatchEvent(new Event(x,{bubbles:true})));
  pone(()=>$$('.d-res .qty-btn[data-delta="1"]').forEach((b,i)=>{const k=b.dataset.group||b.dataset.vehicle||i,want=d.n[k];if(want===undefined||tocados.has(b))return;const less=$('[data-delta="-1"]',b.parentElement);for(let j=0;j<120&&masDe(b)!==want;j++){const was=masDe(b);(was<want?b:less)?.click();if(masDe(b)===was)break}}));
  const pon=()=>escritos().forEach(e=>{
   if(tocados.has(e.type==='radio'?e.name:e))return;
   if(e.type==='radio'){if(d.r[e.name]===e.value&&!e.checked&&!e.disabled){e.checked=true;avisa(e,'change')}return}
   const v=d.v[campo(e)];if(v===undefined||e.type!=='checkbox'&&e.value===v)return;
   if(e.type==='checkbox'){if(!e.checked)e.click();return}
   e.value=v;avisa(e,'input','change');
  });
  const hotel=$('#bt-pickup')||$('#customer-pickup')||$('#hotel');
  const sigue=()=>pone(()=>{
   if(d.fuera)window.beditoursOutside?.(true);pon();
   // El hotel de la otra zona ya no sirve aquí.
   if(hotel&&!tocados.has(hotel)&&d.de!==d.to&&(window.btZoneBlock?.()||window.beditoursElsewhere?.(hotel.value))){hotel.value='';window.beditoursOutside?.(false);avisa(hotel,'input','change')}
   // Tarjeta y PayPal se activan cuando carga el pago.
   setTimeout(()=>{if(d.r.payment_method&&!tocados.has('payment_method')){const r=$('.d-res input[name=payment_method][value="'+d.r.payment_method+'"]');if(r&&!r.disabled&&!$('.d-res input[name=payment_method]:checked')){r.checked=true;avisa(r,'change')}}},2500);
  });
  let hecho=false;const una=falta=()=>{if(!hecho){hecho=true;sigue()}};
  if(!hotel||window.beditoursHotelZone?.('Sunscape Dominicus'))una();else{addEventListener('bt-hoteles',una,{once:true});setTimeout(una,2500)}
 }
 // Solo en la web de pruebas: «?nuevo» olvida la zona para verla como un cliente que entra por primera vez.
 if(location.hostname.startsWith('beditours-pruebas.')&&new URLSearchParams(location.search).has('nuevo'))try{localStorage.removeItem('d-lugar');sessionStorage.removeItem('d-lugar')}catch{}

 // ── Ficha sin zona elegida: se pregunta ahí mismo ──
 // También va como primera pregunta dentro de la reserva (enReserva): allí no se avanza sin contestarla.
 function preguntaZona(main,enReserva){
  try{if(localStorage.getItem('d-lugar')||sessionStorage.getItem('d-lugar'))return}catch{return}
  const panel=make('section','d-lugar'),row=make('div','d-lugares'),say=make('p');say.setAttribute('role','status');
  const page=h=>new URL(h,location.href).pathname.replace(/\.html$/,''),home=(lang==='es'?'':'/'+lang)+'/';
  const pick=async k=>{
   guardaZona(k);
   let to=null;
   try{
    const doc=new DOMParser().parseFromString(await (await fetch(home)).text(),'text/html');
    const card=$$('.tour',doc).find(c=>$$('a[href]',c).some(a=>page(a.getAttribute('href'))===page(location.href)));
    // Sin recogida en su zona: a la salida principal, donde se le avisa y se le ofrecen opciones.
    if(card){const g=salidasDe(card).go;to=(g[k]||g.pc)?.href}
   }catch{}
   // Desde la reserva, la página vuelve a abrirse con la reserva abierta.
   const u=new URL(to||location.href,location.href);if(enReserva){u.hash='reservar';guardaDatos(u.href)}
   if(page(u.href)!==page(location.href))location.href=u.href;else{if(enReserva)history.replaceState(null,'',u.href);location.reload()}
  };
  Object.entries(zonas).forEach(([k,n])=>{const b=button('',n,()=>pick(k));b.prepend(figure(figs[k]));row.append(b)});
  panel.append(make('h2','',W.donde),make('p','d-empieza',W.empieza),row,say);otroLugar(row,clean($('h1',main)));
  const at=!enReserva&&($('.bt-top-review',main)||$('h1',main)?.nextElementSibling);
  if(at)at.before(panel);else main.prepend(panel);
  return panel;
 }

 // ── Quien llega por su cuenta ──
 // En su zona no hay recogida: la ficha y la reserva no hablan de recogerlo ni de salir de Punta Cana; dicen el punto de encuentro (propietario, 1/1/2027).
 const PC={
  es:{e:'Punto de encuentro: ',b:'muelle de Bayahíbe',r:'muelle de La Romana',k:'rancho de los buggies',w:'te lo enviamos por WhatsApp',i:'Llegas por tu cuenta al punto de encuentro. Ahí te esperamos.',f:'Fin de la excursión',g:'Al terminar, regresas por tu cuenta.',v:'Paseo en embarcación.'},
  en:{e:'Meeting point: ',b:'Bayahíbe pier',r:'La Romana pier',k:'buggy ranch',w:'we will send it on WhatsApp',i:'You get to the meeting point on your own. We will be waiting for you there.',f:'End of the excursion',g:'When it ends, you travel back on your own.',v:'Boat ride.'},
  fr:{e:'Point de rendez-vous : ',b:'quai de Bayahíbe',r:'quai de La Romana',k:'ranch des buggys',w:'envoyé par WhatsApp',i:'Vous rejoignez le point de rendez-vous par vos propres moyens. Nous vous y attendons.',f:'Fin de l’excursion',g:'À la fin, vous rentrez par vos propres moyens.',v:'Balade en bateau.'},
  pt:{e:'Ponto de encontro: ',b:'píer de Bayahíbe',r:'píer de La Romana',k:'rancho dos buggies',w:'enviamos pelo WhatsApp',i:'Você vai por conta própria até o ponto de encontro. Esperamos você lá.',f:'Fim do passeio',g:'No final, você volta por conta própria.',v:'Passeio de barco.'},
  it:{e:'Punto di incontro: ',b:'molo di Bayahíbe',r:'molo di La Romana',k:'ranch dei buggy',w:'te lo inviamo su WhatsApp',i:'Arrivi per conto tuo al punto di incontro. Ti aspettiamo lì.',f:'Fine dell’escursione',g:'Alla fine torni per conto tuo.',v:'Giro in barca.'},
  de:{e:'Treffpunkt: ',b:'Anleger in Bayahíbe',r:'Anleger in La Romana',k:'Buggy-Ranch',w:'kommt per WhatsApp',i:'Sie kommen selbst zum Treffpunkt. Dort erwarten wir Sie.',f:'Ende des Ausflugs',g:'Danach fahren Sie selbst zurück.',v:'Bootsfahrt.'}
 }[lang];
 const CIUDAD=/\/santo-domingo(-desde-bayahibe)?(\.html)?$/,DESDE=/ (desde|from|depuis|saindo de|da|ab) (Punta Cana|Bayah[ií]be|Santo Domingo)/,DELFIN=/\/delfines-/;
 // Lugar de encuentro de cada excursión. Samaná y jet ski: se manda por WhatsApp.
 const PUNTOS=[[/\/(isla-saona|saona-vip)/,PC.b],[/\/isla-catalina/,PC.r],[DELFIN,'Dolphin Explorer, Cabeza de Toro'],[/adventure-park|buggy-vip|polaris|zip-line|paseo-a-caballo|sacred-river|catamaran-privado/,'Bávaro Adventure Park'],[/\/buggy(\.html)?$/,PC.k]];
 function porCuenta(){
  if(root.classList.contains('d-cuenta'))return;
  root.classList.add('d-cuenta');
  const path=location.pathname,city=CIUDAD.test(path),E=city?V.ciudadE:PC.e+((PUNTOS.find(p=>p[0].test(path))||[])[1]||PC.w);
  const pon=(e,t)=>{if(!e)return;const f=[...e.childNodes].filter(n=>n.nodeType===3&&n.data.trim());f.forEach((n,i)=>{n.data=i?'':t});if(!f.length)e.append(t)},fuera=e=>{if(e)e.style.setProperty('display','none','important')};
  const limpia=e=>{if(e&&DESDE.test(e.textContent)){const w=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);while(w.nextNode())if(DESDE.test(w.currentNode.data))w.currentNode.data=w.currentNode.data.replace(DESDE,'')}};
  $$('main h1,.d-res-tit strong').forEach(limpia);
  const sal=$('.bf-salidas');if(sal){pon($('.bf-step',sal.closest('.bf-card')),E);fuera(sal)}
  // Buggy y jet ski: «Salida: Punta Cana únicamente» y la frase de la recogida.
  const solo=$('#saona>p:first-child>strong:first-child');if(solo&&/Punta Cana/.test(solo.parentElement.textContent)){const p=solo.parentElement;if(p.nextElementSibling?.matches('p'))fuera(p.nextElementSibling);p.textContent=E}
  const bus=$$('.d-datos strong').find(e=>clean(e)===W.recoge);if(bus){bus.textContent=V.insignia;const t=bus.nextElementSibling;if(t)t.textContent=E}
  // Ni el transporte desde el hotel ni la frase «desde la recogida» le tocan.
  fuera($('.d-datos>div:first-child span'));fuera($('.bt-inc li'));
  $$('main li[data-f=bus]').forEach(li=>{if(li.closest('.vip-includes-grid'))pon($('span',li)||li,PC.v);else fuera(li)});
  $$('main .jet-list li').forEach(li=>{if(/US\$.*US\$/.test(li.textContent)&&/Miches/.test(li.textContent))fuera(li)});
  $$('.buggy-duration').forEach(p=>{if(p.querySelector('strong'))return;const t=p.textContent;if(/^[^.]*\d PM\. /.test(t))p.textContent=t.replace(/^[^.]*\d PM\. /,'');else if(/\d AM · /.test(t))fuera(p)});
  const pasos=$$('main li h3[data-f=bus]').filter(h=>h.nextElementSibling?.matches('p')&&!h.closest('.vip-includes-grid')),num=h=>(clean(h).match(/^\d+\. /)||[''])[0];
  if(pasos[0]){pon(pasos[0],num(pasos[0])+E);pasos[0].nextElementSibling.textContent=city?V.ciudadI:PC.i}
  if(pasos.length>1){const u=pasos[pasos.length-1];pon(u,num(u)+PC.f);u.nextElementSibling.textContent=PC.g}
  // La entradilla: sin «desde Punta Cana» ni la frase de que lo recogemos. En el jet ski, sin «la recogida es antes».
  const RECOGE=/recog|pick|chercher|prise en charge|buscamos|embarque é|prendere|prelievo|holen|abholung/i,sinFrase=p=>{const f=p.textContent.split(/(?<=\.) /);if(f.length>1&&RECOGE.test(f[f.length-1]))p.textContent=f.slice(0,-1).join(' ')};
  $$('main>p,main>section:first-of-type>p').slice(0,3).forEach(p=>{if(p.children.length)return;if(/Punta Cana/.test(p.textContent))p.textContent=p.textContent.replace(/ (desde|from|depuis|saindo de|de|da|ab) Punta Cana/,'');sinFrase(p)});
  $$('.d-res .bf-hint').forEach(p=>{if(!p.children.length)sinFrase(p)});
  // Delfines: el suplemento y los días de Bayahíbe, y elegir la salida, no le tocan.
  if(DELFIN.test(path)){const zona=$('input[name=bf-origin]')?.closest('.bf-card');fuera(zona);$$('.d-res .bf-hint').filter(e=>/US\$/.test(e.textContent)&&/Bayah/.test(e.textContent)).forEach(fuera);$$('main p,.d-res p').filter(e=>/^[^.;]*Punta Cana[^.;]*;[^.]*Bayah/.test(e.textContent)).forEach(fuera);$$('main a[href*="guia-recogida"]').forEach(fuera);$$('main p').forEach(p=>{if(!p.children.length)p.textContent=p.textContent.replace(/, (transporte de ida y vuelta|round[- ]trip transport|transport aller-retour|transporte de ida e volta|trasporto andata e ritorno|Hin- und Rücktransport)(?=,| )/i,'')})}
  // Los resúmenes los reescriben las propias páginas en cada cambio.
  for(const [q,ajuste] of [['#bt-summary',t=>t.replace(DESDE,'').replace(/ · [^·\n]*(Punta Cana|Bayah[ií]be|Santo Domingo)[^·\n]*$|(\n[^·\n]*) · [^·\n]*:? *(Punta Cana|Bayah[ií]be)$/,(m,a,b)=>(b||'')+' · '+E)],['#booking-origin',()=>E]]){
   const e=$(q);if(!e)continue;const ajusta=()=>{if(!e.textContent||e.textContent.includes(E))return;const t=city&&q==='#bt-summary'?e.textContent.replace(DESDE,'').replace(/ · [^·\n]*$/,' · '+E):ajuste(e.textContent);if(t!==e.textContent)e.textContent=t};
   new MutationObserver(ajusta).observe(e,{childList:true,characterData:true,subtree:true});ajusta()}
 }
 // Marcó otra zona pero escribió un hotel de la capital y aceptó ir por su cuenta: su zona pasa a ser Santo Domingo.
 addEventListener('bt-ciudad',()=>{
  guardaZona('sd');try{sessionStorage.setItem('d-modo',ruta(location.href)+' own')}catch{}
  $$('.d-mizona').forEach(p=>{const t=$('span',p);if(t)t.textContent=t.textContent.replace(/:.*$/,': '+zonas.sd+' · ')});porCuenta();
 });

 // ── La zona elegida no tiene recogida para esta excursión ──
 // Se dice claro, en la ficha y en la reserva, y se ofrece qué hacer. En la reserva no se avanza sin elegir.
 async function sinRecogida(main,body){
  let k=null;try{k=localStorage.getItem('d-lugar')||sessionStorage.getItem('d-lugar')}catch{}
  if(!k)return null;
  // Con zona elegida y recogida: una línea pequeña para poder corregirla.
  const cambiar=()=>{if($('.d-res:not([hidden])',document))guardaDatos(location.href);try{localStorage.removeItem('d-lugar');sessionStorage.removeItem('d-lugar');sessionStorage.removeItem('d-modo')}catch{}if(!$('.d-res:not([hidden])',document))location.reload();else{history.replaceState(null,'','#reservar');location.reload()}};
  const linea=()=>{const L={es:['Te hospedas en','Cambiar'],en:['You are staying in','Change'],fr:['Vous logez à','Changer'],pt:['Você se hospeda em','Mudar'],it:['Alloggi a','Cambia'],de:['Ihre Unterkunft','Ändern']}[lang];
   const nueva=()=>{const p=make('p','d-mizona');p.dataset.ok='1';p.append(make('span','',L[0]+': '+(zonas[k])+' · '),button('',L[1],cambiar));return p};
   const top=nueva(),at=$('.bt-top-review',main)||$('h1',main)?.nextElementSibling;if(at)at.before(top);else main.prepend(top);
   const inside=nueva();body.prepend(inside);
   // Parque desde Bayahíbe o Miches: el suplemento y el turno se dicen antes de elegir.
   if((k==='bay'||k==='mi')&&PARQUE.test(location.pathname)){const t=V.parque.replace('#',zonas[k]).replace('@',k==='bay'?100:180);top.after(make('p','d-mizona d-parque',t));inside.append(make('small','d-parque-r',t))}
   return inside};
  if(!zonas[k])return linea();
  const T={es:['En # no tenemos recogida para esta excursión.','Cambiar mi zona'],en:['We have no pick-up in # for this excursion.','Change my area'],fr:['Nous n’avons pas de prise en charge à # pour cette excursion.','Changer ma zone'],pt:['Não temos busca em # para este passeio.','Mudar minha região'],it:['Per questa escursione non abbiamo il prelievo a #.','Cambiare zona'],de:['Für diesen Ausflug gibt es keine Abholung in #.','Gegend ändern']}[lang];
  const page=h=>new URL(h,location.href).pathname.replace(/\.html$/,''),home=(lang==='es'?'':'/'+lang)+'/';
  let go;
  try{
   const doc=new DOMParser().parseFromString(await (await fetch(home)).text(),'text/html');
   const card=$$('.tour',doc).find(c=>$$('a[href]',c).some(a=>page(a.getAttribute('href'))===page(location.href)));
   if(!card)return null;go=salidasDe(card).go;
  }catch{return null}
  // Las otras salidas de esta misma excursión. Si el cliente toca una, esa pasa a ser su zona.
  document.addEventListener('click',e=>{const h=e.target.closest?.('a[href]')?.getAttribute('href');if(!h)return;
   const v=['pc','bay','sd'].find(z=>go[z]&&page(go[z].href)===page(h)&&page(h)!==page(location.href));
   if(v){guardaZona(v);try{sessionStorage.removeItem('d-modo')}catch{}}},true);
  // Entró directo a otra salida (un enlace, un anuncio): se le lleva a la de su zona.
  // Solo entre salidas de la misma excursión: un programa de delfines no es otra salida.
  if(go[k]&&Object.values(go).some(g=>page(g.href)===page(location.href))&&page(go[k].href)!==page(location.href)){const u=new URL(go[k].href,location.href);u.search=location.search;u.hash=location.hash;location.replace(u.href);return null}
  if(go[k])return linea();
  porCuenta();
  window.btSinRecogida=true;document.dispatchEvent(new Event('bt-zona'));
  const radio=v=>$('.bf-how input[value="'+v+'"]',document)||$('input[name="transport"][value="'+v+'"]',document)||$('input[name="bf-origin"][value="'+v+'"]',document);
  // «Recógeme en mi hotel» no se ofrece: en su zona no hay.
  $$('.bf-how input[value=pickup],input[name=transport][value=pickup]').forEach(r=>{const l=r.closest('label');if(l)l.style.setProperty('display','none','important')});
  const panels=[],marks={};
  const YA={es:'Vas por tu cuenta',en:'You get there on your own',fr:'Vous venez par vos propres moyens',pt:'Você vai por conta própria',it:'Arrivi per conto tuo',de:'Sie reisen selbst an'}[lang];
  // Una vez elegido no se pregunta de nuevo: queda una línea con «Cambiar», también dentro de la reserva.
  const listo=v=>{const si=v==='own';root.classList.toggle('d-elegido',si);panels.forEach(p=>{p.classList.toggle('d-listo',si);if(si)$('.d-elegido-t',p).textContent=YA+' · '})};
  const otraVez=()=>{listo('');try{sessionStorage.removeItem('d-modo');sessionStorage.removeItem('d-propio')}catch{}};
  const choose=(v,on)=>{const r=radio(v);if(r&&on!==false)r.click();panels.forEach(p=>{p.dataset.ok='1';$$('button[data-v]',p).forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v))});listo(v);try{sessionStorage.setItem('d-modo',page(location.href)+' '+v)}catch{}};
  const build=()=>{
   const p=make('section','d-lugar d-nohay'),opts=make('div','d-opciones');p.setAttribute('role','status');
   const add=(v,text,fn)=>{const b=button('d-mas',text,fn);if(v){b.dataset.v=v;b.setAttribute('aria-pressed','false')}opts.append(b)};
   if(radio('own'))add('own',W.voySolo,()=>choose('own'));
   const see=make('a','',W.verSi+zonas[k]);see.href=home;
   const change=button('d-cambia',T[1],cambiar);
   p.append(make('h2','',k==='sd'&&CIUDAD.test(location.pathname)?V.ciudadT:T[0].replace('#',zonas[k])));const ya=make('p','d-elegido-l');ya.append(make('span','d-elegido-t'),button('',{es:'Cambiar',en:'Change',fr:'Changer',pt:'Mudar',it:'Cambia',de:'Ändern'}[lang],otraVez));
   p.append(opts,see,change,ya);panels.push(p);return p;
  };
  const top=build(),at=$('.bt-top-review',main)||$('h1',main)?.nextElementSibling;
  if(at)at.before(top);else main.prepend(top);
  const inside=build();body.prepend(inside);
  try{const [where,v]=(sessionStorage.getItem('d-modo')||'').split(' ');if(where===page(location.href)&&v&&radio(v))choose(v)}catch{}
  return inside;
 }

 // ── Inicio ──
 function home(){
  const box=$('#excursiones'),cards=$$('.tour',box),filters=$$('.filter',box),grid=$('.grid',box);
  root.classList.add('d-home');
  const names=zonas;
  const data=cards.map(card=>{
   const {go}=salidasDe(card);
   const price=$('.tour-price strong',card),link=make('a','d-card-link',W.ver);
   const nota=make('p','d-nota-zona');nota.hidden=true;$('.info',card).append(nota);const foot=make('div','d-card-pie');foot.append($('.tour-price',card),link);$('.info',card).append(foot);$('.sal-card',card)?.prepend(figure('calendario'));
   return {card,go,nota,price,base:price?.textContent,link,cat:card.dataset.category};
  });
  let place='pc',cat='Todas',chosen=false;
  // La zona elegida se recuerda: la próxima visita entra directo.
  try{const s=localStorage.getItem('d-lugar')||sessionStorage.getItem('d-lugar');if(names[s]){place=s;chosen=true}}catch{}
  const pick=k=>{place=k;chosen=true;guardaZona(k);draw()};
  const panel=make('section','d-lugar'),h=make('h2','',W.donde),row=make('div','d-lugares'),tip=make('p');
  const places=Object.entries(names).map(([k,n])=>{const b=button('',n,()=>pick(k));b.dataset.k=k;b.prepend(figure(figs[k]));row.append(b);return b});
  panel.append(h,make('p','d-empieza',W.empieza),row,tip);otroLugar(row);
  const review=$('.bt-top-review');(review||box).before(panel);
  $('h2',box).textContent=W.que;
  filters.forEach(b=>{
   const first=data.find(d=>d.cat===b.dataset.filter),src=first?$('img',first.card):$('.hero img');
   if(src){const i=new Image();const s=(src.getAttribute('srcset')||'').split(' ')[0]||src.getAttribute('src');i.onerror=()=>{i.onerror=null;i.src=s};i.src=s.replace(/-(320|480)\.webp/,'-168.webp');i.alt='';i.width=i.height=84;b.prepend(i)}
   b.onclick=()=>{cat=b.dataset.filter;draw()};
  });
  const count=make('h3','d-cuenta');grid.before(count);
  const miLink=make('a','d-miches');miLink.hidden=true;miLink.href=(g=>(g==='es'?'':'/'+g)+'/excursiones-desde-miches')(document.documentElement.lang.slice(0,2));miLink.append(figure('columpio'),make('span','',W.verMiches));grid.after(miLink);
  // Debajo de las de su zona, las que puede hacer llegando por su cuenta.
  const propia=make('section','d-propia'),propiaP=make('p'),grid2=make('div','grid');propia.append(make('h3','d-cuenta',V.propia),propiaP,grid2);propia.hidden=true;miLink.after(propia);
  const easy=make('section','d-facil');easy.append(make('h2','',W.facil));
  const ol=make('ol');[[W.p1,'calendario'],[W.p2,'cartera'],[W.p3,'celular']].forEach(([t,f])=>{const li=make('li');li.append(figure(f),make('span','',t));ol.append(li)});easy.append(ol,make('p','',W.nota));
  box.after(easy);
  // Quien toca una excursión sin haber elegido responde primero desde dónde sale.
  function ask(d){
   const q=make('dialog','d-pregunta'),t=make('h2','',W.sales),opts=make('div','d-lugares'),x=button('d-mas',W.cierra,()=>q.close());
   // Si la excursión no recoge en su zona: ver las que sí, o elegir otra.
   const otra=button('d-mas',W.otra,()=>{t.textContent=W.sales;opts.hidden=false;x.textContent=W.cierra;otra.hidden=sola.hidden=true}),sola=button('d-mas',W.voySolo,()=>{q.close();d.link.click()});otra.hidden=sola.hidden=true;
   q.setAttribute('aria-label',W.sales);
   function answer(k){
    pick(k);
    if(d.go[k]){q.close();d.link.click();return}
    opts.hidden=true;otra.hidden=sola.hidden=false;q.classList.add('d-sin');
    t.textContent=W.noSale+names[k]+'.';x.textContent=W.verSi+names[k];
   }
   Object.entries(names).forEach(([k,n])=>{const b=button('',n,()=>answer(k));b.prepend(figure(figs[k]));opts.append(b)});
   q.append(t,opts,sola,x,otra);otroLugar(opts,clean($('h3,h2',d.card)));q.addEventListener('click',e=>{if(e.target===q)q.close()});q.addEventListener('close',()=>q.remove());
   document.body.append(q);q.showModal();
  }
  box.addEventListener('click',e=>{
   const d=data.find(x=>x.card.contains(e.target));if(!d)return;
   // Por su cuenta: la ficha ya abre con esa opción marcada.
   if(chosen){if(!d.go[place]&&e.target.closest('a[href]'))try{sessionStorage.setItem('d-modo',ruta(d.go.pc.href)+' own')}catch{}return}
   e.preventDefault();e.stopPropagation();ask(d);
  },true);
  function draw(){
   root.classList.toggle('d-sin-lugar',!chosen);
   places.forEach(b=>b.setAttribute('aria-pressed',chosen&&b.dataset.k===place));
   filters.forEach(b=>b.setAttribute('aria-pressed',b.dataset.filter===cat));
   // Solo se ven las categorías que tienen excursiones.
   filters.forEach(b=>{b.hidden=b.dataset.filter!=='Todas'&&!data.some(d=>d.cat===b.dataset.filter)});
   tip.textContent=!chosen?W.pideZona:place==='mi'?W.miches:W.aviso+(place==='bay'?' '+V.taxi:'');
   miLink.hidden=place!=='mi';
   const list=data.filter(d=>d.go[place]&&(cat==='Todas'||d.cat===cat));
   const solas=chosen?data.filter(d=>!d.go[place]&&(cat==='Todas'||d.cat===cat)):[];
   data.forEach(d=>{const sola=solas.includes(d),en=sola?grid2:grid,ciudad=sola&&place==='sd'&&/\/santo-domingo(\.html)?$/.test(d.go.pc.href);en.append(d.card);d.card.hidden=!sola&&!list.includes(d);
    d.nota.textContent=ciudad?V.ciudad:sola?V.insignia:place==='sd'&&chosen&&/-desde-santo-domingo/.test(d.go.sd?.href||'')?V.seis:'';d.nota.hidden=!d.nota.textContent;
    if(sola){d.link.href=d.go.pc.href;if(d.price)d.price.textContent=d.base}});
   propia.hidden=!solas.length;propiaP.textContent=V.propiaP.replace('#',names[place]);
   list.forEach(d=>{const t=d.go[place];d.link.href=t.href;if(d.price)d.price.textContent=/US\$/.test(t.price||'')&&d.card.querySelector('.salidas')&&(t!==d.go.pc||!d.card.dataset.bay)?t.price:d.base});
   count.hidden=!chosen;count.textContent=W.desde+' '+names[place]+' · '+list.length;
   // En una categoría sin salidas desde ese lugar solo quedan las de llegar por su cuenta.
   count.hidden=!chosen||!list.length;
  }
  draw();
 }

 // Pregunta o apartado que se abre al tocarlo.
 const fold=(h,nodes)=>{const d=make('details','d-duda'+(h.dataset?.t?' d-'+h.dataset.t:'')),s=make('summary'),k=h.dataset?.f||{si:'escudo',no:'celular',ojo:'casco'}[h.dataset?.t];if(k)s.append(figure(k));s.append(make('span','',clean(h)));d.append(s,...nodes);return d};

 // ── Ondas de agua al tocar, como un cristal mojado ──
 // Solo se mueven transform y opacity (lo hace la tarjeta gráfica) y cada onda se borra al terminar. Apagadas si el
 // teléfono tiene poca memoria o el visitante pidió menos movimiento.
 function water(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||navigator.deviceMemory<=2||navigator.connection?.saveData)return;
  let live=0,x=0,y=0;
  const drop=(px,py,soft)=>{
   if(live>=6)return;live++;
   const w=make('span','d-onda'+(soft?' d-suave':''));w.setAttribute('aria-hidden','true');w.style.left=px+'px';w.style.top=py+'px';
   w.append(make('i'),make('i'));(document.querySelector('dialog[open]')||document.body).append(w);
   setTimeout(()=>{w.remove();live--},1150);
  };
  addEventListener('pointerdown',e=>{if(e.button||e.target.closest?.('input,select,textarea'))return;x=e.clientX;y=e.clientY;drop(x,y)},{passive:true});
  addEventListener('touchmove',e=>{const t=e.touches[0];if(!t||e.touches.length>1||Math.hypot(t.clientX-x,t.clientY-y)<90)return;x=t.clientX;y=t.clientY;drop(x,y,true)},{passive:true});
 }

 // ── Lo común a todas las páginas: barra de abajo, WhatsApp y pie ──
 const M={
  es:{exc:'Excursiones',guias:'Guías',preg:'Preguntas',faq:'Preguntas frecuentes',lema:'Excursiones en Punta Cana y toda República Dominicana. Te recogemos en tu hotel.',ayuda:'Escríbenos por WhatsApp',indice:'En esta guía',busca:'Busca tu pregunta',ej:'Ejemplo: niños, pago, lluvia',nada:'No encontramos esa pregunta. Escríbenos por WhatsApp y te la respondemos.',menu:'Menú'},
  en:{exc:'Excursions',guias:'Guides',preg:'Questions',faq:'Frequently asked questions',lema:'Excursions in Punta Cana and across the Dominican Republic. We pick you up at your hotel.',ayuda:'Message us on WhatsApp',indice:'In this guide',busca:'Search your question',ej:'Example: children, payment, rain',nada:'We could not find that question. Message us on WhatsApp and we will answer it.',menu:'Menu'},
  fr:{exc:'Excursions',guias:'Guides',preg:'Questions',faq:'Questions fréquentes',lema:'Excursions à Punta Cana et dans toute la République dominicaine. Nous venons vous chercher à votre hôtel.',ayuda:'Écrivez-nous sur WhatsApp',indice:'Dans ce guide',busca:'Cherchez votre question',ej:'Exemple : enfants, paiement, pluie',nada:'Nous n’avons pas trouvé cette question. Écrivez-nous sur WhatsApp et nous y répondrons.',menu:'Menu'},
  pt:{exc:'Passeios',guias:'Guias',preg:'Perguntas',faq:'Perguntas frequentes',lema:'Passeios em Punta Cana e em toda a República Dominicana. Buscamos você no seu hotel.',ayuda:'Escreva para nós no WhatsApp',indice:'Neste guia',busca:'Busque sua pergunta',ej:'Exemplo: crianças, pagamento, chover',nada:'Não encontramos essa pergunta. Escreva para nós no WhatsApp e respondemos.',menu:'Menu'},
  it:{exc:'Escursioni',guias:'Guide',preg:'Domande',faq:'Domande frequenti',lema:'Escursioni a Punta Cana e in tutta la Repubblica Dominicana. Veniamo a prenderti al tuo hotel.',ayuda:'Scrivici su WhatsApp',indice:'In questa guida',busca:'Cerca la tua domanda',ej:'Esempio: bambini, pagamento, pioggia',nada:'Non abbiamo trovato questa domanda. Scrivici su WhatsApp e ti rispondiamo.',menu:'Menu'},
  de:{exc:'Ausflüge',guias:'Reiseführer',preg:'Fragen',faq:'Häufige Fragen',lema:'Ausflüge in Punta Cana und der ganzen Dominikanischen Republik. Wir holen Sie an Ihrem Hotel ab.',ayuda:'Schreiben Sie uns auf WhatsApp',indice:'In diesem Reiseführer',busca:'Suchen Sie Ihre Frage',ej:'Beispiel: Kinder, Zahlung, Regen',nada:'Wir haben diese Frage nicht gefunden. Schreiben Sie uns auf WhatsApp, wir antworten Ihnen.',menu:'Menü'}
 }[lang];
 const base=lang==='es'?'':'/'+lang,RUTAS=[[M.exc,(base||'')+'/#excursiones','estrella'],[M.guias,base+'/guias','guia'],[M.preg,base+'/guia-preguntas-frecuentes','pregunta']];
 // La barra de arriba se esconde al bajar y vuelve al subir un poco. Arriba del todo, con el menú de idiomas abierto o con el teclado en ella, se queda.
 function barra(){
  const head=$('body>header');if(!head)return;
  let antes=scrollY,giro=scrollY,abajo=false,pide=false;
  const pon=v=>root.classList.toggle('d-baja',v);
  const mira=()=>{pide=false;
   const y=Math.max(0,Math.min(scrollY,root.scrollHeight-innerHeight));if(y===antes)return;
   if((y>antes)!==abajo){abajo=!abajo;giro=antes}
   antes=y;
   if(y<80)pon(false);
   else if(abajo&&y-giro>10&&!$('details[open]',head)&&!$(':focus-visible',head))pon(true);
   else if(!abajo&&giro-y>6)pon(false)};
  addEventListener('scroll',()=>{if(!pide){pide=true;requestAnimationFrame(mira)}},{passive:true});
  head.addEventListener('focusin',()=>pon(false));
  // En el inicio, tocar el nombre sube al principio sin volver a cargar.
  const casa=$('strong>a,a.brand',head);
  if(casa&&root.classList.contains('d-home'))casa.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})});
 }
 function common(){
  const wa=$('body>.bt-whatsapp'),head=$('body>header'),tour=root.classList.contains('d-tour'),wide=matchMedia('(min-width:980px)');
  let tabs=null;
  if(!tour){
   tabs=make('nav','d-tabs');tabs.setAttribute('aria-label',M.menu);
   const here=location.pathname.replace(/\/$/,'').replace(/\.html$/,'');
   RUTAS.forEach(([t,u,f],i)=>{const a=make('a');a.href=u;a.append(figure(f),make('span','',t));
    const on=[here===base,/\/guia/.test(here)&&!/preguntas/.test(here),/preguntas/.test(here)][i];if(on)a.setAttribute('aria-current','page');tabs.append(a)});
   document.body.append(tabs);
  }
  // En computadora WhatsApp va en la cabecera; en el teléfono, en la barra de abajo. Así nunca tapa nada.
  if(wa&&head){
   const spot=document.createComment('');wa.before(spot);
   const put=()=>{if(wide.matches)($('.bt-language',head)||head.lastElementChild).before(wa);else if(tabs)tabs.append(wa);else spot.after(wa)};
   put();wide.addEventListener('change',put);
  }
  const foot=$('body>footer');
  if(foot){
   const mia=foot.querySelector('a[href$="/excursiones-desde-miches"]');
   const old=[...foot.childNodes].filter(n=>n.nodeType===3||n.matches?.('a')||n.tagName==='P'&&!n.id);old.forEach(n=>n.remove());
   const box=make('div','d-pie'),who=make('div'),links=make('nav');links.setAttribute('aria-label','Beditours');
   who.append(make('strong','','Beditours'),make('p','',M.lema));
   [[M.exc,RUTAS[0][1]],[M.guias,RUTAS[1][1]],[M.faq,RUTAS[2][1]]].forEach(([t,u])=>{const a=make('a','',t);a.href=u;links.append(a)});
   if(wa){const a=make('a','',M.ayuda);a.href=wa.href;a.target='_blank';a.rel='noopener noreferrer';links.append(a)}
   if(mia){mia.removeAttribute('style');links.append(mia)}
   box.append(who,links);foot.prepend(box);
  }
 }

 // ── Una guía por dentro ──
 function article(a){
  root.classList.add('d-articulo');
  const path=location.pathname,[,tema,f]=GUIA.find(g=>g[0].test(path))||[0,3,'guia'],title=$('h1',a),cover=$(':scope>figure',a);
  const tag=make('p','d-g-tema',TEMAS[tema]);tag.prepend(figure(f));title.before(tag);
  if(cover){cover.classList.add('d-g-portada');a.prepend(cover)}
  $$('.bt-resumen ul',a).forEach(u=>u.dataset.t='si');
  // Tablas de cuatro columnas o más: en el teléfono, una tarjeta por fila.
  $$('table',a).forEach(t=>{const th=$$('thead th',t).map(clean);$$('tbody tr',t).forEach(r=>[...r.children].forEach((c,i)=>c.dataset.l=th[i]||''));if(th.length>3)t.classList.add('d-t-fichas')});
  const all=/preguntas/.test(path),zone=all?a:$('.bt-faq',a);
  if(zone)$$(':scope>h3',zone).forEach(h=>{const rest=[];let e=h.nextElementSibling;while(e&&/^(P|UL|OL)$/.test(e.tagName)){rest.push(e);e=e.nextElementSibling}const d=fold(h,rest);if(h.id)d.id=h.id;h.replaceWith(d)});
  // Índice de la guía.
  const heads=$$(':scope>h2,.bt-faq>h2',a);heads.forEach((h,i)=>{if(!h.id)h.id='s'+(i+1)});
  const list=()=>{const o=make('ol');heads.forEach(h=>{const li=make('li'),l=make('a','',clean(h));l.href='#'+h.id;li.append(l);o.append(li)});return o};
  if(heads.length>2){
   const d=make('details','d-indice'),s=make('summary');s.append(figure('guia'),make('span','',M.indice));d.append(s,list());d.addEventListener('click',e=>{if(e.target.closest('a'))d.open=false});
   const after=$('.bt-resumen',a)||$('.lead',a)||title;after.after(d);if(all)d.open=true;
   const side=make('aside','d-lado'),nav=make('nav');nav.setAttribute('aria-label',M.indice);nav.append(make('strong','',M.indice),list());side.append(nav);
   const go=$('.related a',a);if(go){const c=make('a','d-coral',clean(go));c.href=go.getAttribute('href');side.append(c)}
   a.after(side);a.parentElement.classList.add('d-dos');
  }
  if(all){
   const form=make('div','d-busca'),label=make('label','',M.busca),input=make('input'),none=make('p','',M.nada),norm=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
   input.type='search';input.placeholder=M.ej;input.autocomplete='off';label.append(input);none.hidden=true;none.setAttribute('role','status');form.append(label,none);
   ($('.d-indice',a)||$('.lead',a)).before(form);
   const items=$$('.d-duda',a).map(d=>({d,t:norm(clean(d))}));
   input.addEventListener('input',()=>{
    const words=norm(input.value).split(/\s+/).filter(w=>w.length>1);let n=0;
    // Si la palabra exacta no está, basta con que empiece igual: «lluvia» encuentra «llueve».
    const root3=w=>' '+w.slice(0,3),look=f=>{n=0;items.forEach(x=>{const ok=words.every(w=>f(x.t,w));x.d.hidden=!ok;n+=ok})};
    look((t,w)=>t.includes(w));if(!n)look((t,w)=>w.length>3&&(' '+t.replace(/[^a-z0-9]+/g,' ')).includes(root3(w)));
    none.hidden=n>0;const idx=$('.d-indice',a);if(idx)idx.hidden=words.length>0;
    heads.forEach(h=>{let e=h.nextElementSibling,any=false;while(e&&e.tagName!=='H2'){if(e.matches('.d-duda')&&!e.hidden)any=true;e=e.nextElementSibling}h.hidden=!any});
   });
  }
 }

 // ── Reseñas en el inicio: una corta que va cambiando y una ventana para leerlas sin salir de la página ──
 // Nota real de la ficha de Google, puesta a mano: {nota:'4,9',total:120}. Mientras sea null no se enseña ninguna nota.
 const NOTA=null;
 const R={"es":["Reseñas de Google","Ver más reseñas","Lo que dicen nuestros clientes","Una selección de opiniones de 5 estrellas en Google, en el idioma en que las escribieron.","Reservar ahora","Ver todas en Google Maps","Cerrar","reseñas"],"en":["Google reviews","See more reviews","What our guests say","A selection of 5-star reviews on Google, in the language they were written.","Book now","See all on Google Maps","Close","reviews"],"fr":["Avis Google","Voir plus d’avis","Ce que disent nos clients","Une sélection d’avis 5 étoiles sur Google, dans leur langue d’origine.","Réserver maintenant","Voir tous les avis sur Google Maps","Fermer","avis"],"pt":["Avaliações do Google","Ver mais avaliações","O que dizem nossos clientes","Uma seleção de avaliações de 5 estrelas no Google, no idioma em que foram escritas.","Reservar agora","Ver todas no Google Maps","Fechar","avaliações"],"it":["Recensioni Google","Vedi altre recensioni","Cosa dicono i nostri clienti","Una selezione di recensioni a 5 stelle su Google, nella lingua in cui sono state scritte.","Prenota ora","Vedi tutte su Google Maps","Chiudi","recensioni"],"de":["Google-Bewertungen","Mehr Bewertungen ansehen","Das sagen unsere Gäste","Eine Auswahl von 5-Sterne-Bewertungen bei Google, in der Originalsprache.","Jetzt buchen","Alle auf Google Maps ansehen","Schließen","Bewertungen"]}[lang];
 function reviews(){
  const card=$('.bt-top-review'),maps=$('#resenas a[href*="maps"]');if(!card)return;
  const list=$$('.bt-track .bt-review').map(r=>({name:clean($('figcaption',r)).replace(/ · Google$/,''),text:$('blockquote',r).textContent,lang:$('blockquote',r).lang}));
  if(list.length<2)return;
  const stars=()=>{const s=make('span','bt-stars','★★★★★');s.setAttribute('role','img');s.setAttribute('aria-label','5/5');return s};
  const face=x=>{const f=make('span','d-r-cara',x.name.charAt(0).toUpperCase());f.setAttribute('aria-hidden','true');return f};
  const quote=x=>{const q=make('blockquote','',x.text);q.lang=x.lang;return q};
  const top=make('div','d-r-top');if(NOTA)top.append(make('strong','d-r-nota',NOTA.nota));top.append(stars(),make('span','d-r-de',NOTA?R[0]+' · '+NOTA.total:R[0]));
  const one=make('div','d-r-una'),more=button('d-r-mas',R[1],()=>open());
  card.classList.add('d-resena');card.replaceChildren(top,one,more);
  let i=0,stop=false,win=null;
  const paint=()=>{const x=list[i],b=make('div','d-r-texto');b.append(quote(x),make('span','d-r-nombre',x.name));one.replaceChildren(face(x),b)};paint();
  for(const [on,off,t] of [['pointerenter','pointerleave',0],['focusin','focusout',0],['touchstart','touchend',8000]]){card.addEventListener(on,()=>stop=true,{passive:true});card.addEventListener(off,()=>setTimeout(()=>stop=false,t),{passive:true})}
  let seen=false;new IntersectionObserver(e=>seen=e[0].isIntersecting).observe(card);
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)setInterval(()=>{if(seen&&!stop&&!document.hidden&&!win?.open){i=(i+1)%list.length;paint()}},6500);
  let after=null;
  function open(){
   if(!win){
    win=make('dialog','d-r-ventana');win.setAttribute('aria-labelledby','d-r-t');
    const head=make('div','d-r-cab'),t=make('div'),h=make('h2','',R[2]);h.id='d-r-t';t.append(h,make('p','',R[3]));
    const x=button('d-ico-b','',()=>win.close());x.setAttribute('aria-label',R[6]);x.append(icon(I.cerrar));head.append(t,x);
    const all=make('div','d-r-lista');all.tabIndex=0;list.forEach(r=>{const f=make('figure'),c=make('figcaption'),n=make('span','',r.name);c.append(face(r),n,stars());f.append(c,quote(r));all.append(f)});
    const foot=make('div','d-r-pie'),go=button('d-coral',R[4],()=>{after=()=>$('#excursiones').scrollIntoView({block:'start'});win.close()});foot.append(go);
    if(maps){const a=make('a','',R[5]);a.href=maps.href;a.target='_blank';a.rel='noopener noreferrer';foot.append(a)}
    win.append(head,all,foot);document.body.append(win);
    win.addEventListener('click',e=>{if(e.target===win)win.close()});
    win.addEventListener('close',()=>{root.classList.remove('d-lee');if(history.state?.r)history.back();else end()});
    const end=()=>{const f=after;after=null;if(f)requestAnimationFrame(f)};
    addEventListener('popstate',()=>{if(win.open)win.close();else end()});
   }
   win.showModal();root.classList.add('d-lee');$('.d-r-lista',win).scrollTop=0;
   try{history.pushState({r:1},'')}catch{}
  }
 }

 // ── Guías: una tarjeta por guía, con su foto, su tema y su figurita ──
 // Una guía nueva sin regla propia sale en «Organiza tu viaje».
 const TEMAS={"es":["Todas","Mar e islas","Aventura y cultura","Organiza tu viaje"],"en":["All","Sea and islands","Adventure and culture","Plan your trip"],"fr":["Tous","Mer et îles","Aventure et culture","Préparez votre voyage"],"pt":["Todos","Mar e ilhas","Aventura e cultura","Organize sua viagem"],"it":["Tutte","Mare e isole","Avventura e cultura","Organizza il viaggio"],"de":["Alle","Meer und Inseln","Abenteuer und Kultur","Reise planen"]}[lang];
 const GUIA=[[/preguntas/,3,'pregunta'],[/samana-o-santo/,2,'caballo'],[/ballena/,1,'ballena'],[/snorkel/,1,'snorkel'],[/recogida|traslado/,3,'bus'],[/saona-o-catalina/,1,'estrella'],[/saona|catalina|catamaran|playa/,1,'cat'],[/santo-domingo/,2,'monumento'],[/buggy|polaris/,2,'buggy'],[/caballo/,2,'caballo'],[/samana/,2,'cascada'],[/delfin/,1,'delfin'],[/familia/,3,'grupo'],[/llevar/,3,'bolsa'],[/epoca|clima/,3,'sol'],[/que-hacer/,3,'palmera']];
 function guides(){
  const cards=$$('.guide-card').filter(c=>$('a[href*="/guia-"]',c)&&$('img',c)),list=$('#guide-list');
  const data=cards.map(card=>{
   const href=$('a[href*="/guia-"]',card).getAttribute('href'),[,tema,f]=GUIA.find(g=>g[0].test(href))||[0,3,'guia'];
   const photo=make('div','d-g-foto'),info=make('div','d-g-info'),title=$('h2,h3',card),text=$('p',card),link=$$(':scope>a',card).pop();
   const h=make('h3','',clean(title));link.classList.add('d-card-link');
   photo.append($('img',card),figure(f));info.append(make('span','d-g-tema',TEMAS[tema]),h,text,link);
   card.classList.add('d-guia-card');card.replaceChildren(photo,info);
   return {card,tema};
  });
  if(!list||data.length<6)return;
  const row=make('div','d-temas'),chips=TEMAS.map((t,i)=>{const b=button('',t,()=>show(i));b.prepend(figure(['guia','estrella','buggy','calendario'][i]));row.append(b);return b});
  const show=n=>{chips.forEach((b,i)=>b.setAttribute('aria-pressed',i===n));data.forEach(d=>{d.card.hidden=n>0&&d.tema!==n})};
  list.before(row);show(0);
 }

 // ── Página de una excursión ──
 function tour(main,controls){
  root.classList.add('d-tour');
  const dolphin=!!$('#shop'),form=$('#bt-form')||$('#booking-form'),panel=$('#df-rest')||$('#bt-panel')||$('#booking')||form;
  const start=$('#reserve')||$('#df-start')||$('#bt-start');
  const submit=$('#booking-submit')||$('#bt-submit')||$('#send');
  if(!form||!start||!submit)return;
  const priv=/(lancha|barco|catamaran)-privad/.test(location.pathname),bay=/-desde-bayahibe/.test(location.pathname);

  // Cuadro de cuatro datos.
  const days=$$('.sal-info',document).map(e=>{const s=$('strong',e),t=clean(s);return [t.replace(/^[^:]{3,14}:\s*/,m=>/dur|dau/i.test(m)?'':m),clean(e).replace(t,'').trim()]}).filter(d=>d[0]);
  const own=!!$('.bf-how,.bf-own,input[value=own]',document)||dolphin;
  const facts=make('div','d-datos');
  const cap=t=>t.charAt(0).toUpperCase()+t.slice(1);
  const put=(i,t,s)=>{const d=make('div'),x=make('div');d.append(figure(i),x);x.append(make('strong','',cap(t)));if(s)x.append(make('span','',s));facts.append(d)};
  if(days[1])put('reloj',...days[1]);
  if(days[0])put(days[1]?'calendario':'reloj',...days[0]);
  put('bus',W.recoge,bay?W.suma:own?W.otro:W.hotel);
  priv?put('cartera',W.adelanto,W.resto):put('escudo',W.cancela,W.h24);
  const inc=$('.bt-inc,.bt-includes');
  if(inc)inc.before(facts);

  // Reserva en una pantalla propia, por pasos.
  const wiz=make('div','d-res'),head=make('div','d-res-cab'),body=make('div','d-res-cuerpo'),foot=make('div','d-res-pie');
  wiz.setAttribute('role','dialog');wiz.setAttribute('aria-modal','true');wiz.setAttribute('aria-label',W.reservar);
  const anchor=make('div');anchor.id='d-precios';
  const block=controls.closest('section#precios')||controls;
  const loose=[$('h2#precios',main)].filter(e=>e&&!block.contains(e));
  let n=block.previousElementSibling;while(n&&n.classList.contains('sal-info')){loose.unshift(n);n=n.previousElementSibling}
  block.before(anchor);
  loose.forEach(e=>e.remove());
  body.append(block);if(!block.contains(panel))body.append(panel);
  $$('.quote-note',main).filter(e=>!wiz.contains(e)&&!e.closest('.buggy-units')).forEach(e=>body.append(e));
  const back=button('d-ico-b','',()=>step>1&&step<7?show(pasos()[pasos().indexOf(step)-1]||1):close());back.setAttribute('aria-label',W.atras);back.append(icon(I.atras));
  const shut=button('d-ico-b','',()=>close());shut.setAttribute('aria-label',W.cerrar);shut.append(icon(I.cerrar));
  const title=make('div','d-res-tit'),name=make('strong','',clean($('h1'))),where=make('span'),bars=make('div','d-barras');
  title.append(name,where);bars.setAttribute('aria-hidden','true');
  // El camino de la reserva: cada paso tiene su figurita, y el vehículo de cada excursión va de una a otra hasta su destino.
  const slug=location.pathname.split('/').pop()||'',ride=/^santo-domingo/.test(slug)?'capital':(slug.match(/buggy|polaris|zip|caballo|river|delfin|jet|lancha|barco|samana|adventure|catamaran|vip|catalina/)||['saona'])[0];
  // Vehículo y destino son de la excursión. Cada parada enseña lo que se llena en ese paso: personas, hotel, día, turno, datos y pago.
  const noche=/noche/.test(slug),[lleva,meta]={capital:['bus','tresojos'],buggy:['buggy','pista'],polaris:['buggy','pista'],zip:['tirolina','piscina'],caballo:['jinete','cenote'],river:['bus','rio'],adventure:['bus','cenote'],
   catamaran:['cat','palmera'],delfin:['bus','delfin'],jet:['jet','palmera'],lancha:['lancha','palmera'],barco:['lancha','palmera'],samana:['lancha','palmera'],vip:['cat','palmera'],catalina:['cat','palmera'],saona:['cat','palmera']}[ride],paradas=['grupo','hotel','calendario','reloj','licencia','tarjeta'];
  const car=make('span','d-viaja'),fin=make('span','d-meta-fin');let est=[];
  const camino=tot=>{
   if(est.length===tot)return;
   est.forEach(e=>e.remove());$$('i',bars).forEach(e=>e.remove());bars.style.setProperty('--tot',tot);
   est=paradas.filter((f,n)=>tot>5||n!==3).map((f,n)=>{const s=make('span','d-est'),i=make('i');for(const e of [s,i])e.style.setProperty('--n',n);s.append(figure(f));bars.append(i,s);return s});
  };
  car.append(figure(lleva));fin.append(figure(meta));bars.append(car,fin);if(/cat|lancha|jet/.test(lleva))bars.classList.add('d-mar');
  // Zip line: la persona se desliza por el cable, de parada en parada, y al final cae al agua.
  if(ride==='zip'){
   bars.classList.add('d-tirolina');fin.append(figure('splash'));
   const n='http://www.w3.org/2000/svg',cable=document.createElementNS(n,'svg'),raya=document.createElementNS(n,'path');
   cable.setAttribute('class','d-cable');cable.setAttribute('viewBox','0 0 100 100');cable.setAttribute('preserveAspectRatio','none');raya.setAttribute('d','M0 50H100');cable.append(raya);bars.prepend(cable);
  }
  const quieto=matchMedia('(prefers-reduced-motion:reduce)');
  // Al pasar de paso el vehículo se mece un poco; en el zip line, la persona se balancea al frenar.
  const mece=()=>{if(quieto.matches||!car.animate)return;const g=ride==='zip'?[0,26,-16,9,-4,0]:[0,-7,5,-3,0];car.firstChild.animate(g.map(x=>({transform:'rotate('+x+'deg)'})),{duration:ride==='zip'?1100:700,easing:'ease-in-out'})};
  // Samaná en temporada: el barquito va hacia la ballena.
  if(ride==='samana')main.addEventListener('change',()=>setTimeout(()=>fin.replaceChildren(figure($('input[name="sam-version"]:checked',main)?.value==='ballenas'?'ballena':'palmera'))));
  const photo=$('.d-portada img',main)||$('main figure img,main img'),thumb=make('span','d-mini');
  if(photo){const i=new Image();i.alt='';i.src=photo.currentSrc||photo.src;thumb.append(i)}
  const line=make('div','d-res-lin');line.append(back,thumb,title,shut);head.append(line,bars);
  const sum=make('div','d-total'),sumT=make('span','',W.total),sumN=make('strong'),next=button('d-coral',W.seguir,advance);
  sum.append(sumT,sumN);foot.append(sum,next);
  const say=make('p','d-aviso');say.setAttribute('role','status');foot.prepend(say);
  // Al corregir lo escrito se quita el aviso de abajo.
  wiz.addEventListener('input',()=>{say.textContent=''});
  if(!/-desde-/.test(location.pathname))wiz.classList.add('d-una');
  wiz.append(head,body,foot);wiz.hidden=true;($('#shop')||main).append(wiz);

  const inside=$$('.bf-card',$('#df-rest')||form);
  $$('.bf-card',wiz).forEach(c=>{const k=inside.indexOf(c);c.dataset.d=k<0?1:k===inside.length-1?6:k===inside.length-2?5:$('.sal-field',c)?3:$('input[name=turno],#slots',c)?4:2});
  // Hotel, día y turno van cada uno en su paso. Sin turnos, ese paso no existe.
  const deTurno=$('.bf-card[data-d="4"]',wiz),pasos=()=>deTurno&&!deTurno.hidden?[1,2,3,4,5,6]:[1,2,3,5,6];
  // Delfines: la llegada se pregunta con el hotel, como en las demás. La zona ya se dijo al principio.
  if(dolphin){
   const ops=$$('input[name="bf-origin"]',wiz),card=ops[0]?.closest('.bf-card');
   if(card){
    card.dataset.d=2;const h=$('.bf-step',card);h.lastChild.textContent=' '+{es:'¿Cómo quieres llegar?',en:'How will you get there?',fr:'Comment souhaitez-vous venir ?',pt:'Como você quer chegar?',it:'Come vuoi arrivare?',de:'Wie möchten Sie anreisen?'}[lang];
    const mi=()=>{try{return localStorage.getItem('d-lugar')==='bay'?'Bayahibe':'Punta Cana'}catch{return 'Punta Cana'}};
    for(const o of ops)if(o.value!=='own')$('span',o.closest('label')).textContent={es:'Recógeme en mi hotel',en:'Pick me up at my hotel',fr:'Venez me chercher à mon hôtel',pt:'Buscar no meu hotel',it:'Venite a prendermi in hotel',de:'Holen Sie mich am Hotel ab'}[lang],$('.d-fig',o.closest('label'))?.replaceWith(figure('bus'));
    const ver=()=>{const el=ops.find(o=>o.checked&&o.value!=='own')?.value||mi();ops.forEach(o=>o.closest('label').classList.toggle('d-luego',o.value!=='own'&&o.value!==el))};
    // La zona elegida ya dice desde dónde sale: el precio es el suyo desde el primer paso.
    const segunZona=()=>{const o=ops.find(x=>x.value===mi()),c=ops.find(x=>x.checked);if(o&&c&&c!==o&&c.value!=='own'&&!$('#hotel',form)?.value){o.checked=true;for(const e of ['input','change'])o.dispatchEvent(new Event(e,{bubbles:true}))}ver()};
    for(const e of ['input','change'])form.addEventListener(e,()=>setTimeout(ver,60));
    document.addEventListener('click',()=>setTimeout(segunZona,80));segunZona();setTimeout(segunZona,600);
   }
  }
  // Lo que informa pero no hace falta para seguir va plegado, para que cada paso quepa en la pantalla.
  const plega=(titulo,cosas,poner)=>{
   cosas=cosas.filter(Boolean);if(!cosas.length)return;
   const d=make('details','d-plega');d.append(make('summary','',titulo[lang]));poner(d);d.append(...cosas);return d;
  };
  const INFO={es:'Más información',en:'More information',fr:'Plus d’informations',pt:'Mais informações',it:'Altre informazioni',de:'Weitere Informationen'};
  {
   const s=$('#saona',wiz),sueltos=s?$$(':scope>p:not([role]):not([id])',s).filter(p=>clean(p)):[];
   plega(INFO,sueltos,d=>s.append(d));
   if(dolphin)plega({es:'Precios desde Bayahíbe',en:'Prices from Bayahíbe',fr:'Prix depuis Bayahíbe',pt:'Preços saindo de Bayahíbe',it:'Prezzi da Bayahíbe',de:'Preise ab Bayahíbe'},$$('.bf-card[data-d="1"] .bf-hint',wiz).filter(p=>/US\$/.test(p.textContent)),d=>$$('.bf-card[data-d="1"]',wiz).pop().append(d));
   const sal=$('.sal-field',form),cierre=sal&&$$(':scope>.sal-help:not([id]),:scope>a',sal);
   if(cierre?.length){
    const d=plega({es:'¿Hasta qué hora puedo reservar?',en:'How late can I book?',fr:'Jusqu’à quelle heure puis-je réserver ?',pt:'Até que horas posso reservar?',it:'Fino a che ora posso prenotare?',de:'Bis wann kann ich buchen?'},cierre,d=>sal.append(d)),mal=()=>{if(cierre[0].classList.contains('sal-mal'))d.open=true};
    new MutationObserver(mal).observe(cierre[0],{attributes:true});mal();
   }
   const extra=[...new Set($$('#customer-room,#bt-room,#room,#customer-notes,select[name=found_via]',form).map(e=>e.closest('label')))];
   if(extra[0]){const sitio=extra[0].previousElementSibling;plega({es:'Habitación y otros datos (opcional)',en:'Room and other details (optional)',fr:'Chambre et autres détails (facultatif)',pt:'Quarto e outros dados (opcional)',it:'Camera e altri dati (facoltativo)',de:'Zimmer und weitere Angaben (optional)'},extra,d=>sitio.after(d))}
   const pago=$('.bf-card[data-d="6"]',wiz),uso=$$(':scope>p:not([class]):not([id])',pago).filter(p=>!/%/.test(p.textContent));
   plega({es:'Cómo funciona el pago',en:'How payment works',fr:'Comment fonctionne le paiement',pt:'Como funciona o pagamento',it:'Come funziona il pagamento',de:'So funktioniert die Zahlung'},[$('.notice',pago)],d=>$('.bt-policy',pago).before(d));
   plega({es:'Foto de asistencia y uso de tus datos',en:'Attendance photo and use of your data',fr:'Photo de présence et utilisation de vos données',pt:'Foto de presença e uso dos seus dados',it:'Foto di presenza e uso dei tuoi dati',de:'Anwesenheitsfoto und Nutzung Ihrer Daten'},[$('.bt-foto',pago),...uso],d=>$('.bt-policy',pago).after(d));
  }
  let step=1,lejos=1,done=false;
  const total=$('#total',controls)||$('#sum');
  const amount=()=>(clean(total).match(/US\$[\d.,]+/)||[''])[0];
  // Solo se reescribe lo que cambia: en iPhone, cambiar el texto del botón en mitad de un toque hacía que se perdiera.
  const write=(e,t)=>{if(e.textContent!==t)e.textContent=t};
  const paint=()=>{const a=amount();write(sumN,a);sum.style.visibility=a?'':'hidden';if(step===6){write(next,clean(submit).replace(/ %/g,'\u00a0%'));next.disabled=submit.disabled}else{write(next,W.seguir);next.disabled=false}};
  // Contador, siempre encima del total: quiénes van o cuántas unidades, cuántas personas son en total o caben, y el taxi si se añade.
  const cuenta=make('div','d-cuenta');cuenta.setAttribute('role','status');foot.insertBefore(cuenta,sum);
  const CT={es:['Va 1 persona','Van # personas','Capacidad máxima: 1 persona','Capacidad máxima: # personas','Taxi incluido'],en:['1 person','# people in total','Maximum capacity: 1 person','Maximum capacity: # people','Taxi included'],fr:['1 personne','# personnes au total','Capacité maximale : 1 personne','Capacité maximale : # personnes','Taxi inclus'],pt:['Vai 1 pessoa','Vão # pessoas','Capacidade máxima: 1 pessoa','Capacidade máxima: # pessoas','Táxi incluído'],it:['1 persona','# persone in totale','Capienza massima: 1 persona','Capienza massima: # persone','Taxi incluso'],de:['1 Person','# Personen insgesamt','Maximal 1 Person','Maximal # Personen','Taxi inklusive']}[lang],cu=(n,i)=>CT[n===1?i:i+1].replace('#',n);
  let contado='';
  const contar=()=>{
   const num=e=>Number(e?.value??e?.textContent)||0,figs=[];let texto='',van=0;
   const unidades=$$('.buggy-unit',controls),grupos=$('input[name="group-size"]',controls),pq=$('#pq-people',controls);
   if(unidades.length){
    let n=0,caben=0;for(const u of unidades){const k=num($('.qty-value',u));n+=k;caben+=k*(parseInt(clean($('.buggy-unit-seats',u)))||0)}
    if(n){figs.push([ride==='jet'?'jet':'buggy',n]);texto=cu(caben,2)}
   }else if(grupos){
    const g=$('input[name="group-size"]:checked',controls),n=g?Math.max(...(clean(g.closest('label').querySelector('.group-size')).match(/\d+/g)||[0])):0;if(n){figs.push(['grupo',0]);texto=cu(n,2)}
   }else if(pq){van=num(pq);if(van)figs.push(['grupo',van])}
   else if(dolphin){
    const d=num($('#q0'))+num($('#q1'))+num($('#q2')),b=num($('#q4')),a=num($('#q3'));van=d+b+a;if(d)figs.push(['delfin',d]);if(b)figs.push(['nino',b]);if(a)figs.push(['adulto',a]);
   }else for(const f of $$('.quote-row[data-f]',controls)){const k=num($('.qty-value',f));if(k){figs.push([f.dataset.f,k]);van+=k}}
   if(van)texto=cu(van,0);
   const pagan=num($('#adult',controls))+num($('#child',controls)),taxi=ride!=='samana'&&!!figs.length&&!window.btAway?.()&&window.btTaxi?.();
   const key=JSON.stringify([figs,texto,!!taxi,pagan]);if(key===contado)return;contado=key;
   cuenta.textContent='';cuenta.hidden=!figs.length;
   const ficha=(f,n,l)=>{const s=make('span','d-cu');s.append(figure(f));if(n)s.append(make('b','',String(n)));if(l)s.title=l;return s};
   for(const [f,n] of figs)cuenta.append(ficha(f,n));
   cuenta.append(make('span','d-cu-t',texto));
   if(taxi){const s=ficha('taxi',Math.max(1,Math.ceil(pagan/10)),CT[4]);s.classList.add('d-cu-taxi');s.append(make('small','',CT[4]));cuenta.append(s)}
  };
  for(const e of ['input','change','click'])wiz.addEventListener(e,()=>setTimeout(contar));
  const watch=new MutationObserver(()=>{paint();contar()});
  watch.observe(total,{childList:true,characterData:true,subtree:true});
  watch.observe(submit,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:['disabled']});
  let zona=preguntaZona(body,true);
  if(!zona)sinRecogida(main,body).then(p=>{zona=p;if(p)p.hidden=step!==1});
  // Lo elegido hasta ahora, siempre a la vista; tocarlo vuelve a ese paso.
  const chips=make('div','d-llevas');body.prepend(chips);
  const fecha=(v,o)=>new Intl.DateTimeFormat(lang==='es'?'es-DO':lang,{timeZone:'UTC',...o}).format(new Date(v+'T00:00:00Z'));
  const dayField=()=>$('.sal-field input[type=date]',form);
  function recap(k){
   chips.textContent='';chips.hidden=k<3||k>6;if(chips.hidden)return;
   const chip=(fig,text,to)=>{if(!text)return;const b=button('',text,()=>{if(to<step)show(to)});b.prepend(figure(fig));b.disabled=to>=k;chips.append(b)};
   // Las personas o unidades van en el contador de abajo, junto al total.
   if(k>2){
    const own=$('input[name=transport][value=own]:checked,.bf-how input[value=own]:checked',form),h=hotels0();
    if(!own&&h?.value)chip('hotel',h.value.trim(),2);
    // El hotel ya está arriba: no se repite al final, salvo que la recogida quede por coordinar.
    $('.bf-resumen',form)?.classList.toggle('d-luego',!own&&!!h?.value&&!window.btAway?.());
    const d=dayField();if(k>3&&d?.value)chip('calendario',fecha(d.value,{weekday:'short',day:'numeric',month:'short'}),3);
    const tu=k>4&&$('input[name=turno]:checked,#slots input:checked',form)?.closest('label');if(tu)chip('reloj',(clean(tu).match(/\d{1,2}:\d\d(?:\s*[–-]\s*\d{1,2}:\d\d)?\s*(?:[AP]M)?/)||[clean($('strong',tu)||tu)])[0],4);
   }
  }
  // Delfines trae la forma de pago en una lista: se enseña con las mismas opciones que las demás excursiones.
  const lista=$('#method',form);
  if(lista){
   const box=make('div','d-forma');box.setAttribute('role','radiogroup');lista.closest('label').after(box);lista.closest('label').classList.add('d-tapada');
   const ver=()=>{$$('button',box).forEach(b=>b.setAttribute('aria-checked',b.dataset.v===lista.value))};
   for(const o of lista.options){if(!o.value)continue;const [a,c]=o.text.split(/\s*\(/),b=button('','',()=>{lista.value=o.value;for(const e of ['input','change'])lista.dispatchEvent(new Event(e,{bubbles:true}));ver()});
    b.dataset.v=o.value;b.setAttribute('role','radio');const s=make('span');s.append(make('strong','',a));if(c)s.append(make('small','',c.replace(/\)$/,'').replace(/^./,x=>x.toUpperCase())));b.append(figure({cash:'billete',card:'tarjeta'}[o.value]||'cartera'),s);box.append(b)}
   lista.addEventListener('change',ver);ver();
  }
  // Tocar un día u otro botón mientras se escribe: primero vale el toque y después se cierra el teclado.
  // Si el campo se cierra antes, la pantalla se mueve debajo del dedo y el toque se pierde.
  body.addEventListener('mousedown',e=>{
   const a=document.activeElement,b=e.target.closest('button,a[href],label');
   if(!b||!body.contains(a)||!a.matches('input:not([type=radio],[type=checkbox]),textarea')||b.contains(a)||b.closest('.bt-hotel-suggest,#matches')||b.matches('label')&&!$('input[type=radio],input[type=checkbox]',b))return;
   e.preventDefault();b.addEventListener('click',()=>setTimeout(()=>{if(document.activeElement===a)a.blur()}),{once:true});
  });
  const hotels0=()=>$('#bt-pickup,#customer-pickup,#hotel',form);
  // El calendario completo, abierto en su paso. Los días sin salida no se pueden tocar.
  const cal=make('div','d-mes'),dias=make('div','d-mes-dias'),mesT=make('strong');let mes='',pintado='';
  const hoyRD=()=>new Date(Date.now()-4*36e5).toISOString().slice(0,10),sumaMes=n=>{const d=new Date(mes+'-01T00:00:00Z');d.setUTCMonth(d.getUTCMonth()+n);return d.toISOString().slice(0,7)};
  const mueve=n=>{mes=sumaMes(n);paintDays()},antes=button('','‹',()=>mueve(-1)),luego=button('','›',()=>mueve(1));
  const cierra=v=>{const sam=$('input[name="sam-version"]:checked',document)?.value,m=v.slice(5),p=window.btDayProblem(v);return p===null?null:p||(!!sam&&(m>='01-15'&&m<='03-30')!==(sam==='ballenas')?'-':'')};
  function verDias(){
   const field=dayField(),box=field?.closest('.sal-field');if(!box||!window.btDayProblem)return;
   if(!cal.isConnected){
    const cab=make('div','d-mes-cab'),sem=make('div','d-mes-sem');mesT.setAttribute('aria-live','polite');sem.setAttribute('aria-hidden','true');cal.setAttribute('role','group');cal.setAttribute('aria-label',{es:'Calendario',en:'Calendar',fr:'Calendrier',pt:'Calendário',it:'Calendario',de:'Kalender'}[lang]);
    antes.setAttribute('aria-label',{es:'Mes anterior',en:'Previous month',fr:'Mois précédent',pt:'Mês anterior',it:'Mese precedente',de:'Vorheriger Monat'}[lang]);luego.setAttribute('aria-label',{es:'Mes siguiente',en:'Next month',fr:'Mois suivant',pt:'Próximo mês',it:'Mese successivo',de:'Nächster Monat'}[lang]);
    for(let i=0;i<7;i++)sem.append(make('span','',fecha('2024-01-0'+(i+1),{weekday:'short'}).replace('.','')));
    cab.append(antes,mesT,luego);cal.append(cab,sem,dias);box.before(cal);
    for(const e of ['input','change'])form.addEventListener(e,()=>{if(!wiz.hidden&&step===3)queueMicrotask(paintDays)});setInterval(()=>{if(!wiz.hidden&&step===3)paintDays()},900);
   }
   mes=field.value.slice(0,7);paintDays();
  }
  function paintDays(){
   const field=dayField(),hoy=hoyRD(),listo=window.btDayProblem(hoy)!==null;
   cal.hidden=!listo;field.closest('.sal-field').classList.toggle('d-con-dias',listo);if(!listo){pintado='';return}
   // Se abre en el mes del primer día con salida.
   if(!mes){mes=hoy.slice(0,7);for(let i=0,t=Date.parse(hoy);i<366;i++){const v=new Date(t+i*864e5).toISOString().slice(0,10);if(!cierra(v)){mes=v.slice(0,7);break}}}
   const list=[];for(let d=new Date(mes+'-01T00:00:00Z');d.toISOString().slice(0,7)===mes;d.setUTCDate(d.getUTCDate()+1)){const v=d.toISOString().slice(0,10);list.push([v,!!cierra(v)])}
   const key=mes+list.map(x=>+x[1]).join('')+field.value;if(key===pintado)return;pintado=key;
   const foco=dias.contains(document.activeElement)&&document.activeElement.dataset.v;
   mesT.textContent=fecha(mes+'-01',{month:'long',year:'numeric'});antes.disabled=mes<=hoy.slice(0,7);luego.disabled=mes>=String(+hoy.slice(0,4)+2)+hoy.slice(4,7);dias.textContent='';
   for(const [v,no] of list){
    const b=button('',String(+v.slice(8)),()=>{field.value=v;for(const e of ['input','change'])field.dispatchEvent(new Event(e,{bubbles:true}));paintDays()});
    b.dataset.v=v;b.disabled=no;b.setAttribute('aria-pressed',String(field.value===v&&!no));b.setAttribute('aria-label',fecha(v,{dateStyle:'full'}));if(v===hoy)b.setAttribute('aria-current','date');
    if(v.slice(8)==='01')b.style.gridColumnStart=(new Date(v+'T00:00:00Z').getUTCDay()+6)%7+1;dias.append(b);if(foco===v)b.focus({preventScroll:true});
   }
  }
  function show(k){
   if(k!==step)mece();sinNota();
   step=k;wiz.dataset.paso=k;say.textContent='';if(zona)zona.hidden=k!==1;
   const P=pasos(),n=k>6?P.length:P.indexOf(k);camino(P.length);where.textContent=k>6?W.listo:W.paso.replace('#',n+1).replace('@',P.length)+' · '+W['t'+k];bars.style.setProperty('--va',n/P.length);recap(k);if(k===3)verDias();
   // Al volver a un paso ya lleno, la figurita donde se quedó late y brilla hasta que regresa a ella.
   if(k>lejos)lejos=k;const m=k>6?n:P.indexOf(lejos);
   est.forEach((b,i)=>{b.classList.toggle('d-hecho',i<n||i<m&&i!==n);b.classList.toggle('d-aqui',i===n);b.classList.toggle('d-quedo',m>n&&i===m)});
   $$('i',bars).forEach((b,i)=>b.classList.toggle('on',i>=n&&i<m));
   foot.hidden=k>6;back.style.visibility=k>1&&k<7?'':'hidden';
   paint();contar();body.scrollTop=0;
  }
  const seen=e=>e.offsetParent!==null&&!e.disabled;
  // El aviso va encima del campo: el globo del navegador tapaba la lista de hoteles. Se dice también abajo, junto al botón.
  const nota=make('p','d-falta');nota.setAttribute('role','alert');
  const sinNota=()=>nota.remove();
  form.addEventListener('input',sinNota);form.addEventListener('change',sinNota);
  function falta(e){
   const opcion=/radio|checkbox/.test(e.type),l=opcion?'':clean(e.closest('label')||(e.id&&$('label[for="'+e.id+'"]',form))).split('*')[0].trim();
   nota.textContent=say.textContent=e.validity.customError?e.validationMessage:e.type==='radio'?{es:'Elige una opción.',en:'Choose an option.',fr:'Choisissez une option.',pt:'Escolha uma opção.',it:'Scegli un’opzione.',de:'Bitte wählen Sie eine Option.'}[lang]:{es:'Te falta completar',en:'Please fill in',fr:'Il manque',pt:'Falta preencher',it:'Manca',de:'Bitte ausfüllen'}[lang]+(l&&l.length<60?': '+l:'.');
   let a=e;
   if(opcion)a=e.closest('fieldset,[role=radiogroup],.bf-options,#slots')||e.closest('label')||e;
   else while(a.parentElement&&!a.parentElement.matches('label,.bf-card,form')&&a.parentElement.children.length<4&&!$('label',a.parentElement))a=a.parentElement;
   if(e===dayField()&&cal.isConnected&&!cal.hidden)a=cal;
   a.before(nota);
   if(!opcion)e.focus({preventScroll:true});
   nota.scrollIntoView({block:opcion?'center':'start'});
  }
  let enviando=false;
  wiz.addEventListener('invalid',e=>{
   e.preventDefault();if(!enviando)return;enviando=false;
   const k=+e.target.closest('.bf-card')?.dataset.d;if(k&&k<6&&k!==step)show(k);falta(e.target);
  },true);
  // Recógeme o voy por mi cuenta se pregunta solo en el paso del hotel. Desde Santo Domingo la recogida pide un mínimo de
  // personas: se dice en ese paso, y quien va por su cuenta con menos personas puede seguir.
  const minimo=$('#minimum',main),aviso=make('p','d-minimo'),recoge=()=>$('input[name=transport][value=pickup]',main),yo=()=>$('input[name=transport][value=own]',main);
  aviso.setAttribute('role','status');
  const pagan=()=>['adult','adults','child','children'].reduce((n,x)=>n+(Number($('#'+x,controls)?.value??$('#'+x,controls)?.textContent)||0),0);
  const corto=()=>/-desde-santo-domingo$/.test(slug)&&!!recoge()&&!!yo()&&recoge().checked&&$('#quote',main)?.disabled&&pagan()>0;
  const marca=e=>{e.checked=true;e.dispatchEvent(new Event('change',{bubbles:true}))};
  const abreCorto=()=>{const a=yo(),b=recoge();marca(a);start.click();marca(b);const n=$('#bf-need');if(n)n.textContent=''};
  const verMinimo=()=>{
   if(!minimo)return;const c=corto(),h=$('.bf-card[data-d="2"] .bf-how',form);minimo.classList.toggle('d-luego',c);
   if(c&&h){if(!aviso.isConnected)h.after(aviso);write(aviso,clean(minimo)+' '+{es:'Agrega personas o elige ir por tu cuenta.',en:'Add people or choose to get there on your own.',fr:'Ajoutez des personnes ou choisissez de venir par vos propres moyens.',pt:'Adicione pessoas ou escolha ir por conta própria.',it:'Aggiungi persone o scegli di arrivare per conto tuo.',de:'Fügen Sie Personen hinzu oder reisen Sie selbst an.'}[lang])}else aviso.remove();
  };
  if(minimo){new MutationObserver(verMinimo).observe(minimo,{childList:true,characterData:true,subtree:true});main.addEventListener('change',()=>setTimeout(verMinimo));setTimeout(verMinimo)}
  function valid(k){
   if(k===2&&corto()){verMinimo();say.textContent=clean(aviso);aviso.scrollIntoView({block:'center'});return false}
   sinNota();
   for(const e of $$(`.bf-card[data-d="${k}"] :is(input,select,textarea)`,form)){
    if(!seen(e))continue;
    if(e.type==='date'&&(!e.value||e.validity.customError)){say.textContent=e.validationMessage&&e.value?e.validationMessage:W.elige;(cal.isConnected&&!cal.hidden?cal:e).scrollIntoView({block:cal.hidden?'center':'nearest'});return false}
    if(!e.checkValidity()){falta(e);return false}
   }
   const bad=$('.bf-card[data-d="'+k+'"] #date-availability.error',form);
   if(bad&&clean(bad)){say.textContent=clean(bad);return false}
   return true;
  }
  function advance(){
   if(step===1){
    if(zona&&!zona.dataset.ok){say.textContent=zona.classList.contains('d-nohay')?$('h2',zona).textContent:W.pideZona;body.scrollTop=0;return}
    start.click();
    if((panel.hidden||form.hidden)&&corto())abreCorto();
    const locked=panel.hidden||form.hidden;
    if(locked){say.textContent=clean($('#bf-need'))||clean($('#minimum'))||clean($('#df-need'))||'';return}
    show(2);
   }else if(step===6){sinNota();enviando=true;submit.click();enviando=false}
   else if(valid(step))show(pasos()[pasos().indexOf(step)+1]);
  }
  let last=null;
  function open(){
   if(!wiz.hidden)return;
   last=document.activeElement;wiz.hidden=false;root.classList.add('d-abierto');if(!done)show(step>6?1:step);
   try{history.pushState({d:1},'')}catch{}
   back.style.visibility==='hidden'?shut.focus({preventScroll:true}):back.focus({preventScroll:true});
  }
  function close(from){
   if(wiz.hidden)return;
   wiz.hidden=true;root.classList.remove('d-abierto');last?.focus?.({preventScroll:true});
   if(from!==true&&history.state?.d)history.back();
  }
  addEventListener('popstate',()=>close(true));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.querySelector('dialog[open]'))close()});
  window.addEventListener('bt-registered',()=>{done=true;if(dolphin){step=1;setTimeout(()=>close(),0)}else show(7)});
  document.addEventListener('click',e=>{
   const a=e.target.closest('a[href]');
   if(a&&!wiz.contains(a)&&(/^#(precios|saona|reserva|reservar|booking)$/.test(a.getAttribute('href')||'')||a.closest('.tour-fixed'))){e.preventDefault();open()}
  });
  if(dolphin){const b=$('#bt-start');b?.addEventListener('click',e=>{e.preventDefault();open()})}

  // Precio y botón, a la derecha en computadora.
  const boxed=make('aside','d-caja'),lead=$('.tour-lead',main),price=make('div','d-precio');
  const from=lead?clean($('strong',lead)):clean($('.tour-fixed strong')),per=lead?clean(lead.lastElementChild):clean($('.tour-fixed .fixed-price span'));
  price.append(make('small','',W.desde),make('strong','',from),make('span','',per));
  const rows=make('div','d-filas');
  boxed.append(price,rows,button('d-coral',W.reservar,open));lead?.remove();
  const place=()=>{
   rows.textContent='';
   $$(dolphin?'.line':'.quote-row,.buggy-unit,.tier-item,.pq-op',controls).slice(0,8).forEach(r=>{
    const t=clean(r).replace(/[−–-]\s*\d*\s*\+\s*$/,'').trim(),m=t.match(/US\$[\d,.]+/),strong=clean($('strong,b,.buggy-unit-name',r));
    const free=!m&&t.match(/(\S+)$/);
    const label=r.matches('.pq-op,.buggy-unit')&&strong?strong:m?t.slice(0,m.index):t.slice(0,free.index);
    const d=make('div');if(r.dataset.f)d.append(figure(r.dataset.f));d.append(make('span','',label.trim()),make('b','',m?m[0]:free[0]));rows.append(d);
   });
  };
  place();setTimeout(place,1200);
  (dolphin?$('#shop'):main).append(boxed);
  anchor.className='d-tabla';const copy=make('section');copy.append(make('h2','',W.precios),rows.cloneNode(true),button('d-coral',W.reservar,open));
  anchor.append(copy);setTimeout(()=>copy.replaceChild(rows.cloneNode(true),copy.children[1]),1300);

  // Con el teclado abierto, la pantalla de reserva se encoge a lo que se ve. Al escribir el hotel, el campo sube
  // arriba del todo y su lista ocupa solo el hueco libre: el teclado nunca la tapa.
  const view=window.visualViewport,touch=matchMedia('(pointer:coarse)').matches,hotels=$$('#bt-pickup,#customer-pickup,#hotel',form);
  let writing=null;
  const fit=()=>{
   if(wiz.hidden)return;
   const short=view&&touch&&view.height<innerHeight-120;
   wiz.style.top=short?view.offsetTop+'px':'';wiz.style.bottom=short?'auto':'';wiz.style.height=short?view.height+'px':'';
   wiz.classList.toggle('d-teclado',!!short);
   if(!writing)return;
   const area=body.getBoundingClientRect(),label=writing.closest('label')||writing;
   body.scrollTop+=label.getBoundingClientRect().top-area.top-12;
   wiz.style.setProperty('--hueco',Math.max(120,body.getBoundingClientRect().bottom-writing.getBoundingClientRect().bottom-14)+'px');
  };
  view?.addEventListener('resize',fit);view?.addEventListener('scroll',fit);
  for(const h of hotels){
   h.addEventListener('focus',()=>{if(!touch)return;writing=h;wiz.classList.add('d-escribe');fit();setTimeout(fit,350)});
   h.addEventListener('blur',()=>setTimeout(()=>{if(document.activeElement===h)return;writing=null;wiz.classList.remove('d-escribe');fit()},180));
   // Hotel elegido de la lista: se cierra el teclado.
   h.addEventListener('change',()=>{if(touch&&writing===h&&window.beditoursHotel?.(h.value))setTimeout(()=>h.blur(),30)});
  }
  if(dolphin)$('#matches')?.addEventListener('click',()=>{if(touch)hotels[0]?.blur()});

  // Portada arriba y, debajo, el resto de las fotos en un carrusel que se desliza.
  const strip=$('.gallery-strip,.samana-strip,.cat-grid,.sd-grid,.buggy-grid,.jet-grid,.gallery',main);
  if(strip&&!strip.closest('#itinerario')){
   const file=i=>(i?.getAttribute('src')||'').split('/').pop();
   let cover=$('figure.gallery-cover,figure.tour-cover,figure.samana-cover',main)||(main.firstElementChild?.tagName==='FIGURE'?main.firstElementChild:null);
   if(dolphin){cover=make('figure','d-portada');cover.append(strip.firstElementChild.cloneNode(true));$('#shop').prepend(cover)}
   if(cover){
    const items=[...strip.children];
    // Las miniaturas de la tira miden 140 px: piden la versión pequeña de cada foto.
    items.forEach(f=>{const i=$('img',f);if(i?.getAttribute('srcset'))i.sizes='140px'});
    const first=file($('img',cover)),same=items.find(f=>file($('img',f))===first);
    const first0=same&&items.length>2?same:null;first0?.remove();
    const wrap=make('div','d-fotos'),old=strip.closest('section');
    const move=(d,sign)=>{const b=button('d-flecha '+d,'',()=>strip.scrollBy({left:sign*strip.clientWidth*.8,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}));b.setAttribute('aria-label',W.foto+(sign<0?' ←':' →'));b.append(icon(sign<0?I.atras:'M9 5l7 7l-7 7'));return b};
    const prev=move('izq',-1),next=move('der',1);
    strip.classList.add('d-tira');strip.tabIndex=0;strip.setAttribute('aria-label',W.foto);
    wrap.append(strip,prev,next);cover.after(wrap);
    if(dolphin)$$('.story>.arrows',main).forEach(e=>e.hidden=true);else if(old)old.hidden=true;
    // Un video sale en la tira como su foto con el botón de reproducir; al tocarlo se ve arriba, en grande.
    const films=new Map();let film=null;
    const cut=()=>{if(film){film.pause();film.remove();film=null}cover.classList.remove('d-video')};
    [...strip.children].forEach(f=>{const v=$('video',f);if(!v)return;
     const i=new Image();i.src=v.getAttribute('poster');i.alt=v.getAttribute('aria-label')||'';i.loading='lazy';v.replaceWith(i);v.className='';films.set(f,v);
     f.classList.add('d-film');f.tabIndex=0;f.setAttribute('role','button');f.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();i.click()}})});
    // Tocar una foto la pone grande en la portada, sin salir de la página.
    strip.addEventListener('click',e=>{
     const small=$('img',e.target.closest('.d-tira>*')||document.createElement('i')),big=$('img',cover);
     if(!small||!big||e.ctrlKey||e.metaKey)return;
     e.preventDefault();e.stopPropagation();
     // La portada original vuelve a la tira, para poder regresar a ella.
     if(first0&&!first0.isConnected){strip.prepend(first0);strip.scrollLeft+=first0.offsetWidth+parseFloat(getComputedStyle(strip).columnGap||0)}
     cut();const now=films.get(small.closest('.d-tira>*'));
     if(now){film=now;cover.append(now);cover.classList.add('d-video');now.play()?.catch(()=>{})}
     else big.removeAttribute('srcset');const set=small.getAttribute('srcset');if(!now){if(set)big.setAttribute('srcset',set);big.src=small.getAttribute('src');big.alt=small.alt}cover.classList.add('d-completa');cover.style.setProperty('--foto','url("'+new URL(set?set.split(' ')[0]:small.getAttribute('src'),document.baseURI).href+'")');const link=$('a[href]',cover),to=small.closest('a[href]');if(link&&to)link.href=to.href;
     $$('.d-vista',strip).forEach(x=>x.classList.remove('d-vista'));small.closest('.d-tira>*').classList.add('d-vista');
     if(cover.getBoundingClientRect().top<60)cover.scrollIntoView({block:'start'});
    },true);
    const ends=()=>{prev.hidden=strip.scrollLeft<8;next.hidden=strip.scrollLeft>strip.scrollWidth-strip.clientWidth-8};
    strip.addEventListener('scroll',ends,{passive:true});addEventListener('resize',ends);ends();setTimeout(ends,800);
   }
  }

  // Itinerario corto y dudas plegadas.
  const day=$('#itinerario'),steps=day?$$('ol>li,.tour-activity-list>li',day):[];
  if(steps.length>5){
   day.classList.add('d-corto');
   const b=button('d-mas',W.dia.replace('#',steps.length),()=>{const s=day.classList.toggle('d-corto');b.textContent=s?W.dia.replace('#',steps.length):W.menos;b.setAttribute('aria-expanded',!s)});
   steps[0].parentElement.after(b);
  }
  if(day&&!dolphin)anchor.before(day);
  const lists=$$('.jet-list,.experience-section',main).filter(s=>s.id!=='itinerario'&&!s.querySelector('h3')&&$('h2',s)&&$('ul',s));
  const faq=$('.bt-faq,.pq-faq,.jet-list:has(h3)',main);
  if(lists.length){
   const sec=make('section','d-dudas');sec.append(make('h2','',W.antes));lists[0].before(sec);
   // Lo que no incluye va a la vista, debajo de lo incluido; las condiciones, abiertas y en amarillo.
   const not=lists.find(s=>$('h2',s).dataset.t==='no'),shown=$('.bt-inc',main);
   if(not&&shown){not.className='d-noinc';shown.after(not);lists.splice(lists.indexOf(not),1)}
   lists.forEach(s=>{const extra=s.nextElementSibling?.matches?.('p.bf-hint')?[s.nextElementSibling]:[],d=fold($('h2',s),[$('ul',s),...extra]);if($('h2',s).dataset.t==='ojo')d.open=true;sec.append(d);s.remove()});
  }
  if(faq){
   faq.classList.add('d-dudas');
   $$('h3',faq).forEach(h=>{const rest=[];let e=h.nextElementSibling;while(e&&e.tagName==='P'&&!(e.querySelector('a')&&clean(e)===clean(e.querySelector('a')))){rest.push(e);e=e.nextElementSibling}const holder=make('span');h.before(holder);holder.replaceWith(fold(h,rest));h.remove()});
  }
  // Pestaña directa a la reserva desde un enlace con #precios.
  if(/^#(precios|reservar)$/.test(location.hash))setTimeout(open,300);
 }

 const main=$('main');if(!main)return;
 figures();guides();
 
 if($('.tour',main)&&$('.filters',main)){home();document.readyState==='complete'?reviews():addEventListener('DOMContentLoaded',reviews)}
 else{
  const controls=$('#saona')||$('#reserva');
  if(controls&&main){tour(main,controls);preguntaZona(main);if(document.readyState==='complete')setTimeout(traeDatos);else addEventListener('load',()=>setTimeout(traeDatos))}else{root.classList.add('d-guia');const a=$(':scope>article',main);if(a)article(a)}
 }
 common();water();barra();
 // La página siguiente empieza a bajar cuando el dedo o el ratón se acerca al enlace: abre casi al instante.
 if(HTMLScriptElement.supports?.('speculationrules')&&!navigator.connection?.saveData){const s=make('script');s.type='speculationrules';s.textContent=JSON.stringify({prefetch:[{where:{and:[{href_matches:'/*'},{not:{href_matches:'/(admin-reservas|pago|confirmar|foto|verificar)*'}}]},eagerness:'moderate'}]});document.head.append(s)}
 // Un enlace directo a una pregunta la abre.
 const hit=location.hash.length>1?document.getElementById(location.hash.slice(1)):null;if(hit?.matches('details'))hit.open=true;
 root.classList.add('d-lista');
})();
