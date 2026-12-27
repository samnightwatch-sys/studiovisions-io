/* L'Œil de Studio Visions, version compagnon de page (v1.1.0, 25.12.2026).
   La forme, les paupières, l'œil et les sons viennent de la page d'entrée (index.html à la racine).
   Ici il vit dans la page : grand dans l'accueil, puis petit en bas à droite. Il suit, il s'ennuie, il répond.
   Les textes sont dans TXT (fr, en, nl, es, ja). La page l'appelle par window.OEIL. */
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
const $=i=>document.getElementById(i),LANG=['fr','nl','en','es','ja'].includes(document.documentElement.lang)?document.documentElement.lang:'fr',BASE=document.body.dataset.base||'';
const FIXE='entree' in document.body.dataset; // sur la page d'entrée il reste à sa place, sans bulle
const g=x=>Math.exp(-x*x),rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),clamp=THREE.MathUtils.clamp,pick=a=>a[Math.floor(Math.random()*a.length)];
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches,WID=.86;

/* ---------- ce qu'il dit ---------- */
const TXT={
fr:{
 hello:['Ah. Un humain.','Bouge ta souris, je te suis. Clique, et je réponds.'],
 helloM:['Ah. Un humain.','Touche-moi, et je réponds.'],
 want:['Qu’est-ce que tu veux ?'],
 more:['Quoi encore ?','Oui. Je suis là. Pose ta question.','Tu fais ça à tout le monde ?','Arrête de me chipoter.','Écris-moi, au lieu de me taper dessus.'],
 poke:['Pas l’œil.','Touche encore et je ferme.','La pupille, tu la laisses tranquille.'],
 dock:['Je descends avec toi.'],
 bored:['Bon. Tu fais quoi, là ?','Tu lis vraiment tout ?','On dit bonjour, d’habitude.'],
 imp:['Ouais, en fait, t’es là pourquoi ?','Un logo ? Un site ? Un film ? Parle.','J’ai pas toute la journée. Enfin si. Mais pas pour toi.'],
 angry:['Hé. Tu prends racine ?','C’est quoi ton problème ? Clique ou explique-toi.'],
 sleep:['Réveille-moi quand tu sais ce que tu veux.'],
 back:['Ah. T’es de retour.','Tu m’as réveillé pour ça ?'],
 soft:['Enfin.','Tu vois, quand tu veux.'],
 beat:['Pas mal. Je la garde.'],bend:['Bon. On a assez rigolé.'],
 tab:['T’es allé voir ailleurs. Je t’ai vu.','Alors ? C’était mieux chez les autres ?'],
 end:['T’as tout vu. Il me manque juste ton message.'],
 see:{newtoys:'Celui-là, il se mérite.',bastard:'T’inquiète pas. On sera prêt quand on sera prêt.',pretoria:'Pas encore. Patience.',cockpit:'Là, c’est chez moi.'},
 unk:['Ça, je sais pas. Je vais demander à mon art director.','Écris-lui en bas de page, il répond pour de vrai.'],
 yes:'Oui, on fait ça. Dis-nous tout en bas de page.',
 rules:[
  ['faux avis|avis bidon',['Non. On ne fabrique pas de faux avis. Jamais.']],
  ['copi|plagi|comme (nike|apple|chanel)',['Non. On ne copie pas la marque d’un autre.','On fait la tienne. Elle sera mieux.']],
  ['pirat|hack|mot de passe',['Non. Question suivante.']],
  ['gratuit',['Gratuit ? Non.','Mais te dire vers quoi aller, ça, c’est offert.']],
  ['prix|co[uû]t|combien|tarif|budget|cher',['Pas de prix ici. Chaque projet est chiffré à la main.','Laisse ton message, mon art director te répond avec un vrai chiffre.']],
  ['new ?toys|robot|nda|confidential|acc[eè]s|invitation',['The New Toys One se visite sur invitation.','Tu demandes l’accès, tu signes un accord de confidentialité, on t’envoie ton lien.']],
  ['pretoria|film|teaser|s[ée]rie|cin[ée]ma',['Pretoria V, c’est notre film. Pas encore ouvert.','Regarde le teaser. Et si tu veux le tien, on sait faire.']],
  ['bastard|v[eê]tement|fringue|t-?shirt|drop',['Bastard Club. Des pièces numérotées.','Quand ? Quand on sera prêt.']],
  ['night ?watch|nwf|serment',['Night Watch Forces. La maison mère. Entre, prête serment, on verra.']],
  ['jeu|renne|no[eë]l|fight',['Le jeu de Noël ? Un renne qui cogne des templates. Vas-y, fais-toi plaisir.']],
  ['cockpit|piloter',['Le cockpit, tu pilotes entre nos univers. Le S qui tourne, c’est l’entrée.']],
  ['logo|identit|marque|branding|charte',['Une identité complète : signe, couleurs, typos, règles.']],
  ['site|web|boutique|landing',['Un site ? On adore. Rapide, beau sur téléphone, et qui donne envie d’écrire.']],
  ['photo|image|visuel|affiche|print|packaging|flyer|vid[ée]o|clip|motion',['Des images, des affiches, des films. Avec ou sans IA, mais toujours dirigés.']],
  ['automat|agent|\\bia\\b|r[ée]pondeur|make|chatgpt|claude',['Des agents et des automatisations qui bossent pendant que tu dors.']],
  ['form(ation|er)|apprendre|cours|accompagn',['On te forme. Ou on t’accompagne. Ou les deux.']],
  ['pour qui|client',['PME, grandes boîtes, Horeca. Et toi, si tu arrêtes de fixer ma pupille.']],
  ['contact|mail|t[ée]l[ée]phone|joindre|appel',['Tout en bas : trois questions, et ton message s’écrit tout seul.']],
  ['qui (es|est|[eê]tes)|t’?es qui|patron|directeur|sam\\b',['Moi, je surveille. Celui qui crée, c’est Sam, mon art director.']],
  ['bonjour|salut|hello|coucou|\\byo\\b',['Bonjour. Tu vois, quand tu veux.']],
  ['fai(s|tes)|propos|service|offre',['Identité, sites, films, images, agents IA, automatisation, formation.','Et toi, tu veux quoi ?']]]
},
en:{
 hello:['Oh. A human.','Move your mouse, I follow. Click, and I answer.'],
 helloM:['Oh. A human.','Touch me, and I answer.'],
 want:['What do you want?'],
 more:['What now?','Yes. I am here. Ask your question.','Do you do that to everyone?','Stop poking me.','Write to me instead of hitting me.'],
 poke:['Not the eye.','Touch it again and I close.','Leave the pupil alone.'],
 dock:['I am coming down with you.'],
 bored:['So. What are you doing exactly?','Are you really reading everything?','People usually say hello.'],
 imp:['Yeah, actually, why are you here?','A logo? A site? A film? Talk.','I don’t have all day. Well, I do. But not for you.'],
 angry:['Hey. Are you growing roots?','What is your problem? Click or explain yourself.'],
 sleep:['Wake me up when you know what you want.'],
 back:['Oh. You’re back.','You woke me up for that?'],
 soft:['Finally.','See, when you want to.'],
 beat:['Not bad. I’m keeping it.'],bend:['Right. Enough fun.'],
 tab:['You went to look elsewhere. I saw you.','So? Was it better over there?'],
 end:['You’ve seen it all. I’m just missing your message.'],
 see:{newtoys:'That one, you have to earn.',bastard:'Don’t worry. We’ll be ready when we’re ready.',pretoria:'Not yet. Patience.',cockpit:'That’s my place.'},
 unk:['That, I don’t know. I’ll ask my art director.','Write to him at the bottom of the page, he answers for real.'],
 yes:'Yes, we do that. Tell us at the bottom of the page.',
 rules:[
  ['fake review',['No. We don’t make fake reviews. Ever.']],
  ['copy|copies|plagi|like (nike|apple|chanel)',['No. We don’t copy someone else’s brand.','We make yours. It will be better.']],
  ['hack|password|spy',['No. Next question.']],
  ['free\\b',['Free? No.','But telling you where to go, that’s on the house.']],
  ['price|cost|how much|budget|expensive',['No prices here. Every project is quoted by hand.','Leave your message, my art director answers with a real figure.']],
  ['new ?toys|robot|nda|confidential|access|invitation',['The New Toys One is by invitation.','You ask for access, you sign an NDA, we send your link.']],
  ['pretoria|film|movie|teaser|series|cinema',['Pretoria V is our film. Not open yet.','Watch the teaser. And if you want your own, we can do that.']],
  ['bastard|cloth|t-?shirt|drop',['Bastard Club. Numbered pieces.','When? When we’re ready.']],
  ['night ?watch|nwf|oath',['Night Watch Forces. The mother house. Go in, take the oath, we’ll see.']],
  ['game|reindeer|christmas|fight',['The Christmas game? A reindeer punching templates. Enjoy.']],
  ['cockpit|fly',['In the cockpit you fly between our worlds. The spinning S is the way in.']],
  ['logo|identity|brand',['A full identity: mark, colours, type, rules.']],
  ['site|web|shop|landing',['A site? We love those. Fast, good on a phone, and it makes people write to you.']],
  ['photo|image|visual|poster|print|packaging|flyer|video|clip|motion',['Images, posters, films. With or without AI, but always directed.']],
  ['automat|agent|\\bai\\b|make|chatgpt|claude',['Agents and automations that work while you sleep.']],
  ['train|learn|course|coach|guid',['We train you. Or we guide you. Or both.']],
  ['for who|client|customer',['Small businesses, big ones, hospitality. And you, if you stop staring at my pupil.']],
  ['contact|mail|phone|call',['At the bottom: three questions, and your message writes itself.']],
  ['who|boss|director|sam\\b',['I keep watch. The one who creates is Sam, my art director.']],
  ['hello|\\bhi\\b|\\bhey\\b',['Hello. See, when you want to.']],
  ['what do|do you do|service|offer',['Identity, sites, films, images, AI agents, automation, training.','And you, what do you want?']]]
},
nl:{
 hello:['Ah. Een mens.','Beweeg je muis, ik volg. Klik, en ik antwoord.'],
 helloM:['Ah. Een mens.','Raak me aan, en ik antwoord.'],
 want:['Wat wil je?'],
 more:['Wat nu weer?','Ja. Ik ben er. Stel je vraag.','Doe je dat bij iedereen?','Blijf eens van me af.','Schrijf me, in plaats van op me te kloppen.'],
 poke:['Niet het oog.','Nog één keer en ik ga dicht.','Laat die pupil met rust.'],
 dock:['Ik kom mee naar beneden.'],
 bored:['Goed. Wat doe je daar eigenlijk?','Lees je echt alles?','Mensen zeggen meestal eerst dag.'],
 imp:['Ja, trouwens, waarom ben je hier?','Een logo? Een site? Een film? Zeg het.','Ik heb niet de hele dag. Nou ja, wel. Maar niet voor jou.'],
 angry:['Hé. Schiet je wortel?','Wat is jouw probleem? Klik of leg het uit.'],
 sleep:['Maak me wakker als je weet wat je wilt.'],
 back:['Ah. Je bent terug.','Heb je me daarvoor wakker gemaakt?'],
 soft:['Eindelijk.','Zie je, als je wilt.'],
 beat:['Niet slecht. Die hou ik.'],bend:['Goed. Genoeg gelachen.'],
 tab:['Je bent elders gaan kijken. Ik heb je gezien.','En? Was het daar beter?'],
 end:['Je hebt alles gezien. Ik mis alleen je bericht nog.'],
 see:{newtoys:'Die moet je verdienen.',bastard:'Geen zorgen. We zijn klaar als we klaar zijn.',pretoria:'Nog niet. Geduld.',cockpit:'Dat is mijn plek.'},
 unk:['Dat weet ik niet. Ik vraag het aan mijn art director.','Schrijf hem onderaan de pagina, hij antwoordt echt.'],
 yes:'Ja, dat doen we. Zeg het ons onderaan de pagina.',
 rules:[
  ['valse? review|nepreview',['Nee. Wij maken geen valse reviews. Nooit.']],
  ['kopi|plagi|zoals (nike|apple|chanel)',['Nee. Wij kopiëren geen merk van een ander.','Wij maken het jouwe. Dat wordt beter.']],
  ['hack|wachtwoord',['Nee. Volgende vraag.']],
  ['gratis',['Gratis? Nee.','Maar zeggen waar je naartoe moet, dat krijg je cadeau.']],
  ['prijs|kost|hoeveel|tarief|budget|duur',['Geen prijzen hier. Elk project wordt apart berekend.','Laat je bericht achter, mijn art director antwoordt met een echt bedrag.']],
  ['new ?toys|robot|nda|geheim|toegang|uitnodiging',['The New Toys One bezoek je op uitnodiging.','Je vraagt toegang, je tekent een NDA, wij sturen je link.']],
  ['pretoria|film|teaser|serie|cinema',['Pretoria V is onze film. Nog niet open.','Bekijk de teaser. En wil je er zelf een, dat kunnen we.']],
  ['bastard|kled|kleren|t-?shirt|drop',['Bastard Club. Genummerde stuks.','Wanneer? Als we klaar zijn.']],
  ['night ?watch|nwf|eed\\b',['Night Watch Forces. Het moederhuis. Ga binnen, leg de eed af, we zien wel.']],
  ['game|spel|rendier|kerst|fight',['De kerstgame? Een rendier dat templates neerslaat. Leef je uit.']],
  ['cockpit|vlieg',['In de cockpit vlieg je tussen onze werelden. De draaiende S is de ingang.']],
  ['logo|huisstijl|merk|branding',['Een volledige huisstijl: teken, kleuren, letters, regels.']],
  ['site|web|shop|landing',['Een site? Graag. Snel, mooi op je telefoon, en mensen krijgen zin om te schrijven.']],
  ['foto|beeld|affiche|poster|print|verpakking|flyer|video|clip|motion',['Beelden, affiches, films. Met of zonder AI, maar altijd geregisseerd.']],
  ['automat|agent|\\bai\\b|make|chatgpt|claude',['Agents en automatiseringen die werken terwijl jij slaapt.']],
  ['opleid|leren|cursus|begeleid',['We leiden je op. Of we begeleiden je. Of allebei.']],
  ['voor wie|klant',['Kleine zaken, grote bedrijven, horeca. En jij, als je stopt met naar mijn pupil te staren.']],
  ['contact|mail|telefoon|bel',['Helemaal onderaan: drie vragen, en je bericht schrijft zichzelf.']],
  ['wie (ben|is|zijn)|baas|directeur|sam\\b',['Ik hou de wacht. Wie maakt, dat is Sam, mijn art director.']],
  ['hallo|\\bdag\\b|goeiedag|\\bhoi\\b|\\bhey\\b',['Dag. Zie je, als je wilt.']],
  ['doen jullie|doe je|dienst|aanbod',['Huisstijl, sites, films, beelden, AI-agents, automatisering, opleiding.','En jij, wat wil jij?']]]
},
es:{
 hello:['Ah. Un humano.','Mueve el ratón, te sigo. Haz clic, y respondo.'],
 helloM:['Ah. Un humano.','Tócame, y respondo.'],
 want:['¿Qué quieres?'],
 more:['¿Y ahora qué?','Sí. Aquí estoy. Haz tu pregunta.','¿Le haces eso a todo el mundo?','Deja de toquetearme.','Escríbeme, en vez de darme golpes.'],
 poke:['El ojo, no.','Tócalo otra vez y cierro.','La pupila, déjala tranquila.'],
 dock:['Bajo contigo.'],
 bored:['Bueno. ¿Y tú qué haces?','¿De verdad lo lees todo?','Normalmente se dice hola.'],
 imp:['Oye, en realidad, ¿por qué estás aquí?','¿Un logo? ¿Un sitio? ¿Una película? Habla.','No tengo todo el día. Bueno, sí. Pero no para ti.'],
 angry:['Eh. ¿Estás echando raíces?','¿Cuál es tu problema? Haz clic o explícate.'],
 sleep:['Despiértame cuando sepas lo que quieres.'],
 back:['Ah. Has vuelto.','¿Me has despertado para eso?'],
 soft:['Por fin.','¿Ves? Cuando quieres.'],
 beat:['No está mal. Me la quedo.'],bend:['Bueno. Ya nos hemos reído bastante.'],
 tab:['Has ido a mirar a otro sitio. Te he visto.','¿Y? ¿Era mejor allí?'],
 end:['Ya lo has visto todo. Solo me falta tu mensaje.'],
 see:{newtoys:'Ese hay que ganárselo.',bastard:'Tranquilo. Estaremos listos cuando estemos listos.',pretoria:'Todavía no. Paciencia.',cockpit:'Esa es mi casa.'},
 unk:['Eso no lo sé. Se lo pregunto a mi director de arte.','Escríbele al final de la página, él responde de verdad.'],
 yes:'Sí, lo hacemos. Cuéntanoslo al final de la página.',
 rules:[
  ['reseñas? falsa',['No. No fabricamos reseñas falsas. Nunca.']],
  ['copi|plagi|como (nike|apple|chanel)',['No. No copiamos la marca de otro.','Hacemos la tuya. Será mejor.']],
  ['pirat|hack|contraseña',['No. Siguiente pregunta.']],
  ['gratis',['¿Gratis? No.','Pero decirte hacia dónde ir, eso va de regalo.']],
  ['precio|cuesta|cu[aá]nto|tarifa|presupuesto|caro',['Aquí no hay precios. Cada proyecto se calcula a mano.','Deja tu mensaje, mi director de arte te responde con una cifra real.']],
  ['new ?toys|robot|nda|confidencial|acceso|invitaci',['The New Toys One se visita con invitación.','Pides acceso, firmas un NDA, te enviamos tu enlace.']],
  ['pretoria|pel[ií]cula|teaser|serie|cine',['Pretoria V es nuestra película. Aún no está abierta.','Mira el teaser. Y si quieres la tuya, sabemos hacerla.']],
  ['bastard|ropa|camiseta|drop',['Bastard Club. Prendas numeradas.','¿Cuándo? Cuando estemos listos.']],
  ['night ?watch|nwf|juramento',['Night Watch Forces. La casa madre. Entra, presta juramento, ya veremos.']],
  ['juego|reno\\b|navidad|fight',['¿El juego de Navidad? Un reno que golpea plantillas. Disfruta.']],
  ['cabina|cockpit|pilotar',['En la cabina navegas entre nuestros universos. La S que gira es la entrada.']],
  ['logo|identidad|marca|branding',['Una identidad completa: signo, colores, tipografías, reglas.']],
  ['sitio|web|tienda|landing',['¿Un sitio? Nos encanta. Rápido, bonito en el móvil, y que da ganas de escribir.']],
  ['foto|imagen|cartel|p[oó]ster|impres|packaging|flyer|v[ií]deo|clip|motion',['Imágenes, carteles, películas. Con o sin IA, pero siempre dirigidas.']],
  ['automat|agente|\\bia\\b|make|chatgpt|claude',['Agentes y automatizaciones que trabajan mientras duermes.']],
  ['formaci|aprender|curso|acompañ',['Te formamos. O te acompañamos. O las dos cosas.']],
  ['para qui[eé]n|cliente',['Pymes, grandes empresas, hostelería. Y tú, si dejas de mirarme la pupila.']],
  ['contact|correo|mail|tel[eé]fono|llamar',['Abajo del todo: tres preguntas, y tu mensaje se escribe solo.']],
  ['qui[eé]n (eres|es|sois)|jefe|director|sam\\b',['Yo vigilo. El que crea es Sam, mi director de arte.']],
  ['hola|buenas|buenos',['Hola. ¿Ves? Cuando quieres.']],
  ['hac[eé]is|haces|servicio|oferta',['Identidad, sitios, películas, imágenes, agentes de IA, automatización, formación.','¿Y tú, qué quieres?']]]
},
ja:{
 hello:['おや。人間だ。','マウスを動かすと、目で追います。クリックすると、答えます。'],
 helloM:['おや。人間だ。','さわると、答えます。'],
 want:['何が欲しいんですか？'],
 more:['今度は何？','はい。ここにいます。質問をどうぞ。','それ、みんなにやってます？','つつくのはやめて。','たたくより、書いてください。'],
 poke:['目はだめ。','もう一度さわったら、閉じます。','瞳はそっとしておいて。'],
 dock:['一緒に下へ行きます。'],
 bored:['さて。そこで何をしているんです？','本当に全部読んでるんですか？','ふつうは、まず挨拶です。'],
 imp:['ところで、どうしてここに？','ロゴ？サイト？映像？話して。','一日中ひまじゃないんです。いや、ひまです。でも、あなたのためじゃない。'],
 angry:['ちょっと。根っこが生えてますよ？','何か問題でも？クリックするか、説明して。'],
 sleep:['欲しいものが決まったら、起こして。'],
 back:['おや。お帰りなさい。','そのために起こしたんですか？'],
 soft:['やっと。','ほら、やればできる。'],
 beat:['悪くない。もらっておきます。'],bend:['さて。遊びはここまで。'],
 tab:['よそを見に行きましたね。見てましたよ。','で？あっちのほうがよかった？'],
 end:['全部見ましたね。あとは、あなたのメッセージだけ。'],
 see:{newtoys:'これは、簡単には見せません。',bastard:'ご心配なく。準備ができたら、できたときです。',pretoria:'まだです。もう少し。',cockpit:'ここは、私の家。'},
 unk:['それは知りません。アートディレクターに聞いてみます。','ページの下から書いてください。彼が本当に返事をします。'],
 yes:'はい、できます。ページの下で教えてください。',
 rules:[
  ['偽|サクラ|やらせ|fake',['いいえ。偽のレビューは作りません。絶対に。']],
  ['コピー|真似|パクり|(ナイキ|アップル|シャネル|nike|apple|chanel)みたい',['いいえ。ほかのブランドの真似はしません。','あなたのブランドを作ります。そのほうがいい。']],
  ['ハック|パスワード|hack',['いいえ。次の質問をどうぞ。']],
  ['無料|タダ',['無料？いいえ。','でも、進む方向をお伝えするのは無料です。']],
  ['いくら|価格|料金|費用|値段|予算|高い',['価格表はありません。一件ずつ見積もります。','メッセージを残してください。アートディレクターが本当の金額で答えます。']],
  ['new ?toys|ロボット|nda|秘密|アクセス|招待',['The New Toys Oneは招待制です。','申し込み、NDAを結び、リンクを受け取る。それだけ。']],
  ['pretoria|プレトリア|映画|ティザー|シリーズ',['Pretoria Vは私たちの映画。まだ公開前です。','ティザーをどうぞ。あなたの映画も作れます。']],
  ['bastard|バスタード|服|tシャツ|ドロップ',['Bastard Club。ナンバー入りの服です。','いつ？準備ができたら。']],
  ['night ?watch|nwf|誓い|夜警',['Night Watch Forces。母体です。入って、誓って、それからです。']],
  ['ゲーム|トナカイ|クリスマス|格闘',['クリスマスのゲーム？トナカイがテンプレートを殴ります。楽しんで。']],
  ['コックピット|操縦|cockpit',['コックピットでは、私たちの世界を飛び回れます。回っているSが入口です。']],
  ['ロゴ|ブランド|logo',['ブランド一式。マーク、色、書体、ルールまで。']],
  ['サイト|ウェブ|ホームページ|ショップ|web',['サイト？大好きです。速くて、スマートフォンで美しくて、連絡したくなるもの。']],
  ['写真|画像|ポスター|印刷|パッケージ|チラシ|動画|映像|モーション',['画像、ポスター、映像。AIありでも、なしでも、必ず演出します。']],
  ['自動|エージェント|ai|chatgpt|claude',['眠っているあいだに働く、エージェントと自動化です。']],
  ['研修|学|講座|サポート|伴走',['研修します。または伴走します。両方でも。']],
  ['誰のため|お客|クライアント|顧客',['中小企業、大企業、飲食・宿泊業。そしてあなた。瞳を見つめるのをやめたら。']],
  ['連絡|メール|電話|問い合わせ',['一番下で三つの質問に答えると、メッセージが自動でできあがります。']],
  ['誰|社長|ディレクター|sam',['私は見張り役。つくるのはSam、私のアートディレクターです。']],
  ['こんにちは|こんばんは|おはよう|はじめまして|やあ',['こんにちは。ほら、やればできる。']],
  ['何をする|何ができ|サービス|できること',['ブランド、サイト、映像、画像、AIエージェント、自動化、研修。','で、あなたは何が欲しい？']]]
}}[LANG];
TXT.rules=TXT.rules.map(([r,a])=>[new RegExp(r,'i'),a]);
const DO=/logo|identit|marque|brand|site|web|photo|image|visu|affiche|poster|print|packag|flyer|vid[ée]o|clip|motion|automat|agent|form|train|learn|ロゴ|ブランド|サイト|ウェブ|写真|画像|ポスター|印刷|パッケージ|動画|映像|自動|研修/i;
/* ---------- scène : un carré transparent, la boule au centre ---------- */
const boule=$('boule'),slot=$('place'),toc=$('toc'),dit=$('dit'),parle=$('parle'),canvas=$('gl');
let renderer;try{renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){renderer=null}
if(!renderer)throw new Error('Œil : pas de WebGL, l’image reste.');
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.setClearColor(0,0);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.environment=new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(),.03).texture;
const cam=new THREE.PerspectiveCamera(20,1,.1,50);cam.position.set(0,0,7.1);
const key=new THREE.DirectionalLight(0xfff2e2,2.4);key.position.set(-1.6,2.8,4.2);key.castShadow=true;key.shadow.mapSize.set(1024,1024);
Object.assign(key.shadow.camera,{left:-1.5,right:1.5,top:1.5,bottom:-1.5,near:1,far:10});key.shadow.bias=-.0012;key.shadow.normalBias=.03;key.shadow.radius=7;scene.add(key,key.target);
scene.add(new THREE.HemisphereLight(0xfff6e6,0x7a3f20,.34));
const back=new THREE.PointLight(0xff7a45,26,10);back.position.set(2.4,.8,-2.2);const back2=new THREE.PointLight(0xffd9a0,14,10);back2.position.set(-2.6,1.6,-1.8);scene.add(back,back2);
const peau=new THREE.TextureLoader().load(BASE+'images/peau.jpg',()=>{pret=true});peau.colorSpace=THREE.SRGBColorSpace;peau.wrapS=THREE.RepeatWrapping;peau.anisotropy=8;let pret=false;
const skin=new THREE.MeshPhysicalMaterial({map:peau,roughness:.26,clearcoat:1,clearcoatRoughness:.12,envMapIntensity:.9});

/* ---------- paupières ---------- */
const B=1.25,NI=112,NJ=32,LIP=4;
const S={ou:0,ol:0,smile:0,brow:0,browSide:1,pitch:0,yaw:0},G=new THREE.Vector3(0,0,1);
const mask=lon=>{const x=(lon+.04)/WID;return x*x>=1?0:Math.pow(1-x*x,1.05)};
function edgesAt(lon,o){const m=mask(lon),Cl=-.10*m;
  let U=Cl+(.42*Math.pow(m,.8)+S.pitch*.5*m-Cl)*S.ou,L=Cl+(-.30*Math.pow(m,1.1)+S.pitch*.55*m-Cl)*S.ol+S.smile*.13*m*Math.min(1,S.ol+.3);
  if(U<L){U=L=(U+L)/2}o.m=m;o.U=U;o.L=L;return o}
function deform(lon,l,sign,K,E,o){
  const m=E.m;let lat,r=1;
  if(sign>0){lat=l<B?E.U+l*(B-E.U)/B:l;const oc=clamp(S.ou,0,1);
    r+=-.03*oc*m*g((l-.2)/.05)+.034*m*(.35+.65*oc)*g((l-.37)/.11)+.03*g((l-.64)/.15)*g(lon/1.15)+(.005+.02*Math.max(0,S.brow))*g(lon/.85)*Math.cos((l-.86)*24)*g((l-.98)/.2);
    lat+=S.brow*.08*g((l-.6)/.26)*g((lon-S.browSide*.35)/.85);
  }else{lat=l>-B?E.L+l*(B+E.L)/B:l;r+=.016*m*g((l+.085)/.06)-.022*m*g((l+.2)/.045)+.01*m*g((l+.34)/.1)+S.smile*.03*m*g((l+.14)/.09)-.01*m*g((l+.5)/.07)}
  const cl=Math.cos(lat),x=cl*Math.sin(lon),y=Math.sin(lat),z=cl*Math.cos(lon),d=x*G.x+y*G.y+z*G.z;
  if(d>.6)r+=.034*g(Math.acos(Math.min(1,d))/.34)*g(l/.45);
  if(K>0)r-=.078*Math.pow(K,1.3)*Math.min(1,m*8);
  o.x=x*r;o.y=y*r;o.z=z*r;o.lat=lat;return o}
const body=new THREE.Group();scene.add(body);
function makeLid(sign){
  const rows=LIP+NJ+1,n=(NI+1)*rows,pos=new Float32Array(n*3),uv=new Float32Array(n*2),lA=new Float32Array(rows),kA=new Float32Array(rows),idx=[];
  for(let r=0;r<rows;r++){if(r<LIP){kA[r]=1-r/LIP;lA[r]=0}else{lA[r]=sign*Math.pow((r-LIP)/NJ,1.4)*Math.PI/2}
    for(let i=0;i<=NI;i++){const k=(r*(NI+1)+i)*2;uv[k]=i/NI;uv[k+1]=.5+lA[r]/Math.PI}}
  for(let r=0;r<rows-1;r++)for(let i=0;i<NI;i++){const a=r*(NI+1)+i,b=a+1,c=a+NI+1,d=c+1;sign>0?idx.push(a,b,c,b,d,c):idx.push(a,c,b,b,c,d)}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));geo.setIndex(idx);
  const mesh=new THREE.Mesh(geo,skin);mesh.castShadow=true;mesh.receiveShadow=true;mesh.frustumCulled=false;body.add(mesh);
  return {sign,geo,pos,lA,kA,rows};
}
const lids=[makeLid(1),makeLid(-1)],EC=Array.from({length:NI+1},()=>({})),LON=Array.from({length:NI+1},(_,i)=>-Math.PI+i/NI*2*Math.PI),tmp={};
function updateLids(){
  for(let i=0;i<=NI;i++)edgesAt(LON[i],EC[i]);
  for(const L of lids){const p=L.pos;let k=0;
    for(let r=0;r<L.rows;r++)for(let i=0;i<=NI;i++){deform(LON[i],L.lA[r],L.sign,L.kA[r],EC[i],tmp);p[k++]=tmp.x;p[k++]=tmp.y;p[k++]=tmp.z}
    L.geo.attributes.position.needsUpdate=true;L.geo.computeVertexNormals();
    const nr=L.geo.attributes.normal.array;k=0;
    for(let r=0;r<L.rows;r++)for(let i=0;i<=NI;i++,k+=3)if(EC[i].m<.04){const q=1/Math.hypot(p[k],p[k+1],p[k+2]);nr[k]=p[k]*q;nr[k+1]=p[k+1]*q;nr[k+2]=p[k+2]*q}
  }
}

const E1={};
const eye=new THREE.Group();eye.rotation.order='YXZ';body.add(eye);
function scleraTex(){
  const W=1024,H=512,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  const gr=x.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#cfc9c6');gr.addColorStop(.035,'#f1ece6');gr.addColorStop(.3,'#f0e6df');gr.addColorStop(.6,'#e8c2ba');gr.addColorStop(1,'#d99a94');x.fillStyle=gr;x.fillRect(0,0,W,H);
  x.lineCap='round';
  const vein=(px,py,w,a,dep)=>{let ang=-Math.PI/2+rnd(-.5,.5);x.strokeStyle=`rgba(185,40,45,${a})`;x.lineWidth=w;x.beginPath();x.moveTo(px,py);
    for(let s=0;s<rnd(14,34);s++){ang+=rnd(-.5,.5);ang=clamp(ang,-2.6,-.5);px+=Math.cos(ang)*7;py+=Math.sin(ang)*7;if(py<H*.05)break;x.lineTo(px,py);if(dep<2&&Math.random()<.12){x.stroke();vein(px,py,w*.6,a*.8,dep+1);x.strokeStyle=`rgba(185,40,45,${a})`;x.lineWidth=w;x.beginPath();x.moveTo(px,py)}}x.stroke()};
  for(let i=0;i<70;i++)vein(rnd(W),rnd(H*.3,H*.75),rnd(.8,2.2),rnd(.18,.45),0);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=THREE.RepeatWrapping;return t;
}
function irisTex(C=['#f2b21a','#c9860f','#7a5a16']){
  const Z=1024,c=document.createElement('canvas');c.width=c.height=Z;const x=c.getContext('2d'),R=Z/2;x.translate(R,R);
  const gr=x.createRadialGradient(0,0,R*.25,0,0,R);gr.addColorStop(0,C[0]);gr.addColorStop(.45,C[1]);gr.addColorStop(.8,C[2]);gr.addColorStop(1,'#2a1c08');x.fillStyle=gr;x.beginPath();x.arc(0,0,R,0,7);x.fill();
  x.lineCap='round';
  for(let i=0;i<1500;i++){const a=rnd(Math.PI*2),r0=R*rnd(.26,.5),r1=R*rnd(.6,.97),w=rnd(.6,3),k=Math.random();
    x.strokeStyle=k<.4?`rgba(255,226,120,${rnd(.1,.4)})`:k<.7?`rgba(70,36,6,${rnd(.1,.4)})`:k<.9?`rgba(255,160,30,${rnd(.1,.35)})`:`rgba(120,140,60,${rnd(.08,.25)})`;x.lineWidth=w;
    const b=a+rnd(-.05,.05);x.beginPath();x.moveTo(Math.cos(a)*r0,Math.sin(a)*r0);x.quadraticCurveTo(Math.cos(b)*(r0+r1)/2,Math.sin(b)*(r0+r1)/2,Math.cos(a+rnd(-.02,.02))*r1,Math.sin(a)*r1);x.stroke()}
  // collerette, cryptes, anneau limbique
  x.strokeStyle='rgba(255,236,170,.55)';x.lineWidth=5;x.beginPath();for(let k=0;k<=180;k++){const a=k/180*Math.PI*2,r=R*(.44+.03*Math.sin(a*9)+.018*Math.sin(a*23+1));k?x.lineTo(Math.cos(a)*r,Math.sin(a)*r):x.moveTo(Math.cos(a)*r,Math.sin(a)*r)}x.stroke();
  for(let i=0;i<46;i++){const a=rnd(Math.PI*2),r=R*rnd(.5,.82);x.fillStyle=`rgba(40,20,4,${rnd(.15,.4)})`;x.beginPath();x.ellipse(Math.cos(a)*r,Math.sin(a)*r,rnd(4,12),rnd(8,22),a+Math.PI/2,0,7);x.fill()}
  const lg=x.createRadialGradient(0,0,R*.8,0,0,R);lg.addColorStop(0,'rgba(0,0,0,0)');lg.addColorStop(.75,'rgba(15,8,2,.75)');lg.addColorStop(1,'rgba(10,6,2,1)');x.fillStyle=lg;x.beginPath();x.arc(0,0,R,0,7);x.fill();
  const pg=x.createRadialGradient(0,0,0,0,0,R*.34);pg.addColorStop(.6,'rgba(20,8,0,.8)');pg.addColorStop(1,'rgba(20,8,0,0)');x.fillStyle=pg;x.beginPath();x.arc(0,0,R*.34,0,7);x.fill();
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
}
const TH0=.34,ER=.92;
const sclera=new THREE.Mesh(new THREE.SphereGeometry(ER,96,64,0,Math.PI*2,TH0,Math.PI-TH0).rotateX(Math.PI/2),new THREE.MeshPhysicalMaterial({map:scleraTex(),roughness:.16,clearcoat:1,clearcoatRoughness:.04,envMapIntensity:.9}));
sclera.receiveShadow=true;eye.add(sclera);
const IR=ER*Math.sin(TH0)+.004,IZ=ER*Math.cos(TH0)-.004;
const irisGeo=new THREE.CircleGeometry(IR,96);{const p=irisGeo.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,-(1-Math.hypot(p.getX(i),p.getY(i))/IR)*.045)}irisGeo.computeVertexNormals();
const itx=irisTex();
const iris=new THREE.Mesh(irisGeo,new THREE.MeshPhysicalMaterial({map:itx,roughness:.5,emissive:0xffffff,emissiveMap:itx,emissiveIntensity:.22}));iris.position.z=IZ;iris.receiveShadow=true;eye.add(iris);
const pupil=new THREE.Mesh(new THREE.CircleGeometry(1,64),new THREE.MeshBasicMaterial({color:0x020101}));pupil.position.z=IZ-.04;eye.add(pupil);
const cornea=new THREE.Mesh(new THREE.SphereGeometry(.46,64,32,0,Math.PI*2,0,.74).rotateX(Math.PI/2),new THREE.MeshPhysicalMaterial({color:0x000000,roughness:.03,clearcoat:1,clearcoatRoughness:0,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,envMapIntensity:1.5}));
cornea.position.z=.522;eye.add(cornea);
const car=new THREE.Mesh(new THREE.SphereGeometry(.055,24,16),new THREE.MeshPhysicalMaterial({color:0xe58f8c,roughness:.2,clearcoat:1}));car.scale.set(1,.8,.6);body.add(car);

/* ---------- sons : bouche et gorge ---------- */
const MAN={kiss:9,blink:8,shot:7,gag:7,gasp:3,think:6,joy:4,growl:4,breath:2,squish:3,whoosh:2,deny:1},OFF={think:3};
let AC=null,master=null,son=false;const BUF={},LAST={};
function audio(){if(AC){AC.resume?.();return}try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
  master=AC.createGain();master.gain.value=.85;master.connect(AC.destination);
  for(const k in MAN){BUF[k]=[];for(let i=0;i<MAN[k];i++)fetch(BASE+'snd/'+k+String(i+1+(OFF[k]?OFF[k]-1:0)).padStart(2,'0')+'.mp3').then(r=>r.arrayBuffer()).then(d=>AC.decodeAudioData(d)).then(x=>BUF[k].push(x)).catch(()=>{})}}
function play(k,v=1){const L=BUF[k];if(!son||!AC||!L||!L.length)return;let i=Math.floor(Math.random()*L.length);if(L.length>1&&i===LAST[k])i=(i+1)%L.length;LAST[k]=i;
  const s=AC.createBufferSource(),n=AC.createGain();s.buffer=L[i];s.playbackRate.value=rnd(.93,1.07);n.gain.value=v;s.connect(n).connect(master);s.start();return s}
function setSon(on){son=on;if(on)audio();const b=$('son');b.setAttribute('aria-pressed',on);b.textContent=b.dataset[on?'on':'off']}
$('son').addEventListener('click',()=>{setSon(!son);if(son)setTimeout(()=>play('kiss',.6),500);touche()});
const DRUM=[['kiss',.75],['blink',.6],['shot',.65],['blink',.6]],hit=n=>play(...DRUM[n%4]);

/* ---------- parole : le texte s’écrit, la gorge suit ---------- */
let sayId=0,busy=false,talking=false,sq=0,sqv=0;
function say(l,o={}){if(busy&&!o.force)return false;const id=++sayId,L=[].concat(l);let n=0;busy=true;
  const next=()=>{if(id!==sayId)return;if(n>=L.length){busy=talking=false;setTimeout(()=>{if(id===sayId)dit.classList.remove('on')},docked?2600:5200);return}
    const x=L[n++].replace(/ ([?!;»])/g,'\u202f$1').replace(/ :/g,'\u00a0:');dit.classList.add('on');talking=true;let i=0;dit.firstElementChild.textContent=x;const v=dit.lastElementChild,f1=document.createElement('span'),f2=document.createElement('span');f2.style.opacity=0;f2.textContent=x;v.replaceChildren(f1,f2);
    if(RM){v.textContent=x;talking=false;setTimeout(next,1200+x.length*45);return}
    (function pas(){if(id!==sayId)return;f1.textContent=x.slice(0,++i);f2.textContent=x.slice(i);if(i%8===1)play('think',.22);if(i%4===0)sqv+=.12;
      if(i<x.length)setTimeout(pas,26);else{talking=false;setTimeout(next,Math.min(3000,1000+x.length*32))}})()};
  next();return true}
function repondre(q){const r=TXT.rules.find(r=>r[0].test(q));if(!r)play('deny',.4);thinkEnd=T()+.7;setTimeout(()=>say(r?r[1].concat(DO.test(q)&&r[1].length<2?[TXT.yes]:[]):TXT.unk,{force:true}),350)}

/* ---------- le regard et la place ---------- */
const clock=new THREE.Clock(),T=()=>clock.getElapsedTime();
const P={tx:0,ty:0,last:0,dist:9,near:0,speed:0,px:0,py:0,pt:0},gz={x:0,y:0,vx:0,vy:0};
let S0=400,D0=120,cx=0,cy=0,R=100,docked=false,bored=0,cache=false,k=0;
let mode='track',modeEnd=0,blinkEnd=0,nextBlink=2,blinks=0,smileEnd=0,angryEnd=0,startleEnd=0,thinkEnd=0,nextThink=8,side=1,flinchCool=0,nextJ=0,jx=0,jy=0,pup=.125,bz=0,dizzy=0,nextBreath=0,clics=0,vu={},fini=false,bulleW=0;
const touche=()=>{P.last=T()};
function mesure(){S0=slot.clientWidth;D0=innerWidth<700?92:Math.round(clamp(innerWidth*.1,112,144));boule.style.width=boule.style.height=S0+'px'}
function place(){const h=$('accueil').offsetHeight,p=FIXE?0:clamp(scrollY/(h*.5),0,1),e=p*p*(3-2*p),r=slot.getBoundingClientRect(),m=innerWidth<700?8:18;
  const s=1+(D0/S0-1)*e,x0=r.left,y0=r.top,x1=innerWidth-(document.documentElement.scrollWidth>innerWidth?0:0)-D0-m,y1=innerHeight-D0-m,x=x0+(x1-x0)*e,y=y0+(y1-y0)*e;
  boule.style.transform=`translate3d(${x}px,${y}px,0) scale(${s})`;cx=x+S0*s/2;cy=y+S0*s/2;R=S0*s*.4;k=e;
  const d=e>.9;if(d!==docked){docked=d;document.body.classList.toggle('dock',d);if(d&&!vu.dock){vu.dock=1;say(TXT.dock,{force:true})}if(!d)fermer();taille()}
  if(d){const pc=innerWidth>900;dit.style.left='auto';dit.style.right=(pc?m:D0+m+6)+'px';dit.style.top='auto';dit.style.bottom=(pc?m+D0+8:m+D0*.3)+'px';dit.style.width=''}
  else{dit.style.right=dit.style.bottom='auto';dit.style.left=cx+'px';dit.style.top=(y+S0*s*.93)+'px';dit.style.width=Math.min(S0*1.1,innerWidth-32)+'px'}
  dit.style.opacity=!d&&e>.06?0:''}
let buf=0;function taille(){const n=Math.round(Math.min(1100,(docked?D0*1.15:S0)*Math.min(devicePixelRatio||1,innerWidth<700?1.75:2)));if(n!==buf){buf=n;renderer.setPixelRatio(1);renderer.setSize(n,n,false)}}
function aim(e){const n=performance.now()/1000,dt=Math.max(.008,n-P.pt);P.speed+=((Math.hypot(e.clientX-P.px,e.clientY-P.py)/dt)-P.speed)*.3;P.px=e.clientX;P.py=e.clientY;P.pt=n;
  const q=docked?Math.max(R,150):R,dx=(e.clientX-cx)/q,dy=(cy-e.clientY)/q;P.dist=Math.hypot(e.clientX-cx,e.clientY-cy)/R;P.tx=clamp(dx/2.2,-1,1);P.ty=clamp(dy/2.2,-1,1);P.near=clamp(1.6-P.dist,0,1);touche()}
addEventListener('pointermove',aim,{passive:true});addEventListener('pointerdown',aim,{passive:true});
addEventListener('scroll',()=>{touche();place();if(!RM&&k<=.9&&Math.random()<.04)sqv+=.6},{passive:true});
['keydown','input'].forEach(x=>addEventListener(x,touche,{passive:true}));
new ResizeObserver(()=>{mesure();place();taille()}).observe(slot);addEventListener('resize',()=>{mesure();place();taille()});

/* ---------- on le touche ---------- */
const TAP=[];let tapT=0,beat=null;
function finBeat(){beat=null;say(TXT.bend,{force:true})}
function lance(){const o=TAP.map(x=>x-TAP[0]),gap=clamp(o[o.length-1]/(o.length-1),.12,1.2),t=T();beat={o,len:o[o.length-1]+gap,start:t+gap,end:t+gap+12,i:0,c:0};TAP.length=0;say(TXT.beat,{force:true})}
toc.addEventListener('click',()=>{const t=T();bored=0;clics++;if(!son&&!vu.muet){vu.muet=1;setSon(true)}
  if(mode==='sleep'){mode='track';angryEnd=t+2.5;sqv+=2.5;play('growl',.7);say(pick(TXT.back),{force:true});ouvrir();return}
  if(beat){finBeat();return}
  if(clics>1&&P.dist<.24&&!docked&&!TAP.length&&t>flinchCool){mode='flinch';modeEnd=t+.7;flinchCool=t+2;sqv-=2.5;play('shot',.75);say(pick(TXT.poke),{force:true});return}
  if(TAP.length&&t-TAP[TAP.length-1]>1.4)TAP.length=0;TAP.push(t);sqv+=1.9;hit(TAP.length-1);if(!AC||AC.currentTime<.6)setTimeout(()=>play('kiss',.7),450);
  if(TAP.length===1){blinkEnd=t+.2;smileEnd=t+.8;if(clics===1)say(TXT.want,{force:true});else if(clics%2)say(pick(TXT.more),{force:true})}else if(TAP.length===3)angryEnd=t+1.2;
  clearTimeout(tapT);if(TAP.length>=4)tapT=setTimeout(lance,1100);
  if(docked&&TAP.length===1)parle.hidden?ouvrir():fermer()});
function ouvrir(){if(!docked)return;parle.hidden=false;toc.setAttribute('aria-expanded','true')}
function fermer(){parle.hidden=true;toc.setAttribute('aria-expanded','false')}
$('ferme').addEventListener('click',()=>{fermer();toc.focus()});addEventListener('keydown',e=>{if(e.key==='Escape'&&!parle.hidden){fermer();toc.focus()}});
document.querySelectorAll('form[data-ask]').forEach(f=>f.addEventListener('submit',e=>{e.preventDefault();const i=f.querySelector('input'),q=i.value.trim();if(!q)return;i.value='';bored=0;if(!son&&!vu.muet){vu.muet=1;setSon(true)}repondre(q)}));
document.querySelectorAll('[data-dis]').forEach(b=>b.addEventListener('click',()=>{bored=0;repondre(b.dataset.dis)}));

/* ---------- il commente ce qui passe ---------- */
let der=-9,att=0;document.addEventListener('ecran',e=>{clearTimeout(att);const n=e.detail,x=n==='fin'?TXT.end:TXT.see[n];if(!x||vu[n])return;att=setTimeout(()=>{if(!docked||busy||T()-der<6||!parle.hidden||document.querySelector('dialog[open]'))return;vu[n]=1;der=T();say(x);play('joy',.35)},1300)});
let parti=0;document.addEventListener('visibilitychange',()=>{if(document.hidden)parti=Date.now();else if(parti&&Date.now()-parti>5000&&!vu.tab){vu.tab=1;setTimeout(()=>say(pick(TXT.tab),{force:true}),500)}});

/* ---------- boucle ---------- */
let prev=0,fr=0,vivant=false;
function frame(){requestAnimationFrame(frame);if(document.hidden||cache)return;if(docked&&++fr%2)return;if(FIXE)place();
  const t=T(),dt=Math.min(.05,t-prev);prev=t;const idle=t-P.last;P.speed*=Math.pow(.02,dt);if(busy&&!bored)P.last=Math.max(P.last,t-1);
  const ecrit=/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName||'');if(ecrit||document.querySelector('dialog[open]')||!parle.hidden)P.last=Math.max(P.last,t-3);
  let tx=P.tx,ty=P.ty,ou=1+P.near*.1,ol=1,br=P.near*.25,sm=0,pu=.125-.035*P.near,z=0;
  if(mode==='track'){
    if(P.speed>3200)dizzy+=dt;else dizzy=Math.max(0,dizzy-dt*.5);if(dizzy>.8){mode='dizzy';modeEnd=t+1.5;dizzy=0;play('gag',.5)}
    if(!docked&&P.dist<.26&&idle<.3&&t>flinchCool){mode='flinch';play('gag',.7);modeEnd=t+.6;flinchCool=t+6;sqv-=1.5;if(Math.random()<.5)say(pick(TXT.poke))}
    if(idle<.3){if(bored>=2&&!busy)say(pick(TXT.soft));bored=0}
    else if(!busy&&!RM){ // il s’ennuie : 11 s, 22 s, 36 s, puis il dort
      if(idle>11&&bored<1){bored=1;say(pick(TXT.bored));play('joy',.4)}
      else if(idle>22&&bored<2){bored=2;say(pick(TXT.imp));sqv+=1.6;play('gasp',.4)}
      else if(idle>36&&bored<3){bored=3;say(pick(TXT.angry));play('growl',.55);sqv+=2.4}
      else if(idle>50&&bored<4){bored=4;say(TXT.sleep)}else if(idle>56&&bored>3)mode='sleep'}
    if(bored===1){ou=.62;br=-.2;tx=Math.sin(t*.5)*.7;ty=.35}
    if(bored===2){ou=.8;br=-.6;tx=Math.sin(t*1.3)>.6?.8:P.tx;if(Math.sin(t*9)>.97)sqv+=.5}
    if(bored>=3){ou=.66;ol=.6;br=-1.2;S.browSide=0;pu=.085}
    if(!bored&&idle>4&&t>nextThink&&!busy){thinkEnd=t+rnd(1.2,2);side=Math.random()<.5?-1:1;nextThink=t+rnd(9,16);play('think',.25)}
    if(ecrit){tx=FIXE?0:docked?-.7:-.75;ty=FIXE?-.8:docked?.35:-.1}
  }
  if(mode==='sleep'){tx=.1;ty=-.6;ou=ol=0;br=-.6;if(t>nextBreath){play('breath',.3);nextBreath=t+3.2}if(idle<.2){mode='track';angryEnd=t+2.4;sqv+=2.5;play('growl',.6);bored=0;say(pick(TXT.back),{force:true})}}
  if(mode==='dizzy'){tx=Math.cos(t*15)*.7;ty=Math.sin(t*15)*.6;ou=.75;br=.6;if(t>modeEnd)mode='track'}
  if(mode==='flinch'){ou=ol=0;sm=.9;br=-1;z=-.35;if(t>modeEnd)mode='track'}
  if(t<thinkEnd){tx=side*.6;ty=.8;ou=.82;br=1;S.browSide=side;pu=.16}
  if(t<angryEnd){ou=.6;ol=.55;br=-1.3;S.browSide=0;pu=.08}
  if(beat){if(t>beat.end)finBeat();else{let g=0;while(g++<8&&t>=beat.start+beat.c*beat.len+beat.o[beat.i]){hit(beat.i);sqv+=1.7;S.browSide=beat.i%2?1:-1;if(++beat.i>=beat.o.length){beat.i=0;beat.c++}}
    tx=Math.sin((t-beat.start)/beat.len*Math.PI*2)*.55;ty=.12;sm=1;ol=.6;br=.9;P.last=t}}
  if(t<smileEnd){sm=1;ol=.55;br=.4}
  if(t>nextBlink&&mode!=='flinch'){blinkEnd=t+.11;if(mode!=='sleep'&&Math.random()<.35)play('blink',.14);nextBlink=t+rnd(1.8,5.5)}if(t<blinkEnd)ou=ol=0;
  if(!vivant){ou=ol=0}
  if(t>nextJ){jx=rnd(-.018,.018);jy=rnd(-.014,.014);nextJ=t+rnd(.25,1.1)}
  gz.vx+=((tx+jx-gz.x)*190-gz.vx*20)*dt;gz.vy+=((ty+jy-gz.y)*190-gz.vy*20)*dt;gz.x+=gz.vx*dt;gz.y+=gz.vy*dt;S.yaw=gz.x*.6;S.pitch=gz.y*.33;
  S.ou+=(ou-S.ou)*Math.min(1,dt*(ou<S.ou?38:13));S.ol+=(ol-S.ol)*Math.min(1,dt*(ol<S.ol?30:12));S.smile+=(sm-S.smile)*Math.min(1,dt*9);S.brow+=(br-S.brow)*Math.min(1,dt*7);if(mode==='track')S.browSide+=(gz.x-S.browSide)*Math.min(1,dt*3);
  pup+=(pu+Math.sin(t*2.3)*.004-pup)*Math.min(1,dt*5);bz+=(z-bz)*Math.min(1,dt*14);
  sqv+=(-sq*120-sqv*9)*dt;sq+=sqv*dt;const b=Math.sin(t*1.5)*.006;body.scale.set(1+sq*.05+b,1-sq*.09-b*.6,1+sq*.05+b);
  body.position.set(bored>=3&&mode==='track'?Math.sin(t*47)*.012:0,RM?0:Math.sin(t*.9)*.025,bz);body.rotation.set(-.07-S.pitch*.22,S.yaw*.3,Math.sin(t*.6)*.02+gz.x*-.03);
  key.target.position.copy(body.position);eye.rotation.set(-S.pitch,S.yaw,0);G.set(Math.sin(S.yaw)*Math.cos(S.pitch),Math.sin(S.pitch),Math.cos(S.yaw)*Math.cos(S.pitch));pupil.scale.setScalar(pup);
  updateLids();edgesAt(-WID*.9,E1);const la=E1.L+.012;car.position.set(Math.cos(la)*Math.sin(-WID*.9)*.945,Math.sin(la)*.945,Math.cos(la)*Math.cos(-WID*.9)*.945);
  renderer.render(scene,cam);
  if(pret&&!vivant&&t>.4){vivant=true;document.body.classList.add('vivant');P.last=t;sqv+=2;setTimeout(()=>{if(!busy)say(matchMedia('(hover:none)').matches?TXT.helloM:TXT.hello)},900)}}
mesure();place();taille();frame();

/* ---------- pour la page ---------- */
window.OEIL={say,play,hit,repondre,cacher:v=>{cache=v;boule.style.opacity=v?0:'';dit.style.visibility=v?'hidden':''},son:()=>son,etat:()=>({docked,bored,mode,son,busy,clics})};
