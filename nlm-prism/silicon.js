/* Original vector artwork. All geometry is generated locally. */
"use strict";
const Silicon=(()=>{
 const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join("");
 const rect=(x,y,w,h,r,color,more="")=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}" ${more}/>`;
 const dot=(x,y,r,color,more="")=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" ${more}/>`;
 const path=(d,color,w=1,more="")=>`<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" ${more}/>`;
 const grad=(id,colors,xy='x2="1" y2="1"')=>`<linearGradient id="${id}" ${xy}>${colors.map((v,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${v}"/>`).join("")}</linearGradient>`;
 const group=(transform,s,more="")=>`<g transform="${transform}" ${more}>${s}</g>`;
 const turn=(angle,s)=>group(`rotate(${angle})`,s);
 const face=(y,s)=>group(`matrix(.86 .46 -.86 .46 385 ${y})`,s);
 const ring=(r,rx,stroke,width=1)=>rect(-r,-r,2*r,2*r,rx,"none",`stroke="${stroke}" stroke-width="${width}"`);
 const square=(r,rx,fill)=>rect(-r,-r,2*r,2*r,rx,fill);
 const body=(y,r,h,side,top,edge,rx=19)=>seq(h,i=>face(y+h-i,square(r,rx,side)))+face(y,square(r,rx,top)+ring(r-.5,rx,edge,2));
 function hero(){
   const defs=`<defs>
     ${grad("side",["#d2dcff","#717efc","#bafaff","#494dbb","#856afe","#eeeaff"],'x1="0" y1="1" x2="1" y2="0"')}
     ${grad("die",["#9599ff","#5c64f0","#3941c8","#211e78"],'x1="0" y1="0" x2=".9" y2="1"')}
     ${grad("plate",["#f5faff","#c8dcff","#aaaaff","#e8f5ff","#b6c5ff"])}
     ${grad("glass",["#eef7ff","#abaaff","#edeaff","#b1fcff","#939aff"],'x1="0" y1="1" x2="1" y2="0"')}
     ${grad("bevel",["#33278a","#323175","#130f68","#5854e3","#918cff"],'x1="0" y1="1" x2="1" y2="0"')}
     ${grad("lid",["#b4e8ff","#96b4ff","#7b7dff","#6241f3","#6d5ee8","#3229be"],'x1=".2" y1="0" x2=".9" y2="1"')}
     ${grad("gold",["#e9c980","#fffbe6","#e5b075"])}
     <filter id="blur" x="-70%" y="-80%" width="250%" height="300%"><feGaussianBlur stdDeviation="21"/></filter>
     <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>
     <pattern id="dots" width="16" height="16" patternUnits="userSpaceOnUse">${dot(4,4,1.2,"#787bea")}</pattern>
     <pattern id="grid" width="11" height="11" patternUnits="userSpaceOnUse">${rect(1,1,8,8,1,"#c9fcff")}</pattern>
   </defs>`;
   const tracks=seq(4,i=>turn(i*90,seq(9,j=>{
       let x=-111+j*26, y=-212-(j%4)*26, dir=j<4?-1:1;
       let d=`M${x} -130 V${y}l${dir*63} -63v-${66+j%3*38}`;
       return path(d,"#aaaeef",1.15)+dot(x+dir*63,y-129-j%3*38,3,"#e0e7ff",'stroke="#949bf1"')+
         (j%3===1?path(d,"#665dff",3,`class="pulse" style="animation-delay:-${i+j*.6}s"`):"");
   })));
   const wires=seq(4,i=>turn(i*90,seq(17,j=>{
       let x=-112+j*14;
       let y=-124-Math.abs(8-j)*2;
       return path(`M${x} -154V${y} L${x*.68} ${y+26} V-65`,"#686de5",1.25)+dot(x,-154,2.7,"white");
   })));
   const connector=seq(4,i=>turn(i*90,seq(26,j=>rect(-123+9.6*j,-140,5,14,1.5,"url(#gold)",'stroke="#bb9b6c" stroke-width=".5"'))));
   const micro=seq(4,i=>turn(i*90,seq(22,j=>rect(-96+9*j,-113,4.6,11,1,"#e0f6ff"))));
   const shadow=(y,w,h,op)=>`<ellipse cx="387" cy="${y}" rx="${w}" ry="${h}" opacity="${op}" fill="#5545d5" filter="url(#blur)"/>`;
   const lid=body(176,127,18,"url(#bevel)","url(#lid)","#efedff",16)+
       face(176,ring(122,13,"#cbd2ff",1)+ring(115,10,"#d0edff",.8)+
        rect(-105,-105,210,210,9,"url(#dots)",'opacity=".22"')+
        `<text text-anchor="middle" y="15" fill="#ffffff" font-family="Segoe UI,Arial,sans-serif" font-size="65" font-weight="700" letter-spacing="-2">NLM</text>`+
        seq(11,i=>rect(-27+i*5,38,2,5,1,"#c8ecff"))+dot(-102,-102,3,"white")+
        seq(4,i=>turn(i*90,path("M-112 -86v-15q0 -11 11 -11h15","#fff",2))));
   const mid=body(262,146,14,"url(#side)","url(#die)","#e1f1ff")+face(262,connector+
        square(99,8,"#4a4cc8")+ring(121,10,"#b3ccff",2)+ring(97,10,"#f2f3ff",3)+
        rect(-85,-85,170,170,4,"url(#grid)",'opacity=".58"')+micro);
   const lower=body(343,165,11,"url(#side)","url(#plate)","#ffffff")+face(343,
        wires+ring(160,14,"#fff",2)+ring(148,10,"#ffffff",1)+square(92,12,"#848bfc")+micro+
        seq(4,i=>turn(i*90,dot(-133,-133,8,"#717ee7",'stroke="white" stroke-width="2"')+dot(-133,-133,5,"#353785"))));
   const rails=seq(2,i=>seq(6,j=>{
     let x=385+(i?1:-1)*(128+j*13);
     let y=361-j*7;
     return path(`M${x} ${y}v-87`,"#8e86ff",1.25,'stroke-dasharray="3 5"')+dot(x,y,3,"white",'stroke="#948eff"')+
         dot(x,y-48,2.4,"#77f4ff",`class="bit" style="animation-delay:-${j*.2}s"`);
   }));
   let svg=`<svg viewBox="0 0 770 555" class="silicon" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${defs}
     <g opacity=".55">${face(360,tracks)}</g>
     ${shadow(431,200,55,.34)}
     <g class="wafer lower">${lower}</g>
     ${rails}${shadow(315,130,43,.38)}
     <g class="wafer mid">${mid}</g>
     ${shadow(246,123,35,.55)}
     <g class="wafer upper">${face(201,square(124,14,"#a9fbff"),"")}${lid}</g>
     <g class="leaders">${path("M515 126l61 -35h75M216 258l-74 -43h-63M555 377l68 39h60","#7780b8",1.1)}
     ${[[515,126],[216,258],[555,377]].map(([x,y])=>dot(x,y,5,"white",'stroke="#7a85d4"')+dot(x,y,2.5,"#5655df")).join("")}
     <text x="576" y="79">Profiler</text><text x="78" y="203">Compiler</text><text x="614" y="440">Runtime</text></g>
     </svg>`;
   return svg;
 }
 function board(b){
   const [dark,light]=b.color;
   const id="pcb"+b.id, isTiny=b.id==="rv1106g3"||b.id==="rv1106g2"||b.id==="milkv-duo"||b.id==="licheerv-nano";
   let w=isTiny?186:206,h=isTiny?79:129, rad=isTiny?5:9;
   let svg=`<defs>${grad(id,[light,dark])}${grad(id+"m",["#6f7886","#f7fbff","#a3aebf","#e3eaf4"])}${grad(id+"s",["#505467","#1a1e2e","#0f1524"])}</defs>`;
   const metal="url(#"+id+"m)", carbon="url(#"+id+"s)";
   const layer=(x,y,a,c,r,color,depth=0,base="#1f2639")=>rect(x-depth*.42,y+depth,a,c,r,base)+rect(x,y,a,c,r,color);
   const via=(x,y)=>dot(x,y,5.2,"#ecc590",'stroke="#f7ddb5"')+dot(x,y,3.3,"#535b6a");
   const chip=(x,y,size,label)=>layer(x,y,size,size,2,carbon,3)+rect(x+2,y+2,size-4,size-4,1,"none",'stroke="#929db4" stroke-width=".45"')+
     dot(x+5,y+5,1.1,"#deebff")+`<text font-size="${size/6.5}" fill="#e8e9f4" font-family="Arial" font-weight="bold" x="${x+size/2}" text-anchor="middle" y="${y+size/2+2}">${label}</text>`;
   let pcb=layer(0,0,w,h,rad,"url(#"+id+")",6,dark)+rect(2,2,w-4,h-4,rad-1,"none",'stroke="#ffffff" stroke-width=".45" opacity=".42"');
   pcb+=seq(30,i=>path(`M${9+i*5} ${h-4}v-${10+i%7*3} l${8+i%4} -${8+i%4}V9`,"#e9edff",.65,'opacity=".25"'));
   pcb+=seq(9,i=>seq(6,j=>{
     let x=13+i*20,y=14+j*(h-22)/6,a=(i+j)%4===0?9:4;
     return layer(x,y,a,3,.6,(i+j)%3===0?"#cfad83":"#30313c",1)+rect(x,y,1,3,0,"#ecf1ff")+rect(x+a-1,y,1,3,0,"#ecf1ff");
   }));
   const io=(x,y,n)=>layer(x,y,2+n*5,11,1,"#22283b",2)+seq(n,i=>seq(2,j=>rect(x+i*5+2,y+j*5+1,2.4,3,.3,"#f6ce7c")));
   const usb=(y,width,height)=>layer(w-width+3,y,width,height,1,metal,10,"#60697d")+rect(w-width+5,y+1,width-4,1,0,"white")+rect(w-1,y+3,4,height-6,.5,"#1c3152");
   if(isTiny){
     pcb+=seq(21,i=>seq(2,j=>dot(15+i*7.7,j===0?5:h-5,2.5,"#ebca8e")+dot(15+i*7.7,j===0?5:h-5,1.5,"#474952")));
     pcb+=chip(69,18,42,b.mark)+chip(31,24,25,"")+layer(-4,24,24,28,3,metal,5,"#5b6576")+layer(124,20,13,38,1,"#ecebe3",3);
     pcb+=rect(152,15,23,48,2,carbon)+seq(7,i=>rect(158,19+i*6,19,3,.3,"#b5b8c2"));
   }else{
     pcb+=io(21,5,22);
     if(b.id.startsWith("jetson")){
       pcb+=layer(35,24,100,73,3,"#212630",6)+seq(16,i=>layer(39+i*6,27,4,65,1,"#494b57",7))+dot(84,52,28,"#10151e")+seq(9,i=>group(`translate(84 52) rotate(${40*i})`,rect(1,-25,10,23,5,"#454854")))+dot(84,52,9,"#191e26");
     }else{
       pcb+=chip(65,37,52,b.mark)+chip(124,41,25,"")+chip(124,71,25,"")+chip(27,38,21,"");
       if(b.id==="orangepi-aipro")pcb+=seq(12,i=>layer(65+i*4,38,2.5,48,.2,metal,6,"#626f81"));
     }
     pcb+=layer(36,h-13,27,16,2,metal,6,"#6d7888")+layer(80,h-13,21,16,2,metal,6,"#6d7888")+layer(113,h-13,21,16,2,metal,6,"#6d7888");
     pcb+=usb(8,33,31)+usb(46,29,29)+(b.id==="stm32n6"?chip(170,81,20,""):usb(83,29,28));
     pcb+=via(10,10)+via(10,h-10)+via(157,10)+via(157,h-10);
     pcb+=layer(-2,27,16,21,2,metal,4,"#768291")+io(8,91,4);
   }
   let angle=b.id==="orangepi-aipro"||b.id==="stm32n6"?".91 .25 -.5 .75":".94 -.23 .5 .75";
   let base="translate(152 87) matrix("+angle+" 0 0) translate("+(-w/2)+" "+(-h/2)+")";
   return `<svg class="board" aria-hidden="true" viewBox="0 0 304 180" xmlns="http://www.w3.org/2000/svg">${svg}${group(base,rect(-6,15,w+10,h,9,"#263c6b",'opacity=".27" style="filter:blur(10px)"')+pcb)}</svg>`;
 }
 return {hero,board};
})();
