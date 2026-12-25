import asyncio
from playwright.async_api import async_playwright
JS=r'''()=>{const out=[],W=document.documentElement;if(W.scrollWidth>innerWidth)out.push('DEBORDE '+W.scrollWidth);
document.querySelectorAll('.ecran').forEach(e=>{e.style.visibility='visible'});const D=document.getElementById('acces');if(D&&!D.open)D.showModal();
const sel='h1,h2,.sous,.txt,.b,.puce span,legend,.lab,small,dialog li,dialog>p,dialog label,footer b,#ruban a,.q,.lg span,.liens a,.outils a,.outils button';
document.querySelectorAll(sel).forEach(el=>{const w=document.createTreeWalker(el,4),L=[];let n;while(n=w.nextNode()){for(const m of n.data.matchAll(/[^ \n]+/g)){const r=document.createRange();r.setStart(n,m.index);r.setEnd(n,m.index+m[0].length);const c=[...r.getClientRects()].filter(q=>q.width>0);if(!c.length)continue;
 if(new Set(c.map(q=>Math.round(q.top/8))).size>1)out.push('MOT COUPE « '+m[0]+' »');const y=c[0].top+c[0].height/2;let l=L.find(q=>Math.abs(q.y-y)<8);if(!l)L.push(l={y,t:[]});l.t.push(m[0])}}
 const id=el.textContent.trim().slice(0,34);if(L.length>1){L.forEach((l,i)=>{const d=l.t.at(-1),p=l.t[0];if(i<L.length-1&&d.replace(/[^\p{L}\p{N}]/gu,'').length<3&&!/[.!?,)]$/.test(d))out.push('FIN DE LIGNE COURTE « '+l.t.join(' ')+' » '+id);if(/^[?!:;»,.]/.test(p))out.push('PONCTUATION SEULE '+id)});const der=L.at(-1);if(der.t.length===1&&der.t[0].length<9&&!/@/.test(der.t[0]))out.push('ORPHELIN « '+der.t[0]+' » '+id)}
 if(el.matches('.b,.sous,.ecran h2,#ruban a')&&L.length>1)out.push('DEUX LIGNES '+id);
 if(el.scrollWidth>el.clientWidth+2&&el.clientWidth)out.push('TROP LARGE '+id)});
D?.close();return out}'''
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome');tot=0
    for u in('/','/projets/','/projets/nl/','/projets/en/','/projets/es/','/pretoria-v/?lang=fr','/archives/?lang=fr','/new-toys-robotics/?lang=fr'):
      for w,h in((320,640),(360,740),(390,844),(430,932),(768,1024),(1024,700),(1280,720),(1440,860),(1920,1080)):
        c=await b.new_context(viewport={'width':w,'height':h});pg=await c.new_page();await pg.route('**/*',lambda r:r.continue_() if 'localhost' in r.request.url else r.abort())
        await pg.goto('http://localhost:8813'+u);await pg.evaluate('document.fonts.ready');await pg.wait_for_timeout(500);await pg.evaluate("document.getElementById('film')?.remove()");r=await pg.evaluate(JS)
        for x in dict.fromkeys(r):print(u,w,x);tot+=1
        await c.close()
    print('total',tot);await b.close()
asyncio.run(main())
