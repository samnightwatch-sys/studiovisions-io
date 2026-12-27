/* STUDIO VISIONS : une seule langue du début à la fin (v1.0.0, 27.12.2026).
   La langue vient de l'adresse (?lang=), sinon du choix gardé sur l'appareil (sv_lang), sinon du navigateur.
   Chaque lien vers une autre page du site emporte la langue avec lui.
   SVL.choix : la langue déjà choisie, ou '' ; SVL.l : la langue à montrer ; SVL.garde(l) : retenir un nouveau choix. */
(function(){
var LG=['fr','nl','en','es','ja'],ok=function(x){x=String(x||'').slice(0,2).toLowerCase();return LG.indexOf(x)<0?'':x},c='',n='';
try{c=ok(new URLSearchParams(location.search).get('lang'))||ok(localStorage.getItem('sv_lang'))}catch(e){}
(navigator.languages||[navigator.language]).forEach(function(x){n=n||ok(x)});
var S=window.SVL={choix:c,l:c||n||'en',garde:function(l){l=ok(l);if(!l)return;S.l=S.choix=l;try{localStorage.setItem('sv_lang',l)}catch(e){}liens()}};
if(c)try{localStorage.setItem('sv_lang',c)}catch(e){}
document.documentElement.lang=S.l;
function liens(){[].forEach.call(document.querySelectorAll('a[href^="../"]'),function(a){var u=new URL(a.getAttribute('href'),location.href);u.searchParams.set('lang',S.l);a.href=u.href})}
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',liens):liens();
})();
