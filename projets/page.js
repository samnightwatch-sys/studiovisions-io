/* La page des projets : questions, message, accès New Toys, vidéos, plongée. L'Œil est dans oeil.js. */
{
const $=i=>document.getElementById(i),X=JSON.parse($('textes').textContent),A='sam@studiovisions.io',RM=matchMedia('(prefers-reduced-motion:reduce)').matches,LIVE=/(^|\.)studiovisions\.io$/.test(location.hostname);
const {Q1,Q2,Q3,N,M}=X;
let s={p:0,a:0,b:0,c:1,t:'',x:{}};
/* la phrase laissée à l'entrée du site (index.html à la racine) attend dans « un mot de plus » */
try{localStorage.setItem('sv_lang',X.lang);s.t=sessionStorage.getItem('sv_mot')||'';const m=sessionStorage.getItem('sv_mail');if(m){s.x.amail=m;$('amail').value=m}}catch{}
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* les trois questions */
$('projet').innerHTML=N.map((x,i)=>`<option value="${i}">${esc(x)}</option>`).join('');
const puces=(id,k,l)=>{$(id).innerHTML=l.map((x,i)=>`<label class="puce"><input type="radio" name="${k}" id="${k}${i}" value="${i}"${s[k]===i?' checked':''}><span>${esc(x)}</span></label>`).join('')};
const bas=t=>t.toLowerCase().replace(/\b(ia|ai)\b/g,m=>m.toUpperCase());
const texte=()=>`${M.bonjour}\n\n${M.projet} : ${N[s.p]}\n${M.veux} : ${bas(Q1[s.a])}, ${bas(Q2[s.a][1][s.b])}\n${M.quand} : ${bas(Q3[s.c])}${s.t.trim()?'\n\n'+s.t.trim():''}\n\n${M.fin}`.replace(/ :/g,X.lang!=='fr'?':':' :');
const lien=(o,t)=>`mailto:${A}?subject=${encodeURIComponent(o)}&body=${encodeURIComponent(t.replace(/\n/g,'\r\n'))}`;
const maj=()=>{const m=texte();$('msg').textContent=m;$('mail').href=lien(M.objet+' : '+N[s.p],m);$('copie').textContent=M.copie};
const deux=()=>{$('l2').textContent=Q2[s.a][0];puces('q2','b',Q2[s.a][1])};
const tout=()=>{$('projet').value=s.p;$('mot').value=s.t;puces('q1','a',Q1);deux();puces('q3','c',Q3);maj()};
tout();
$('form').addEventListener('change',e=>{const k=e.target.name;if(e.target.id==='projet')s.p=+e.target.value;else if(k){s[k]=+e.target.value;if(k==='a'){s.b=0;deux()}}maj()});
$('mot').addEventListener('input',e=>{s.t=e.target.value;maj()});
$('form').addEventListener('submit',e=>e.preventDefault());
document.addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(!b)return;s.p=Math.max(0,N.indexOf(b.dataset.p));tout();$('questions').scrollIntoView();$('projet').focus({preventScroll:true})});
const copier=async(b,t,ou)=>{try{await navigator.clipboard.writeText(t);b.textContent=M.copieOk}catch{if(ou)getSelection().selectAllChildren(ou);b.textContent=M.copieNon}setTimeout(()=>{b.textContent=M.copie},4000)};
$('copie').addEventListener('click',()=>copier($('copie'),`${M.a} : ${A}\n\n${texte()}`,$('msg')));

/* New Toys Robotics : demander l'accès */
const D=$('acces'),F=['anom','asoc','amail','apq'];
document.querySelectorAll('[data-ouvre]').forEach(b=>b.addEventListener('click',()=>D.showModal()));
D.addEventListener('click',e=>{if(e.target===D||e.target.closest('[data-ferme]'))D.close()});
F.forEach(i=>$(i).addEventListener('input',()=>{s.x[i]=$(i).value;$('aerr').textContent=''}));$('anda').addEventListener('change',()=>{s.x.anda=$('anda').checked;$('aerr').textContent=''});
const valide=()=>{const v=i=>$(i).value.trim(),bad=!v('anom')?['anom',M.eNom]:!/^\S+@\S+\.\S{2,}$/.test(v('amail'))?['amail',M.eMail]:!$('anda').checked?['anda',M.eNda]:null;$('aerr').textContent=bad?bad[1]:'';if(bad){$(bad[0]).focus();return null}
  return `${M.bonjour}\n\n${M.acces}\n\n${M.nom} : ${v('anom')}${v('asoc')?`\n${M.soc} : ${v('asoc')}`:''}\n${M.mail} : ${v('amail')}${v('apq')?`\n\n${v('apq')}`:''}\n\n${M.nda}\n\n${M.fin}`.replace(/ :/g,X.lang!=='fr'?':':' :')};
$('aform').addEventListener('submit',e=>{e.preventDefault();const t=valide();if(!t)return;const a=document.createElement('a');a.href=lien(M.objetAcces,t);document.body.append(a);a.click();a.remove()});
$('acopie').addEventListener('click',()=>{const t=valide();if(t)copier($('acopie'),`${M.a} : ${A}\n\n${t}`)});

/* les écrans : où on est, le compas, les vidéos de l'écran en cours et du suivant */
const EC=[...document.querySelectorAll('.ecran')],AN=[...document.querySelectorAll('.ancre')],RU=$('ruban'),CP=[...RU.children],ASK=$('questions');let ici=-2,tk=0,tenu=0;
function voir(){tk=0;const h=innerHeight,y=scrollY,tops=AN.map(a=>a.getBoundingClientRect().top+y),fin=ASK.getBoundingClientRect().top+y;
  let p=(y-tops[0])/Math.max(1,tops[1]-tops[0]);if(y>tops[0])for(let i=0;i<tops.length;i++){const b=tops[i+1]??fin;if(y<b||i===tops.length-1){p=i+Math.min(1,(y-tops[i])/(b-tops[i]));break}}
  const c=Math.max(-1,Math.min(EC.length,Math.floor(p+.5)));RU.style.transform=`translateX(${-Math.max(-1,Math.min(EC.length-1,p))*CP[0].offsetWidth}px)`;
  if(c!==ici){ici=c;const m=Math.max(0,Math.min(EC.length-1,c));EC.forEach((e,i)=>e.classList.toggle('on',i===m));document.body.classList.toggle('fin',c>=EC.length);CP.forEach((a,i)=>i===c?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
    EC.forEach((e,i)=>{const v=e.querySelector('video');if(v&&!RM)i===c||i===c+1?v.play().catch(()=>{}):v.pause()});
    document.dispatchEvent(new CustomEvent('ecran',{detail:c>=EC.length?'fin':EC[c]?.dataset.vu||''}))}}
const redo=()=>{tk=tk||requestAnimationFrame(voir)};addEventListener('scroll',redo,{passive:true});addEventListener('resize',redo);voir();
/* Le temps de lire. Un geste = un projet. À la molette et au trackpad, la page passe au suivant puis retient l'élan
   le temps que le carton soit posé (principe de scroll-rests, noté par Casper). Au doigt et au clavier, l'aimantation du navigateur fait le travail. */
let avant=0,quand=0;
addEventListener('wheel',e=>{if(e.ctrlKey||!e.cancelable||e.target.closest?.('dialog,#parle')||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
  const y=scrollY,ST=[0,...AN.map(a=>a.getBoundingClientRect().top+y),ASK.getBoundingClientRect().top+y].map(Math.round),fin=ST.at(-1),d=e.deltaY*(e.deltaMode===1?18:e.deltaMode===2?innerHeight:1),bas=d>0;
  if(y>fin+2||(bas&&y>=fin-2)){if(performance.now()<tenu)e.preventDefault();return}
  e.preventDefault();const t=performance.now(),a=Math.abs(d),elan=t-quand<140&&a<=avant&&a<60;quand=t;avant=a;if(t<tenu||elan||a<4)return;
  let k=0;ST.forEach((v,n)=>{if(Math.abs(v-y)<Math.abs(ST[k]-y))k=n});const n=Math.max(0,Math.min(ST.length-1,k+(bas?1:-1)));if(n===k)return;
  tenu=t+1300;scrollTo({top:ST[n],behavior:RM?'auto':'smooth'})},{passive:false});

/* le sol LiDAR de l'accueil, celui du cockpit : des points, une perspective, il avance lentement */
{const c=$('sol'),x=c.getContext('2d');let w=0,h=0,on=true,der=0;const taille=()=>{const d=Math.min(devicePixelRatio||1,1.5);w=c.clientWidth;h=c.clientHeight;c.width=w*d;c.height=h*d;x.setTransform(d,0,0,d,0,0)};
  const alt=(u,v)=>Math.sin(u*.55+v*.21)*.5+Math.sin(u*.23-v*.34)*.75+Math.sin(u*1.3+v*.9)*.16;
  const dessin=t=>{x.clearRect(0,0,w,h);const hz=h*.56,nx=w<700?70:190,nz=58,pu=w<700?.62:.34,av=t*.0006,f=av%1,k=Math.floor(av);x.fillStyle='#fff';
    for(let j=nz;j>0;j--){const z=(j-f)*.72+.5,s=1/z,y0=hz+h*.62*s*1.5,a=Math.min(1,(nz*.72-z)/14)*Math.min(1,z/3)*.85;if(y0>h+60)continue;const r=Math.max(1,3.2*s);x.globalAlpha=a;
      for(let i=0;i<=nx;i++){const u=(i-nx/2)*pu,px=w/2+u*w*.34*s,py=y0-alt(u,(j+k)*.72)*h*.42*s;if(px>-2&&px<w+2&&py<h)x.fillRect(px,py,r,r)}}x.globalAlpha=1};
  const tour=t=>{if(on&&!document.hidden){if(t-der>33){der=t;dessin(t)}requestAnimationFrame(tour)}};
  new ResizeObserver(()=>{taille();dessin(der)}).observe(c);if(!RM)new IntersectionObserver(l=>{const v=l[0].isIntersecting;if(v&&!on||v&&!der){on=true;requestAnimationFrame(tour)}on=v}).observe(c);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&on&&!RM)requestAnimationFrame(tour)})}

/* la plongée : la caméra entre dans la pupille, l'Œil fait ses bruits de bouche de plus en plus vite */
const PL=$('plonge'),V=PL.querySelector('video'),FIN=PL.querySelector('a'),PASS=PL.querySelector('button');let cours=0,suite=null,retour=null;
const BEAT=[0,.3,.58,.84,1.07,1.27,1.44,1.59,1.72,1.84,1.95,2.05,2.14,2.22];
function plonge(fin){if(RM){fin();return}const id=++cours,O=window.OEIL;retour=document.activeElement;PL.hidden=false;FIN.hidden=true;PASS.hidden=false;O?.cacher(true);void PL.offsetWidth;PL.classList.add('on');V.currentTime=0;V.play().catch(()=>{});
  if(O?.son())BEAT.forEach((t,i)=>setTimeout(()=>{if(id===cours&&suite)O.hit(i)},120+t*1000));
  suite=()=>{if(id!==cours)return;suite=null;V.pause();fin()};const garde=setTimeout(()=>suite&&suite(),3600);V.onended=()=>{clearTimeout(garde);suite&&suite()}}
function sors(){cours++;suite=null;PL.classList.remove('on');window.OEIL?.cacher(false);setTimeout(()=>{if(!PL.classList.contains('on'))PL.hidden=true},200);retour?.focus?.({preventScroll:true})}
PASS.addEventListener('click',()=>{if(suite)suite();else sors()});addEventListener('keydown',e=>{if(e.key==='Escape'&&!PL.hidden)sors()});
document.querySelectorAll('[data-plonge]').forEach(a=>a.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();const u=a.getAttribute('href');
  plonge(()=>{if(u[0]==='#'){const h=document.documentElement;h.style.scrollBehavior='auto';document.querySelector(u).scrollIntoView();h.style.scrollBehavior='';sors();return}
    if(LIVE){location.href=a.href;return}
    FIN.href=a.href;FIN.textContent=a.dataset.plonge;FIN.hidden=false;PASS.textContent=M.fermer;FIN.focus()})}));
addEventListener('pageshow',e=>{if(e.persisted)sors()});

/* garder ce qui est tapé quand la page se met à jour */
window.claude?.hot?.snapshot?.(()=>s);
window.claude?.hot?.ready?.(d=>{if(d&&d.p!==undefined){s={...s,...d};tout();F.forEach(i=>{if(s.x[i])$(i).value=s.x[i]});$('anda').checked=!!s.x.anda}});
}
