"""Construit la page des projets en français et en anglais.
   python3 projets/_source/build.py            -> projets/index.html et projets/en/index.html
   python3 projets/_source/build.py <dossier>  -> <dossier>/fr et <dossier>/en, pages autonomes (aperçu Claude)"""
import json,sys,os,shutil,html
H=os.path.dirname(os.path.abspath(__file__));P=os.path.dirname(H)
MAIL='sam@studiovisions.io'
FR=dict(lang='fr',title='Studio Visions, les projets',ogd='Un robot de bureau, une marque de vêtements, un film, un jeu.',
search="Page vitrine des projets de Studio Visions : New Toys Robotics sur invitation, Night Watch Forces, Bastard Club, Pretoria V bientôt, un jeu de Noël et le cockpit. Une boule jaune avec un œil en 3D suit le visiteur, répond aux questions et s’ennuie. On choisit un projet, on répond à trois questions et le message est prêt à envoyer. Noir et blanc, un projet par écran, compas de cockpit, logos en métal, vidéos. Portfolio, page de contact.",
nav1='Projets',nav2='Ta demande',sonOn='Son activé',sonOff='Son',h1='On imagine des mondes,|et on les construit.',
intro='Un robot de bureau, une marque de vêtements, un film, un jeu. Voici les projets du studio. Le prochain peut être le tien.',
veux='Bon. Qu’est-ce que tu veux ?',askPh='Pose-moi une question',askOk='OK',voir='Entrer',tocLab='Parler à l’Œil',fermer='Fermer',
puces=[('Vous faites quoi ?','vous faites quoi'),('Ça coûte combien ?','combien'),('Et New Toys One ?','new toys'),('Pretoria V, c’est quand ?','pretoria')],
h2='Les projets',sousH2='Ouvre celui qui t’intrigue, ou parle-nous en directement.',
ntrAlt='Robot de bureau à pattes articulées, posé à côté d’une tasse',ntrSous='Objets et interfaces',ntrTxt='Notre première créature s’appelle The New Toys One.|Elle se visite sur invitation.',ntrBtn='Demander un accès prioritaire',
nwfAlt='Logo Night Watch Forces en métal',nwfSous='Recherche et développement',nwfTxt='Un film plein écran, un serment,|un univers dans lequel on s’enrôle.',nwfBtn='Entrer',
bcAlt='Homme chauve aux oreilles pointues, visière sur les yeux, en bomber Bastard Club',bcSous='Éditions limitées',bcTxt='Des pièces numérotées une par une.|T’inquiète pas, on sera prêt quand on sera prêt.',bcBtn='Voir le Club',
plans='Cinq plans du film',pvA=['Un être couché sur un scarabée géant, sous un rai de lumière','La Terre vue de l’espace, un continent en rouge','Une silhouette assise sur une araignée mécanique','Un trône entre deux cornes, une colonne de lumière','Visage pâle aux grandes oreilles'],
pvSous='Open soon',pvTxt='Dans 40 000 ans, plus personne ne sait ce qui s’est passé sur Terre.|Quelqu’un nous envoie des messages.',
pvYt='Voir sur YouTube',pvMail='Écrire un mail',jeuImg='jeu.jpg',jeuL='',jeuAlt='Un renne musclé en veste rouge, prêt à frapper',jeuSous='Jeu de Noël',jeuTxt='Un jeu de combat signé par le studio,|sur téléphone et sur ordinateur.',jeuBtn='Jouer',
ck='Le Cockpit',ckAlt='Le blason S de Studio Visions en métal, qui tourne sur lui-même',ckSous='Poste de pilotage',ckTxt='Tu prends les commandes|et tu navigues entre nos univers.',ckBtn='Entrer',ckFin='Le cockpit est là. Entre.',parler='En parler',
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
veux='So. What do you want?',askPh='Ask me a question',askOk='OK',voir='Enter',tocLab='Talk to the Eye',fermer='Close',
puces=[('What do you do?','what do you do'),('How much is it?','how much'),('And New Toys One?','new toys'),('Pretoria V, when?','pretoria')],
h2='The projects',sousH2='Open the one that intrigues you, or talk to us about it.',
ntrAlt='Desk robot with jointed legs, standing next to a mug',ntrSous='Objects and interfaces',ntrTxt='Our first creature is called The New Toys One.|It is shown by invitation.',ntrBtn='Request priority access',
nwfAlt='Night Watch Forces logo in metal',nwfSous='Research and development',nwfTxt='A full-screen film, an oath,|a world you enlist in.',nwfBtn='Enter',
bcAlt='Bald man with pointed ears and a visor over his eyes, in a Bastard Club bomber',bcSous='Limited editions',bcTxt='Pieces numbered one by one.|Don’t worry, we’ll be ready when we’re ready.',bcBtn='See the Club',
plans='Five shots from the film',pvA=['A being lying on a giant beetle under a shaft of light','Earth seen from space, one continent in red','A figure sitting on a mechanical spider','A throne between two horns, a column of light','Pale face with large ears'],
pvSous='Open soon',pvTxt='In 40,000 years, nobody knows what happened on Earth any more.|Someone is sending us messages.',
pvYt='Watch on YouTube',pvMail='Send an email',jeuImg='jeu-en.jpg',jeuL='en/',jeuAlt='A muscular reindeer in a red jacket, ready to punch',jeuSous='Christmas game',jeuTxt='A fighting game made by the studio,|on phone and on computer.',jeuBtn='Play',
ck='The Cockpit',ckAlt='The Studio Visions S crest in metal, spinning',ckSous='Control room',ckTxt='You take the controls|and fly between our worlds.',ckBtn='Enter',ckFin='The cockpit is here. Come in.',parler='Talk about it',
labo='In the lab',qH='Three questions,|then we talk',qP='Answer, and your message writes itself. All you do is send it.',
f1='Which project brings you here?',f2='What do you want?',f3='And when do you need it?',f4='Anything to add?',f4ph='Your idea in two sentences',
msgT='Your message',ouvreMail='Open in my email',copie='Copy the message',rien='Nothing is sent by itself. You send it, to',
aH='The New Toys One|is shown by invitation',aP='New Toys Robotics imagines next-generation objects and interfaces for people who create.|The New Toys One is a mechanical creature for your desk.|It is still in development, so we always know who is looking at it.',
steps=['You request access, here.','You sign a non-disclosure agreement (NDA) with Sam.','We send you your personal link.'],
aNom='Your name',aSoc='Your company (optional)',aMail='Your email',aPq='Why you want to see it (optional)',aNda='I agree to sign the NDA before I receive my link.',aGo='Request priority access',aRien='Your request opens in your email and you send it, to',passer='Skip',
L=[['Ghostview','A Mac app that sorts your images and videos by content and colour, without sending anything online.'],['Singularity','Images turned into particles around a black hole.'],['Night Watch Pro','A secure portal, with an assistant named Alabama.'],['FIXE','A local mutual-aid app, with three levels of help.']],
Q1=['Create','Automate','Be guided'],Q2=[['Create what?',['A brand identity','A website','A film or images','Something else']],['Automate what?',['An AI agent','Repetitive tasks','My content','Not sure yet']],['Guided how?',['Training','Ongoing support','Just an opinion']]],Q3=['Yesterday','This month','Someday'],N0='A new project',
M=dict(parler='Talk about it',bonjour='Hi Sam,',projet='Project',veux='What I want',quand='When',fin='Talk soon',objet='Studio Visions request',copie='Copy the message',copieOk='Message copied',copieNon='Text selected, copy it',a='To',fermer='Close',eNom='I’m missing your name.',eMail='That email address looks wrong.',eNda='No agreement on the NDA, no link.',acces='I would like priority access to The New Toys One.',nom='Name',soc='Company',mail='Email',nda='I agree to sign a non-disclosure agreement before I receive my personal link.',objetAcces='Priority access to The New Toys One'))
# Les césures. Un titre ne se coupe qu'au « | », là où le sens respire. Un mot d'une ou deux lettres ne finit
# jamais une ligne, la ponctuation double ne commence jamais une ligne, un nom propre et un nombre ne se coupent pas.
import re
NOMS=('The New Toys One','New Toys One','New Toys Robotics','Night Watch Forces','Bastard Club','Pretoria V','Steel Vision Fight','Studio Visions','Le Cockpit','The Cockpit')
def typo(x,l):
    if isinstance(x,(list,tuple)):return type(x)(typo(y,l) for y in x)
    if isinstance(x,dict):return {k:typo(y,l) for k,y in x.items()}
    if not isinstance(x,str):return x
    if l=='fr':x=re.sub(r' ([?!;»])','\u202f\\1',x);x=x.replace(' :','\u00a0:').replace('« ','«\u202f')
    x=re.sub(r'(\d) (?=\d|ans)','\\1\u00a0',x)
    for n in NOMS:x=x.replace(n,n.replace(' ','\u00a0'))
    return re.sub(r"(?<![\w’])(\w{1,2}) (?=\w)",'\\1\u00a0',x)
def coupe(t):return ' '.join(f'<span class="l">{p}</span>' for p in t.split('|')) if '|' in t else t
def page(d,base,site,ext,autre,og):
    e=lambda t:html.escape(t,quote=True)
    brut={k:d[k] for k in('lang','jeuL','jeuImg','search','title','ogd')};d={**typo(d,d['lang']),**brut,'puces':[(typo(t,d['lang']),q) for t,q in d['puces']],'M':d['M'],'ck':d['ck']}
    v={k:coupe(e(x)) for k,x in d.items() if isinstance(x,str)}
    v.update(base=base,site=site,ext=ext,autre=autre,
     puces=''.join(f'<button class="b" type="button" data-dis="{e(q)}">{e(t)}</button>' for t,q in d['puces']),
     aSteps=''.join(f'<li>{e(x)}</li>' for x in d['steps']),
     caps=''.join(f'<a href="#s-{i}">{e(n)}</a>' for i,n in (('newtoys','New Toys Robotics'),('nwf','Night Watch Forces'),('bastard','Bastard Club'),('pretoria','Pretoria V'),('jeu','Steel Vision Fight'),('cockpit',d['ck']))),
     json=json.dumps(dict(lang=d['lang'],Q1=d['Q1'],Q2=d['Q2'],Q3=d['Q3'],M=d['M'],N=[d['N0'],'New Toys Robotics','Night Watch Forces','Bastard Club','Pretoria V','Steel Vision Fight',d['ck']]),ensure_ascii=False).replace('</','<\\/'),
     og=(f'<meta property="og:type" content="website"><meta property="og:title" content="{e(d["title"])}"><meta property="og:description" content="{e(d["ogd"])}"><meta property="og:url" content="https://studiovisions.io/projets/{"en/" if d["lang"]=="en" else ""}"><meta property="og:image" content="https://studiovisions.io/projets/images/partage.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">' if og else ''))
    t=open(H+'/gabarit.html',encoding='utf8').read()
    for k,x in v.items(): t=t.replace('{{'+k+'}}',x)
    assert '{{' not in t,t[t.index('{{'):][:40]
    return t
def w(p,t): os.makedirs(os.path.dirname(p),exist_ok=True);open(p,'w',encoding='utf8').write(t)
if len(sys.argv)<2:
    w(P+'/index.html',page(FR,'','../','','<a href="en/" hreflang="en" lang="en">English</a>',True))
    w(P+'/en/index.html',page(EN,'../','../../','','<a href="../" hreflang="fr" lang="fr">Français</a>',True))
else:
    X=' target="_blank" rel="noopener"';S='https://studiovisions.io/'
    for d,o,l,n in((FR,'fr','projets/en/','English'),(EN,'en','projets/','Français')):
        D=sys.argv[1]+'/'+o;shutil.rmtree(D,ignore_errors=True)
        for f in('images','media','snd','fonts'):shutil.copytree(P+'/'+f,D+'/'+f)
        for f in('page.css','page.js','oeil.js'):shutil.copy(P+'/'+f,D)
        for f in('partage.jpg','bastard.webp'):
            if os.path.exists(D+'/images/'+f):os.remove(D+'/images/'+f)
        w(D+'/index.html',page(d,'',S,X,f'<a href="{S+l}"{X}>{n}</a>',False))
print('ok')
