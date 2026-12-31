const W=2000,H=1320
const walls=[],objects=[]
function wall(...v){walls.push(v)}
function item(type,x,y,w,h){objects.push([x,y,w,h,type])}

 for(let x of [0,820]){
 for(let y of [0,530]){
 let side=x?820:364,top=y?530:294
 wall(side,y?680:0,16,160);wall(x?982:0,top,218,16)
 wall(side,y?530:244,16,66);wall(x?820:300,top,80,16)
 }
 }
 wall(0,0,W,16);wall(0,H-16,W,16);wall(0,0,16,H);wall(W-16,0,16,H)
 for(let [y,l] of [[0,114],[216,122],[488,151],[756,84]])wall(1184,y,16,l)
 for(let [x,l] of [[0,210],[324,220],[667,236],[1024,176],[1320,270],[1710,155]])wall(x,824,l,16)
 // Staggered gaps around the archive and the garden.
 wall(1410,164,16,182);wall(1410,498,16,204)
 wall(1750,262,16,296);wall(456,936,16,220);wall(1192,1012,16,292)
 wall(767,980,270,16);wall(1510,1024,260,16)
 for(let [x,y] of [[1220,40],[1455,505],[1700,696],[780,1040],[50,1024]]){
 item('box',x,y,98,56);item('shelf',x+98,y,84,56);item('cabinet',x+182,y,80,56)
 }
 item('bridge',1482,40,320,56);item('bridge',312,1024,134,56)
 item('bridge',1717,505,33,56)
 for(let [x,y] of [[1512,195],[1512,351],[1532,651],[1830,216],[1830,387],[1830,541],[545,1060],[1265,910],[1320,1116],[1740,1160]])item('shelf',x,y,108,53)
 for(let [x,y] of [[265,36],[477,22],[1225,675],[1230,526],[1880,24],[1640,1054],[1040,906],[96,1134]])item('cabinet',x,y,80,56)
 for(let [x,y] of [[1234,285],[1495,893],[618,1174],[242,896],[1524,1195]])item('table',x,y,158,72)
 for(let [x,y] of [[50,920],[824,1194],[1625,110],[1230,1213]])item('sofa',x,y,166,58)
 for(let [x,y] of [[614,898],[1068,1164],[1418,1200],[1850,1035],[943,882],[1649,284]])item('planter',x,y,92,80)
 for(let [x,y] of [[400,1210],[510,865],[720,946],[730,1100],[1110,1090],[1262,1013],[1810,904],[1880,1196],[277,1186],[157,858]])item('plant',x,y,38,38)
 // A low passage through the old meeting rooms.
 item('duct',218,292,82,20);item('duct',900,528,82,20)
 item('duct',1590,824,120,16);item('duct',210,824,114,16)
 wall(457,232,286,16);wall(457,592,286,16)
 wall(457,245,16,114);wall(727,481,16,114)
 item('desk',70,79,172,53);item('desk',132,199,172,53)
 item('sofa',923,64,174,58);item('table',927,184,158,63)
 item('table',105,650,180,80)
 item('desk',880,597,172,53);item('desk',956,720,172,53)
 item('desk',535,310,172,53);item('sofa',500,485,150,58)
 for(let [x,y] of [[93,394],[340,391],[761,394],[1040,394],[38,564],[1086,569]])item('box',x,y,98,56)
 for(let [x,y] of [[195,22],[40,227],[846,45],[1118,226],[45,755],[312,563],[857,750],[676,530],[474,395],[1141,360],[530,155],[630,648]])item('plant',x,y,38,38)

const low=type=>['table','desk','duct','bridge'].includes(type)
const cabinets=objects.filter(o=>o[4]==='cabinet')
const overlap=(x,y,r,[a,b,w,h])=>x>a-r&&x<a+w+r&&y>b-r&&y<b+h+r
const under=(a,r=15)=>a.z<1&&objects.some(o=>low(o[4])&&overlap(a.x,a.y,r,o))
function nearby(a){
 return cabinets.findIndex(([x,y,w,h])=>Math.abs(a.x-x-w/2)<w/2+22&&a.y>=y+h&&a.y<=y+h+66&&a.z<5)
}
function heightOf(type){return ({desk:62,table:62,box:50,sofa:45,plant:100,planter:120,shelf:102,cabinet:145,bridge:145,duct:220})[type]||220}
function surface(x,y,r=14,crawl=false){
 let top=0
 for(let [a,b,w,h,type] of objects)if(!(crawl&&low(type))&&x>a-r&&x<a+w+r&&y>b-r&&y<b+h+r)top=Math.max(top,heightOf(type))
 return top
}
const blocks=[...walls,...objects],dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
function free(x,y,r=15,z=0,crawl=false){
 if(x<16+r||y<16+r||x>W-16-r||y>H-16-r)return false
 for(let o of blocks){
 if(!overlap(x,y,r,o)||heightOf(o[4])<=z)continue
 if(crawl&&low(o[4])){
 if(o[4]==='duct'||o[4]==='bridge')continue
 let [a,b,w,h]=o
 if(Math.abs(x-a-w/2)<w/2-11-r||Math.abs(y-b-h/2)<h/2-11-r)continue
 }
 return false
 }
 return true
}
function clearLine(a,b,r=0){
 let dx=b.x-a.x||.00001,dy=b.y-a.y||.00001
 for(let [x,y,w,h,type] of blocks){
 if(type&&low(type)&&!r&&(a.crouch||b.crouch)&&(dist(a,b)<100||a.crouch&&b.crouch))continue
 if(type&&Math.max(a.z||0,b.z||0)>=heightOf(type))continue
 let l=(x-r-a.x)/dx,u=(x+w+r-a.x)/dx,t=(y-r-a.y)/dy,v=(y+h+r-a.y)/dy
 if(Math.max(0,Math.min(l,u),Math.min(t,v))<Math.min(1,Math.max(l,u),Math.max(t,v)))return false
 }
 return true
}
