// Schematic travel chart. Two enlarged insets keep close pins individually visible.
const stops=[[126.5,33.5],[103.8,1.4],[114.2,22.3],[116.4,39.9],[121.5,31.2],[114.1,22.6],[113.2,23.4],[118.1,24.5],[106.6,26.6],[112.5,37.9],[100.2,25.8],[100.2,36.9],[117.1,36.3],[113,34.5],[113.3,23.2],[128.1,42],[109.4,18.3],[109.3,34.4],[114.3,34.8]];
const project=([lon,lat])=>[(lon-93)/41*640,(46-lat)/30*400];
export const pins=stops.map(([lon,lat],i)=>{
  if(i===1)return [539,339];
  if([2,5,6,14].includes(i))return [30+(lon-112.8)*79,299+(23.7-lat)*43];
  return project([lon,lat])
});
const insetLabels={zh:['珠三角','新加坡'],en:['Pearl River Delta','Singapore']};
export function paintChart(ctx,lang='zh'){
  ctx.fillStyle='#b5cbd9';ctx.fillRect(0,0,640,400);
  function land(points){
    ctx.fillStyle='#eae7d7';ctx.strokeStyle='#879fa9';ctx.lineWidth=2;ctx.beginPath();
    points.map(project).forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();ctx.stroke()
  }
  land([[90,50],[138,50],[135,45],[130.6,42.4],[129.3,41.7],[129.5,39.9],[127.5,39.1],[129.5,36.0],[129.1,35.1],[126.6,34.4],[126.1,35.6],[126.5,37.5],[125,38.2],[124.4,39.8],[123.1,39.5],[121.2,38.7],[121.7,40.6],[119.3,39.3],[117.9,39.0],[118.6,37.7],[120.7,37.8],[122.7,37.4],[120.1,35.8],[119.2,34.7],[121.1,32.6],[121.9,31.1],[121.1,30.4],[121.9,29.8],[120.7,28],[119.6,26.3],[118.2,24.5],[116.5,23.4],[114.2,22.3],[113.6,22.5],[112.2,21.7],[110.5,21.2],[110.2,20.2],[109.8,21.4],[108,21.6],[106.2,20],[105.7,19],[106.7,17],[108,16],[90,13]]);
  land([[108.6,19.4],[109.3,20.1],[110.7,20.0],[111.0,19.4],[110.0,18.3],[109.3,18.2]]);
  land([[120.0,23.5],[121.4,25.3],[122,25.0],[121.2,22.6],[120.7,21.9]]);
  land([[125.9,33.25],[126.8,33.55],[126.9,33.3],[126.1,33.15]]);
  ctx.strokeStyle='#94a7af77';ctx.lineWidth=1;
  for(let x=0;x<640;x+=40){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,400);ctx.stroke()}
  for(let y=0;y<400;y+=40){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(640,y);ctx.stroke()}
  ctx.strokeStyle='#7e94a3';ctx.strokeRect(6,6,628,388);
  for(const [x,y,w,h] of [[23,295,140,85],[503,308,102,68]]){
    ctx.fillStyle='#c8dbe1';ctx.fillRect(x,y,w,h);ctx.strokeRect(x,y,w,h)
  }
  ctx.fillStyle='#e8e4d4';ctx.beginPath();ctx.moveTo(24,296);ctx.lineTo(162,296);ctx.lineTo(162,353);ctx.lineTo(132,363);ctx.lineTo(96,339);ctx.lineTo(82,354);ctx.lineTo(56,375);ctx.lineTo(24,374);ctx.fill();
  ctx.beginPath();ctx.ellipse(543,340,19,7,-.2,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#586e80';ctx.font='16px Georgia';ctx.fillText('N ↑',580,30);
  ctx.font='17px "Segoe UI",sans-serif';ctx.fillText(insetLabels[lang][0],23,287);ctx.fillText(insetLabels[lang][1],503,300);
}
