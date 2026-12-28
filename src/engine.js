/* Ranking engine. Every pick is kept, and the whole list is re-fitted from all of them (Bradley-Terry with a prior). */
const RankEngine=(()=>{
const sg=x=>1/(1+Math.exp(-x)),PV=4;
const cdf=x=>{const t=1/(1+.2316419*Math.abs(x)),d=.3989423*Math.exp(-x*x/2),p=d*t*(.3193815+t*(-.3565638+t*(1.781478+t*(-1.821256+t*1.330274))));return x>0?1-p:p};
function inv(H){const n=H.length,L=H.map(()=>new Float64Array(n));for(let i=0;i<n;i++)for(let j=0;j<=i;j++){let s=H[i][j];for(let k=0;k<j;k++)s-=L[i][k]*L[j][k];L[i][j]=i==j?Math.sqrt(Math.max(s,1e-9)):s/L[j][j]}
 const I=H.map(()=>new Float64Array(n));for(let c=0;c<n;c++){const y=new Float64Array(n);for(let i=c;i<n;i++){let s=i==c?1:0;for(let k=c;k<i;k++)s-=L[i][k]*y[k];y[i]=s/L[i][i]}for(let i=n-1;i>=0;i--){let s=y[i];for(let k=i+1;k<n;k++)s-=L[k][i]*I[k][c];I[i][c]=s/L[i][i]}}return I}
/* ids: songs. picks: [a,b,r] with r = 1 if a won, 0 if b won, .5 if too close */
function fit(ids,picks){const n=ids.length,ix=new Map(ids.map((d,i)=>[d,i])),P=picks.map(p=>[ix.get(p[0]),ix.get(p[1]),p[2]]).filter(p=>p[0]!=null&&p[1]!=null);let m=new Float64Array(n),C=[];
 for(let it=0;it<9;it++){const g=new Float64Array(n),H=Array.from({length:n},()=>new Float64Array(n));for(let i=0;i<n;i++){g[i]=-m[i]/PV;H[i][i]=1/PV}
  for(const[a,b,r]of P){const p=sg(m[a]-m[b]),w=p*(1-p);g[a]+=r-p;g[b]-=r-p;H[a][a]+=w;H[b][b]+=w;H[a][b]-=w;H[b][a]-=w}
  C=inv(H);let big=0;for(let i=0;i<n;i++){let d=0;for(let k=0;k<n;k++)d+=C[i][k]*g[k];d=Math.max(-2,Math.min(2,d));m[i]+=d;big=Math.max(big,Math.abs(d))}if(big<1e-4)break}
 const order=ids.map((_,i)=>i).sort((a,b)=>m[b]-m[a]),vd=(i,j)=>Math.max(1e-6,C[i][i]+C[j][j]-2*C[i][j]);
 const spread=i=>{let s=0;for(let j=0;j<n;j++)if(j!=i){const p=cdf((m[i]-m[j])/Math.sqrt(vd(i,j)));s+=p*(1-p)}return Math.sqrt(s)};
 return{ids,ix,m,order,vd,spread,n}}
const key=(a,b)=>a<b?a+'|'+b:b+'|'+a;
function counts(picks){const c={};for(const p of picks)c[key(p[0],p[1])]=(c[key(p[0],p[1])]||0)+1;return c}
const gain=(f,i,j,c)=>{const p=sg(f.m[i]-f.m[j]);return p*(1-p)*f.vd(i,j)/(1+2*(c||0))};
/* best opponent for one song */
function rival(f,id,picks,skip){const i=f.ix.get(id),c=counts(picks);let b=null,v=-1;for(let j=0;j<f.n;j++){if(j==i||skip?.has(f.ids[j]))continue;const g=gain(f,i,j,c[key(id,f.ids[j])]);if(g>v){v=g;b=f.ids[j]}}return b}
/* best rematch anywhere in the list */
function rematch(f,picks,skip){const c=counts(picks);let b=null,v=-1;for(let i=0;i<f.n;i++)for(let j=i+1;j<f.n;j++){const k=key(f.ids[i],f.ids[j]);if(skip?.has(k))continue;const g=gain(f,i,j,c[k]);if(g>v){v=g;b=[f.ids[i],f.ids[j]]}}return b}
const need=n=>n<2?0:Math.min(n-1,Math.ceil(Math.log2(n)));
return{fit,rival,rematch,need,key}})();
if(typeof module!='undefined')module.exports=RankEngine;
