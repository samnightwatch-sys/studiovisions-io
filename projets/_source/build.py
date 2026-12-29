"""Construit la page des projets en français, néerlandais, anglais, espagnol et japonais.
   python3 projets/_source/build.py            -> projets/index.html, projets/nl, projets/en, projets/es, projets/ja
   python3 projets/_source/build.py <dossier>  -> <dossier>/fr, nl, en, es, pages autonomes (aperçu Claude)"""
import json,sys,os,shutil,html
H=os.path.dirname(os.path.abspath(__file__));P=os.path.dirname(H)
MAIL='sam@studiovisions.io'
FR=dict(lang='fr',title='Studio Visions, les projets',ogd='Un robot de bureau, une marque de vêtements, un film, un jeu.',
search="Page vitrine des projets de Studio Visions : New Toys Robotics sur invitation, Night Watch Forces, Bastard Club, Pretoria V bientôt, un jeu de Noël et le cockpit. Une boule jaune avec un œil en 3D suit le visiteur, répond aux questions et s’ennuie. On choisit un projet, on répond à trois questions et le message est prêt à envoyer. Noir et blanc, un projet par écran, compas de cockpit, logos en métal, vidéos. Portfolio, page de contact.",
nav1='Projets',nav2='Ta demande',sonOn='Son activé',sonOff='Son',h1='On imagine des mondes,|et on les construit.',
intro='Un robot de bureau, une marque de vêtements, un film, un jeu. Voici les projets du studio. Le prochain peut être le tien.',
veux='Bon. Qu’est-ce que tu veux ?',askPh='Pose-moi une question',askOk='OK',voir='Voir les projets',tocLab='Parler à l’Œil',fermer='Fermer',
puces=[('Vous faites quoi ?','vous faites quoi'),('Ça coûte combien ?','combien'),('Et New Toys One ?','new toys'),('Pretoria V, c’est quand ?','pretoria')],
h2='Les projets',sousH2='Ouvre celui qui t’intrigue, ou parle-nous en directement.',
ntrAlt='Robot de bureau à pattes articulées, posé à côté d’une tasse',ntrSous='Objets et interfaces',ntrTxt='Notre première créature s’appelle The New Toys One.|Elle se visite sur invitation.',ntrBtn='Demander un accès prioritaire',
nwfAlt='Logo Night Watch Forces en métal',nwfSous='Recherche et développement',nwfTxt='Un film plein écran, un serment,|un univers dans lequel on s’enrôle.',nwfBtn='Entrer',
bcAlt='Homme chauve aux oreilles pointues, visière sur les yeux, en bomber Bastard Club',bcSous='Éditions limitées',bcTxt='Des pièces numérotées une par une.|T’inquiète pas, on sera prêt quand on sera prêt.',bcBtn='Voir le Club',
plans='Cinq plans du film',pvA=['Un être couché sur un scarabée géant, sous un rai de lumière','La Terre vue de l’espace, un continent en rouge','Une silhouette assise sur une araignée mécanique','Un trône entre deux cornes, une colonne de lumière','Visage pâle aux grandes oreilles'],
pvSous='Open soon',pvTxt='Dans 40 000 ans, plus personne ne sait ce qui s’est passé sur Terre.|Quelqu’un nous envoie des messages.',
pvYt='Voir sur YouTube',pvMail='Écrire un mail',jeuImg='jeu.jpg',jeuL='',jeuAlt='Un renne musclé en veste rouge, prêt à frapper',jeuSous='Jeu de Noël',jeuTxt='Un jeu de combat signé par le studio,|sur téléphone et sur ordinateur.',jeuBtn='Jouer',
ck='Studio Visions',ckAlt='Le blason S de Studio Visions en métal, qui tourne sur lui-même',ckSous='Le Cockpit',ckTxt='Tu prends les commandes|et tu navigues entre nos univers.',ckBtn='Entrer dans le cockpit',ckFin='Le cockpit est là. Entre.',parler='En parler',
labo='Au laboratoire',qH='Trois questions,|et on se parle',qP='Réponds, ton message s’écrit tout seul. Il ne reste qu’à l’envoyer.',
f1='Quel projet t’amène ?',f2='Qu’est-ce que tu veux ?',f3='Et c’est pour quand ?',f4='Un mot de plus ?',f4ph='Ton idée en deux phrases',
msgT='Ton message',ouvreMail='Ouvrir dans mon mail',copie='Copier le message',rien='Rien ne part tout seul : c’est toi qui envoies, à',
aH='The New Toys One|se visite sur invitation',aP='New Toys Robotics imagine des objets et des interfaces nouvelle génération pour ceux qui créent.|The New Toys One est une créature mécanique pour ton bureau.|Elle est en développement, alors on sait toujours qui la regarde.',
steps=['Tu demandes l’accès, ici.','Tu signes un accord de confidentialité (NDA) avec Sam.','On t’envoie ton lien personnel.'],
aNom='Ton nom',aSoc='Ta société (facultatif)',aMail='Ton mail',aPq='Pourquoi tu veux la voir (facultatif)',aNda='Je suis d’accord de signer le NDA avant de recevoir mon lien.',aGo='Demander un accès prioritaire',aRien='Ta demande s’ouvre dans ton mail, c’est toi qui l’envoies, à',passer='Passer',
L=[['Ghostview','Une app Mac qui range tes images et vidéos par contenu et par couleur, sans rien envoyer sur internet.'],['Singularité','Des visuels transformés en particules autour d’un trou noir.'],['Night Watch Pro','Un portail sécurisé, avec une assistante nommée Alabama.'],['FIXE','Une app d’entraide locale, avec trois niveaux d’aide.']],
Q1=['Créer','Automatiser','Être guidé'],Q2=[['Créer quoi ?',['Une identité','Un site','Un film ou des images','Autre chose']],['Automatiser quoi ?',['Un agent IA','Des tâches répétitives','Mon contenu','Je sais pas encore']],['Guidé comment ?',['Une formation','Un accompagnement','Juste un avis']]],Q3=['Hier','Ce mois-ci','Un jour'],N0='Un nouveau projet',
M=dict(parler='En parler',bonjour='Bonjour Sam,',projet='Projet',veux='Je veux',quand='Pour quand',fin='À bientôt',objet='Demande Studio Visions',copie='Copier le message',copieOk='Message copié',copieNon='Texte sélectionné, copie-le',a='À',fermer='Fermer',eNom='Il me manque ton nom.',eMail='Cette adresse mail a l’air fausse.',eNda='Sans accord sur le NDA, pas de lien.',acces='Je demande un accès prioritaire à The New Toys One.',nom='Nom',soc='Société',mail='Mail',nda='Je suis d’accord de signer un accord de confidentialité avant de recevoir mon lien personnel.',objetAcces='Accès prioritaire à The New Toys One'))
EN=dict(lang='en',title='Studio Visions projects',ogd='A desk robot, a clothing brand, a film, a game.',
search='Showcase of Studio Visions projects: New Toys Robotics by invitation, Night Watch Forces, Bastard Club, Pretoria V soon, a Christmas game and the cockpit. A yellow ball with a 3D eye follows visitors, answers questions and gets bored. Pick a project, answer three questions and the message is ready to send. Black and white, one project per screen, cockpit compass, metal logos, videos. Portfolio, contact page.',
nav1='Projects',nav2='Your request',sonOn='Sound on',sonOff='Sound',h1='We imagine worlds,|then we build them.',
intro='A desk robot, a clothing brand, a film, a game. These are the studio’s projects. The next one could be yours.',
veux='So. What do you want?',askPh='Ask me a question',askOk='OK',voir='See the projects',tocLab='Talk to the Eye',fermer='Close',
puces=[('What do you do?','what do you do'),('How much is it?','how much'),('And New Toys One?','new toys'),('Pretoria V, when?','pretoria')],
h2='The projects',sousH2='Open the one that intrigues you, or talk to us about it.',
ntrAlt='Desk robot with jointed legs, standing next to a mug',ntrSous='Objects and interfaces',ntrTxt='Our first creature is called The New Toys One.|It is shown by invitation.',ntrBtn='Request priority access',
nwfAlt='Night Watch Forces logo in metal',nwfSous='Research and development',nwfTxt='A full-screen film, an oath,|a world you enlist in.',nwfBtn='Enter',
bcAlt='Bald man with pointed ears and a visor over his eyes, in a Bastard Club bomber',bcSous='Limited editions',bcTxt='Pieces numbered one by one.|Don’t worry, we’ll be ready when we’re ready.',bcBtn='See the Club',
plans='Five shots from the film',pvA=['A being lying on a giant beetle under a shaft of light','Earth seen from space, one continent in red','A figure sitting on a mechanical spider','A throne between two horns, a column of light','Pale face with large ears'],
pvSous='Open soon',pvTxt='In 40,000 years, nobody knows what happened on Earth any more.|Someone is sending us messages.',
pvYt='Watch on YouTube',pvMail='Send an email',jeuImg='jeu-en.jpg',jeuL='en/',jeuAlt='A muscular reindeer in a red jacket, ready to punch',jeuSous='Christmas game',jeuTxt='A fighting game made by the studio,|on phone and on computer.',jeuBtn='Play',
ck='Studio Visions',ckAlt='The Studio Visions S crest in metal, spinning',ckSous='The Cockpit',ckTxt='You take the controls|and fly between our worlds.',ckBtn='Enter the cockpit',ckFin='The cockpit is here. Come in.',parler='Talk about it',
labo='In the lab',qH='Three questions,|then we talk',qP='Answer, and your message writes itself. All you do is send it.',
f1='Which project brings you here?',f2='What do you want?',f3='And when do you need it?',f4='Anything to add?',f4ph='Your idea in two sentences',
msgT='Your message',ouvreMail='Open in my email',copie='Copy the message',rien='Nothing is sent by itself. You send it, to',
aH='The New Toys One|is shown by invitation',aP='New Toys Robotics imagines next-generation objects and interfaces for people who create.|The New Toys One is a mechanical creature for your desk.|It is still in development, so we always know who is looking at it.',
steps=['You request access, here.','You sign a non-disclosure agreement (NDA) with Sam.','We send you your personal link.'],
aNom='Your name',aSoc='Your company (optional)',aMail='Your email',aPq='Why you want to see it (optional)',aNda='I agree to sign the NDA before I receive my link.',aGo='Request priority access',aRien='Your request opens in your email and you send it, to',passer='Skip',
L=[['Ghostview','A Mac app that sorts your images and videos by content and colour, without sending anything online.'],['Singularity','Images turned into particles around a black hole.'],['Night Watch Pro','A secure portal, with an assistant named Alabama.'],['FIXE','A local mutual-aid app, with three levels of help.']],
Q1=['Create','Automate','Be guided'],Q2=[['Create what?',['A brand identity','A website','A film or images','Something else']],['Automate what?',['An AI agent','Repetitive tasks','My content','Not sure yet']],['Guided how?',['Training','Ongoing support','Just an opinion']]],Q3=['Yesterday','This month','Someday'],N0='A new project',
M=dict(parler='Talk about it',bonjour='Hi Sam,',projet='Project',veux='What I want',quand='When',fin='Talk soon',objet='Studio Visions request',copie='Copy the message',copieOk='Message copied',copieNon='Text selected, copy it',a='To',fermer='Close',eNom='I’m missing your name.',eMail='That email address looks wrong.',eNda='No agreement on the NDA, no link.',acces='I would like priority access to The New Toys One.',nom='Name',soc='Company',mail='Email',nda='I agree to sign a non-disclosure agreement before I receive my personal link.',objetAcces='Priority access to The New Toys One'))
NL=dict(lang='nl',title='Studio Visions, de projecten',ogd='Een bureaurobot, een kledingmerk, een film, een game.',
search='Overzicht van de projecten van Studio Visions: New Toys Robotics op uitnodiging, Night Watch Forces, Bastard Club, Pretoria V binnenkort, een kerstgame en de cockpit. Portfolio, contactpagina.',
nav1='Projecten',nav2='Je vraag',sonOn='Geluid aan',sonOff='Geluid',h1='We verzinnen werelden,|en we bouwen ze.',
intro='',veux='',askPh='Stel me een vraag',askOk='OK',voir='Bekijk de projecten',tocLab='Praat met het Oog',fermer='Sluiten',
puces=[('Wat doen jullie?','wat doen jullie'),('Wat kost het?','hoeveel'),('En New Toys One?','new toys'),('Pretoria V, wanneer?','pretoria')],
h2='De projecten',sousH2='',
ntrAlt='Bureaurobot met gewrichten in de poten, naast een kop koffie',ntrSous='Objecten en interfaces',ntrTxt='Ons eerste wezen heet The New Toys One.|Je bezoekt het op uitnodiging.',ntrBtn='Vraag voorrang aan',
nwfAlt='Logo van Night Watch Forces in metaal',nwfSous='Onderzoek en ontwikkeling',nwfTxt='Een film op volledig scherm, een eed,|een wereld waarvoor je tekent.',nwfBtn='Binnen',
bcAlt='Kale man met puntige oren en een vizier voor de ogen, in een bomber van Bastard Club',bcSous='Beperkte oplage',bcTxt='Stuks, één voor één genummerd.|Geen zorgen, we zijn klaar als we klaar zijn.',bcBtn='Bekijk de Club',
plans='',pvA=[],pvSous='Binnenkort open',pvTxt='Over 40.000 jaar weet niemand nog wat er op aarde gebeurd is.|Iemand stuurt ons berichten.',
pvYt='Bekijk op YouTube',pvMail='Stuur een mail',jeuImg='jeu-en.jpg',jeuL='nl/',jeuAlt='Een gespierd rendier in een rode jas, klaar om te slaan',jeuSous='Kerstgame',jeuTxt='Een vechtgame van de studio,|op telefoon en computer.',jeuBtn='Spelen',
ck='Studio Visions',ckAlt='Het S-schild van Studio Visions in metaal, draaiend',ckSous='De Cockpit',ckTxt='Jij neemt het stuur over|en vliegt tussen onze werelden.',ckBtn='Naar de cockpit',ckFin='De cockpit staat klaar. Kom binnen.',parler='Praat erover',
labo='',qH='Drie vragen,|en we praten',qP='',
f1='Welk project brengt je hier?',f2='Wat wil je?',f3='En tegen wanneer?',f4='Nog iets toe te voegen?',f4ph='Je idee in twee zinnen',
msgT='Je bericht',ouvreMail='Open in mijn mail',copie='Kopieer het bericht',rien='Er vertrekt niets vanzelf: jij verstuurt het, naar',
aH='The New Toys One|bezoek je op uitnodiging',aP='New Toys Robotics bedenkt objecten en interfaces van de volgende generatie voor makers.|The New Toys One is een mechanisch wezen voor op je bureau.|Het is nog in ontwikkeling, dus we weten altijd wie ernaar kijkt.',
steps=['Je vraagt hier toegang aan.','Je tekent een geheimhoudingsovereenkomst (NDA) met Sam.','Wij sturen je je persoonlijke link.'],
aNom='Je naam',aSoc='Je bedrijf (optioneel)',aMail='Je mailadres',aPq='Waarom wil je het zien (optioneel)',aNda='Ik ga akkoord om de NDA te tekenen voor ik mijn link krijg.',aGo='Vraag voorrang aan',aRien='Je aanvraag opent in je mail en jij verstuurt ze, naar',passer='Overslaan',
L=[],Q1=['Maken','Automatiseren','Begeleid worden'],Q2=[['Wat maken?',['Een huisstijl','Een website','Een film of beelden','Iets anders']],['Wat automatiseren?',['Een AI-agent','Taken die terugkomen','Mijn content','Weet ik nog niet']],['Hoe begeleiden?',['Een opleiding','Vaste begeleiding','Gewoon een mening']]],Q3=['Gisteren','Deze maand','Ooit'],N0='Een nieuw project',
M=dict(parler='Praat erover',bonjour='Dag Sam,',projet='Project',veux='Ik wil',quand='Tegen wanneer',fin='Tot binnenkort',objet='Aanvraag Studio Visions',copie='Kopieer het bericht',copieOk='Bericht gekopieerd',copieNon='Tekst geselecteerd, kopieer hem',a='Aan',fermer='Sluiten',eNom='Ik mis je naam nog.',eMail='Dat mailadres lijkt niet te kloppen.',eNda='Geen akkoord over de NDA, geen link.',acces='Ik vraag voorrang aan voor The New Toys One.',nom='Naam',soc='Bedrijf',mail='Mail',nda='Ik ga akkoord om een geheimhoudingsovereenkomst te tekenen voor ik mijn persoonlijke link krijg.',objetAcces='Voorrang voor The New Toys One'))
ES=dict(lang='es',title='Studio Visions, los proyectos',ogd='Un robot de escritorio, una marca de ropa, una película, un juego.',
search='Escaparate de los proyectos de Studio Visions: New Toys Robotics con invitación, Night Watch Forces, Bastard Club, Pretoria V pronto, un juego de Navidad y la cabina. Portfolio, página de contacto.',
nav1='Proyectos',nav2='Tu petición',sonOn='Sonido activado',sonOff='Sonido',h1='Imaginamos mundos,|y los construimos.',
intro='',veux='',askPh='Hazme una pregunta',askOk='OK',voir='Ver los proyectos',tocLab='Hablar con el Ojo',fermer='Cerrar',
puces=[('¿Qué hacéis?','qué hacéis'),('¿Cuánto cuesta?','cuánto'),('¿Y New Toys One?','new toys'),('Pretoria V, ¿cuándo?','pretoria')],
h2='Los proyectos',sousH2='',
ntrAlt='Robot de escritorio con patas articuladas, junto a una taza',ntrSous='Objetos e interfaces',ntrTxt='Nuestra primera criatura se llama The New Toys One.|Se visita con invitación.',ntrBtn='Pedir acceso prioritario',
nwfAlt='Logo de Night Watch Forces en metal',nwfSous='Investigación y desarrollo',nwfTxt='Una película a pantalla completa, un juramento,|un universo en el que te alistas.',nwfBtn='Entrar',
bcAlt='Hombre calvo con orejas puntiagudas y visera sobre los ojos, con una bomber de Bastard Club',bcSous='Ediciones limitadas',bcTxt='Prendas numeradas una a una.|Tranquilo, estaremos listos cuando estemos listos.',bcBtn='Ver el Club',
plans='',pvA=[],pvSous='Abre pronto',pvTxt='Dentro de 40 000 años, ya nadie sabe qué pasó en la Tierra.|Alguien nos envía mensajes.',
pvYt='Ver en YouTube',pvMail='Escribir un mail',jeuImg='jeu-en.jpg',jeuL='es/',jeuAlt='Un reno musculoso con chaqueta roja, listo para pegar',jeuSous='Juego de Navidad',jeuTxt='Un juego de lucha creado por el estudio,|en el móvil y en el ordenador.',jeuBtn='Jugar',
ck='Studio Visions',ckAlt='El emblema S de Studio Visions en metal, girando',ckSous='La Cabina',ckTxt='Tú tomas los mandos|y navegas entre nuestros universos.',ckBtn='Entrar en la cabina',ckFin='La cabina está aquí. Entra.',parler='Hablar de ello',
labo='',qH='Tres preguntas,|y hablamos',qP='',
f1='¿Qué proyecto te trae?',f2='¿Qué quieres?',f3='¿Y para cuándo?',f4='¿Algo que añadir?',f4ph='Tu idea en dos frases',
msgT='Tu mensaje',ouvreMail='Abrir en mi correo',copie='Copiar el mensaje',rien='Nada sale solo: lo envías tú, a',
aH='The New Toys One|se visita con invitación',aP='New Toys Robotics imagina objetos e interfaces de nueva generación para quienes crean.|The New Toys One es una criatura mecánica para tu escritorio.|Está en desarrollo, así que siempre sabemos quién la mira.',
steps=['Pides el acceso, aquí.','Firmas un acuerdo de confidencialidad (NDA) con Sam.','Te enviamos tu enlace personal.'],
aNom='Tu nombre',aSoc='Tu empresa (opcional)',aMail='Tu correo',aPq='Por qué quieres verla (opcional)',aNda='Acepto firmar el NDA antes de recibir mi enlace.',aGo='Pedir acceso prioritario',aRien='Tu petición se abre en tu correo y la envías tú, a',passer='Saltar',
L=[],Q1=['Crear','Automatizar','Que me guíen'],Q2=[['¿Crear qué?',['Una identidad','Un sitio web','Una película o imágenes','Otra cosa']],['¿Automatizar qué?',['Un agente de IA','Tareas repetitivas','Mi contenido','Aún no lo sé']],['¿Guiarte cómo?',['Una formación','Un acompañamiento','Solo una opinión']]],Q3=['Ayer','Este mes','Algún día'],N0='Un proyecto nuevo',
M=dict(parler='Hablar de ello',bonjour='Hola Sam:',projet='Proyecto',veux='Quiero',quand='Para cuándo',fin='Hasta pronto',objet='Petición Studio Visions',copie='Copiar el mensaje',copieOk='Mensaje copiado',copieNon='Texto seleccionado, cópialo',a='Para',fermer='Cerrar',eNom='Me falta tu nombre.',eMail='Ese correo parece incorrecto.',eNda='Sin acuerdo sobre el NDA, no hay enlace.',acces='Pido acceso prioritario a The New Toys One.',nom='Nombre',soc='Empresa',mail='Correo',nda='Acepto firmar un acuerdo de confidencialidad antes de recibir mi enlace personal.',objetAcces='Acceso prioritario a The New Toys One'))
JA=dict(lang='ja',title='Studio Visions プロジェクト',ogd='デスクロボット、服のブランド、映画、ゲーム。',
search='Studio Visionsのプロジェクト一覧。招待制のNew Toys Robotics、Night Watch Forces、Bastard Club、近日公開のPretoria V、クリスマスのゲーム、コックピット。ポートフォリオ、お問い合わせ。',
nav1='プロジェクト',nav2='ご依頼',sonOn='音オン',sonOff='音',h1='世界を思い描き、|つくり上げる。',
intro='',veux='',askPh='質問をどうぞ',askOk='OK',voir='プロジェクトを見る',tocLab='「目」に話しかける',fermer='閉じる',
puces=[('何をする会社？','何をする'),('いくらかかる？','いくら'),('New Toys Oneとは？','new toys'),('Pretoria Vはいつ？','pretoria')],
h2='プロジェクト',sousH2='',
ntrAlt='マグカップの隣に立つ、関節のある脚を持つデスクロボット',ntrSous='オブジェクトとインターフェース',ntrTxt='最初の生きものの名は The New Toys One。|公開は招待制です。',ntrBtn='優先アクセスを申し込む',
nwfAlt='金属のNight Watch Forcesロゴ',nwfSous='研究と開発',nwfTxt='全画面の映像、誓い、|そして入隊できる世界。',nwfBtn='入る',
bcAlt='尖った耳にバイザー、Bastard Clubのボンバージャケットを着たスキンヘッドの男',bcSous='数量限定',bcTxt='一着ずつナンバー入り。|ご心配なく。準備ができたら、できたときです。',bcBtn='クラブを見る',
plans='',pvA=[],pvSous='近日公開',pvTxt='四万年後、地球で何が起きたのか、もう誰も知りません。|誰かが、私たちにメッセージを送っています。',
pvYt='YouTubeで見る',pvMail='メールを送る',jeuImg='jeu-en.jpg',jeuL='ja/',jeuAlt='赤いジャケットを着て、今にも殴りかかりそうな筋肉質のトナカイ',jeuSous='クリスマスのゲーム',jeuTxt='スタジオが作った格闘ゲーム。|スマートフォンでもパソコンでも。',jeuBtn='遊ぶ',
ck='Studio Visions',ckAlt='回転する、金属のStudio Visionsの紋章S',ckSous='コックピット',ckTxt='操縦桿を握って、|私たちの世界を飛び回る。',ckBtn='コックピットに入る',ckFin='コックピットはこちら。どうぞ。',parler='相談する',
labo='',qH='質問は三つ。|それから、話しましょう',qP='',
f1='どのプロジェクトについて？',f2='何をしたいですか？',f3='いつまでに？',f4='ほかに伝えたいことは？',f4ph='アイデアを二文で',
msgT='メッセージ',ouvreMail='メールで開く',copie='本文をコピー',rien='自動では送信されません。送信するのはあなたです。宛先：',
aH='The New Toys Oneは|招待制です',aP='New Toys Roboticsは、つくる人のために次世代のオブジェクトとインターフェースを考えています。|The New Toys Oneは、机の上で暮らす機械の生きものです。|まだ開発中のため、誰が見ているのかを常に把握しています。',
steps=['ここでアクセスを申し込む。','Samと秘密保持契約（NDA）を結ぶ。','あなた専用のリンクをお送りします。'],
aNom='お名前',aSoc='会社名（任意）',aMail='メールアドレス',aPq='見たい理由（任意）',aNda='リンクを受け取る前にNDAを結ぶことに同意します。',aGo='優先アクセスを申し込む',aRien='申し込みはメールで開きます。送信するのはあなたです。宛先：',passer='スキップ',
L=[],Q1=['つくる','自動化する','相談する'],Q2=[['何をつくりますか？',['ブランドデザイン','ウェブサイト','映像や画像','そのほか']],['何を自動化しますか？',['AIエージェント','繰り返し作業','コンテンツ制作','まだわからない']],['どのように？',['研修','継続的な伴走','意見だけ聞きたい']]],Q3=['すぐに','今月中','いつか'],N0='新しいプロジェクト',
M=dict(parler='相談する',bonjour='Samさん、こんにちは。',projet='プロジェクト',veux='希望',quand='時期',fin='よろしくお願いします。',objet='Studio Visionsへのご依頼',copie='本文をコピー',copieOk='コピーしました',copieNon='選択した文をコピーしてください',a='宛先',fermer='閉じる',eNom='お名前が入力されていません。',eMail='メールアドレスが正しくないようです。',eNda='NDAへの同意がないと、リンクをお送りできません。',acces='The New Toys Oneへの優先アクセスを申し込みます。',nom='名前',soc='会社名',mail='メール',nda='専用リンクを受け取る前に、秘密保持契約を結ぶことに同意します。',objetAcces='The New Toys One 優先アクセス'))
RESEAUX=(('Instagram','https://www.instagram.com/blacktintinworld/'),('Facebook','https://www.facebook.com/profile.php?id=61593044596356'),('LinkedIn','https://www.linkedin.com/in/sam-nightwatch-b7abb939b'),('YouTube','https://www.youtube.com/@NightwatchForces'))
LANGUES=(('fr','Français',FR,''),('nl','Nederlands',NL,'nl/'),('en','English',EN,'en/'),('es','Español',ES,'es/'),('ja','日本語',JA,'ja/'))
# Les césures. Un titre ne se coupe qu'au « | », là où le sens respire. Un mot d'une ou deux lettres ne finit
# jamais une ligne, la ponctuation double ne commence jamais une ligne, un nom propre et un nombre ne se coupent pas.
import re
NOMS=('The New Toys One','New Toys One','New Toys Robotics','Night Watch Forces','Bastard Club','Pretoria V','Steel Vision Fight','Studio Visions','Le Cockpit','The Cockpit','De Cockpit','La Cabina')
def typo(x,l):
    if isinstance(x,(list,tuple)):return type(x)(typo(y,l) for y in x)
    if isinstance(x,dict):return {k:typo(y,l) for k,y in x.items()}
    if not isinstance(x,str):return x
    if l=='fr':x=re.sub(r' ([?!;»])','\u202f\\1',x);x=x.replace(' :','\u00a0:').replace('« ','«\u202f')
    x=re.sub(r'(\d) (?=\d|ans)','\\1\u00a0',x)
    for n in NOMS:x=x.replace(n,n.replace(' ','\u00a0'))
    if l=='ja':return x
    return re.sub(r"(?<![\w’])(\w{1,2}) (?=\w)",'\\1\u00a0',x)
def coupe(t):return ('' if re.search('[ぁ-ヿ一-龯]',t) else ' ').join(f'<span class="l">{p}</span>' for p in t.split('|')) if '|' in t else t
def page(d,base,site,ext,autre,og):
    e=lambda t:html.escape(t,quote=True)
    brut={k:d[k] for k in('lang','jeuL','jeuImg','search','title','ogd')};d={**typo(d,d['lang']),**brut,'puces':[(typo(t,d['lang']),q) for t,q in d['puces']],'M':d['M'],'ck':d['ck']}
    v={k:coupe(e(x)) for k,x in d.items() if isinstance(x,str)}
    v.update(reseaux=''.join(f'<a href="{e(u)}" target="_blank" rel="noopener">{n}</a>' for n,u in RESEAUX),base=base,site=site,ext=ext,autre=autre,
     puces=''.join(f'<button class="b" type="button" data-dis="{e(q)}">{e(t)}</button>' for t,q in d['puces']),
     aSteps=''.join(f'<li>{e(x)}</li>' for x in d['steps']),
     caps=''.join(f'<a href="#s-{i}">{e(n)}</a>' for i,n in (('cockpit',d['ck']),('newtoys','New Toys Robotics'),('nwf','Night Watch Forces'),('bastard','Bastard Club'),('pretoria','Pretoria V'),('jeu','Steel Vision Fight'))),
     json=json.dumps(dict(lang=d['lang'],Q1=d['Q1'],Q2=d['Q2'],Q3=d['Q3'],M=d['M'],N=[d['N0'],d['ck'],'New Toys Robotics','Night Watch Forces','Bastard Club','Pretoria V','Steel Vision Fight']),ensure_ascii=False).replace('</','<\\/'),
     og=(f'<meta property="og:type" content="website"><meta property="og:title" content="{e(d["title"])}"><meta property="og:description" content="{e(d["ogd"])}"><meta property="og:url" content="https://studiovisions.io/projets/{dict((a,x) for a,_,_,x in LANGUES)[d["lang"]]}"><meta property="og:image" content="https://studiovisions.io/projets/images/partage.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">' if og else ''))
    v['garde']=f'<script src="{base}../js/garde.js?v=1"></script>\n' if og else ''
    t=open(H+'/gabarit.html',encoding='utf8').read()
    for k,x in v.items(): t=t.replace('{{'+k+'}}',x)
    assert '{{' not in t,t[t.index('{{'):][:40]
    return t
def w(p,t): os.makedirs(os.path.dirname(p),exist_ok=True);open(p,'w',encoding='utf8').write(t)
def langues(ici,adr,ext=''):
    return '<nav class="langues" aria-label="Langue, taal, language, idioma, 言語">'+''.join(f'<a href="{adr(x)}" hreflang="{a}" lang="{a}" aria-label="{n}"'+(' aria-current="true"' if a==ici else ext)+f'>{a.upper()}</a>' for a,n,_,x in LANGUES)+'</nav>'
if len(sys.argv)<2:
    for a,n,d,x in LANGUES:
        b='../' if x else ''
        w(P+'/'+x+'index.html',page(d,b,b+'../','',langues(a,lambda y:(b+y) or './'),True))
else:
    X=' target="_blank" rel="noopener"';S='https://studiovisions.io/'
    for a,n,d,x in LANGUES:
        D=sys.argv[1]+'/'+a;shutil.rmtree(D,ignore_errors=True)
        for f in('images','media','snd','fonts'):shutil.copytree(P+'/'+f,D+'/'+f)
        for f in('page.css','page.js','oeil.js'):shutil.copy(P+'/'+f,D)
        for f in('partage.jpg','bastard.webp'):
            if os.path.exists(D+'/images/'+f):os.remove(D+'/images/'+f)
        w(D+'/index.html',page(d,'',S,X,langues(a,lambda y:S+'projets/'+y,X),False))
print('ok')
