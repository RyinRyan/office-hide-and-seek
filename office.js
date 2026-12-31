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
 wall(0,0,1200,16);wall(0,824,1200,16);wall(0,0,16,840);wall(1184,0,16,840)
 wall(457,232,286,16);wall(457,592,286,16)
 wall(457,245,16,114);wall(727,481,16,114)
 item('desk',70,79,172,53);item('desk',132,199,172,53)
 item('sofa',923,64,174,58);item('table',927,184,158,63)
 item('table',105,650,180,80)
 item('desk',880,597,172,53);item('desk',956,720,172,53)
 item('desk',535,310,172,53);item('sofa',500,485,150,58)
 for(let [x,y] of [[93,394],[340,391],[761,394],[1040,394],[38,564],[1086,569]])item('box',x,y,98,56)
 for(let [x,y] of [[294,56],[40,227],[846,45],[1118,226],[45,755],[312,563],[857,750],[676,530],[474,395],[1141,360],[530,155],[630,648]])item('plant',x,y,38,38)

function heightOf(type){return ({desk:62,table:62,box:50,sofa:45,plant:100})[type]||220}
function surface(x,y,r=14){
 let top=0
 for(let [a,b,w,h,type] of objects)if(x>a-r&&x<a+w+r&&y>b-r&&y<b+h+r)top=Math.max(top,heightOf(type))
 return top
}
const blocks=[...walls,...objects],dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
function free(x,y,r=15,z=0){
 return x>=16+r&&y>=16+r&&x<=1184-r&&y<=824-r&&!blocks.some(([a,b,w,h,type])=>heightOf(type)>z&&x>a-r&&x<a+w+r&&y>b-r&&y<b+h+r)
}
function clearLine(a,b,r=0){
 let dx=b.x-a.x||.00001,dy=b.y-a.y||.00001
 for(let [x,y,w,h,type] of blocks){
 if(type&&Math.max(a.z||0,b.z||0)>=heightOf(type))continue
 let l=(x-r-a.x)/dx,u=(x+w+r-a.x)/dx,t=(y-r-a.y)/dy,v=(y+h+r-a.y)/dy
 if(Math.max(0,Math.min(l,u),Math.min(t,v))<Math.min(1,Math.max(l,u),Math.max(t,v)))return false
 }
 return true
}
