#!/usr/bin/env python3
"""Dossiers de Sam -> site. Chaque dossier de client devient un dossier d'Opérations, chaque dossier d'univers change les photos de sa page.
   python3 site.py                 prépare tout et met en ligne (sur le Mac de Sam)
   python3 site.py SOURCE DEST     prépare seulement (SOURCE = dossier SITE STUDIO VISIONS, DEST = dossier v2/perso)"""
import sys,os,re,json,subprocess,shutil,hashlib,unicodedata
IMG=('.jpg','.jpeg','.png','.webp','.heic','.tif','.tiff','.gif','.psd');SON=('.mp3','.m4a')
UNIVERS={'studio visions':'studio-visions','night watch forces':'night-watch-forces','bastard club':'bastard-club','pretoria v':'pretoria-v','new toys robotics':'new-toys-robotics','blacktintin world':'black-tintin-world'}
DEPOT='https://github.com/samnightwatch-sys/studiovisions-io.git'
nfc=lambda t:unicodedata.normalize('NFC',t)
def cle(t):t=unicodedata.normalize('NFD',t.lower().replace("’","'"));t=''.join(c for c in t if unicodedata.category(c)!='Mn');return re.sub(r'[^a-z0-9]+','-',t).strip('-')
sans_no=lambda t:re.sub(r'^\d+[\s._-]+(?=\S)','',nfc(t)).strip()
tri=lambda t:[int(x) if x.isdigit() else x.lower() for x in re.split(r'(\d+)',nfc(t))]
def dossiers(d):return sorted((x for x in os.listdir(d) if os.path.isdir(os.path.join(d,x)) and not x.startswith(('.','_'))),key=tri) if os.path.isdir(d) else []
def fichiers(d,ext):return sorted((x for x in os.listdir(d) if x.lower().endswith(ext) and not x.startswith('.')),key=tri) if os.path.isdir(d) else []
def convertir(src,dst):
    """une photo légère pour le site : 1800 px au plus, jpeg. Rend (largeur, hauteur)."""
    if shutil.which('sips'):
        subprocess.run(['sips','-s','format','jpeg','-s','formatOptions','80','-Z','1800',src,'--out',dst],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,check=True)
        o=subprocess.run(['sips','-g','pixelWidth','-g','pixelHeight',dst],capture_output=True,text=True).stdout;return [int(n) for n in re.findall(r'pixel\w+: (\d+)',o)]
    from PIL import Image,ImageOps
    im=ImageOps.exif_transpose(Image.open(src));p=im.info.get('icc_profile');im=im.convert('RGB');im.thumbnail((1800,1800));im.save(dst,quality=82,icc_profile=p);return im.size
def photos(src,dst,web,cache,neuf):
    out=[];os.makedirs(dst,exist_ok=True);garde=set()
    for f in fichiers(src,IMG):
        p=os.path.join(src,f);s=os.stat(p);k=hashlib.md5(('%s|%d|%d'%(nfc(p),s.st_size,int(s.st_mtime))).encode()).hexdigest()[:10];n=k+'.jpg';d=os.path.join(dst,n)
        try:
            if k in cache and os.path.exists(d):w,h=cache[k]
            else:w,h=convertir(p,d);print('   photo :',nfc(f))
        except Exception:print('   ILLISIBLE, ignorée :',nfc(f));continue
        neuf[k]=[w,h];garde.add(n);out.append({'src':web+'/'+n,'w':w,'h':h})
    for x in os.listdir(dst):
        if x not in garde:os.remove(os.path.join(dst,x))
    return out
def infos(d):
    r={'year':'','role':'','txt':''};t=''
    for f in fichiers(d,('.txt',)):t=nfc(open(os.path.join(d,f),encoding='utf-8-sig',errors='replace').read());break
    reste=[]
    for l in t.splitlines():
        m=re.match(r'\s*(ann[ée]e|m[ée]tier)\s*:\s*(.*)',l,re.I)
        if m:r['year' if m[1].lower().startswith('ann') else 'role']=m[2].strip()
        else:reste.append(l.strip())
    r['txt']=' '.join(x for x in reste if x);return r
def construire(S,D):
    os.makedirs(D,exist_ok=True);cf=os.path.join(D,'cache.json');cache=json.load(open(cf)) if os.path.exists(cf) else {};neuf={};C={'clients':[],'univers':{},'radio':[]}
    o=os.path.join(S,'1 Opérations');o=o if os.path.isdir(o) else os.path.join(S,unicodedata.normalize('NFD','1 Opérations'));vus=set()
    for n in dossiers(o):
        lab=sans_no(n);k=cle(lab)
        if not k or k in vus:continue
        print(' client :',lab);im=photos(os.path.join(o,n),os.path.join(D,'clients',k),'perso/clients/'+k,cache,neuf)
        if im:vus.add(k);C['clients'].append(dict(k=k,lab=lab,imgs=[x['src'] for x in im],**infos(os.path.join(o,n))))
    if os.path.isdir(os.path.join(D,'clients')):
        for x in os.listdir(os.path.join(D,'clients')):
            if x not in vus:shutil.rmtree(os.path.join(D,'clients',x))
    u=os.path.join(S,'2 Univers')
    for n in dossiers(u):
        i=UNIVERS.get(sans_no(n).lower())
        if not i:print(' univers inconnu, ignoré :',n);continue
        print(' univers :',sans_no(n));im=photos(os.path.join(u,n),os.path.join(D,'univers',i),'perso/univers/'+i,cache,neuf)
        if im:C['univers'][i]=[dict(src=x['src'],fit='contain') if x['w']<x['h']*1.15 else x['src'] for x in im]
    r=os.path.join(S,'3 Radio');dr=os.path.join(D,'radio');os.makedirs(dr,exist_ok=True);g=set()
    for f in fichiers(r,SON):
        t=sans_no(os.path.splitext(f)[0]);n=cle(t)+os.path.splitext(f)[1].lower();a=os.path.join(r,f);b=os.path.join(dr,n)
        if os.path.getsize(a)>12e6:print('   trop lourd (12 Mo au plus), ignoré :',nfc(f));continue
        g.add(n)
        if not os.path.exists(b) or os.path.getsize(a)!=os.path.getsize(b):shutil.copyfile(a,b);print('   morceau :',t)
        C['radio'].append({'t':t,'f':'perso/radio/'+n})
    for x in os.listdir(dr):
        if x not in g:os.remove(os.path.join(dr,x))
    json.dump(neuf,open(cf,'w'));open(os.path.join(D,'contenu.js'),'w',encoding='utf-8').write('/* écrit par outils/site.py à partir des dossiers de Sam : ne pas modifier à la main */\nwindow.SV_CONTENU = '+json.dumps(C,ensure_ascii=False,indent=1)+';\n')
    print('\n %d clients, %d univers, %d morceaux.'%(len(C['clients']),len(C['univers']),len(C['radio'])));return C
def en_ligne(S):
    ici=os.path.dirname(os.path.abspath(__file__));R=os.path.join(ici,'depot')
    git=lambda *a,**k:subprocess.run(['git','-C',R]+list(a),check=k.get('check',True),capture_output=True,text=True)
    if not os.path.isdir(os.path.join(R,'.git')):
        print(' Première fois : je prépare le lien avec le site...');subprocess.run(['git','clone','-q','--depth','1','--filter=blob:none','--sparse',DEPOT,R],check=True);git('sparse-checkout','set','v2/perso')
    git('fetch','-q','--depth','1','origin','main');git('reset','-q','--hard','origin/main')
    construire(S,os.path.join(R,'v2','perso'));git('add','-A','v2/perso')
    if not git('status','--porcelain').stdout.strip():print('\n Rien de nouveau : le site est déjà à jour.');return
    git('-c','user.name=Sam','-c','user.email=samnightwatch@gmail.com','commit','-q','-m','Photos et sons : mise à jour depuis le Mac de Sam');git('push','-q','origin','HEAD:main');print('\n C’est envoyé. Le site est à jour dans une minute : https://studiovisions.io/v2/#operations')
if __name__=='__main__':
    if len(sys.argv)==3:construire(sys.argv[1],sys.argv[2])
    else:
        try:en_ligne(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
        except subprocess.CalledProcessError as e:print('\n Ça n’a pas marché. Rien n’a changé sur le site.\n Message pour Claude :',(e.stderr or str(e)).strip()[:600]);sys.exit(1)
