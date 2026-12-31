"""Seis historias al día de la misma excursión (decisión del propietario, 31-dic-2026), cada una con foto e idea distintas.
Aquí solo se compone la tarjeta vertical (mismo estilo de siempre, photos.py); el texto lo escribe el publicador.
Salida: assets/social/historias/<tema>-<1..6>.jpg y lista.json. El número es el orden del día:
1 8:00 · 2 10:30 · 3 1:30 · 4 5:00 · 5 8:30 · 6 10:00. Sin precios.
Uso: python3 scripts/social/historias.py [temas...]   (sin temas, todos)"""
import json, sys, tempfile
from pathlib import Path
from PIL import Image
sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).parent))
import photos

P, S, D, B, M, C, V = "parque/", "saona/originales/", "santo-domingo/", "buggy/", "samana/", "catalina/", "saona-vip/"
L, R, E, J = "lancha-privada/", "barco-privado/", "delfines/", "jet-ski/"
# tema: 6 de (foto, título es, frase es, título en, frase en)
TEMAS = {
 "city": [
  (D+"catedral-atardecer", "Santo Domingo", "Un día para conocer la capital", "Santo Domingo", "A day in the capital"),
  (D+"calle-el-conde", "Calle El Conde", "La calle peatonal de la Zona Colonial", "El Conde Street", "The walking street of the Colonial Zone"),
  (D+"estatua-colon", "Parque Colón", "La estatua de Colón, frente a la Catedral", "Columbus Park", "The Columbus statue by the Cathedral"),
  (D+"faro-vista-aerea", "Faro a Colón", "Así se ve desde el aire", "Columbus Lighthouse", "Seen from above"),
  (D+"palacio-panoramica", "Palacio Nacional", "La sede del gobierno dominicano", "National Palace", "Seat of the Dominican government"),
  (D+"malecon-letrero", "El Malecón", "La ciudad frente al mar", "The Malecón", "The city by the sea")],
 "saona": [
  ("saona/estrella", "Estrellas de mar", "Se miran sin tocarlas ni sacarlas del agua", "Starfish", "Look without touching or lifting them"),
  ("saona/embarque", "Así empieza el día", "Te llevamos a Bayahíbe para salir al mar", "The day begins", "We take you to Bayahíbe to set sail"),
  ("saona/aerea", "Desde el aire", "Palmeras y arena blanca en Isla Saona", "From above", "Palm trees and white sand on Saona"),
  (S+"piscina-natural", "Piscina natural", "Un baño en medio del mar", "Natural pool", "A swim in the middle of the sea"),
  (S+"motomaran", "El regreso", "Con música y animación a bordo", "The way back", "With music and fun on board"),
  (S+"costa-caribe", "Tu día en Saona", "Sale todos los días", "Your day on Saona", "Departs every day")],
 "vip": [
  (V+"1430655", "Saona VIP", "Cuatro playas en un día", "Saona VIP", "Four beaches in one day"),
  (V+"1430699", "Manglares", "Naturaleza a la orilla del mar", "Mangroves", "Nature at the edge of the sea"),
  (V+"1430801", "Piscina natural", "Agua baja en medio del mar", "Natural pool", "Shallow water in the open sea"),
  (V+"1430659", "Mano Juan", "Casitas de colores frente al mar", "Mano Juan", "Colorful houses by the sea"),
  (V+"1430678", "Playas tranquilas", "Arena, palmeras y agua turquesa", "Quiet beaches", "Sand, palms and turquoise water"),
  (V+"1430700", "Lo que se ve al pasar", "Manglares de Isla Saona", "Along the way", "The mangroves of Saona Island")],
 "catalina": [
  (C+"playa-vista-aerea", "Isla Catalina", "La playa vista desde arriba", "Catalina Island", "The beach from above"),
  (C+"tortuga-marina", "Vida marina", "Con suerte puedes ver una tortuga", "Sea life", "With luck you may spot a turtle"),
  (C+"snorkel-entre-peces", "Entre peces", "Snorkel en aguas claras", "Among fish", "Snorkeling in clear water"),
  (C+"barcos-frente-a-la-playa", "Frente a la playa", "Los barcos esperan en aguas tranquilas", "Off the beach", "Boats waiting on calm water"),
  (C+"arrecife-coral", "El arrecife", "Coral y color bajo el agua", "The reef", "Coral and color underwater"),
  (C+"muelle-playa", "Un día de playa", "Palmeras sobre el mar turquesa", "A beach day", "Palms over a turquoise sea")],
 "samana": [
  (M+"cayo-levantado-panorama", "Cayo Levantado", "La isla vista desde el aire", "Cayo Levantado", "The island from above"),
  (M+"salto-el-limon", "Salto El Limón", "Agua que cae entre la selva", "El Limón waterfall", "Water falling through the jungle"),
  (M+"dos-ballenas", "Temporada de ballenas", "Del 15 de enero al 30 de marzo, sujeto a las condiciones", "Whale season", "January 15 to March 30, subject to conditions"),
  (M+"caballos-cascada", "A caballo", "Camino hacia la cascada", "On horseback", "On the way to the waterfall"),
  (M+"casitas-coloridas", "Colores de Samaná", "Casitas caribeñas", "Colors of Samaná", "Caribbean houses"),
  (M+"muelle-embarque", "A navegar", "El barco cruza la bahía", "Set sail", "The boat crosses the bay")],
 "buggy": [
  (B+"caravana-buggies-punta-cana", "La caravana", "Listos para salir en grupo", "The convoy", "Ready to set off together"),
  (B+"buggy-aventura", "Lodo y agua", "Aquí nadie sale limpio", "Mud and water", "Nobody stays clean here"),
  (B+"buggy-azul-grupo", "En buggy", "Para manejar, mayor de edad y con licencia", "By buggy", "Drivers must be adults with a licence"),
  (B+"camino-barro", "Charcos", "La parte que más salpica", "Puddles", "The splashiest part"),
  (B+"cueva-excursion", "Baño en la cueva", "Agua fresca en el Cenote Taíno", "Cave swim", "Fresh water at the Taíno Cenote"),
  (B+"playa-pareja", "Playa Macao", "Un rato de mar en la ruta", "Macao Beach", "Some sea time on the way")],
 "buggyvip": [
  (P+"buggy-lodo", "Buggy VIP", "Ruta con mucho lodo", "VIP buggy", "A very muddy trail"),
  (P+"buggy-entrada", "La salida", "Cascos puestos y a rodar", "Departure", "Helmets on, off we go"),
  (P+"buggy-ruta", "Por el camino", "Tierra, piedras y naturaleza", "On the road", "Dirt, rocks and nature"),
  (P+"buggy-charco", "Al charco", "Trae ropa que se pueda ensuciar", "Into the puddle", "Wear clothes that can get dirty"),
  (P+"pueblo-tienda", "Degustación", "Sabores dominicanos en el recorrido", "Tasting", "Dominican flavors on the tour"),
  (P+"cenote-aereo", "El cenote", "Así se ve desde arriba", "The cenote", "Seen from above")],
 "polaris": [
  (P+"polaris-lodo", "Polaris", "Potencia sobre el lodo", "Polaris", "Power through the mud"),
  (P+"polaris-agua", "Salpicando", "El agua también es parte de la ruta", "Splashing", "Water is part of the trail"),
  (P+"polaris-pista", "En la pista", "Polvo, curvas y aventura", "On the track", "Dust, turns and adventure"),
  (P+"cenote-aereo", "El cenote", "Agua turquesa rodeada de verde", "The cenote", "Turquoise water surrounded by green"),
  (P+"laberinto", "El laberinto", "Busca la salida", "The maze", "Find your way out"),
  (P+"jungle-river", "Jungle River", "Un río para relajarse en flotador", "Jungle River", "A river to relax on a tube")],
 "polarisnoche": [
  (P+"noche-polaris", "Polaris de noche", "Las luces abren el camino", "Night Polaris", "The lights lead the way"),
  (P+"noche-bano", "Baño de noche", "La piscina iluminada", "Night swim", "The lit up pool"),
  (P+"noche-cena", "La cena", "Al aire libre, entre luces", "Dinner", "Outdoors under the lights"),
  (P+"noche-pareja", "En la cueva", "Un momento en pareja", "In the cave", "A moment for two"),
  (P+"noche-antorcha", "A la luz del fuego", "Antorchas dentro de la cueva", "By firelight", "Torches inside the cave"),
  (P+"noche-entrada", "Sacred River", "Aquí empieza el recorrido por el agua", "Sacred River", "Where the water walk begins")],
 "zipline": [
  (P+"zipline-llegada", "Zip line", "La llegada es directo al agua", "Zip line", "You land straight in the water"),
  (P+"zipline-puente", "Puente colgante", "Cruzas por encima de los árboles", "Hanging bridge", "Walk above the trees"),
  (P+"zipline-altura", "En las alturas", "Desde la torre se ve todo el verde", "Up high", "Green as far as you can see"),
  (P+"cenote-aereo", "El cenote", "Para refrescarte después", "The cenote", "Cool off afterwards"),
  (P+"pueblo-tienda", "Degustación", "Sabores dominicanos para probar", "Tasting", "Dominican flavors to try"),
  (P+"laberinto", "El laberinto", "Otro reto en el parque", "The maze", "Another challenge at the park")],
 "caballo": [
  (P+"caballos-pareja", "A caballo", "Un paseo tranquilo por la naturaleza", "On horseback", "A calm ride through nature"),
  (P+"caballo-dinosaurio", "Sorpresa en el camino", "¿Viste el dinosaurio?", "A surprise on the trail", "Did you see the dinosaur?"),
  (P+"caballos-sendero", "El sendero", "En grupo y con casco", "The trail", "In a group, with helmets"),
  (P+"cenote-aereo", "El cenote", "Agua turquesa para refrescarte", "The cenote", "Turquoise water to cool off"),
  (P+"pueblo-tienda", "Degustación", "Sabores dominicanos para probar", "Tasting", "Dominican flavors to try"),
  (P+"jungle-river", "Jungle River", "Para relajarte en flotador", "Jungle River", "Relax on a tube")],
 "park": [
  (P+"cenote-aereo", "Bávaro Adventure Park", "Aventura y agua en un mismo lugar", "Bávaro Adventure Park", "Adventure and water in one place"),
  (P+"zipline-splash", "Splash", "Zip line que termina en el agua", "Splash", "A zip line that ends in the water"),
  (P+"buggy-charco", "Buggy", "Lodo en los caminos del parque", "Buggy", "Mud on the park trails"),
  (P+"polaris-agua", "Polaris", "Otra forma de recorrer la ruta", "Polaris", "Another way to ride the trail"),
  (P+"laberinto", "El laberinto", "Busca la salida", "The maze", "Find your way out"),
  (P+"pueblo-casa", "Pueblo dominicano", "Casitas y sabores del país", "Dominican village", "Local houses and flavors")],
 "sacred": [
  (P+"sacred-river-canon", "Sacred River", "Un río entre paredes de roca", "Sacred River", "A river between rock walls"),
  (P+"jungle-river", "Jungle River", "Déjate llevar en flotador", "Jungle River", "Float along on a tube"),
  (P+"sacred-river-rostro", "El rostro de piedra", "Agua que cae desde la roca", "The stone face", "Water pouring from the rock"),
  (P+"sacred-river-cueva", "Las cuevas", "Agua clara bajo la roca", "The caves", "Clear water under the rock"),
  (P+"sacred-river-pared", "A nadar", "Con chaleco salvavidas", "Swim time", "With a life vest"),
  (P+"cenote-aereo", "El cenote", "Así se ve desde arriba", "The cenote", "Seen from above")],
 "sacrednoche": [
  (P+"noche-sacred-river", "Sacred River de noche", "El río iluminado entre la roca", "Sacred River by night", "The river lit up in the rock"),
  (P+"noche-pareja", "En la cueva", "Un momento en pareja", "In the cave", "A moment for two"),
  (P+"noche-antorcha", "A la luz del fuego", "Antorchas dentro de la cueva", "By firelight", "Torches inside the cave"),
  (P+"noche-bano", "Baño de noche", "La piscina iluminada", "Night swim", "The lit up pool"),
  (P+"noche-piscina", "Azul de noche", "Agua y selva con luces", "Night blue", "Water and jungle in lights"),
  (P+"noche-cueva", "Río subterráneo", "Se recorre con chaleco", "Underground river", "Explored with a life vest")],
 "private": [
  (L+"lancha-junto-a-la-playa", "Lancha privada", "Solo para tu grupo", "Private boat", "Just for your group"),
  (L+"lancha-privada-bayahibe", "Sales de Bayahíbe", "Tu lancha te espera", "Leaving Bayahíbe", "Your boat is waiting"),
  (L+"interior-lancha", "Por dentro", "Asientos para todo tu grupo", "Inside", "Seats for your whole group"),
  (S+"playa-tumbonas", "Elige tu isla", "Saona o Catalina", "Pick your island", "Saona or Catalina"),
  (L+"motores-fueraborda", "A toda marcha", "Dos motores para llegar al mar turquesa", "Full speed", "Twin engines to turquoise water"),
  (S+"piscina-natural", "Piscina natural", "Puedes pasar por ella camino a Saona", "Natural pool", "A stop on the way to Saona")],
 "barco": [
  (R+"barco-privado-bayahibe", "Barco privado", "Un barco solo para tu grupo", "Private boat", "A boat just for your group"),
  (R+"barco-aguas-turquesas", "Aguas turquesas", "Parada para bañarse", "Turquoise water", "A stop for a swim"),
  (R+"saludo-desde-la-proa", "Celebra a bordo", "Con tu gente", "Celebrate on board", "With your people"),
  (R+"cubierta-decorada", "Para tu evento", "Cumpleaños y celebraciones en el mar", "For your event", "Birthdays and parties at sea"),
  (R+"escaleras-de-popa", "Directo al mar", "Bajas al agua por las escaleras", "Straight to the sea", "Step down into the water"),
  (R+"grupo-junto-al-muelle", "Desde el muelle", "Todo listo para zarpar", "At the dock", "Ready to sail")],
 "delfines": [
  (E+"abrazo", "Delfines", "Un encuentro muy de cerca", "Dolphins", "A close encounter"),
  (E+"encuentro", "Juntos en el agua", "Con chaleco salvavidas", "In the water together", "With a life vest"),
  (E+"explorer", "Frente a frente", "Una foto para recordar", "Face to face", "A photo to remember"),
  (E+"beso", "Lobo marino", "Según el programa que elijas", "Sea lion", "Depending on your program"),
  (E+"nado", "A nadar", "Según el programa que elijas", "Swim time", "Depending on your program"),
  (E+"guacamayos", "Aves tropicales", "Colores para tu foto", "Tropical birds", "Colors for your photo")],
 "jetski": [
  (J+"pareja-mar-abierto", "Jet ski para dos", "Sal al mar en pareja", "Jet ski for two", "Ride out together"),
  (J+"grupo-manglares", "En grupo", "Recorrido junto a los manglares", "In a group", "A ride along the mangroves"),
  (J+"pareja-navegando", "A toda velocidad", "Dejando estela en Cañitas", "Full throttle", "Leaving a wake in Cañitas"),
  (J+"unidad-single", "Tú manejas", "Tu propio jet ski", "You drive", "Your own jet ski"),
  (J+"single-navegando", "Cañitas", "Mar, sol y manglares", "Cañitas", "Sea, sun and mangroves"),
  (J+"pausa-manglares", "Reserva tu turno", "Te confirmamos la disponibilidad", "Book your ride", "We confirm availability")],
}


def main():
    solo = sys.argv[1:]
    temas = {t: v for t, v in TEMAS.items() if not solo or t in solo}
    out = Path("assets/social/historias"); out.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        photos.SOURCES = {t: [(x[0] + ".webp", 0.5, 0.2) for x in v] for t, v in temas.items()}
        photos.main([str(tmp)])
        for t, v in temas.items():
            for n in range(1, len(v) + 1):
                Image.open(tmp / f"{t}-{n}-v.jpg").save(out / f"{t}-{n}.jpg", quality=82, optimize=True)
    lista = {t: [{"f": f"{t}-{n}.jpg", "es": [x[1], x[2]], "en": [x[3], x[4]]} for n, x in enumerate(v, 1)] for t, v in TEMAS.items()}
    (out / "lista.json").write_text(json.dumps(lista, ensure_ascii=False, separators=(",", ":")) + "\n")


if __name__ == "__main__":
    main()
