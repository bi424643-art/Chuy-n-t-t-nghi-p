// Ve mui ten noi cac khoi: ARROWS = [[tuId, denId, {tu:'r',den:'l',mau,net,nhan,hai_chieu}]]
function veMuiTen(ARROWS){
  const k=document.getElementById('khung'), r0=k.getBoundingClientRect();
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('width',r0.width);svg.setAttribute('height',r0.height);
  svg.style.cssText='position:absolute;left:0;top:0;pointer-events:none;overflow:visible';
  const mk=(id,c)=>`<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${c}"/></marker>`;
  let defs='<defs>', used={};
  const P=(el,s,f)=>{const b=el.getBoundingClientRect();const x=b.left-r0.left,y=b.top-r0.top;f=f??0.5;
    return s==='l'?[x,y+b.height*f]:s==='r'?[x+b.width,y+b.height*f]:s==='t'?[x+b.width*f,y]:[x+b.width*f,y+b.height];};
  let out='';
  for(const [a,b,o={}] of ARROWS){
    const c=o.mau||'#1F2A37', id='m'+c.slice(1); if(!used[id]){defs+=mk(id,c);used[id]=1;}
    const p=P(document.getElementById(a),o.tu||'r',o.ftu), q=P(document.getElementById(b),o.den||'l',o.fden);
    let d;
    if(o.thang) d=`M${p[0]},${p[1]} L${q[0]},${q[1]}`;
    else if((o.tu||'r')==='r'||(o.tu||'r')==='l'){const mx=o.mx??(p[0]+q[0])/2; d=`M${p[0]},${p[1]} L${mx},${p[1]} L${mx},${q[1]} L${q[0]},${q[1]}`;}
    else {const my=o.my??(p[1]+q[1])/2; d=`M${p[0]},${p[1]} L${p[0]},${my} L${q[0]},${my} L${q[0]},${q[1]}`;}
    out+=`<path d="${d}" fill="none" stroke="${c}" stroke-width="${o.day||2}" ${o.net?'stroke-dasharray="7 5"':''} marker-end="url(#${id})" ${o.hai?`marker-start="url(#${id})"`:''}/>`;
    if(o.nhan){const lx=o.lx??(p[0]+q[0])/2, ly=o.ly??((p[1]+q[1])/2-6);
      out+=`<text x="${lx}" y="${ly}" font-family="Arial" font-size="14" font-weight="bold" fill="${c}" text-anchor="middle" paint-order="stroke" stroke="#fff" stroke-width="4">${o.nhan}</text>`;}
  }
  svg.innerHTML=defs+'</defs>'+out; k.appendChild(svg);
}
