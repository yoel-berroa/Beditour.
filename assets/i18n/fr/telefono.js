/* Prefix and numbering patterns adapted from Google libphonenumber, PhoneNumberMetadata.xml
 * Copyright (C) 2009 The Libphonenumber Authors. Apache-2.0, see /libphonenumber-license.txt
 * Source https://github.com/google/libphonenumber/blob/48eba20d8b96f304d59d0a0f268949cb68b1103f/resources/PhoneNumberMetadata.xml
 * Modified to retain only national patterns, area and prefix rules, with Spanish region names.
 */
(()=>{
  "use strict";
  const plans = {"AC":["247","Isla de la Ascensión","(?:[01589]\\d|[2-467])\\d{4}","","","",0],"AD":["376","Andorra","(?:1|6\\d)\\d{7}|[135-9]\\d{5}","","","",0],"AE":["971","Emiratos Árabes Unidos","(?:[4-7]\\d|9[0-689])\\d{7}|800\\d{2,9}|[2-4679]\\d{7}","0","","",0],"AF":["93","Afganistán","[2-7]\\d{8}","0","","",0],"AG":["1","Antigua y Barbuda","(?:268|[58]\\d\\d|900)\\d{7}","([457]\\d{6})$|1","268$1","268",0],"AI":["1","Anguila","(?:264|[58]\\d\\d|900)\\d{7}","([2457]\\d{6})$|1","264$1","264",0],"AL":["355","Albania","(?:700\\d\\d|900)\\d{3}|8\\d{5,7}|(?:[2-5]|6\\d)\\d{7}","0","","",0],"AM":["374","Armenia","(?:[1-489]\\d|55|60|77)\\d{6}","0","","",0],"AO":["244","Angola","[29]\\d{8}","","","",0],"AR":["54","Argentina","(?:11|[89]\\d\\d)\\d{8}|[2368]\\d{9}","0?(?:(11|2(?:2(?:02?|[13]|2[13-79]|4[1-6]|5[2457]|6[124-8]|7[1-4]|8[13-6]|9[1267])|3(?:02?|1[467]|2[03-6]|3[13-8]|[49][2-6]|5[2-8]|[67])|4(?:7[3-578]|9)|6(?:[0136]|2[24-6]|4[6-8]?|5[15-8])|80|9(?:0[1-3]|[19]|2\\d|3[1-6]|4[02568]?|5[2-4]|6[2-46]|72?|8[23]?))|3(?:3(?:2[79]|6|8[2578])|4(?:0[0-24-9]|[12]|3[5-8]?|4[24-7]|5[4-68]?|6[02-9]|7[126]|8[2379]?|9[1-36-8])|5(?:1|2[1245]|3[237]?|4[1-46-9]|6[2-4]|7[1-6]|8[2-5]?)|6[24]|7(?:[069]|1[1568]|2[15]|3[145]|4[13]|5[14-8]|7[2-57]|8[126])|8(?:[01]|2[15-7]|3[2578]?|4[13-6]|5[4-8]?|6[1-357-9]|7[36-8]?|8[5-8]?|9[124])))15)?","9$1","",0],"AS":["1","Samoa Americana","(?:[58]\\d\\d|684|900)\\d{7}","([267]\\d{6})$|1","684$1","684",0],"AT":["43","Austria","1\\d{3,12}|2\\d{6,12}|43(?:2\\d{4,5}|[3467]\\d{4}|5[02-9]\\d{3,9}|8\\d{4,6}|9\\d{4,7})|5\\d{4,12}|8\\d{7,12}|9\\d{8,12}|(?:[367]\\d|4[0-24-9])\\d{4,11}","0","","",0],"AU":["61","Australia","1(?:[0-79]\\d{7}(?:\\d(?:\\d{2})?)?|8[0-24-9]\\d{7})|[2-478]\\d{8}|1\\d{4,7}","(183[12])|0","","",1],"AW":["297","Aruba","(?:[25-79]\\d\\d|800)\\d{4}","","","",0],"AX":["358","Islas Aland","2\\d{4,9}|35\\d{4,5}|(?:60\\d\\d|800)\\d{4,6}|7\\d{5,11}|(?:[14]\\d|3[0-46-9]|50)\\d{4,8}","0","","18",0],"AZ":["994","Azerbaiyán","365\\d{6}|(?:[124579]\\d|60|88)\\d{7}","0","","",0],"BA":["387","Bosnia y Herzegovina","6\\d{8}|(?:[35689]\\d|49|70)\\d{6}","0","","",0],"BB":["1","Barbados","(?:246|[58]\\d\\d|900)\\d{7}","([2-9]\\d{6})$|1","246$1","246",0],"BD":["880","Bangladés","[1-469]\\d{9}|8[0-79]\\d{7,8}|[2-79]\\d{8}|[2-9]\\d{7}|[3-9]\\d{6}|[57-9]\\d{5}","0","","",0],"BE":["32","Bélgica","4\\d{8}|[1-9]\\d{7}","0","","",0],"BF":["226","Burkina Faso","[024-7]\\d{7}","","","",0],"BG":["359","Bulgaria","00800\\d{7}|[2-7]\\d{6,7}|[89]\\d{6,8}|2\\d{5}","0","","",0],"BH":["973","Baréin","[136-9]\\d{7}","","","",0],"BI":["257","Burundi","(?:[267]\\d|31)\\d{6}","","","",0],"BJ":["229","Benín","01\\d{8}","","","",0],"BL":["590","San Bartolomé","7090\\d{5}|(?:[56]9|[89]\\d)\\d{7}","0","","",0],"BM":["1","Bermudas","(?:441|[58]\\d\\d|900)\\d{7}","([2-9]\\d{6})$|1","441$1","441",0],"BN":["673","Brunéi","[2-578]\\d{6}","","","",0],"BO":["591","Bolivia","(?:[2-7]\\d\\d|8001)\\d{5}","0(1\\d)?","","",0],"BQ":["599","Caribe neerlandés","(?:[34]1|7\\d)\\d{5}","","","[347]",0],"BR":["55","Brasil","[1-467]\\d{9,10}|55[1-46-9]\\d{8}|[34]\\d{7}|55\\d{7,8}|(?:5[0-46-9]|[89]\\d)\\d{7,9}","(?:0|90)(?:(1[245]|2[1-35]|31|4[13]|[56]5|99)(\\d{10,11}))?","$2","",0],"BS":["1","Bahamas","(?:242|[58]\\d\\d|900)\\d{7}","([3-8]\\d{6})$|1","242$1","242",0],"BT":["975","Bután","[178]\\d{7}|[2-8]\\d{6}","","","",0],"BW":["267","Botsuana","90\\d{5}|(?:0800|[2-6]|(?:7|800)\\d)\\d{6}","","","",0],"BY":["375","Bielorrusia","(?:[12]\\d|33|44|902)\\d{7}|8(?:0[0-79]\\d{5,7}|[1-7]\\d{9})|8(?:1[0-489]|[5-79]\\d)\\d{7}|8[1-79]\\d{6,7}|8[0-79]\\d{5}|8\\d{5}","0|80?","","",0],"BZ":["501","Belice","(?:0800\\d|[2-8])\\d{6}","","","",0],"CA":["1","Canadá","[2-9]\\d{9}|3\\d{6}","1","","(?:2(?:04|[23]6|[48]9|5[07]|[67]3)|3(?:06|43|54|6[578]|82)|4(?:03|1[68]|[26]8|3[178]|50|74)|5(?:06|1[49]|48|79|8[147])|6(?:04|[18]3|39|47|72)|7(?:0[59]|42|53|78|8[02])|8(?:[06]7|19|25|7[39])|9(?:0[25]|42))[2-9]\\d{6}",0],"CC":["61","Islas Cocos","1(?:[0-79]\\d{8}(?:\\d{2})?|8[0-24-9]\\d{7})|[148]\\d{8}|1\\d{5,7}","([59]\\d{7})$|0","8$1","",0],"CD":["243","República Democrática del Congo","(?:(?:[189]|5\\d)\\d|2)\\d{7}|[1-68]\\d{6}","0","","",0],"CF":["236","República Centroafricana","8776\\d{4}|(?:[27]\\d|61)\\d{6}","","","",0],"CG":["242","Congo","222\\d{6}|(?:0\\d|80)\\d{7}","","","",0],"CH":["41","Suiza","8\\d{11}|[2-9]\\d{8}","0","","",0],"CI":["225","Côte d’Ivoire","[02]\\d{9}","","","",0],"CK":["682","Islas Cook","[2-578]\\d{4}","","","",0],"CL":["56","Chile","12300\\d{6}|6\\d{9,10}|[2-9]\\d{8}","","","",0],"CM":["237","Camerún","[26]\\d{8}|88\\d{6,7}","","","",0],"CN":["86","China","(?:(?:1[03-689]|2\\d)\\d\\d|6)\\d{8}|1\\d{10}|[126]\\d{6}(?:\\d(?:\\d{2})?)?|86\\d{5,6}|(?:[3-579]\\d|8[0-57-9])\\d{5,9}","(1(?:[12]\\d|79)\\d\\d)|0","","",0],"CO":["57","Colombia","(?:46|60\\d\\d)\\d{6}|(?:1\\d|[39])\\d{9}","0([3579]|4(?:[14]4|56))?","","",0],"CR":["506","Costa Rica","(?:8\\d|90)\\d{8}|(?:[24-8]\\d{3}|3005)\\d{4}","(19(?:0[01589]|1[129]|20|5[45]|6[56]|75|88|99))","","",0],"CU":["53","Cuba","(?:[2-7]|8\\d\\d)\\d{7}|[2-47]\\d{6}|[34]\\d{5}","0","","",0],"CV":["238","Cabo Verde","(?:[2-59]\\d\\d|800)\\d{4}","","","",0],"CW":["599","Curazao","(?:[34]1|60|(?:7|9\\d)\\d)\\d{5}","","","[69]",1],"CX":["61","Isla de Navidad","1(?:[0-79]\\d{8}(?:\\d{2})?|8[0-24-9]\\d{7})|[148]\\d{8}|1\\d{5,7}","([59]\\d{7})$|0","8$1","",0],"CY":["357","Chipre","(?:[279]\\d|[58]0)\\d{6}","","","",0],"CZ":["420","Chequia","(?:[2-578]\\d|60)\\d{7}|9\\d{8,11}","","","",0],"DE":["49","Alemania","[2579]\\d{5,14}|490[579]\\d{1,4}|49(?:01|[34]0|69|8\\d)\\d\\d?|49(?:0[468]|37|49|60|7[089]|9\\d)\\d{1,3}|49(?:0[023]|2[024-9]|3[2-689]|7[1-7])\\d{1,8}|(?:1|[368]\\d|4[0-8])\\d{3,13}|49(?:[15]\\d|2[13]|31|[46][1-8])\\d{1,9}","0","","",0],"DJ":["253","Yibuti","(?:2\\d|77)\\d{6}","","","",0],"DK":["45","Dinamarca","[2-9]\\d{7}","","","",0],"DM":["1","Dominica","(?:[58]\\d\\d|767|900)\\d{7}","([2-7]\\d{6})$|1","767$1","767",0],"DO":["1","República Dominicana","(?:[58]\\d\\d|900)\\d{7}","1","","8001|8[024]9",0],"DZ":["213","Argelia","(?:[1-4]|[5-79]\\d|80)\\d{7}","0","","",0],"EC":["593","Ecuador","1\\d{9,10}|(?:[2-7]|9\\d)\\d{7}","0","","",0],"EE":["372","Estonia","8\\d{9}|[4578]\\d{7}|(?:[3-8]\\d|90)\\d{5}","","","",0],"EG":["20","Egipto","[189]\\d{8,9}|[24-6]\\d{8}|[135]\\d{7}","0","","",0],"EH":["212","Sáhara Occidental","[5-8]\\d{8}","0","","",0],"ER":["291","Eritrea","[178]\\d{6}","0","","",0],"ES":["34","España","400\\d{6}|(?:51|[6-9]\\d)\\d{7}","","","",0],"ET":["251","Etiopía","(?:11|[2-57-9]\\d)\\d{7}","0","","",0],"FI":["358","Finlandia","[1-35689]\\d{4}|7\\d{10,11}|(?:[124-7]\\d|3[0-46-9])\\d{8}|[1-9]\\d{5,8}","0","","1[03-79]|[2-9]",1],"FJ":["679","Fiyi","45\\d{5}|(?:0800\\d|[235-9])\\d{6}","","","",0],"FK":["500","Islas Malvinas (Islas Falkland)","[2-7]\\d{4}","","","",0],"FM":["691","Micronesia","(?:[39]\\d\\d|820)\\d{4}","","","",0],"FO":["298","Islas Feroe","[2-9]\\d{5}","(10(?:01|[12]0|88))","","",0],"FR":["33","Francia","[1-9]\\d{8}","0","","",0],"GA":["241","Gabón","(?:[067]\\d|11)\\d{6}|[2-7]\\d{6}","0(11\\d{6}|60\\d{6}|61\\d{6}|6[256]\\d{6}|7[467]\\d{6})","$1","",0],"GB":["44","Reino Unido","[1-357-9]\\d{9}|[18]\\d{8}|8\\d{6}","0|180020","","",1],"GD":["1","Granada","(?:473|[58]\\d\\d|900)\\d{7}","([2-9]\\d{6})$|1","473$1","473",0],"GE":["995","Georgia","(?:[3-57]\\d\\d|800)\\d{6}","0","","",0],"GF":["594","Guayana Francesa","(?:694\\d|7093)\\d{5}|(?:59|[89]\\d)\\d{7}","0","","",0],"GG":["44","Guernesey","(?:1481|[357-9]\\d{3})\\d{6}|8\\d{6}(?:\\d{2})?","([25-9]\\d{5})$|0|180020","1481$1","",0],"GH":["233","Ghana","[235]\\d{8}|800\\d{5,6}","0","","",0],"GI":["350","Gibraltar","(?:[25]\\d|60)\\d{6}","","","",0],"GL":["299","Groenlandia","(?:19|[2-689]\\d|70)\\d{4}","","","",0],"GM":["220","Gambia","[48]\\d{8}|[2-9]\\d{6}","","","",0],"GN":["224","Guinea","722\\d{6}|(?:3|6\\d)\\d{7}","","","",0],"GP":["590","Guadalupe","7090\\d{5}|(?:[56]9|[89]\\d)\\d{7}","0","","",1],"GQ":["240","Guinea Ecuatorial","222\\d{6}|(?:3\\d|55|[89]0)\\d{7}","","","",0],"GR":["30","Grecia","5005000\\d{3}|8\\d{9,11}|(?:[269]\\d|70)\\d{8}","","","",0],"GT":["502","Guatemala","80\\d{6}|(?:1\\d{3}|[2-7])\\d{7}","","","",0],"GU":["1","Guam","(?:[58]\\d\\d|671|900)\\d{7}","([2-9]\\d{6})$|1","671$1","671",0],"GW":["245","Guinea-Bisáu","[49]\\d{8}|4\\d{6}","","","",0],"GY":["592","Guyana","(?:[2-8]\\d{3}|9008)\\d{3}","","","",0],"HK":["852","Hong Kong","8[0-46-9]\\d{6,7}|9\\d{4,7}|(?:[2-7]|9\\d{3})\\d{7}","","","",0],"HN":["504","Honduras","8\\d{10}|[237-9]\\d{7}","","","",0],"HR":["385","Croacia","[2-69]\\d{8}|80\\d{5,7}|[1-79]\\d{7}|6\\d{6}","0","","",0],"HT":["509","Haití","[2-589]\\d{7}","","","",0],"HU":["36","Hungría","[235-7]\\d{8}|[1-9]\\d{7}","06","","",0],"ID":["62","Indonesia","00[1-9]\\d{9,14}|(?:[1-36]|8\\d{5})\\d{6}|00\\d{9}|[1-9]\\d{8,10}|[2-9]\\d{7}","0","","",0],"IE":["353","Irlanda","(?:1\\d|[2569])\\d{6,8}|4\\d{6,9}|7\\d{8}|8\\d{8,9}","0","","",0],"IL":["972","Israel","1\\d{6}(?:\\d{3,5})?|[57]\\d{8}|[1-489]\\d{7}","0","","",0],"IM":["44","Isla de Man","1624\\d{6}|(?:[3578]\\d|90)\\d{8}","([25-8]\\d{5})$|0|180020","1624$1","",0],"IN":["91","India","(?:000800|[2-9]\\d\\d)\\d{7}|1\\d{7,12}","0","","",0],"IO":["246","Territorio Británico del Océano Índico","3\\d{6}","","","",0],"IQ":["964","Irak","(?:1|7\\d\\d)\\d{7}|[2-6]\\d{7,8}","0","","",0],"IR":["98","Irán","(?:[1-8]\\d\\d|9)\\d{3,4}|(?:[1-8]\\d|9[0-79])\\d{8}","0","","",0],"IS":["354","Islandia","(?:38\\d|[4-9])\\d{6}","","","",0],"IT":["39","Italia","0\\d{5,11}|1\\d{8,10}|3(?:[0-8]\\d{7,10}|9\\d{7,8})|(?:43|55|70)\\d{8}|8\\d{5}(?:\\d{2,4})?","","","",1],"JE":["44","Jersey","1534\\d{6}|(?:[3578]\\d|90)\\d{8}","([0-24-8]\\d{5})$|0|180020","1534$1","",0],"JM":["1","Jamaica","(?:[58]\\d\\d|658|900)\\d{7}","1","","658|876",0],"JO":["962","Jordania","(?:(?:[2689]|7\\d)\\d|32|427|53)\\d{6}","0","","",0],"JP":["81","Japón","00[1-9]\\d{6,14}|[25-9]\\d{9}|(?:00|[1-9]\\d\\d)\\d{6}","(000[2569]\\d{4,6})$|(?:(?:003768)0?)|0","$1","",0],"KE":["254","Kenia","(?:[17]\\d\\d|900)\\d{6}|(?:2|80)0\\d{6,7}|[4-6]\\d{6,8}","0","","",0],"KG":["996","Kirguistán","8\\d{9}|[235-9]\\d{8}","0","","",0],"KH":["855","Camboya","1\\d{9}|[1-9]\\d{7,8}","0","","",0],"KI":["686","Kiribati","(?:[37]\\d|6[0-79])\\d{6}|(?:[2-48]\\d|50)\\d{3}","0","","",0],"KM":["269","Comoras","[3478]\\d{6}","","","",0],"KN":["1","San Cristóbal y Nieves","(?:[58]\\d\\d|900)\\d{7}","([2-7]\\d{6})$|1","869$1","869",0],"KP":["850","Corea del Norte","85\\d{6}|(?:19\\d|[2-7])\\d{7}","0","","",0],"KR":["82","Corea del Sur","00[1-9]\\d{8,11}|(?:[12]|5\\d{3})\\d{7}|[13-6]\\d{9}|(?:[1-6]\\d|80)\\d{7}|[3-6]\\d{4,5}|(?:00|7)0\\d{8}","0(8(?:[1-46-8]|5\\d\\d))?","","",0],"KW":["965","Kuwait","18\\d{5}|(?:[2569]\\d|41)\\d{6}","","","",0],"KY":["1","Islas Caimán","(?:345|[58]\\d\\d|900)\\d{7}","([2-9]\\d{6})$|1","345$1","345",0],"KZ":["7","Kazajistán","8\\d{13}|[78]\\d{9}","8","","7",0],"LA":["856","Laos","(?:2\\d|3)\\d{8}|(?:[235-8]\\d|41)\\d{6}","0","","",0],"LB":["961","Líbano","[27-9]\\d{7}|[13-9]\\d{6}","0","","",0],"LC":["1","Santa Lucía","(?:[58]\\d\\d|758|900)\\d{7}","([2-8]\\d{6})$|1","758$1","758",0],"LI":["423","Liechtenstein","[68]\\d{8}|(?:[2378]\\d|90)\\d{5}","(1001)|0","","",0],"LK":["94","Sri Lanka","[1-9]\\d{8}","0","","",0],"LR":["231","Liberia","(?:[2457]\\d|33|88)\\d{7}|(?:2\\d|[4-6])\\d{6}","0","","",0],"LS":["266","Lesoto","(?:[256]\\d\\d|800)\\d{5}","","","",0],"LT":["370","Lituania","(?:[3469]\\d|52|[78]0)\\d{6}","[08]","","",0],"LU":["352","Luxemburgo","35[013-9]\\d{4,8}|6\\d{8}|35\\d{2,4}|(?:[2457-9]\\d|3[0-46-9])\\d{2,9}","(15(?:0[06]|1[12]|[35]5|4[04]|6[26]|77|88|99)\\d)","","",0],"LV":["371","Letonia","(?:[268]\\d|78|90)\\d{6}","","","",0],"LY":["218","Libia","[2-9]\\d{8}","0","","",0],"MA":["212","Marruecos","[5-8]\\d{8}","0","","[5-8]",1],"MC":["377","Mónaco","(?:[3489]|[67]\\d)\\d{7}","0","","",0],"MD":["373","Moldavia","(?:[235-7]\\d|[89]0)\\d{6}","0","","",0],"ME":["382","Montenegro","(?:20|[3-79]\\d)\\d{6}|80\\d{6,7}","0","","",0],"MF":["590","San Martín","7090\\d{5}|(?:[56]9|[89]\\d)\\d{7}","0","","",0],"MG":["261","Madagascar","[23]\\d{8}","([24-9]\\d{6})$|0","20$1","",0],"MH":["692","Islas Marshall","329\\d{4}|(?:[256]\\d|45)\\d{5}","1","","",0],"MK":["389","Macedonia del Norte","[2-578]\\d{7}","0","","",0],"ML":["223","Mali","[24-9]\\d{7}","","","",0],"MM":["95","Myanmar (Birmania)","1\\d{5,7}|95\\d{6}|(?:[4-7]|9[0-46-9])\\d{6,8}|(?:2|8\\d)\\d{5,8}","0","","",0],"MN":["976","Mongolia","[12]\\d{7,9}|[5-9]\\d{7}","0","","",0],"MO":["853","Macao","0800\\d{3}|(?:28|[68]\\d)\\d{6}","","","",0],"MP":["1","Islas Marianas del Norte","[58]\\d{9}|(?:67|90)0\\d{7}","([2-9]\\d{6})$|1","670$1","670",0],"MQ":["596","Martinica","7091\\d{5}|(?:[56]9|[89]\\d)\\d{7}","0","","",0],"MR":["222","Mauritania","800\\d{5}|(?:[2-4]\\d|77)\\d{6}","","","",0],"MS":["1","Montserrat","(?:[58]\\d\\d|664|900)\\d{7}","([34]\\d{6})$|1","664$1","664",0],"MT":["356","Malta","3550\\d{4}|(?:[2579]\\d\\d|800)\\d{5}","","","",0],"MU":["230","Mauricio","(?:[57]|8\\d\\d)\\d{7}|[2-468]\\d{6}","","","",0],"MV":["960","Maldivas","(?:800|9[0-57-9]\\d)\\d{7}|[34679]\\d{6}","","","",0],"MW":["265","Malaui","(?:[1289]\\d|31|77)\\d{7}|1\\d{6}","0","","",0],"MX":["52","México","[2-9]\\d{9}","","","",0],"MY":["60","Malasia","1\\d{8,9}|(?:3\\d|[4-9])\\d{7}","0","","",0],"MZ":["258","Mozambique","(?:2|8\\d)\\d{7}","","","",0],"NA":["264","Namibia","[68]\\d{7,8}","0","","",0],"NC":["687","Nueva Caledonia","(?:050|[2-57-9]\\d\\d)\\d{3}","","","",0],"NE":["227","Níger","[027-9]\\d{7}","","","",0],"NF":["672","Isla Norfolk","[13]\\d{5}","([0-258]\\d{4})$","3$1","",0],"NG":["234","Nigeria","(?:20|9\\d)\\d{8}|[78]\\d{9,13}","0","","",0],"NI":["505","Nicaragua","(?:1800|[25-8]\\d{3})\\d{4}","","","",0],"NL":["31","Países Bajos","(?:[124-7]\\d\\d|3(?:[02-9]\\d|1[0-8]))\\d{6}|8\\d{6,9}|9\\d{6,10}|1\\d{4,5}","0","","",0],"NO":["47","Noruega","(?:0|[2-9]\\d{3})\\d{4}","","","[02-689]|7[0-8]",1],"NP":["977","Nepal","(?:1\\d|9)\\d{9}|[1-9]\\d{7}","0","","",0],"NR":["674","Nauru","(?:222|444|(?:55|8\\d)\\d|666|777|999)\\d{4}","","","",0],"NU":["683","Niue","(?:[4-7]|888\\d)\\d{3}","","","",0],"NZ":["64","Nueva Zelanda","11\\d{8,12}|[29]\\d{7,9}|(?:[34]\\d|6[0-35-9])\\d{6}|50\\d{5}(?:\\d{2,3})?|7\\d{7,8}|8\\d{4,9}","0","","",0],"OM":["968","Omán","(?:1505|[279]\\d{3}|500)\\d{4}|800\\d{5,6}","","","",0],"PA":["507","Panamá","(?:00800|8\\d{3})\\d{6}|[68]\\d{7}|[1-57-9]\\d{6}","","","",0],"PE":["51","Perú","(?:[14-8]|9\\d)\\d{7}","0","","",0],"PF":["689","Polinesia Francesa","4\\d{5}(?:\\d{2})?|8\\d{7,8}","","","",0],"PG":["675","Papúa Nueva Guinea","(?:180|[78]\\d{3})\\d{4}|(?:[2-589]\\d|64)\\d{5}","","","",0],"PH":["63","Filipinas","(?:[2-7]|9\\d)\\d{8}|2\\d{5}|(?:1800|8)\\d{7,9}","0","","",0],"PK":["92","Pakistán","122\\d{6}|[24-8]\\d{10,11}|9(?:[013-9]\\d{8,10}|2(?:1\\d\\d|2(?:[06-8]\\d|1[01]))\\d{7})|(?:[2-8]\\d{3}|92(?:[0-7]\\d|8[1-9]))\\d{6}|[24-9]\\d{8}|[89]\\d{7}","0","","",0],"PL":["48","Polonia","(?:6|8\\d\\d)\\d{7}|[1-9]\\d{6}(?:\\d{2})?|[26]\\d{5}","","","",0],"PM":["508","San Pedro y Miquelón","[78]\\d{8}|[2-9]\\d{5}","0","","",0],"PR":["1","Puerto Rico","(?:[589]\\d\\d|787)\\d{7}","1","","787|939",0],"PS":["970","Palestina","[2489]2\\d{6}|(?:1\\d|5)\\d{8}","0","","",0],"PT":["351","Portugal","1693\\d{5}|(?:[26-9]\\d|30)\\d{7}","","","",0],"PW":["680","Palaos","(?:[24-8]\\d\\d|345|900)\\d{4}","","","",0],"PY":["595","Paraguay","[36-8]\\d{5,8}|4\\d{6,8}|59\\d{6}|9\\d{5,10}|(?:2\\d|5[0-8])\\d{6,7}","0","","",0],"QA":["974","Catar","800\\d{4}|(?:2|800)\\d{6}|(?:0080|[3-7])\\d{7}","","","",0],"RE":["262","Reunión","709\\d{6}|(?:26|[689]\\d)\\d{7}","0","","",1],"RO":["40","Rumanía","(?:[2378]\\d|90)\\d{7}|[23]\\d{5}","0","","",0],"RS":["381","Serbia","38[02-9]\\d{6,9}|6\\d{7,9}|90\\d{4,8}|38\\d{5,6}|(?:7\\d\\d|800)\\d{3,9}|(?:[12]\\d|3[0-79])\\d{5,10}","0","","",0],"RU":["7","Rusia","8\\d{13}|[347-9]\\d{9}","8","","[3489]",1],"RW":["250","Ruanda","(?:06|[27]\\d\\d|[89]00)\\d{6}","0","","",0],"SA":["966","Arabia Saudí","(?:[15]\\d|800|92)\\d{7}","0","","",0],"SB":["677","Islas Salomón","[6-9]\\d{6}|[1-6]\\d{4}","","","",0],"SC":["248","Seychelles","(?:[2489]\\d|64)\\d{5}","","","",0],"SD":["249","Sudán","[19]\\d{8}","0","","",0],"SE":["46","Suecia","(?:[26]\\d\\d|9)\\d{9}|[1-9]\\d{8}|[1-689]\\d{7}|[1-4689]\\d{6}|2\\d{5}","0","","",0],"SG":["65","Singapur","(?:(?:1\\d|8)\\d\\d|7000)\\d{7}|[3689]\\d{7}","","","",0],"SH":["290","Santa Elena","(?:[2569]\\d|8)\\d{3}","","","[2569]",1],"SI":["386","Eslovenia","[1-7]\\d{7}|8\\d{4,7}|90\\d{4,6}","0","","",0],"SJ":["47","Svalbard y Jan Mayen","0\\d{4}|(?:[489]\\d|79)\\d{6}","","","79",0],"SK":["421","Eslovaquia","[2-689]\\d{8}|[2-59]\\d{6}|[2-5]\\d{5}","0","","",0],"SL":["232","Sierra Leona","(?:[237-9]\\d|66)\\d{6}","0","","",0],"SM":["378","San Marino","(?:0549|[5-7]\\d)\\d{6}","([89]\\d{5})$","0549$1","",0],"SN":["221","Senegal","(?:[378]\\d|93)\\d{7}","","","",0],"SO":["252","Somalia","[346-9]\\d{8}|[12679]\\d{7}|[1-5]\\d{6}|[1348]\\d{5}","0","","",0],"SR":["597","Surinam","(?:[2-5]|[6-9]\\d)\\d{5}","","","",0],"SS":["211","Sudán del Sur","[19]\\d{8}","0","","",0],"ST":["239","Santo Tomé y Príncipe","(?:22|9\\d)\\d{5}","","","",0],"SV":["503","El Salvador","[25-7]\\d{7}|(?:80\\d|900)\\d{4}(?:\\d{4})?","","","",0],"SX":["1","Sint Maarten","7215\\d{6}|(?:[58]\\d\\d|900)\\d{7}","(5\\d{6})$|1","721$1","721",0],"SY":["963","Siria","[1-359]\\d{8}|[1-5]\\d{7}","0","","",0],"SZ":["268","Esuatini","0800\\d{4}|(?:[237]\\d|900)\\d{6}","","","",0],"TA":["290","Tristán de Acuña","8\\d{3}","","","8",0],"TC":["1","Islas Turcas y Caicos","(?:[58]\\d\\d|649|900)\\d{7}","([2-479]\\d{6})$|1","649$1","649",0],"TD":["235","Chad","(?:22|[3689]\\d|77)\\d{6}","","","",0],"TG":["228","Togo","[279]\\d{7}","","","",0],"TH":["66","Tailandia","(?:001800|[2-57]|[689]\\d)\\d{7}|1\\d{7,9}","0","","",0],"TJ":["992","Tayikistán","(?:[0-57-9]\\d|66)\\d{7}","","","",0],"TK":["690","Tokelau","[2-47]\\d{3,6}","","","",0],"TL":["670","Timor-Leste","7\\d{7}|(?:[2-47]\\d|[89]0)\\d{5}","","","",0],"TM":["993","Turkmenistán","[1-7]\\d{7}","8","","",0],"TN":["216","Túnez","[2-57-9]\\d{7}","","","",0],"TO":["676","Tonga","(?:0800|(?:[5-8]\\d\\d|999)\\d)\\d{3}|[2-8]\\d{4}","","","",0],"TR":["90","Turquía","4\\d{6}|8\\d{11,12}|(?:[2-58]\\d\\d|900)\\d{7}","0","","",0],"TT":["1","Trinidad y Tobago","(?:[58]\\d\\d|900)\\d{7}","([2-46-8]\\d{6})$|1","868$1","868",0],"TV":["688","Tuvalu","(?:2|7\\d\\d|90)\\d{4}","","","",0],"TW":["886","Taiwán","(?:00801|[2-689]\\d\\d)\\d{6}|7\\d{9,10}|[2-8]\\d{7}|2\\d{6}","0","","",0],"TZ":["255","Tanzania","(?:[25-8]\\d|41|90)\\d{7}","0","","",0],"UA":["380","Ucrania","[89]\\d{9}|[3-9]\\d{8}","0","","",0],"UG":["256","Uganda","800\\d{6}|(?:[29]0|[347]\\d)\\d{7}","0","","",0],"US":["1","Estados Unidos","[2-9]\\d{9}|3\\d{6}","1","","",1],"UY":["598","Uruguay","0004\\d{2,9}|[1249]\\d{7}|2\\d{3,4}|(?:[49]\\d|80)\\d{5}","0","","",0],"UZ":["998","Uzbekistán","(?:20|33|[5-9]\\d)\\d{7}","","","",0],"VA":["39","Ciudad del Vaticano","0\\d{5,10}|3[0-8]\\d{7,10}|55\\d{8}|8\\d{5}(?:\\d{2,4})?|(?:1\\d|39)\\d{7,8}","","","06698",0],"VC":["1","San Vicente y las Granadinas","(?:[58]\\d\\d|784|900)\\d{7}","([2-7]\\d{6})$|1","784$1","784",0],"VE":["58","Venezuela","[68]00\\d{7}|(?:[24]\\d|[59]0)\\d{8}","0","","",0],"VG":["1","Islas Vírgenes Británicas","(?:284|[58]\\d\\d|900)\\d{7}","([2-578]\\d{6})$|1","284$1","284",0],"VI":["1","Islas Vírgenes de EE. UU.","[58]\\d{9}|(?:34|90)0\\d{7}","([2-9]\\d{6})$|1","340$1","340",0],"VN":["84","Vietnam","[12]\\d{9}|[135-9]\\d{8}|[16]\\d{6,7}|7\\d{6}","0","","",0],"VU":["678","Vanuatu","[57-9]\\d{6}|(?:[238]\\d|48)\\d{3}","","","",0],"WF":["681","Wallis y Futuna","(?:40|72|8\\d{4})\\d{4}|[89]\\d{5}","","","",0],"WS":["685","Samoa","(?:[2-6]|8\\d{5})\\d{4}|[78]\\d{6}|[68]\\d{5}","","","",0],"XK":["383","Kosovo","2\\d{7,8}|3\\d{7,11}|(?:4\\d\\d|[89]00)\\d{5}","0","","",0],"YE":["967","Yemen","(?:1|7\\d)\\d{7}|[1-7]\\d{6}","0","","",0],"YT":["262","Mayotte","(?:639\\d|7093)\\d{5}|(?:26|80|9\\d)\\d{7}","0","","",0],"ZA":["27","Sudáfrica","[1-79]\\d{8}|8\\d{4,9}","0","","",0],"ZM":["260","Zambia","800\\d{6}|(?:21|[579]\\d|63)\\d{7}","0","","",0],"ZW":["263","Zimbabue","8\\d{6}(?:\\d{3})?|[235-8]\\d{8}","0","","",0]};
  const regions = Object.keys(plans);
  const calling = new Map();
  const valid = {}, leading = {}, trunk = {};
  for (const iso of regions) {
    const [code,,pattern,prefix,,area] = plans[iso];
    if (!calling.has(code)) calling.set(code, []);
    calling.get(code).push(iso);
    valid[iso] = new RegExp('^(?:' + pattern + ')$');
    if (prefix) trunk[iso] = new RegExp('^(?:' + prefix + ')');
    if (area) leading[iso] = new RegExp('^(?:' + area + ')');
  }
  const clean = s => s.normalize('NFKC').replace(/[٠-٩۰-۹]/g, c => c.charCodeAt(0) & 15)
    .replace(/[\s().\u200e\u200f\u202a-\u202e\u2010-\u2015-]/g,'');
  const fold = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  const aliases = {DO:'rd rep dom dominican republic dominicana 809 829 849 1809 1829 1849',US:'usa eeuu estados unidos united states america',GB:'uk inglaterra gran bretaña',PR:'puerto rico 787 939 1787 1939',BR:'brasil brazil',DE:'alemania deutschland',FR:'francia france',IT:'italia italy',ES:'espana spain',NL:'holanda'};
  const flag = iso => String.fromCodePoint(...Array.from(iso, c => c.charCodeAt(0) + 127397));
  function national(iso, digits) {
    const [code,,,,transform] = plans[iso];
    if (valid[iso].test(digits)) return digits;
    if (trunk[iso]) {
      const match = digits.match(trunk[iso]);
      if (match?.[0]) {
        const useRule = transform && match.length > 1 && match[match.length-1];
        const local = digits.replace(trunk[iso], useRule ? transform : '');
        if (valid[iso].test(local)) return local;
      }
    }
    if (digits.startsWith(code) && valid[iso].test(digits.slice(code.length))) return digits.slice(code.length);
    return '';
  }
  function parse(value, selected) {
    const input = clean(value);
    if (!/^\+?\d{4,19}$/.test(input)) return null;
    const international = input.startsWith('+') || input.startsWith('00');
    let iso = selected, code = plans[iso][0], digits = input;
    if (international) {
      const all = input.replace(/^(?:\+|00)/,'');
      code = [1,2,3].map(n => all.slice(0,n)).find(cc => calling.has(cc));
      if (!code) return null;
      digits = all.slice(code.length);
      const group = calling.get(code);
      iso = group.find(id => leading[id]?.test(digits) && valid[id].test(digits)) ||
        group.find(id => id === selected && valid[id].test(digits)) ||
        group.find(id => plans[id][6] && valid[id].test(digits)) ||
        group.find(id => valid[id].test(digits)) || group.find(id => plans[id][6]) || group[0];
    }
    if (code === '1') {
      digits = digits.replace(/^1(?=\d{10}$)/,'');
      iso = calling.get(code).find(id => leading[id]?.test(digits)) ||
        (['CA','US'].includes(iso) ? iso : 'US');
    }
    const local = national(iso, digits);
    if (!local || !/^[1-9]\d{6,14}$/.test(code + local)) return null;
    if (code === '1' && !/^[2-9]\d{9}$/.test(local)) return null;
    return { iso, local, number: '+' + code + local };
  }
  function suggested(language) {
    const region = language.match(/[-_]([a-z]{2})(?:$|-u-)/i)?.[1]?.toUpperCase();
    return regions.includes(region) ? region : 'DO';
  }
  const input = document.querySelector('#customer-whatsapp, #bt-phone');
  const label = input?.closest('label');
  if (!label || !window.HTMLDialogElement || !HTMLDialogElement.prototype.showModal) return;
  const form = input.form;
  const initial = suggested(navigator.language || '');
  let selected = initial;
  const wrapper = document.createElement('div');
  wrapper.className = 'bt-dial';
  const row = document.createElement('div');
  row.className = 'bt-dial-row';
  const pick = document.createElement('button');
  pick.type = 'button';
  pick.className = 'bt-dial-open';
  pick.setAttribute('aria-haspopup','dialog');
  pick.setAttribute('aria-controls','bt-dial-dialog');
  const hint = document.createElement('small');
  hint.id = 'bt-dial-hint';
  const dialog = document.createElement('dialog');
  dialog.id = 'bt-dial-dialog';
  dialog.setAttribute('aria-labelledby','bt-dial-title');
  dialog.innerHTML = "<div class=\"bt-dial-head\"><strong id=\"bt-dial-title\">Choisissez le pays WhatsApp</strong><button type=\"button\" aria-label=\"Fermer\">×</button></div><input type=\"search\" aria-label=\"Rechercher un pays ou indicatif\" placeholder=\"Rechercher un pays ou indicatif\" autocomplete=\"off\" enterkeyhint=\"search\" autofocus><div class=\"bt-dial-results\"></div>";
  const search = dialog.querySelector('input'), results = dialog.querySelector('.bt-dial-results');
  const samples = { DO:'809 555 1234', US:'202 555 0123', CA:'416 555 0123', PR:'787 555 0123', ES:'612 345 678', CO:'300 123 4567', FR:'06 12 34 56 78', MX:'55 1234 5678', AR:'9 11 2345 6789', BR:'11 96123 4567' };
  let en, localizedNames;
  try { localizedNames = new Intl.DisplayNames(["fr"],{type:'region'}); } catch {}
  try { en = new Intl.DisplayNames(['en'],{type:'region'}); } catch {}
  const index = regions.map(iso => ({
    iso, code:plans[iso][0], name:localizedNames?.of(iso)||plans[iso][1],
    words:fold([plans[iso][1],localizedNames?.of(iso),iso,en?.of(iso),aliases[iso]].join(' '))
  })).sort((a,b) => a.name.localeCompare(b.name,"fr"));
  function paint(){
    const [code, originalName] = plans[selected];const name=localizedNames?.of(selected)||originalName;
    pick.textContent = flag(selected) + ' +' + code;
    pick.title = name + ' (+' + code + ')';
    pick.setAttribute('aria-label',"Changer le pays WhatsApp. " + pick.title);
    input.placeholder = samples[selected] || "Numéro local";
  }
  function check(showError=false, split=false) {
    const raw = input.value.trim();
    const result = parse(raw,selected);
    if (result && split) {
      selected = result.iso;
      if (/^(?:\+|00)/.test(clean(raw))) input.value = result.local;
      paint();
    }
    const name = localizedNames?.of(selected)||plans[selected][1];
    const error = raw && !result ? "Vérifiez votre numéro WhatsApp et le pays." : '';
    input.setCustomValidity(error);
    hint.classList.toggle('bt-dial-error', !!(error && showError));
    hint.textContent = result ? (localizedNames?.of(result.iso)||plans[result.iso][1]) + ' · ' + result.number :
      error && showError ? error : name + ' · ' + (selected === 'DO' ? "Indiquez 809, 829 ou 849." : "Saisissez le numéro sans indicatif.");
    return result?.number || '';
  }
  function render(){
    const query = fold(search.value);
    const digits = query.replace(/[\s+()-]/g,'').replace(/^00/,'');
    const numeric = /^\d+$/.test(digits);
    const popular = [...new Set([selected,'DO','US','CA','ES','CO','AR','MX','BR','FR','PR','GB','DE','IT','CL','PE','VE'])];
    const found = index.filter(x => !query || query === '+' || (numeric ?
      x.code.startsWith(digits) || x.words.split(' ').includes(digits) :
      query.split(/\s+/).every(word => x.words.includes(word))));
    const rank = x => numeric ? (digits === x.code ? 0 : 1) :
      query && (fold(x.name).startsWith(query) || x.iso.toLowerCase() === query) ? 0 : 1;
    const order = x => popular.includes(x.iso) ? popular.indexOf(x.iso) : popular.length;
    found.sort((a,b) => rank(a)-rank(b) || order(a)-order(b));
    const fragment = document.createDocumentFragment();
    for(const x of found){
      const option = document.createElement('button');
      option.type = 'button';
      option.dataset.region = x.iso;
      option.setAttribute('aria-pressed',String(x.iso===selected));
      const icon=document.createElement('span'),title=document.createElement('span'),prefix=document.createElement('b');
      icon.textContent = flag(x.iso);
      icon.setAttribute('aria-hidden','true');
      title.textContent = x.name;
      prefix.textContent = '+' + x.code;
      option.append(icon,title,prefix);
      fragment.append(option);
    }
    if(!found.length)fragment.append("Pays introuvable. Essayez le nom ou l'indicatif.");
    results.replaceChildren(fragment);
    results.scrollTop = 0;
  }
  function choose(button){
    if(!button)return;
    selected = button.dataset.region;
    paint();
    check();
    dialog.close();
    input.focus();
  }
  pick.addEventListener('click',()=>{
    search.value='';
    render();
    dialog.showModal();
    search.focus();
  });
  dialog.querySelector('.bt-dial-head button').onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{
    if(e.target !== dialog)return;
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
  });
  results.onclick=e=>choose(e.target.closest('button[data-region]'));
  search.oninput=render;
  search.onkeydown=e=>{
    if(e.key==='Enter'){e.preventDefault();choose(results.querySelector('button'))}
    if(e.key==='ArrowDown'){e.preventDefault();results.querySelector('button')?.focus()}
  };
  results.onkeydown=e=>{
    if(!['ArrowDown','ArrowUp'].includes(e.key))return;
    e.preventDefault();
    (e.key==='ArrowDown'?e.target.nextElementSibling:e.target.previousElementSibling||search)?.focus();
  };
  label.before(wrapper);
  label.htmlFor = input.id;
  label.querySelector('small')?.remove();
  wrapper.append(label,row,hint);
  row.append(pick,input);
  document.body.append(dialog);
  input.inputMode = 'tel';
  input.setAttribute('aria-describedby',hint.id);
  input.addEventListener('input',e=>check(false, e.inputType==='insertFromPaste'||e.inputType==='insertReplacementText'));
  input.addEventListener('blur',()=>check(true,true));
  input.addEventListener('change',()=>check(true,true));
  input.addEventListener('invalid',()=>check(true));
  form.addEventListener('reset',()=>queueMicrotask(()=>{selected=initial;paint();check()}));
  window.beditoursPhone = () => check(true,true);
  // «¿Cómo nos encontraste?» y la habitación son opcionales y van aparte de los datos que identifican la solicitud.
  window.beditoursFound = () => {
    const room=form.querySelector('input[name="room"]')?.value.trim(),extra=room?{room}:{};
    const via=form.querySelector('input[name="found_via"]:checked')?.value;
    if(!via)return extra;
    const note=via==='other'?form.querySelector('input[name="found_note"]').value.trim():'';
    return {...extra,found_via:via,...(note?{found_note:note}:{})};
  };
  paint();
  check(false,true);
})();