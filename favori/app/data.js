/* Château Favori, app mobile : contenus en trois langues [fr, en, es].
   Textes repris du site (maquette V1). Les mentions [à confirmer] restent visibles tant que le domaine n'a pas validé. */
window.FAV = (function(){
const im = (id) => 'img/' + id + '.webp';

const UI = {
  home:['Accueil','Home','Inicio'], wines:['Vins','Wines','Vinos'], estate:['Domaine','Estate','Finca'], events:['Réceptions','Events','Eventos'], journal:['Journal','Journal','Diario'],
  ageQ:['Avez-vous l\'âge légal pour consommer de l\'alcool dans votre pays ?','Are you of legal drinking age in your country?','¿Tiene la edad legal para consumir alcohol en su país?'],
  enterMusic:['Oui, entrer en musique','Yes, enter with music','Sí, entrar con música'],
  enterQuiet:['Oui, sans musique','Yes, without music','Sí, sin música'],
  warn:['L\'abus d\'alcool est dangereux pour la santé, à consommer avec modération.','Alcohol abuse is dangerous for your health. Please drink responsibly.','El abuso de alcohol es peligroso para la salud. Consumir con moderación.'],
  swipe:['Glissez','Swipe','Deslice'],
  add:['Ajouter au carton','Add to the box','Añadir a la caja'],
  added:['Ajouté à votre carton','Added to your box','Añadido a su caja'],
  cart:['Votre carton','Your box','Su caja'],
  see:['Voir','View','Ver'],
  total:['Total','Total','Total'],
  emptyCart:['Votre carton est vide. Ajoutez une cuvée avec le bouton +.','Your box is empty. Add a wine with the + button.','Su caja está vacía. Añada un vino con el botón +.'],
  email:['Votre e-mail','Your e-mail','Su e-mail'],
  delivery:['Livraison','Delivery','Entrega'], home2:['À domicile','To your door','A domicilio'], pickup:['Retrait au domaine','Pick up at the estate','Recogida en la finca'],
  send:['Envoyer ma commande','Send my order','Enviar mi pedido'],
  orderNote:['Un bon de commande part par e-mail au domaine, qui vous confirme le paiement et la livraison sous 48 h. Prix indicatifs [à confirmer].','An order form is e-mailed to the estate, which confirms payment and delivery within 48 hours. Indicative prices [to be confirmed].','Se envía una hoja de pedido por e-mail a la finca, que confirma el pago y la entrega en 48 h. Precios indicativos [por confirmar].'],
  freeShip:['Livraison offerte dès 12 bouteilles [à confirmer].','Free delivery from 12 bottles [to be confirmed].','Envío gratuito a partir de 12 botellas [por confirmar].'],
  colour:['Couleur','Colour','Color'], formats:['Format','Size','Formato'], farming:['Culture','Farming','Cultivo'], award:['Distinction','Award','Distinción'], abv:['Degré','ABV','Grado'], grapes:['Cépages','Grapes','Variedades'],
  all:['Tout','All','Todo'],
  share:['Partagez-nous vos envies','Share your wishes with us','Compártanos sus deseos'],
  shareBtn:['Partager mes envies','Share my wishes','Compartir mis deseos'],
  wishesTitle:['Partagez-nous vos envies, vos désirs','Share your wishes, your desires','Compártanos sus deseos, sus sueños'],
  name:['Nom','Name','Nombre'], phone:['Téléphone','Phone','Teléfono'], evType:['Type d\'événement','Type of event','Tipo de evento'], year:['Année souhaitée','Preferred year','Año deseado'], guests:['Nombre d\'invités','Number of guests','Número de invitados'], when:['Date ou période','Date or period','Fecha o periodo'], stay:['Hébergement sur place','Staying on site','Alojamiento en la finca'], budget:['Budget indicatif','Indicative budget','Presupuesto orientativo'], project:['Votre projet','Your project','Su proyecto'],
  thanks:['Merci, votre message est prêt à partir.','Thank you, your message is ready to go.','Gracias, su mensaje está listo.'],
  follow:['Suivre','Follow','Seguir'],
  posts:['publications','posts','publicaciones'], followers:['abonnés','followers','seguidores'],
  tapNext:['Touchez à droite pour avancer','Tap right to continue','Toque a la derecha para avanzar'],
  history:['Voyager dans le temps','Travel back in time','Viajar en el tiempo'],
  music:['Musique','Music','Música'], musicOn:['Les gens qui sentent bon c\'est cool · Scaro','Les gens qui sentent bon c\'est cool · Scaro','Les gens qui sentent bon c\'est cool · Scaro'],
  musicOff:['La musique se lance sur le site en ligne','Music plays on the live site','La música suena en el sitio en línea'],
  desktop:['Version ordinateur','Desktop version','Versión escritorio'],
  install:['Ajouter à l\'écran d\'accueil','Add to home screen','Añadir a la pantalla de inicio'],
  instGate:['Installer l\'app sur mon téléphone','Install the app on my phone','Instalar la app en mi teléfono'],
  instTitle:['L\'app Château Favori','The Château Favori app','La app Château Favori'],
  instSub:['Gratuite, sans store, en 3 gestes','Free, no app store, in 3 steps','Gratis, sin tienda, en 3 pasos'],
  instDone:['L\'icône rouge Favori apparaît sur votre écran d\'accueil. Elle s\'ouvre en plein écran, comme une app.','The red Favori icon appears on your home screen. It opens full screen, like an app.','El icono rojo Favori aparece en su pantalla de inicio. Se abre a pantalla completa, como una app.'],
  instNow:['Installer maintenant','Install now','Instalar ahora'],
  installIos:['Touchez Partager puis « Sur l\'écran d\'accueil »','Tap Share, then “Add to Home Screen”','Toque Compartir y luego «Añadir a pantalla de inicio»'],
  langName:['Français','English','Español'],
  call:['Appeler','Call','Llamar'], maps:['Google Maps','Google Maps','Google Maps'], waze:['Waze','Waze','Waze'],
  close:['Fermer','Close','Cerrar'],
  next:['Suivant','Next','Siguiente'], prev:['Précédent','Previous','Anterior'],
  allCollection:['Toute la collection','The whole collection','Toda la colección'],
  allJournal:['Tout le journal','The whole journal','Todo el diario'],
  discoverPlace:['Découvrir le lieu','Discover the venue','Descubrir el lugar'],
  ourStory:['Notre histoire','Our story','Nuestra historia'],
  enterEstate:['Entrer dans le domaine','Enter the estate','Entrar en la finca'],
  discoverAv:['Découvrir L\'Aventure','Discover L\'Aventure','Descubrir L\'Aventure'],
  quizA:['Bonne réponse : 8 à 10 °C, frais mais pas glacé. [À valider avec le domaine]','Right answer: 8 to 10 °C, chilled but not ice-cold. [To be confirmed]','Respuesta correcta: de 8 a 10 °C, fresco pero no helado. [Por confirmar]'],
  quizNo:['Presque : un rosé se sert entre 8 et 10 °C.','Almost: rosé is served between 8 and 10 °C.','Casi: el rosado se sirve entre 8 y 10 °C.'],
  lightHint:['Posez le doigt sur le relief : la lumière le suit.','Touch the relief: the light follows your finger.','Toque el relieve: la luz sigue su dedo.'],
  langToast:['Français','English','Español']
};

/* Bouteilles et boutique (prix indicatifs du site) */
const P = [
 {id:'cf', cat:['rose'], img:im('6c80b31c'), price:19, name:['Château Favori','Château Favori','Château Favori'],
  kind:['Rosé · AOP Coteaux Varois en Provence','Rosé · AOP Coteaux Varois en Provence','Rosado · AOP Coteaux Varois en Provence'],
  fmt:['Bouteille 75 cl','75 cl bottle','Botella 75 cl'],
  text:['La cuvée signature, issue d\'une sélection parcellaire. Le millésime 2025 est noté 90 par Andreas Larsson et médaillé d\'or au Concours International des Produits Biologiques.','The signature cuvée, from a selection of our best plots. The 2025 vintage scored 90 from Andreas Larsson and won gold at the International Organic Products Competition.','La cuvée insignia, de una selección de parcelas. La añada 2025 obtuvo 90 puntos de Andreas Larsson y oro en el Concurso Internacional de Productos Biológicos.'],
  specs:[['colour',['Rosé','Rosé','Rosado']],['abv',['13,5 % vol.','13.5% ABV','13,5 % vol.']],['grapes',['Grenache 70 %, Syrah 15 %, Rolle 15 %','Grenache 70%, Syrah 15%, Rolle 15%','Garnacha 70 %, Syrah 15 %, Rolle 15 %']],['award',['Or · Elle à Table 2026','Gold · Elle à Table 2026','Oro · Elle à Table 2026']]]},
 {id:'cfm', cat:['rose'], img:im('a9f28777'), price:42, name:['Château Favori magnum','Château Favori magnum','Château Favori mágnum'],
  kind:['Rosé · grand format','Rosé · large format','Rosado · gran formato'], fmt:['Magnum 150 cl','Magnum 150 cl','Mágnum 150 cl'],
  text:['Le grand rosé du domaine, servi en magnum sur les longues tablées.','The estate\'s great rosé, served in magnum at long tables.','El gran rosado de la finca, servido en mágnum en las mesas largas.'],
  specs:[['colour',['Rosé','Rosé','Rosado']],['abv',['13,5 % vol.','13.5% ABV','13,5 % vol.']],['farming',['Bio · HVE','Organic · HVE','Ecológico · HVE']],['formats',['Magnum 150 cl','Magnum 150 cl','Mágnum 150 cl']]]},
 {id:'med', cat:['rose'], img:im('139d995b'), price:14, name:['Favori Méditerranée','Favori Méditerranée','Favori Méditerranée'],
  kind:['Rosé · IGP Méditerranée','Rosé · IGP Méditerranée','Rosado · IGP Méditerranée'], fmt:['Bouteille 75 cl','75 cl bottle','Botella 75 cl'],
  text:['Une robe très pâle et une bouteille sérigraphiée, comme gravée à la main. Le vin des longues tablées dans les vignes.','A very pale colour and a screen-printed bottle that looks hand-engraved. The wine for long tables among the vines.','Un color muy pálido y una botella serigrafiada, como grabada a mano. El vino de las largas mesas entre viñas.'],
  specs:[['colour',['Rosé','Rosé','Rosado']],['abv',['12,5 % vol.','12.5% ABV','12,5 % vol.']],['farming',['Bio · HVE','Organic · HVE','Ecológico · HVE']],['award',['[À confirmer]','[To be confirmed]','[Por confirmar]']]]},
 {id:'medb', cat:['blanc'], img:im('ffb74d47'), price:14, name:['Méditerranée blanc','Méditerranée white','Méditerranée blanco'],
  kind:['Blanc · IGP Méditerranée','White · IGP Méditerranée','Blanco · IGP Méditerranée'], fmt:['Bouteille 75 cl','75 cl bottle','Botella 75 cl'],
  text:['La même bouteille gravée, en blanc : frais et lumineux, pour les entrées et les apéritifs au soleil.','The same engraved bottle, in white: fresh and bright, for starters and aperitifs in the sun.','La misma botella grabada, en blanco: fresco y luminoso, para entrantes y aperitivos al sol.'],
  specs:[['colour',['Blanc','White','Blanco']],['farming',['Bio · HVE','Organic · HVE','Ecológico · HVE']],['formats',['Bouteille 75 cl','75 cl bottle','Botella 75 cl']],['award',['[À confirmer]','[To be confirmed]','[Por confirmar]']]]},
 {id:'fav', cat:['rose','blanc'], img:im('6bf15172'), price:12, name:['Petite Favorite','Petite Favorite','Petite Favorite'],
  kind:['Rosé et blanc · peu de sulfites','Rosé and white · low sulphites','Rosado y blanco · pocos sulfitos'], fmt:['Bouteille 75 cl','75 cl bottle','Botella 75 cl'],
  text:['Une cuvée légère en sulfites et presque sans sucres résiduels. [La Favorite et Petite Favorite : même vin ? à confirmer]','A cuvée low in sulphites with almost no residual sugar. [La Favorite and Petite Favorite: same wine? to be confirmed]','Una cuvée baja en sulfitos y casi sin azúcar residual. [¿La Favorite y Petite Favorite son el mismo vino? por confirmar]'],
  specs:[['colour',['Rosé · blanc','Rosé · white','Rosado · blanco']],['farming',['Bio · HVE','Organic · HVE','Ecológico · HVE']],['formats',['Bouteille 75 cl','75 cl bottle','Botella 75 cl']],['award',['[À confirmer]','[To be confirmed]','[Por confirmar]']]]},
 {id:'can', cat:['rose','nomade'], img:im('74aab02f'), price:24, name:['L\'Aventure, pack de 6','L\'Aventure, pack of 6','L\'Aventure, pack de 6'],
  kind:['Rosé bio · canette 187 ml','Organic rosé · 187 ml can','Rosado ecológico · lata 187 ml'], fmt:['6 canettes de 187 ml','6 cans of 187 ml','6 latas de 187 ml'],
  text:['Notre rosé bio en format nomade, au bord d\'une fontaine, sur un escalier au soleil ou au fond d\'un panier. Étiquette illustrée par l\'artiste Spooker.','Our organic rosé to take anywhere: by a fountain, on sunny steps or at the bottom of a basket. Label illustrated by the artist Spooker.','Nuestro rosado ecológico para llevar: junto a una fuente, en una escalera al sol o en el fondo de una cesta. Etiqueta ilustrada por el artista Spooker.'],
  specs:[['colour',['Rosé','Rosé','Rosado']],['farming',['100 % bio','100% organic','100 % ecológico']],['formats',['Canette 187 ml','187 ml can','Lata 187 ml']],['award',['Étiquette signée Spooker','Label by Spooker','Etiqueta de Spooker']]]},
 {id:'rouge', cat:['rouge'], img:im('1c9a4677'), cover:1, price:16, name:['L\'Aventure rouge','L\'Aventure red','L\'Aventure tinto'],
  kind:['Rouge · édition limitée 2026','Red · limited edition 2026','Tinto · edición limitada 2026'], fmt:['Bouteille 75 cl','75 cl bottle','Botella 75 cl'],
  text:['La saison des vins rouges est de retour : une cuvée généreuse, sortie en édition limitée au printemps 2026.','Red wine season is back: a generous cuvée, released as a limited edition in spring 2026.','Vuelve la temporada de tintos: una cuvée generosa, en edición limitada desde la primavera de 2026.'],
  specs:[['colour',['Rouge','Red','Tinto']],['formats',['Bouteille 75 cl','75 cl bottle','Botella 75 cl']],['farming',['Bio','Organic','Ecológico']],['award',['[À confirmer]','[To be confirmed]','[Por confirmar]']]]},
 {id:'box', cat:['coffret'], img:im('02726a39'), price:89, name:['Le carton Favori','The Favori box','La caja Favori'],
  kind:['Coffret découverte','Discovery box','Caja descubrimiento'], fmt:['6 bouteilles assorties','6 assorted bottles','6 botellas surtidas'],
  text:['Six bouteilles assorties pour découvrir la collection, du Méditerranée au Château Favori.','Six assorted bottles to discover the collection, from Méditerranée to Château Favori.','Seis botellas surtidas para descubrir la colección, del Méditerranée al Château Favori.'],
  specs:[['formats',['6 × 75 cl','6 × 75 cl','6 × 75 cl']],['farming',['Bio · HVE','Organic · HVE','Ecológico · HVE']]]}
];
const CATS = [['all',UI.all],['rose',['Rosé','Rosé','Rosado']],['blanc',['Blanc','White','Blanco']],['rouge',['Rouge','Red','Tinto']],['nomade',['Nomade','On the go','Para llevar']],['coffret',['Coffret','Gift box','Estuche']]];

/* Stories à la une */
const S = [
 {id:'aventure', cover:im('6475e576'), t:['L\'Aventure','L\'Aventure','L\'Aventure'], f:[
   [im('6475e576'),['Au bord d\'une fontaine','By a fountain','Junto a una fuente']],
   [im('be703b2e'),['Le rosé bio qui tient dans la main','Organic rosé that fits in your hand','El rosado ecológico que cabe en la mano']],
   [im('65c5d071'),['Sur un escalier au soleil','On sunny steps','En una escalera al sol']],
   [im('5059a764'),['Au fond d\'un panier','At the bottom of a basket','En el fondo de una cesta']],
   [im('b38eb6cf'),['Victor a lancé la canette','Victor launched the can','Victor lanzó la lata']]]},
 {id:'vignes', cover:im('c9b8d84b'), t:['Vignes','Vines','Viñas'], f:[
   [im('67b79b77'),['Hiver · la taille sous le givre','Winter · pruning under the frost','Invierno · la poda bajo la escarcha']],
   [im('a8ec9ae1'),['Printemps · l\'ébourgeonnage','Spring · disbudding','Primavera · el despampanado']],
   [im('c9b8d84b'),['Été · Matteo relève les fils','Summer · Matteo lifts the wires','Verano · Matteo levanta los alambres']],
   [im('ee9e4919'),['Quand la nature est d\'accord, on passe les disques','When nature agrees, out come the discs','Cuando la naturaleza lo permite, pasamos los discos']],
   [im('4440a082'),['Automne · les vendanges','Autumn · harvest','Otoño · la vendimia']],
   [im('10a46096'),['Les vignes s\'embrasent avant l\'hiver','The vines blaze before winter','Las viñas se encienden antes del invierno']]]},
 {id:'domaine', cover:im('6cdc8934'), t:['Le domaine','The estate','La finca'], f:[
   [im('6cdc8934'),['Un amphithéâtre de vignes','An amphitheatre of vines','Un anfiteatro de viñas']],
   [im('595acac0'),['La maison, rénovée en 2024','The house, renovated in 2024','La casa, renovada en 2024']],
   [im('87f19a47'),['La piscine et ses cyprès','The pool and its cypresses','La piscina y sus cipreses']],
   [im('a1093f01'),['La terrasse devant la maison','The terrace in front of the house','La terraza frente a la casa']],
   [im('f10ab1be'),['La pétanque des fins d\'après-midi','Late-afternoon pétanque','La petanca al caer la tarde']]]},
 {id:'receptions', cover:im('7bdec24c'), t:['Réceptions','Events','Eventos'], f:[
   [im('3ba9cce3'),['Le départ des mariés','The newlyweds leave','La salida de los novios']],
   [im('009bc508'),['Le vin d\'honneur sous les arbres','Drinks under the trees','El cóctel bajo los árboles']],
   [im('7bdec24c'),['Le dîner sous les lustres','Dinner under the chandeliers','La cena bajo las lámparas']],
   [im('fa2c8e89'),['On dort sur place, sous la tente','Sleep on site, under canvas','Se duerme en la finca, en tienda']],
   [im('87f19a47'),['Le lendemain à la piscine','The next day by the pool','Al día siguiente en la piscina']]]},
 {id:'lifestyle', cover:im('fa39aec0'), t:['Art de vivre','Lifestyle','Estilo de vida'], f:[
   [im('fb5a592a'),['On se retrouve autour d\'une belle table','Gathering around a lovely table','Nos reunimos en torno a una buena mesa']],
   [im('11e46c60'),['Une pause dégustation','A tasting break','Una pausa de cata']],
   [im('fa39aec0'),['Trinquer','Cheers','Brindar']],
   [im('8f6135d3'),['Au milieu des vignes','Among the vines','En medio de las viñas']],
   [im('c45bb99e'),['Au bord de la piscine','By the pool','Junto a la piscina']]]},
 {id:'histoire', cover:im('cd681d17'), t:['Histoire','History','Historia'], hist:1}
];

/* Histoire : sept époques (textes de la page Histoire) */
const H = [
 ['I',['Vers 600 av. J.-C.','Around 600 BC','Hacia el 600 a. C.'],['Au commencement, l\'eau','In the beginning, water','Al principio, el agua'],
  ['Avant les routes, avant les noms, il y a l\'eau. La vallée n\'est qu\'un vaste marais que les anciens appelleront peut-être « Brac », le trou d\'eau. Sur les hauteurs du Signal, des hommes veillent derrière un mur de pierres sèches. Ils ont laissé des poteries, quelques monnaies, une stèle brisée : presque rien, c\'est-à-dire l\'essentiel.',
   'Before roads, before names, there is water. The valley is a vast marsh the ancients may have called “Brac”, the water hole. On the heights of the Signal, people keep watch behind a dry-stone wall. They left pottery, a few coins, a broken stele: almost nothing, which is to say everything.',
   'Antes de los caminos, antes de los nombres, está el agua. El valle es una gran marisma que los antiguos quizá llamaron «Brac», el hoyo de agua. En lo alto del Signal, unos hombres vigilan tras un muro de piedra seca. Dejaron cerámica, algunas monedas, una estela rota: casi nada, es decir, lo esencial.'], im('c584b60d'), .55],
 ['II',['102 av. J.-C.','102 BC','102 a. C.'],['Le pas des légions','The march of the legions','El paso de las legiones'],
  ['Un matin d\'été, la terre tremble. Au pied de la Sainte-Victoire, Marius écrase les Teutons et les Ambrons. Rome reste. La Via Aurelia s\'étire de l\'Italie jusqu\'à Arles, à quelques lieues d\'ici. La Provence vient de recevoir son nom.',
   'One summer morning, the ground shakes. At the foot of the Sainte-Victoire, Marius crushes the Teutons and the Ambrones. Rome stays. The Via Aurelia stretches from Italy to Arles, a few leagues from here. Provence has just received its name.',
   'Una mañana de verano, la tierra tiembla. Al pie de la Sainte-Victoire, Mario aplasta a teutones y ambrones. Roma se queda. La Via Aurelia se extiende de Italia a Arlés, a pocas leguas de aquí. La Provenza acaba de recibir su nombre.'], im('260a1674'), .6],
 ['III',['Ier – IVe siècle','1st – 4th century','Siglos I – IV'],['Rome plante la vigne','Rome plants the vine','Roma planta la viña'],
  ['Les Romains assèchent les marais, avec méthode et pour l\'éternité. Les coteaux se couvrent de ceps, les amphores se remplissent, et l\'on boit dans les villas ce vin que nous croyons avoir inventé. À Rians, tout près, une cave romaine en garde la mémoire.',
   'The Romans drain the marshes, methodically and for eternity. The slopes fill with vines, the amphorae fill with wine, and the villas drink the wine we think we invented. In nearby Rians, a Roman cellar still remembers.',
   'Los romanos desecan las marismas, con método y para la eternidad. Las laderas se cubren de cepas, las ánforas se llenan y en las villas se bebe ese vino que creemos haber inventado. En Rians, muy cerca, una bodega romana lo recuerda.'], im('31545881'), .45],
 ['IV',['1015 – XIe siècle','1015 – 11th century','1015 – siglo XI'],['Le castrum de Brachium','The castrum of Brachium','El castrum de Brachium'],
  ['L\'empire s\'est effondré. Les hommes remontent sur les hauteurs : sur la colline Saint-Pierre naît un village fortifié, avec son église, ses remparts et son château. Le nom apparaît dans les textes en 1015 : Bras entre dans l\'écriture.',
   'The empire has fallen. People climb back to the heights: on Saint-Pierre hill a fortified village is born, with its church, ramparts and castle. The name appears in writing in 1015: Bras enters history.',
   'El imperio ha caído. Los hombres vuelven a las alturas: en la colina de Saint-Pierre nace un pueblo fortificado, con iglesia, murallas y castillo. El nombre aparece en los textos en 1015: Bras entra en la escritura.'], im('720db568'), .5],
 ['V',['1235','1235','1235'],['Les moines-soldats','The warrior monks','Los monjes soldados'],
  ['Voici les Templiers. Ils fondent une commanderie, cultivent, récoltent, expédient leurs vivres par Marseille vers la Terre sainte. De leur passage demeure une chapelle romane, Notre-Dame de Bethléem, et des croix gravées dans la pierre, comme des signatures.',
   'Enter the Templars. They found a commandery, farm, harvest and ship their supplies through Marseille to the Holy Land. They left a Romanesque chapel, Notre-Dame de Bethléem, and crosses carved in stone like signatures.',
   'Llegan los templarios. Fundan una encomienda, cultivan, cosechan y envían sus víveres por Marsella a Tierra Santa. De su paso queda una capilla románica, Notre-Dame de Bethléem, y cruces grabadas en la piedra como firmas.'], im('67b79b77'), .5],
 ['VI',['XVe – XIXe siècle','15th – 19th century','Siglos XV – XIX'],['Le village descend vers l\'eau','The village moves down to the water','El pueblo baja hacia el agua'],
  ['La peste, les pillages, la lassitude : on abandonne la colline. Le village descend vers le Cauron. Les siècles passent au rythme de la vigne et des moissons. C\'est à cette époque que le lieu-dit Favori apparaîtrait sur le cadastre napoléonien.',
   'Plague, raids, weariness: the hill is abandoned. The village moves down towards the Cauron. Centuries pass to the rhythm of vines and harvests. This is when the place called Favori would appear on the Napoleonic land register.',
   'La peste, los saqueos, el cansancio: se abandona la colina. El pueblo baja hacia el Cauron. Los siglos pasan al ritmo de la viña y las cosechas. En esta época el paraje Favori aparecería en el catastro napoleónico.'], im('85b5c152'), .35],
 ['VII',['Depuis 2017','Since 2017','Desde 2017'],['Le genius loci','The genius loci','El genius loci'],
  ['Deux mille ans plus tard, le même coteau, la même lumière, le même pari. Thierry Pierson et Sarah Gertz reprennent le domaine : quarante-cinq hectares en amphithéâtre, cultivés en bio, autonomes en eau et en énergie. Les Romains auraient sans doute envié le rosé.',
   'Two thousand years later: the same slope, the same light, the same wager. Thierry Pierson and Sarah Gertz take over the estate: forty-five hectares in an amphitheatre, organically farmed, self-sufficient in water and energy. The Romans would surely have envied the rosé.',
   'Dos mil años después: la misma ladera, la misma luz, la misma apuesta. Thierry Pierson y Sarah Gertz retoman la finca: cuarenta y cinco hectáreas en anfiteatro, en ecológico, autónomas en agua y energía. Los romanos habrían envidiado el rosado.'], im('6cdc8934'), 0]
];

/* Une année à Favori */
const YEAR = [
 [im('67b79b77'),['Hiver · la taille','Winter · pruning','Invierno · la poda'],['Le givre sur les rangs, le temps de la taille.','Frost on the rows: time to prune.','Escarcha en las hileras: tiempo de poda.']],
 [im('a8ec9ae1'),['Printemps · ébourgeonnage','Spring · disbudding','Primavera · despampanado'],['Un travail de patience et de précision.','Work of patience and precision.','Un trabajo de paciencia y precisión.']],
 [im('c9b8d84b'),['Été · relevage des fils','Summer · lifting the wires','Verano · levantar alambres'],['Matteo guide la vigne vers le soleil.','Matteo guides the vine towards the sun.','Matteo guía la viña hacia el sol.']],
 [im('ee9e4919'),['Été · travail du sol','Summer · tending the soil','Verano · trabajo del suelo'],['Quand la nature est d\'accord, on passe les disques.','When nature agrees, out come the discs.','Cuando la naturaleza lo permite, pasamos los discos.']],
 [im('4440a082'),['Automne · vendanges','Autumn · harvest','Otoño · vendimia'],['Là où chaque millésime prend vie.','Where every vintage comes to life.','Donde cada añada cobra vida.']],
 [im('10a46096'),['Automne · repos','Autumn · rest','Otoño · reposo'],['Les vignes s\'embrasent avant l\'hiver.','The vines blaze before winter.','Las viñas se encienden antes del invierno.']]
];

/* Calendrier de la vigne */
const MONTHS = [
 [['Janvier','January','Enero'],['La taille','Pruning','La poda'],['Sous le givre, chaque pied est taillé pour préparer la récolte suivante.','Under the frost, each vine is pruned to prepare next year\'s harvest.','Bajo la escarcha, cada cepa se poda para preparar la próxima cosecha.'],im('67b79b77')],
 [['Février','February','Febrero'],['L\'orge en couvert','Barley cover','Cebada de cubierta'],['Semée entre les rangs, l\'orge protège le sol et nourrit la vie qu\'il abrite.','Sown between the rows, barley protects the soil and feeds the life within it.','Sembrada entre hileras, la cebada protege el suelo y alimenta su vida.'],im('c584b60d')],
 [['Mars','March','Marzo'],['Attacher les jeunes vignes','Tying the young vines','Atar las viñas jóvenes'],['Les jeunes plants sont attachés un à un pour grandir droit.','Young vines are tied one by one so they grow straight.','Las plantas jóvenes se atan una a una para que crezcan rectas.'],im('affe2ac8')],
 [['Avril','April','Abril'],['Le mois du gel','Frost month','El mes de las heladas'],['Les bourgeons s\'ouvrent et tout le domaine surveille les nuits froides.','Buds open and the whole estate watches the cold nights.','Los brotes se abren y toda la finca vigila las noches frías.'],im('aad868d3')],
 [['Mai','May','Mayo'],['L\'ébourgeonnage','Disbudding','El despampanado'],['Un travail de patience pour ne garder que les meilleurs rameaux.','Patient work to keep only the best shoots.','Un trabajo paciente para conservar solo los mejores brotes.'],im('a8ec9ae1')],
 [['Juin','June','Junio'],['La floraison','Flowering','La floración'],['Environ 60 % des fleurs deviendront des raisins.','About 60% of the flowers will become grapes.','Alrededor del 60 % de las flores serán uvas.'],im('d185f329')],
 [['Juillet','July','Julio'],['Le relevage des fils','Lifting the wires','Levantar los alambres'],['Matteo guide la végétation vers le soleil en relevant les fils.','Matteo guides the foliage to the sun by lifting the wires.','Matteo guía la vegetación hacia el sol levantando los alambres.'],im('c9b8d84b')],
 [['Août','August','Agosto'],['La véraison','Véraison','El envero'],['Les grappes changent de couleur. Les prélèvements par parcelle commencent.','The bunches change colour. Plot-by-plot sampling begins.','Los racimos cambian de color. Empiezan los muestreos por parcela.'],im('5b099385')],
 [['Septembre','September','Septiembre'],['Vendanges de nuit','Night harvest','Vendimia nocturna'],['À la machine la nuit pour garder fraîcheur et arômes, finitions à la main.','By machine at night to keep freshness and aromas, finished by hand.','A máquina por la noche para conservar frescura y aromas, acabado a mano.'],im('4440a082')],
 [['Octobre','October','Octubre'],['Le bilan du millésime','The vintage review','El balance de la añada'],['2026 : des rendements proches de 2025 malgré l\'absence de pluie depuis avril.','2026: yields close to 2025 despite no rain since April.','2026: rendimientos cercanos a 2025 pese a la falta de lluvia desde abril.'],im('31545881')],
 [['Novembre','November','Noviembre'],['Les vignes s\'embrasent','The vines blaze','Las viñas se encienden'],['Les feuilles virent au rouge et à l\'or avant le repos.','Leaves turn red and gold before the winter rest.','Las hojas se vuelven rojas y doradas antes del reposo.'],im('10a46096')],
 [['Décembre','December','Diciembre'],['Le repos','Rest','El reposo'],['La vigne dort, le domaine prépare la nouvelle saison.','The vine sleeps; the estate prepares the new season.','La viña duerme; la finca prepara la nueva temporada.'],im('415c2fa8')]
];

/* L'équipe */
const TEAM = [
 [im('bb3e4006'),'Thierry Pierson',['Fondateur','Founder','Fundador'],['Ingénieur, il reprend le domaine familial en 2017 et le raconte dans ses séries vidéo.','An engineer, he took over the family estate in 2017 and tells its story in his video series.','Ingeniero, retomó la finca familiar en 2017 y la cuenta en sus series de vídeo.'],['Depuis 2017','Since 2017','Desde 2017']],
 [im('b3ba3c07'),'Sarah Gertz',['Fondatrice et event planner','Founder and event planner','Fundadora y organizadora de eventos'],['Elle imagine et orchestre les événements du domaine, décore chaque espace du château, anime les retraites de yoga et les stories : l\'âme de la maison.','She designs and runs the estate\'s events, decorates every room of the château, leads the yoga retreats and the stories: the soul of the house.','Imagina y organiza los eventos, decora cada espacio del château, anima los retiros de yoga y las stories: el alma de la casa.'],['[Photo à confirmer]','[Photo to be confirmed]','[Foto por confirmar]']],
 [im('be685fc8'),'Tristan Pierson',['Directeur de la vente','Sales director','Director de ventas'],['Il fait connaître Favori aux cavistes, aux restaurants et aux revendeurs, en France comme à l\'étranger.','He introduces Favori to wine shops, restaurants and retailers, in France and abroad.','Da a conocer Favori a vinotecas, restaurantes y distribuidores, en Francia y en el extranjero.'],['[Photo à fournir]','[Photo to come]','[Foto pendiente]'],1],
 [im('b38eb6cf'),'Victor',['Production et logistique','Production and logistics','Producción y logística'],['Plus jeune fils de Thierry, il orchestre production, logistique et administration, et a lancé L\'Aventure en canette.','Thierry\'s youngest son runs production, logistics and admin, and launched L\'Aventure in a can.','El hijo menor de Thierry dirige producción, logística y administración, y lanzó L\'Aventure en lata.'],['L\'Aventure','L\'Aventure','L\'Aventure']],
 [im('ee9e4919'),'Eric',['Tractoriste principal','Head tractor driver','Tractorista principal'],['C\'est lui qui passe les disques quand la nature est d\'accord.','He\'s the one who runs the discs when nature agrees.','Es él quien pasa los discos cuando la naturaleza lo permite.'],['Depuis 1,5 an','For 1.5 years','Desde hace 1,5 años']],
 [im('c9b8d84b'),'Matteo',['À la vigne','In the vines','En la viña'],['Relevage des fils, ébourgeonnage : il explique les gestes de la saison.','Wire lifting, disbudding: he explains each season\'s tasks.','Levantar alambres, despampanar: explica los gestos de cada temporada.'],['Vigne','Vines','Viña']],
 [im('be685fc8'),'Delphine',['Administration','Administration','Administración'],['« Sa voix au téléphone » : celle qui vous répond quand vous appelez le domaine.','“The voice on the phone”: she answers when you call the estate.','«Su voz al teléfono»: quien responde cuando llama a la finca.'],['Depuis 2018 · [photo à fournir]','Since 2018 · [photo to come]','Desde 2018 · [foto pendiente]'],1],
 [im('be685fc8'),'Simon',['Export et ventes internationales','Export and international sales','Exportación y ventas internacionales'],['Il fait voyager Favori à l\'étranger, arrivé au domaine par Tristan.','He takes Favori abroad; he joined the estate through Tristan.','Hace viajar Favori al extranjero; llegó a la finca a través de Tristan.'],['Depuis 4 ans · [photo à fournir]','For 4 years · [photo to come]','Desde hace 4 años · [foto pendiente]'],1],
 [im('c0baa566'),'Rose et Kassie',['Responsables accueil','Heads of welcome','Responsables de bienvenida'],['Les deux chiennes du domaine, toujours les premières à vous accueillir.','The estate\'s two dogs, always first to greet you.','Las dos perras de la finca, siempre las primeras en recibirle.'],['Accueil','Welcome','Bienvenida']]
];

/* Réceptions */
const PLACES = [
 [im('595acac0'),['La maison rénovée en 2024','The house, renovated in 2024','La casa renovada en 2024']],
 [im('87f19a47'),['La piscine et ses cyprès','The pool and its cypresses','La piscina y sus cipreses']],
 [im('29e46f9b'),['Le salon de pierre','The stone lounge','El salón de piedra']],
 [im('009bc508'),['Le cocktail sous les arbres','Drinks under the trees','El cóctel bajo los árboles']],
 [im('fa2c8e89'),['Le village de tentes','The tent village','El pueblo de tiendas']],
 [im('a1093f01'),['La terrasse','The terrace','La terraza']],
 [im('fb5a592a'),['La pergola','The pergola','La pérgola']]
];
const EVTYPES = [['Mariages','Weddings','Bodas'],['Cérémonies laïques','Secular ceremonies','Ceremonias civiles'],['Fiançailles','Engagements','Pedidas de mano'],['Réceptions privées','Private parties','Fiestas privadas'],['Entreprises','Corporate','Empresas'],['Retraites','Retreats','Retiros'],['Shootings','Photo shoots','Sesiones de fotos']];
const DAY = [
 [im('e2bf51b8'),['Midi · préparatifs','Noon · getting ready','Mediodía · preparativos'],['Les préparatifs','Getting ready','Los preparativos'],['La maison vous est ouverte dès le matin : coiffure, maquillage, première coupe.','The house is yours from the morning: hair, make-up, the first glass.','La casa es suya desde la mañana: peluquería, maquillaje, la primera copa.']],
 [im('a1093f01'),['16 h · cérémonie','4 pm · ceremony','16 h · ceremonia'],['La cérémonie laïque','The ceremony','La ceremonia'],['Face aux rangs de vigne, sous les chênes ou au bord de la piscine.','Facing the vines, under the oaks or by the pool.','Frente a las viñas, bajo los robles o junto a la piscina.']],
 [im('009bc508'),['17 h · cocktail','5 pm · drinks','17 h · cóctel'],['Le vin d\'honneur','Drinks reception','El cóctel'],['Sous les arbres, Méditerranée bien frais et bouchées du traiteur.','Under the trees, chilled Méditerranée and canapés.','Bajo los árboles, Méditerranée bien fresco y bocados del catering.']],
 [im('3ba9cce3'),['18 h 30 · photos','6.30 pm · photos','18:30 · fotos'],['L\'heure dorée','Golden hour','La hora dorada'],['La lumière rasante sur les vignes, le moment des photos.','Low light over the vines: time for photos.','La luz rasante sobre las viñas, el momento de las fotos.']],
 [im('7bdec24c'),['20 h · dîner','8 pm · dinner','20 h · cena'],['Le dîner dans les vignes','Dinner in the vines','La cena entre viñas'],['Une tablée sous les lustres, scénographie Atelier Larguier.','A long table under chandeliers, set design by Atelier Larguier.','Una mesa larga bajo lámparas, escenografía de Atelier Larguier.']],
 [im('29e46f9b'),['23 h · soirée','11 pm · party','23 h · fiesta'],['La fête','The party','La fiesta'],['Piste de danse, DJ ou musique live [horaires à confirmer].','Dance floor, DJ or live music [hours to be confirmed].','Pista de baile, DJ o música en directo [horarios por confirmar].']],
 [im('fa2c8e89'),['Nuit · sommeil','Night · sleep','Noche · descanso'],['Le village de tentes','The tent village','El pueblo de tiendas'],['On dort sur place, entre la forêt et les vignes.','Sleep on site, between forest and vines.','Se duerme en la finca, entre el bosque y las viñas.']],
 [im('87f19a47'),['Lendemain · brunch','Next day · brunch','Día siguiente · brunch'],['Le brunch du lendemain','The next-day brunch','El brunch del día siguiente'],['Piscine, canettes de L\'Aventure et longues conversations.','The pool, cans of L\'Aventure and long conversations.','Piscina, latas de L\'Aventure y largas conversaciones.']]
];
const PARTY = [
 ['med',['Le vin d\'honneur','Drinks reception','El cóctel'],['Rosé pâle et frais, pour le cocktail sous les arbres.','Pale, fresh rosé for drinks under the trees.','Rosado pálido y fresco para el cóctel bajo los árboles.']],
 ['cfm',['Le dîner','Dinner','La cena'],['Le grand rosé du domaine, servi en magnum sur la tablée.','The estate\'s great rosé, served in magnum at the table.','El gran rosado de la finca, en mágnum en la mesa.']],
 ['fav',['Le blanc et le rosé','White and rosé','Blanco y rosado'],['Pour les entrées et les tables qui aiment varier.','For starters and tables that like variety.','Para los entrantes y las mesas que quieren variar.']],
 ['can',['Le brunch','Brunch','El brunch'],['La canette bio, au bord de la piscine le lendemain.','The organic can, by the pool the next day.','La lata ecológica, junto a la piscina al día siguiente.']]
];
const FAQ = [
 [['Combien d\'invités pouvez-vous accueillir ?','How many guests can you host?','¿Cuántos invitados pueden recibir?'],['Jusqu\'à 150 invités assis dans les vignes [capacité à confirmer]. Une seule fête à la fois, quelques événements par saison.','Up to 150 seated guests in the vines [capacity to be confirmed]. One party at a time, a few events per season.','Hasta 150 invitados sentados entre las viñas [capacidad por confirmar]. Una sola fiesta a la vez, pocos eventos por temporada.']],
 [['Le domaine est-il privatisé ?','Is the estate exclusive?','¿La finca es exclusiva?'],['Oui, entièrement, du vendredi au dimanche pour un mariage [durée à confirmer].','Yes, entirely, from Friday to Sunday for a wedding [length to be confirmed].','Sí, por completo, de viernes a domingo para una boda [duración por confirmar].']],
 [['Peut-on dormir sur place ?','Can we stay overnight?','¿Se puede dormir en la finca?'],['Oui : chambres de la maison principale et village de tentes avec Les Tentes du Bonheur. [Couchages à confirmer]','Yes: rooms in the main house and a tent village with Les Tentes du Bonheur. [Beds to be confirmed]','Sí: habitaciones en la casa principal y pueblo de tiendas con Les Tentes du Bonheur. [Plazas por confirmar]']],
 [['Le traiteur est-il imposé ?','Must we use a set caterer?','¿El catering es obligatorio?'],['[À confirmer : traiteur libre ou liste de partenaires recommandés.]','[To be confirmed: free choice or recommended partners.]','[Por confirmar: libre elección o lista de colaboradores.]']],
 [['Les vins sont-ils ceux du domaine ?','Are the wines from the estate?','¿Los vinos son de la finca?'],['Oui, toute la gamme est servie à prix domaine : Méditerranée, Château Favori en magnum, La Favorite et L\'Aventure.','Yes, the whole range is served at estate prices: Méditerranée, Château Favori in magnum, La Favorite and L\'Aventure.','Sí, toda la gama a precio de finca: Méditerranée, Château Favori en mágnum, La Favorite y L\'Aventure.']],
 [['Et s\'il pleut ?','What if it rains?','¿Y si llueve?'],['[Solution de repli à confirmer : tente de réception, salon de pierre.]','[Back-up plan to be confirmed: marquee, stone lounge.]','[Plan alternativo por confirmar: carpa, salón de piedra.]']],
 [['Quelles sont les périodes disponibles ?','When is the estate available?','¿Qué fechas están disponibles?'],['De mai à octobre [à confirmer]. Les demandes pour 2028 sont ouvertes.','May to October [to be confirmed]. Requests for 2028 are open.','De mayo a octubre [por confirmar]. Abiertas las solicitudes para 2028.']],
 [['Comment réserver une date ?','How do we book a date?','¿Cómo se reserva una fecha?'],['Partagez-nous vos envies. Samantha vous recontacte, organise une visite du domaine puis vous envoie une proposition.','Share your wishes with us. Samantha will get back to you, arrange a visit and send you a proposal.','Compártanos sus deseos. Samantha le contactará, organizará una visita y le enviará una propuesta.']]
];

/* Journal : publications (catégories : av, life, vignes, domaine) */
const POSTS = [
 ['a8ec9ae1','vignes',['L\'ébourgeonnage au plantier.','Disbudding the young vines.','Despampanado en la plantación joven.']],
 ['fb5a592a','life',['On se retrouve autour d\'une belle table.','Gathering around a lovely table.','Nos reunimos en torno a una buena mesa.']],
 ['b38eb6cf','av',['Pourquoi un vin en canette ? Victor explique.','Why wine in a can? Victor explains.','¿Por qué un vino en lata? Victor lo explica.']],
 ['a1093f01','domaine',['La terrasse devant la maison.','The terrace in front of the house.','La terraza frente a la casa.']],
 ['c9b8d84b','vignes',['Le relevage des fils, expliqué par Matteo.','Lifting the wires, explained by Matteo.','Levantar los alambres, explicado por Matteo.']],
 ['945cdb80','life',['Thierry et Sarah, soirée sur la terrasse.','Thierry and Sarah, an evening on the terrace.','Thierry y Sarah, velada en la terraza.']],
 ['d185f329','vignes',['La vigne en fleur.','The vines in flower.','La viña en flor.']],
 ['6cdc8934','domaine',['Le domaine vu du ciel.','The estate from the sky.','La finca desde el cielo.']],
 ['1c9a4677','av',['L\'Aventure rouge est de retour.','L\'Aventure red is back.','Vuelve L\'Aventure tinto.']],
 ['5059a764','av',['Un panier de canettes.','A basket of cans.','Una cesta de latas.']],
 ['ee9e4919','vignes',['Quand la nature est d\'accord, on passe les disques.','When nature agrees, out come the discs.','Cuando la naturaleza lo permite, pasamos los discos.']],
 ['799b96be','domaine',['Balade en buggy électrique.','An electric buggy ride.','Paseo en buggy eléctrico.']],
 ['cd3a528e','life',['Rose et Kassie vous accueillent.','Rose and Kassie welcome you.','Rose y Kassie le reciben.']],
 ['bb3e4006','vignes',['Thierry dans les vignes.','Thierry in the vines.','Thierry entre las viñas.']],
 ['11e46c60','life',['Une pause dégustation.','A tasting break.','Una pausa de cata.']],
 ['8f6135d3','life',['Une balade au milieu des vignes.','A walk among the vines.','Un paseo entre las viñas.']],
 ['f10ab1be','domaine',['Pétanque en fin d\'après-midi.','Late-afternoon pétanque.','Petanca al caer la tarde.']],
 ['4440a082','vignes',['Les vendanges.','Harvest time.','La vendimia.']],
 ['6475e576','av',['L\'Aventure au bord de la fontaine.','L\'Aventure by the fountain.','L\'Aventure junto a la fuente.']],
 ['e78b2f71','life',['Trinquer au soleil.','A toast in the sun.','Brindis al sol.']],
 ['87f19a47','domaine',['La piscine et ses cyprès.','The pool and its cypresses.','La piscina y sus cipreses.']],
 ['67b79b77','vignes',['Le givre sur les rangs.','Frost on the rows.','Escarcha en las hileras.']],
 ['be703b2e','av',['187 ml de Provence.','187 ml of Provence.','187 ml de Provenza.']],
 ['c45bb99e','life',['Au bord de la piscine.','By the pool.','Junto a la piscina.']]
];
const PCATS = [['all',UI.all],['av',['L\'Aventure','L\'Aventure','L\'Aventure']],['life',['Art de vivre','Lifestyle','Estilo de vida']],['vignes',['Vignes','Vines','Viñas']],['domaine',['Domaine','Estate','Finca']]];

const AWARDS = [
 [im('82bec5d0'),['Médaille d\'or','Gold medal','Medalla de oro'],['Concours Général Agricole · Paris','Concours Général Agricole · Paris','Concours Général Agricole · París']],
 [im('a1622136'),['91 points','91 points','91 puntos'],['Decanter Recommends','Decanter Recommends','Decanter Recommends']],
 [im('d2a03a69'),['90 points','90 points','90 puntos'],['Tasted · Andreas Larsson','Tasted · Andreas Larsson','Tasted · Andreas Larsson']],
 [im('15d96c5f'),['Or 2025','Gold 2025','Oro 2025'],['Concours International de Lyon','Lyon International Competition','Concurso Internacional de Lyon']],
 [im('8aa62f4b'),['Lauréat 2021','Winner 2021','Ganador 2021'],['Vivino Community Awards','Vivino Community Awards','Vivino Community Awards']],
 [im('1bc8e240'),['Agriculture biologique','Organic farming','Agricultura ecológica'],['Certifié bio','Certified organic','Certificado ecológico']],
 [im('f05072d3'),['Haute Valeur Environnementale','High Environmental Value','Alto Valor Medioambiental'],['Certifié HVE','HVE certified','Certificado HVE']],
 [im('3dac47d8'),['Bee Friendly','Bee Friendly','Bee Friendly'],['Je protège les abeilles','Protecting bees','Protejo las abejas']]
];

return {im, UI, P, CATS, S, H, YEAR, MONTHS, TEAM, PLACES, EVTYPES, DAY, PARTY, FAQ, POSTS, PCATS, AWARDS};
})();
