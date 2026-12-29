/* Garde des images, v1.0.0 (29.12.2026).
   Freine la copie : clic droit, glisser, appui long, impression, et réflexe de capture (Cmd ou Windows + Maj).
   Ce n'est pas un coffre : un outil dédié ou une photo de l'écran passe toujours.
   La vraie protection : ne jamais publier un original en haute définition. */
(function(){
  if(window.__garde)return;window.__garde=1;
  var MEDIA='img,video,canvas,picture,svg image';
  var MOT={fr:'Bien tenté.',nl:'Leuk geprobeerd.',en:'Nice try.',es:'Buen intento.',ja:'惜しい。'};
  var css=document.createElement('style');
  css.textContent='img,video,canvas{-webkit-user-drag:none;-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}'+
    '#garde{position:fixed;inset:0;z-index:2147483647;display:none;place-content:center;justify-items:center;gap:10px;background:#000;color:#fff;font:600 17px/1.3 "Instrument Sans",system-ui,sans-serif;text-align:center}'+
    '#garde.on{display:grid}#garde small{font-weight:400;font-size:13px;color:#9a9a9a}'+
    '@media print{img,video,canvas,picture{visibility:hidden!important}*{background-image:none!important}}';
  document.head.appendChild(css);

  function image(e){
    var l=document.elementsFromPoint(e.clientX,e.clientY);
    for(var i=0;i<l.length;i++){
      if(l[i].matches(MEDIA)||/url\(/.test(getComputedStyle(l[i]).backgroundImage))return true;
    }
    return false;
  }
  function stop(e){e.preventDefault();e.stopImmediatePropagation()}
  window.addEventListener('contextmenu',function(e){
    var t=e.target;
    if(t.closest&&t.closest('input,textarea,select,[contenteditable]'))return;
    if(String(getSelection()))return;
    if(t.closest&&t.closest('a[href]')&&!t.matches(MEDIA))return;
    if(image(e))stop(e);
  },true);
  window.addEventListener('dragstart',function(e){
    var t=e.target;if(t&&t.nodeType===1&&(t.matches(MEDIA)||t.querySelector(MEDIA)))stop(e);
  },true);

  /* Rideau noir : posé dès Cmd/Windows + Maj, avant le chiffre. Il reste pendant la sélection,
     quand la page ne reçoit plus la souris, et part au premier geste après les touches. */
  var v,depuis=0;
  function voile(){
    if(!v){v=document.createElement('div');v.id='garde';v.setAttribute('aria-hidden','true');v.appendChild(document.createElement('span'));v.appendChild(document.createElement('small'));v.lastChild.textContent='studiovisions.io'}
    var hote=document.fullscreenElement||document.querySelector('dialog[open]')||document.body;
    if(v.parentNode!==hote)hote.appendChild(v);
    v.firstChild.textContent=MOT[(document.documentElement.lang||'fr').slice(0,2)]||MOT.en;
    v.classList.add('on');depuis=Date.now();
  }
  function leve(e){
    if(!v||!v.classList.contains('on'))return;
    if(e.metaKey||e.shiftKey||Date.now()-depuis<900)return;
    v.classList.remove('on');
  }
  window.addEventListener('keydown',function(e){
    if((e.metaKey&&e.shiftKey)||e.key==='PrintScreen')voile();else leve(e);
  },true);
  window.addEventListener('keyup',function(e){if(e.key==='PrintScreen')voile()},true);
  ['pointermove','pointerdown','wheel','touchstart'].forEach(function(n){window.addEventListener(n,leve,{capture:true,passive:true})});
})();
