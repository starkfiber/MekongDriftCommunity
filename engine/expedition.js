// Positions are art-directed offsets on compressed rivers, in downstream order.
export const sights={
 hau:[-52,'Ninh Kiều · Lotus bridge','Cầu đi bộ Ninh Kiều'],
 bassac:[64,'Phnom Penh · Royal Palace','Hoàng cung Phnom Penh'],
 cham:[.54,'Kampong Cham · Bamboo crossing','Cầu tre Kampong Cham'],
 treng:[.30,'Stung Treng · Flooded grove','Rừng ngập nước Stung Treng'],
 islands:[72,'Pakse · Lao-Nippon Bridge','Cầu Hữu nghị Lào – Nhật'],
 mun:[-61,'Khong Chiam · Two rivers','Khong Chiam · Hai dòng nước']
};
export const flags={vn:'🇻🇳',kh:'🇰🇭',la:'🇱🇦',th:'🇹🇭'};
export function expedition(c){
 const data=sights[c.river.id];
 if(!data)return;
 const f=data[0],length=c.map.meters;
 c.sight={label:data,d:((f<0?length+f:f<1?length*f:f)-length*c.fraction(0))*c.sign};
 // Same bottlenecks on the return journey. Leave side channels clear at splits.
 const width=c.width;
 c.width=d=>{
   const u=c.fraction(d)*length;
   const wave=Math.sin(u*.0237+.4*Math.sin(u*.012));
   return Math.max(10.6,width(d)+4.6*wave+3*Math.max(0,1-Math.abs(d-c.sight.d)/55));
 };
 for(const item of c.items){
   if(item.kind!=='rock'&&item.kind!=='falls')continue;
   const m=c.center(item.d);
   item.x=m+Math.sign(item.x-m)*(c.width(item.d)-(item.kind==='rock'?3.65:.3));
 }
}
export function slalom(c,level){
 const gates=[];
 for(let d=76;d<c.length-26;d+=Math.max(86,120-level*6)){
   if(c.items.some(a=>['rock','island'].includes(a.kind)&&Math.abs(a.d-d)<18))continue;
   const offset=(gates.length%2?1:-1)*(2.5+.35*level);
   gates.push({d,x:c.center(d)+offset,r:5.4-level*.33});
 }
 return {level,gates,index:0,clears:0,streak:0,par:c.length/17};
}
export function scoreLine(c,p){
 const race=c.slalom,g=race?.gates[race.index];
 if(!g||p.d<g.d)return;
 race.index++;
 if(!p.wreck&&Math.abs(p.x-g.x)<=g.r){
   race.clears++;race.streak++;
   if(race.streak%3===0)p.boost=Math.max(p.boost,1.6);
 }else race.streak=0;
}
