// Namaz vakti hesabı (sayfadakiyle aynı)
const R=Math.PI/180,sin=x=>Math.sin(x*R),cos=x=>Math.cos(x*R),tan=x=>Math.tan(x*R),asin=x=>Math.asin(x)/R,acos=x=>Math.acos(Math.max(-1,Math.min(1,x)))/R,atan2=(a,b)=>Math.atan2(a,b)/R,fix=(a,b)=>{a=a-b*Math.floor(a/b);return a<0?a+b:a};
function calc(dt,lat,lng){
  let y=dt.getFullYear(),m=dt.getMonth()+1;const d=dt.getDate(),tz=3;
  if(m<=2){y--;m+=12}const A=Math.floor(y/100),B=2-A+Math.floor(A/4);
  const jd0=Math.floor(365.25*(y+4716))+Math.floor(30.6001*(m+1))+d+B-1524.5-lng/360;
  const sun=t=>{const D=jd0+t/24-2451545,g=fix(357.529+.98560028*D,360),q=fix(280.459+.98564736*D,360),L=fix(q+1.915*sin(g)+.02*sin(2*g),360),e=23.439-.00000036*D,RA=fix(atan2(cos(e)*sin(L),cos(L))/15,24);return{dec:asin(sin(e)*sin(L)),eq:q/15-RA}};
  const noon=t=>fix(12-sun(t).eq,24);
  const at=(a,t,ccw)=>{const s=sun(t),T=acos((-sin(a)-sin(s.dec)*sin(lat))/(cos(s.dec)*cos(lat)))/15;return noon(t)+(ccw?-T:T)};
  const asr=t=>{const s=sun(t);return at(-Math.atan(1/(1+tan(Math.abs(lat-s.dec))))/R,t)};
  let t=[5,6,12,13,18,18];
  for(let k=0;k<2;k++)t=[at(18,t[0],1),at(.833,t[1],1),noon(t[2]),asr(t[3]),at(.833,t[4]),at(17,t[5])];
  const adj=tz-lng/15,tune=[0,-7,5,4,7,0];
  return t.map((h,i)=>{const r=new Date(dt.getFullYear(),dt.getMonth(),dt.getDate());r.setMinutes(Math.round((h+adj)*60+tune[i]));return r});
}
