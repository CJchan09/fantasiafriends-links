// crayon strokes: coloured-in section edges and letters
function tile(col,w=420,h=420,step=15,a=.95){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle=col;x.globalAlpha=.62;x.fillRect(0,0,w,h);x.globalAlpha=1;let r=7;const R=()=>(r=(r*16807)%2147483647)/2147483647;x.lineCap='round';
 for(let i=-h;i<w+h;i+=step){x.globalAlpha=a*(.55+.45*R());x.strokeStyle=col;x.lineWidth=step*(.75+.5*R());x.beginPath();x.moveTo(i+R()*6,-10);x.quadraticCurveTo(i-h*.25+R()*12,h/2,i-h*.5+R()*10,h+10);x.stroke()}
 x.globalCompositeOperation='destination-out';for(let i=0;i<9000;i++){x.globalAlpha=.25*R();x.fillRect(R()*w,R()*h,1+R()*2.4,1+R()*1.6)}return c.toDataURL()}
document.querySelectorAll('.edge').forEach((e,k)=>{let r=11+k*97;const R=()=>(r=(r*16807)%2147483647)/2147483647;let d='M-20 90',x=-20;while(x<1480){x+=20+R()*9;d+=` L${x.toFixed(0)} ${(8+R()*26).toFixed(0)}`;x+=9+R()*7;d+=` L${x.toFixed(0)} ${(92+R()*8).toFixed(0)}`}
 e.innerHTML=`<path d="${d}" fill="none" stroke="${e.dataset.c}" stroke-width="21" stroke-linejoin="round" stroke-linecap="round"/><rect x="-20" y="56" width="1500" height="70" fill="${e.dataset.c}"/>`;e.setAttribute('viewBox','0 0 1440 110');e.setAttribute('preserveAspectRatio','none')});
const sv=document.querySelector('.word');if(sv)document.fonts.load('800 250px "Baloo 2"').then(()=>{const N='http://www.w3.org/2000/svg',cols=['#f8bd3b','#8a1f3a','#5db548','#f08a24','#3c7fd0','#e8607e'],pre={0:0,1:5,3:2,6:3,8:1,10:4,11:0,13:2};
 let defs='<defs>';cols.forEach((c,i)=>defs+=`<pattern id="c${i}" width="420" height="420" patternUnits="userSpaceOnUse"><rect width="420" height="420" fill="#fff"/><image href="${tile(c)}" width="420" height="420"/></pattern>`);sv.innerHTML=defs+'</defs>';
 let n=0;['FANTASIA','FRIENDS'].forEach((w,l)=>{const t=document.createElementNS(N,'text');t.setAttribute('class','m');t.textContent=w;t.setAttribute('style','font:800 290px "Baloo 2"');sv.append(t);const W=t.getComputedTextLength(),P=[...w].map((_,i)=>t.getStartPositionOfChar(i).x);t.remove();
  [...w].forEach((ch,i)=>{const g=document.createElementNS(N,'g'),j=n++;g.setAttribute('class','ltr'+(j in pre?' on':''));g.setAttribute('tabindex',0);g.setAttribute('role','button');g.setAttribute('aria-label','Colour the letter '+ch);const x=620-W/2+P[i],y=228+l*212,s='style="font:800 290px \'Baloo 2\'"';let k=j in pre?pre[j]:j%6;
   g.innerHTML=`<text x="${x}" y="${y}" ${s} fill="#fff" stroke="#1f2f5c" stroke-width="22" stroke-linejoin="round" paint-order="stroke">${ch}</text><text class="fill" x="${x}" y="${y}" ${s} fill="url(#c${k})">${ch}</text><rect x="${x}" y="${y-212}" width="${(P[i+1]??W)-P[i]}" height="212" fill="transparent"/>`;
   const go=()=>{if(g.classList.contains('on')){k=(k+1)%6;g.querySelector('.fill').setAttribute('fill',`url(#c${k})`)}g.classList.add('on')};g.onclick=go;g.onkeydown=e=>{if(e.key=='Enter'||e.key==' '){e.preventDefault();go()}};sv.append(g)})});document.body.dataset.ready=1});else document.body.dataset.ready=1;

// phone menu
const nav=document.querySelector('nav'),mb=nav.querySelector('.menu'),menu=o=>{nav.classList.toggle('open',o);mb.setAttribute('aria-expanded',o)};
mb.onclick=()=>menu(!nav.classList.contains('open'));
nav.querySelector('.links').onclick=e=>{if(e.target.closest('a'))menu(false)};
document.addEventListener('click',e=>{if(!nav.contains(e.target))menu(false)});
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&nav.classList.contains('open')){menu(false);mb.focus()}});





// send buyers to their own Amazon: same book number in all 14 stores (KDP bookshelf, 2027-01-02)
const SH={US:['com','United States'],GB:['co.uk','United Kingdom'],CA:['ca','Canada'],AU:['com.au','Australia'],IE:['ie','Ireland'],DE:['de','Germany'],FR:['fr','France'],ES:['es','Spain'],IT:['it','Italy'],NL:['nl','Netherlands'],BE:['com.be','Belgium'],PL:['pl','Poland'],SE:['se','Sweden'],JP:['co.jp','Japan']};
const shop=()=>{let z='';try{z=Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){}
 const T={GB:'London Belfast Jersey Guernsey Isle_of_Man',IE:'Dublin',DE:'Berlin Busingen Vienna Zurich Vaduz Luxembourg',FR:'Paris Monaco',ES:'Madrid Canary Ceuta Andorra',IT:'Rome Vatican San_Marino',NL:'Amsterdam',BE:'Brussels',PL:'Warsaw',SE:'Stockholm',JP:'Tokyo',CA:'Toronto Vancouver Montreal Edmonton Calgary Winnipeg Halifax St_Johns Regina Moncton Glace_Bay Goose_Bay Whitehorse Dawson Dawson_Creek Fort_Nelson Creston Yellowknife Inuvik Iqaluit Rankin_Inlet Resolute Cambridge_Bay Swift_Current Thunder_Bay Nipigon Rainy_River Atikokan Blanc-Sablon Pangnirtung'};
 if(/^(Australia\/|Pacific\/Auckland|Pacific\/Chatham)/.test(z))return'AU';const c=z.split('/').pop();return Object.keys(T).find(k=>T[k].split(' ').includes(c))||'US'};
let here;try{here=localStorage.getItem('shop')}catch(e){}if(!SH[here])here=shop();
const buy=[...document.querySelectorAll('a[href*="amazon.com/dp/"]')],setShop=k=>buy.forEach(a=>a.href=a.href.replace(/amazon\.[a-z.]+\/dp/,'amazon.'+SH[k][0]+'/dp'));setShop(here);
const ss=document.querySelector('.shop');if(ss){const e=ss.querySelector('select');e.innerHTML=Object.keys(SH).map(k=>`<option value="${k}">${SH[k][1]}</option>`).join('');e.value=here;ss.hidden=false;e.onchange=()=>{setShop(e.value);try{localStorage.setItem('shop',e.value)}catch(x){}}}
