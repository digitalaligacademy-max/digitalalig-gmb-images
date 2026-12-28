(()=>{
const TL=window.TL,S=TL.S,s=TL.s,d=TL.d,E=TL.E,$=id=>document.getElementById(id);
const cl=x=>Math.min(1,Math.max(0,x)),eo=x=>1-Math.pow(1-cl(x),3),bk=x=>{x=cl(x);const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const hi=x=>x.replace(/\*(\S+)/g,'<b>$1</b>');
function A(el,a,b,t,o={}){const dy=o.dy??36,sc=o.sc||0,fi=o.fi||.3,fo=o.fo||.22;
 if(t<a||t>b){el.style.opacity=0;return 0}
 const i=(o.pop?bk:eo)((t-a)/fi),u=cl((b-t)/fo),v=Math.min(i,u)>0?1:0;
 el.style.opacity=Math.min(cl((t-a)/fi*1.4),u);
 el.style.transform=`translateY(${(1-i)*dy}px) scale(${1+sc*(1-i)})`+(o.x?` translateX(${o.x}px)`:'');return v}
const ST=[['Softbox Light','Narm roshni, asli shadow'],['Glass Material','Kaanch asli, attar chamakta'],['Marble Surface','Patthar mein reflection'],['Rim Light','Kinaaron par sunehri lakeer'],['Depth of Field','Peeche blur, focus bottle par'],['Warm Color Grade','Garam, mehenga mood']];
const CALL=[[['Soft shadow',[.62,.01,-.6,false],150,-110]],[['Asli kaanch',[-.45,.92,.2,true],-190,-40],['Gold cap',[.17,1.5,.1,true],170,-70]],[['Reflection',[-.3,-.22,.26,false],-150,-20]],[['Rim light',[.47,.78,-.12,true],160,-90]],[['Focus: bottle',[-.12,.6,.29,true],-230,40]],[]];
const prog=$('prog');for(let i=0;i<6;i++){const e=document.createElement('i');e.style.left=i*159.6+'px';e.innerHTML='<u></u>';prog.append(e)}
const chips=$('chips'),CH=['Plastic jaisi bottle','Phika background'].map(t=>{const e=document.createElement('span');e.className='chip o';e.style.display='inline-flex';e.innerHTML='<i>✕</i>'+t;chips.append(e);return e});
const calls=$('calls'),lines=$('lines');
const fps=[...document.querySelectorAll('.fp')];
let lastCap='';
window.render=t=>{
 window.render3d(t);
 // hook
 A($('ruko'),.05,TL.cut+.05,t,{pop:1,sc:.35,dy:0,fi:.28});
 const hl=$('hl');
 if(t<TL.cut+.1){hl.style.top='300px';hl.innerHTML='<div>AI se perfume ki</div><div><b>ad photo</b> banwayi?</div>';A(hl,.18,TL.cut+.08,t)}
 else{hl.style.top='160px';hl.innerHTML='<div>Natija?</div>';A(hl,s[1]-.02,s[2]-.12,t,{pop:1,sc:.2})}
 chips.style.top='290px';A(CH[0],s[1]+.55,s[2]-.12,t,{pop:1,sc:.15,dy:20});A(CH[1],s[1]+1.85,s[2]-.12,t,{pop:1,sc:.15,dy:20});
 // prompt bar
 if(A($('pbar'),s[2]-.05,s[3]-.1,t)){const txt='make it professional',n=Math.round(cl((t-s[2]-.05)/.85)*txt.length);$('ptxt').textContent=txt.slice(0,n);
  const w=$('ptxt').getBoundingClientRect().width;$('caret').style.left=(44+w)+'px';$('caret').style.opacity=(n<txt.length||Math.floor(t*3)%2)&&t<s[2]+1.2?1:0;
  $('strike').style.width=(eo((t-s[2]-1.22)/.28)*(w+14))+'px';$('send').style.background=t>s[2]+1.22?'#5b5550':'#f6bd4f'}
 A($('nope'),s[2]+1.42,s[3]-.1,t,{pop:1,sc:.2,dy:10});
 A($('six'),s[3]-.02,S[0]-.08,t,{pop:1,sc:.12});
 // steps
 let k=-1;for(let i=0;i<6;i++)if(t>=S[i]&&t<(i<5?S[i+1]:E))k=i;
 const st=$('step');
 if(k>=0){A(st,S[0],E-.05,t,{dy:0});$('badge').textContent=`PROMPT ${k+1}/6`;$('title').textContent=ST[k][0];$('sub').textContent=ST[k][1];
  const a=cl((t-S[k])/.32);$('title').style.transform=`translateX(${(1-eo(a))*-60}px)`;$('title').style.opacity=a;$('sub').style.opacity=cl((t-S[k]-.12)/.3);
  [...prog.children].forEach((e,i)=>{e.firstChild.style.width=(i<k?100:i==k?eo((t-S[k])/.9)*100:0)+'%'})}else st.style.opacity=0;
 // captions
 const cp=TL.caps.find(c=>t>=c[0]&&t<c[1]),cap=$('cap');
 if(cp){if(lastCap!==cp[2]){cap.innerHTML=hi(cp[2]);lastCap=cp[2]}const i=bk((t-cp[0])/.22);cap.style.opacity=cl((t-cp[0])/.12)*cl((cp[1]-t)/.08);cap.style.transform=`translateX(-50%) scale(${.92+.08*i})`}else cap.style.opacity=0;
 // callouts
 let svg='',html='';
 if(k>=0)CALL[k].forEach((c,j)=>{const a=S[k]+.95+j*.35,b=(k<5?S[k+1]:E)-.12;if(t<a||t>b)return;const o=cl((t-a)/.25)*cl((b-t)/.15);
  const [ax,ay]=window.anchor(...c[1]);const lx=ax+c[2],ly=ay+c[3],gr=eo((t-a)/.35);
  svg+=`<g opacity="${o}"><circle cx="${ax}" cy="${ay}" r="${10+6*(1-gr)}" fill="none" stroke="#f6bd4f" stroke-width="4"/><circle cx="${ax}" cy="${ay}" r="4" fill="#f6bd4f"/><line x1="${ax}" y1="${ay}" x2="${ax+(lx-ax)*gr}" y2="${ay+(ly-ay)*gr}" stroke="#f6bd4f" stroke-width="3"/></g>`;
  const cw=c[0].length*19+64,left=Math.max(40,Math.min(1040-cw,c[2]<0?lx-cw:lx));html+=`<div class=call style="opacity:${o*cl((t-a-.15)/.2)};top:${ly-33}px;left:${left}px"><i></i>${c[0]}</div>`});
 lines.innerHTML=svg;calls.innerHTML=html;
 // rule
 A($('rule'),E,s[18]-.1,t,{pop:1,sc:.06});
 const rx=$('rule').querySelector('.x');rx.style.opacity=cl((t-s[16]-.7)/.2);
 fps.forEach((e,i)=>e.classList.toggle('on',t>s[17]+[0,.62,1.3][i]));
 // cta
 A($('ch'),s[18]-.02,TL.END,t,{pop:1,sc:.12});A($('fc'),s[18]+.3,TL.END,t,{dy:60});
 const fb=$('fb'),ck=s[19]+.22;fb.classList.toggle('ok',t>ck+.05);fb.textContent=t>ck+.05?'Following':'Follow';fb.style.transform=`scale(${t>ck&&t<ck+.15?.9:1})`;
 A($('cl'),s[19]+.42,TL.END,t,{dy:20});A($('cb'),s[19]+.42,TL.END,t,{dy:40});
 const wd='PHOTO',ts=s[19]+.78,n=Math.round(cl((t-ts)/.5)*wd.length);$('ct').textContent=wd.slice(0,n);$('cph').style.opacity=t<ts?1:0;
 $('cc').style.left=(40+$('ct').getBoundingClientRect().width)+'px';$('cc').style.opacity=(t<ts+.5||Math.floor(t*3)%2)&&t<s[19]+1.6?1:0;
 const sk=s[19]+1.58;$('cs').style.transform=`scale(${t>sk&&t<sk+.15?.88:1})`;
 A($('dm'),s[19]+1.8,TL.END,t,{pop:1,sc:.1,dy:50});
 // cursor path
 const cur=$('cur');const P=[[s[19]-.35,960,820],[ck,884,486],[ck+.45,884,486],[sk,952,1490],[sk+.6,960,1530]];
 if(t>=P[0][0]&&t<TL.END){let i=0;while(i<P.length-2&&t>P[i+1][0])i++;const u=eo((t-P[i][0])/(P[i+1][0]-P[i][0]));const x=P[i][1]+(P[i+1][1]-P[i][1])*u,y=P[i][2]+(P[i+1][2]-P[i][2])*u;
  const press=(t>ck&&t<ck+.15)||(t>sk&&t<sk+.15);cur.style.opacity=cl((t-P[0][0])/.2)*cl((TL.END-.2-t)/.3);cur.style.transform=`translate(${x-8}px,${y-4}px) scale(${press?.85:1})`}else cur.style.opacity=0;
};
window.uiReady=true;
})();
