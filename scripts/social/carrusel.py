"""Fotos 2 a 5 del carrusel de la publicación diaria. La foto 1 es la tarjeta de siempre (la pone social-cycle).
Mismo estilo que las tarjetas (photos.py) y el mismo texto que escribe el publicador (creative.ts). Fotos reales, sin precios.
Salida: assets/social/carrusel/<tema>-<es|en>-<2..5>.jpg y lista.json (tema de redes -> archivos).
Segunda vuelta (vuelta2.json): las mismas fotos con preguntas nuevas, <tema>-<idioma>-<6..9>.jpg. lista.json la escribe vueltas.py.
Uso: python3 scripts/social/carrusel.py [--vuelta2] [temas...]   (sin temas, todos)"""
import json, subprocess, sys, tempfile
from pathlib import Path
from PIL import Image
sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).parent))
import photos

P = "parque/"
S = "saona/originales/"
# tema: (ruta, [(foto, título es, frase es, título en, frase en) x4])
TEMAS = {
 "city": ("/santo-domingo", [
  ("santo-domingo/tres-ojos-laguna", "Los Tres Ojos", "Unos lagos dentro de una cueva", "Los Tres Ojos", "Lakes inside a cave"),
  ("santo-domingo/catedral-fachada", "Zona Colonial", "Aquí recorres la Catedral", "Colonial Zone", "Visit the Cathedral"),
  ("santo-domingo/recorrido-26", "Panteón Nacional", "En el recorrido por la Zona Colonial", "National Pantheon", "Part of the Colonial Zone tour"),
  ("santo-domingo/recorrido-31", "Alcázar de Colón", "Parte del recorrido, con entradas incluidas", "Alcázar de Colón", "On the tour, entrance fees included")]),
 "saona": ("/isla-saona", [
  (S+"playa-tumbonas", "Playa de Saona", "Arena blanca, sombra y mar turquesa", "Saona beach", "White sand, shade and turquoise sea"),
  (S+"playa-agua", "Aguas turquesas", "Tiempo para bañarte frente a las palmeras", "Turquoise water", "Time to swim by the palm trees"),
  (S+"catamaran-velas", "En catamarán", "Travesía por el Caribe", "By catamaran", "A Caribbean cruise"),
  (S+"buffet-variedad", "Almuerzo buffet", "Incluido, con bebidas", "Buffet lunch", "Included, with drinks")]),
 "vip": ("/saona-vip-4-playas", [
  ("saona-vip/1430641", "Snorkel en Catuano", "Una de las paradas del día", "Snorkeling at Catuano", "One of the stops of the day"),
  ("saona-vip/1430661", "Mano Juan", "El pueblo de pescadores de Saona", "Mano Juan", "Saona's fishing village"),
  ("saona-vip/1430662", "Tortugas marinas", "El proyecto de conservación en Mano Juan", "Sea turtles", "The conservation project in Mano Juan"),
  ("saona-vip/1430656", "Playas de Saona", "Con almuerzo y bebidas ilimitadas", "Saona beaches", "With lunch and unlimited drinks")]),
 "catalina": ("/isla-catalina", [
  ("catalina/arrecife-peces", "Snorkel", "Peces y arrecifes de Catalina", "Snorkeling", "Fish and reefs at Catalina"),
  ("catalina/snorkeling-amigos", "Al agua en grupo", "Snorkel con tus amigos", "In the water together", "Snorkeling with your friends"),
  ("catalina/sombra-y-tumbonas", "La playa", "Sombra y tumbonas frente al mar", "The beach", "Shade and loungers by the sea"),
  ("catalina/buffet-frutas-ensaladas", "Almuerzo en la isla", "Buffet con ensaladas y frutas", "Lunch on the island", "Buffet with salads and fruit")]),
 "samana": ("/samana", [
  ("samana/playa-cayo-levantado", "Cayo Levantado", "Playa de arena blanca en la bahía", "Cayo Levantado", "A white sand beach in the bay"),
  ("samana/salto-aereo", "Salto El Limón", "La cascada en medio de la montaña", "El Limón waterfall", "A waterfall in the mountains"),
  ("samana/ballena-navegacion", "Ballenas", "Del 15 de enero al 30 de marzo, sujeto a las condiciones", "Whales", "January 15 to March 30, subject to conditions"),
  ("samana/almuerzo-buffet", "Almuerzo", "Incluido en la excursión", "Lunch", "Included in the trip")]),
 "buggy": ("/buggy", [
  ("buggy/buggy-doble-en-el-lodo", "Caminos de barro", "Ponte ropa que no te importe ensuciar", "Muddy trails", "Wear clothes you don't mind getting dirty"),
  ("buggy/cueva-bano", "Cenote Taíno", "Un baño dentro de la cueva", "Taíno Cenote", "A swim inside the cave"),
  ("buggy/playa-salto", "Playa Macao", "Parada en la playa", "Macao Beach", "A stop at the beach"),
  ("buggy/ruta-buggies", "En ruta", "Para manejar, mayor de edad y con licencia", "On the trail", "Drivers must be adults with a licence")]),
 "buggyvip": ("/buggy-vip-punta-cana", [
  (P+"cenote-blue-lagoon", "Cenote Blue Lagoon", "Un baño para terminar la ruta", "Blue Lagoon cenote", "A swim after the trail"),
  (P+"piscina-cascada", "Piscina con cascada", "Para descansar después del lodo", "Waterfall pool", "Relax after the mud"),
  (P+"laberinto", "El laberinto", "Busca la salida", "The maze", "Find your way out"),
  (P+"pueblo-casa", "Pueblo dominicano", "Café, chocolate y sabores del país", "Dominican village", "Coffee, chocolate and local flavors")]),
 "polaris": ("/polaris-punta-cana", [
  (P+"cenote-blue-lagoon", "Cenote Blue Lagoon", "Refréscate después de la selva", "Blue Lagoon cenote", "Cool off after the jungle"),
  (P+"piscina-cascada", "Piscina con cascada", "Un descanso con agua fresca", "Waterfall pool", "A refreshing break"),
  (P+"pueblo-casa", "Pueblo dominicano", "Café, chocolate y sabores del país", "Dominican village", "Coffee, chocolate and local flavors"),
  (P+"pueblo-tienda", "Degustación", "Prueba café, chocolate y mamajuana", "Tasting", "Try coffee, chocolate and mamajuana")]),
 "polarisnoche": ("/polaris-de-noche-punta-cana", [
  (P+"noche-piscina", "Piscina de noche", "Iluminada para los cócteles", "The pool at night", "Lit up for cocktails"),
  (P+"noche-plato", "Cena de mar y tierra", "Con barra libre", "Surf and turf dinner", "With an open bar"),
  (P+"piscina-cascada", "Piscina con cascada", "La hora de los cócteles", "Waterfall pool", "Cocktail time"),
  (P+"cenote-blue-lagoon", "Cenote Blue Lagoon", "De noche te espera una sorpresa", "Blue Lagoon cenote", "A surprise awaits at night")]),
 "zipline": ("/zip-line-punta-cana", [
  (P+"zipline-splash", "Mega Splash", "El último cable termina en el agua", "Mega Splash", "The last cable ends in the water"),
  (P+"cenote-aereo", "Sobre el cenote", "Lo sobrevuelas en la zip line", "Over the cenote", "You fly over it on the zip line"),
  (P+"cenote-blue-lagoon", "Cenote Blue Lagoon", "Después, un baño aquí", "Blue Lagoon cenote", "Then take a swim here"),
  (P+"piscina-cascada", "Piscina con cascada", "Incluida en tu día de zip line", "Waterfall pool", "Included in your zip line day")]),
 "caballo": ("/paseo-a-caballo-punta-cana", [
  (P+"laberinto", "El laberinto", "Busca la salida", "The maze", "Find your way out"),
  (P+"piscina-cascada", "Piscina con cascada", "Para descansar después del paseo", "Waterfall pool", "Relax after the ride"),
  (P+"cenote-blue-lagoon", "Cenote Blue Lagoon", "Un baño rodeado de vegetación", "Blue Lagoon cenote", "A swim surrounded by greenery"),
  (P+"pueblo-casa", "Pueblo dominicano", "Café, chocolate y sabores del país", "Dominican village", "Coffee, chocolate and local flavors")]),
 "park": ("/bavaro-adventure-park-punta-cana", [
  (P+"sacred-river-canon", "Sacred River", "Un río entre paredes de roca", "Sacred River", "A river between rock walls"),
  (P+"zipline-puente", "Puente colgante", "Parte del circuito de zip line", "Hanging bridge", "Part of the zip line circuit"),
  (P+"caballos-pareja", "A caballo", "Senderos rodeados de naturaleza", "On horseback", "Trails surrounded by nature"),
  (P+"jungle-river-cascada", "Jungle River", "En flotador, entre cortinas de agua", "Jungle River", "Tubing between curtains of water")]),
 "sacred": ("/sacred-river-punta-cana", [
  (P+"sacred-river-cueva", "Dentro de la roca", "Nadas entre paredes y cuevas", "Inside the rock", "Swim between walls and caves"),
  (P+"sacred-river-pared", "Agua y vegetación", "Un baño en el Sacred River", "Water and greenery", "A swim in the Sacred River"),
  (P+"jungle-river-cascada", "Jungle River", "Déjate llevar en flotador", "Jungle River", "Float along on a tube"),
  (P+"cenote-blue-lagoon", "Cenote Blue Lagoon", "Para nadar y refrescarte", "Blue Lagoon cenote", "Swim and cool off")]),
 "sacrednoche": ("/sacred-river-de-noche-punta-cana", [
  (P+"noche-entrada", "La entrada", "Con chaleco, a la luz de las antorchas", "The entrance", "Life vest on, by torchlight"),
  (P+"noche-cueva", "Río subterráneo", "Iluminado para recorrerlo de noche", "Underground river", "Lit up for a night visit"),
  (P+"noche-cena", "La cena", "Al aire libre, con barra libre", "Dinner", "Outdoors, with an open bar"),
  (P+"noche-plato", "Cena de mar y tierra", "De martes a sábado", "Surf and turf dinner", "Tuesday to Saturday")]),
 "private": ("/lancha-privada", [
  ("lancha-privada/asientos-azules", "Tu lancha", "Solo para tu grupo, de 2 a 16 personas", "Your boat", "Just for your group, 2 to 16 people"),
  (S+"playa-palmeras", "Isla Saona", "Puedes elegir esta isla", "Saona Island", "You can choose this island"),
  ("catalina/playa-lancha", "Isla Catalina", "O puedes elegir esta", "Catalina Island", "Or you can choose this one"),
  (S+"buffet-variedad", "Almuerzo buffet", "Incluido, con bebidas", "Buffet lunch", "Included, with drinks")]),
 "barco": ("/barco-privado", [
  ("barco-privado/grupo-en-el-agua", "Todos al agua", "Un baño junto a su barco", "Everyone in", "A swim next to your boat"),
  ("barco-privado/cubierta-de-proa", "La cubierta", "Espacio para celebrar", "The deck", "Room to celebrate"),
  ("barco-privado/terraza-superior", "Terraza superior", "Solo para tu grupo, hasta 60 personas", "Upper deck", "Just for your group, up to 60 people"),
  ("barco-privado/zonas-de-sombra", "Con sombra", "Eliges Saona o Catalina", "Shaded areas", "Choose Saona or Catalina")]),
 "delfines": ("/delfines-punta-cana", [
  ("delfines/beso-delfin", "Un beso", "Según el programa que elijas", "A kiss", "Depending on your program"),
  ("delfines/paseo-aleta", "Paseo por la aleta", "Según el programa que elijas", "Dorsal ride", "Depending on your program"),
  ("delfines/salto-palmeras", "Saltos", "Míralos de cerca desde el agua", "Jumps", "Watch them up close from the water"),
  ("delfines/empuje-pies", "Impulso por los pies", "Según el programa que elijas", "Foot push", "Depending on your program")]),
 "jetski": ("/jet-ski-punta-cana", [
  ("jet-ski/single-manglares", "Junto a los manglares", "Tú manejas tu jet ski", "By the mangroves", "You drive your jet ski"),
  ("jet-ski/olas-mar-abierto", "Mar abierto", "Dos horas de aventura", "Open sea", "Two hours of adventure"),
  ("jet-ski/single-navegando", "En Cañitas", "Con parada en una piscina natural", "In Cañitas", "With a stop at a natural pool"),
  ("jet-ski/pausa-manglares", "Reserva", "Te confirmamos la disponibilidad", "Book", "We confirm availability")]),
}

PINTA = """
import fs from 'fs';
const {makeGraphic,tarjetas}=await import(process.argv[2]);
for(const [base,out,title,tip,language] of JSON.parse(fs.readFileSync(process.argv[3],'utf8'))){
 const b=new Uint8Array(fs.readFileSync(base));tarjetas.add(b);
 fs.writeFileSync(out,await makeGraphic({title,tips:[tip],label:'Beditours',language},b));
}
"""


def main():
    solo = [a for a in sys.argv[1:] if a != "--vuelta2"]
    temas = {t: v for t, v in TEMAS.items() if not solo or t in solo}
    v2 = json.loads((Path(__file__).parent / "vuelta2.json").read_text()) if "--vuelta2" in sys.argv else None
    out = Path("assets/social/carrusel"); out.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        # La primera posición es solo un relleno: así las fotos 2 a 5 quedan con la numeración del carrusel.
        photos.SOURCES = {t: [(f + ".webp", 0.5, 0.2) for f in [x[0][0]] + [y[0] for y in x]] for t, (_, x) in temas.items()}
        photos.main([str(tmp)])
        if v2:
            pedidos = [[str(tmp / f"{t}-{i}-p.jpg"), str(tmp / f"{t}-{v2[t]['idioma']}-{i + 4}.jpg"), *y, v2[t]["idioma"]] for t in temas for i, y in enumerate(v2[t]["carrusel"], 2)]
        else:
            pedidos = [[str(tmp / f"{t}-{i}-p.jpg"), str(tmp / f"{t}-{lang}-{i}.jpg"), y[1 if lang == "es" else 3], y[2 if lang == "es" else 4], lang]
                       for t, (_, x) in temas.items() for i, y in enumerate(x, 2) for lang in ("es", "en")]
        (tmp / "p.mjs").write_text(PINTA); (tmp / "p.json").write_text(json.dumps(pedidos))
        creative = Path("supabase/functions/social-cycle/creative.ts").resolve().as_uri()
        subprocess.run(["node", "--experimental-strip-types", str(tmp / "p.mjs"), creative, str(tmp / "p.json")], check=True)
        for _, salida, *_resto in pedidos:
            Image.open(salida).save(out / Path(salida).name, quality=84, optimize=True)


if __name__ == "__main__":
    main()
