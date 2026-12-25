/* La page des projets : questions, message, accès New Toys, vidéos, plongée. L'Œil est dans oeil.js. */
{
const $=i=>document.getElementById(i),X=JSON.parse($('textes').textContent),A='sam@studiovisions.io',RM=matchMedia('(prefers-reduced-motion:reduce)').matches,LIVE=/(^|\.)studiovisions\.io$/.test(location.hostname);
const {L,Q1,Q2,Q3,N,M}=X;
let s={p:0,a:0,b:0,c:1,t:'',x:{}};
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* le laboratoire et les trois questions */
$('labo').innerHTML=L.map(([n,t])=>`<li><h3>${esc(n)}</h3><p>${esc(t)}</p><button class="b" type="button" data-p="${esc(n)}">${esc(M.parler)}</button></li>`).join('');
$('depart').innerHTML=Q1.map((x,i)=>`<button class="b" type="button" data-a="${i}">${esc(x)}</button>`).join('');
$('projet').innerHTML=N.map((x,i)=>`<option value="${i}">${esc(x)}</option>`).join('');
const puces=(id,k,l)=>{$(id).innerHTML=l.map((x,i)=>`<label class="puce"><input type="radio" name="${k}" id="${k}${i}" value="${i}"${s[k]===i?' checked':''}><span>${esc(x)}</span></label>`).join('')};
const bas=t=>t.toLowerCase().replace(/\b(ia|ai)\b/g,m=>m.toUpperCase());
const texte=()=>`${M.bonjour}\n\n${M.projet} : ${N[s.p]}\n${M.veux} : ${bas(Q1[s.a])}, ${bas(Q2[s.a][1][s.b])}\n${M.quand} : ${bas(Q3[s.c])}${s.t.trim()?'\n\n'+s.t.trim():''}\n\n${M.fin}`.replace(/ :/g,X.lang==='en'?':':' :');
const lien=(o,t)=>`mailto:${A}?subject=${encodeURIComponent(o)}&body=${encodeURIComponent(t.replace(/\n/g,'\r\n'))}`;
const maj=()=>{const m=texte();$('msg').textContent=m;$('mail').href=lien(M.objet+' : '+N[s.p],m);$('copie').textContent=M.copie};
const deux=()=>{$('l2').textContent=Q2[s.a][0];puces('q2','b',Q2[s.a][1])};
const tout=()=>{$('projet').value=s.p;$('mot').value=s.t;puces('q1','a',Q1);deux();puces('q3','c',Q3);maj()};
tout();
$('form').addEventListener('change',e=>{const k=e.target.name;if(e.target.id==='projet')s.p=+e.target.value;else if(k){s[k]=+e.target.value;if(k==='a'){s.b=0;deux()}}maj()});
$('mot').addEventListener('input',e=>{s.t=e.target.value;maj()});
$('form').addEventListener('submit',e=>e.preventDefault());
document.addEventListener('click',e=>{const b=e.target.closest('[data-p],[data-a]');if(!b)return;if(b.dataset.p)s.p=Math.max(0,N.indexOf(b.dataset.p));else{s.a=+b.dataset.a;s.b=0}tout();$('questions').scrollIntoView();$('projet').focus({preventScroll:true})});
const copier=async(b,t,ou)=>{try{await navigator.clipboard.writeText(t);b.textContent=M.copieOk}catch{if(ou)getSelection().selectAllChildren(ou);b.textContent=M.copieNon}setTimeout(()=>{b.textContent=M.copie},4000)};
$('copie').addEventListener('click',()=>copier($('copie'),`${M.a} : ${A}\n\n${texte()}`,$('msg')));

/* New Toys Robotics : demander l'accès */
const D=$('acces'),F=['anom','asoc','amail','apq'];
document.querySelectorAll('[data-ouvre]').forEach(b=>b.addEventListener('click',()=>D.showModal()));
D.addEventListener('click',e=>{if(e.target===D||e.target.closest('[data-ferme]'))D.close()});
F.forEach(i=>$(i).addEventListener('input',()=>{s.x[i]=$(i).value;$('aerr').textContent=''}));$('anda').addEventListener('change',()=>{s.x.anda=$('anda').checked;$('aerr').textContent=''});
const valide=()=>{const v=i=>$(i).value.trim(),bad=!v('anom')?['anom',M.eNom]:!/^\S+@\S+\.\S{2,}$/.test(v('amail'))?['amail',M.eMail]:!$('anda').checked?['anda',M.eNda]:null;$('aerr').textContent=bad?bad[1]:'';if(bad){$(bad[0]).focus();return null}
  return `${M.bonjour}\n\n${M.acces}\n\n${M.nom} : ${v('anom')}${v('asoc')?`\n${M.soc} : ${v('asoc')}`:''}\n${M.mail} : ${v('amail')}${v('apq')?`\n\n${v('apq')}`:''}\n\n${M.nda}\n\n${M.fin}`.replace(/ :/g,X.lang==='en'?':':' :')};
$('aform').addEventListener('submit',e=>{e.preventDefault();const t=valide();if(!t)return;const a=document.createElement('a');a.href=lien(M.objetAcces,t);document.body.append(a);a.click();a.remove()});
$('acopie').addEventListener('click',()=>{const t=valide();if(t)copier($('acopie'),`${M.a} : ${A}\n\n${t}`)});

/* les vidéos ne jouent qu'à l'écran */
if(!RM){const vo=new IntersectionObserver(l=>l.forEach(e=>{e.isIntersecting?e.target.play().catch(()=>{}):e.target.pause()}),{rootMargin:'120px'});document.querySelectorAll('.vis video').forEach(v=>vo.observe(v))}

/* la plongée : la caméra entre dans la pupille, l'Œil fait ses bruits de bouche de plus en plus vite */
const PL=$('plonge'),V=PL.querySelector('video'),FIN=PL.querySelector('a'),PASS=PL.querySelector('button');let cours=0,suite=null,retour=null;
const BEAT=[0,.3,.58,.84,1.07,1.27,1.44,1.59,1.72,1.84,1.95,2.05,2.14,2.22];
function plonge(fin){if(RM){fin();return}const id=++cours,O=window.OEIL;retour=document.activeElement;PL.hidden=false;FIN.hidden=true;PASS.hidden=false;O?.cacher(true);void PL.offsetWidth;PL.classList.add('on');V.currentTime=0;V.play().catch(()=>{});
  if(O?.son())BEAT.forEach((t,i)=>setTimeout(()=>{if(id===cours&&suite)O.hit(i)},120+t*1000));
  suite=()=>{if(id!==cours)return;suite=null;V.pause();fin()};const garde=setTimeout(()=>suite&&suite(),4200);V.onended=()=>{clearTimeout(garde);suite&&suite()}}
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
