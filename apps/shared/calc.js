"use strict";
/* 긴 코스의 레슨들이 함께 쓰는 계산과 도우미. parts.js 다음에 불러와요. */
const SIM="작은 모형으로 실제 계산한 값이에요.", EX="숫자는 설명을 위해 만든 예시예요.", GAP='<div style="height:9px"></div>';
const rng=seed=>()=>{ seed=seed+0x6D2B79F5|0; let t=Math.imul(seed^seed>>>15,1|seed); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
const expo=(r,mean)=>-Math.log(1-r())*mean;
const poisson=(r,m)=>{ let k=0, p=Math.exp(-m), s=p, u=r(); while(u>s&&k<99){ k++; p*=m/k; s+=p; } return k; };
const num=v=>Math.round(v).toLocaleString("ko-KR");
const num1=v=>(Math.abs(v*10-Math.round(v*10))>1e-6?"약 ":"")+v.toLocaleString("ko-KR",{maximumFractionDigits:1});
// 큰 수를 만·억으로 읽기 쉽게
const big=v=>{ const f=(x,u)=>(x>=100?num(x):String(Math.round(x*10)/10))+u; return v>=1e12?f(v/1e12,"조"):v>=1e8?f(v/1e8,"억"):v>=1e4?f(v/1e4,"만"):v>=10?num(v):String(Math.round(v*10)/10); };
const bytes=v=>{ for(const [u,k] of [["PB",1e15],["TB",1e12],["GB",1e9],["MB",1e6]]) if(v>=k) return (v/k>=100?num(v/k):String(Math.round(v/k*10)/10))+u; return num(v/1e3)+"KB"; };
const ms=v=>v>=9950?Math.round(v/1000)+"초":v>=1000?(v/1000).toFixed(1)+"초":v>0&&v<1?v.toFixed(1)+"ms":Math.round(v)+"ms";
const josa=(w,a,b)=>`‘${w}’${(w.charCodeAt(w.length-1)-0xAC00)%28?a:b}`;
const pickN=(label,key,vals,cur,unit)=>`<div class="lb">${label}</div><div class="picks">${vals.map(v=>`<button type="button" data-set="${key}" data-val="${v}" aria-pressed="${v===cur}">${v}${unit}</button>`).join("")}</div>`;
const memo=f=>{ const m={}; return (...a)=>m[a.join()]??=f(...a); };
// 글자를 32비트 숫자로 바꾸는 해시 (FNV-1a로 섞고 한 번 더 흩뜨려요)
const hash=s=>{ let h=2166136261; for(const c of s){ h^=c.codePointAt(0); h=Math.imul(h,16777619); } h^=h>>>16; h=Math.imul(h,2246822507); h^=h>>>13; h=Math.imul(h,3266489909); return (h^h>>>16)>>>0; };
const mean=a=>a.reduce((x,y)=>x+y,0)/a.length, pickP=(a,p)=>{ const s=[...a].sort((x,y)=>x-y); return s[Math.min(s.length-1,Math.floor(s.length*p))]; }, pick99=a=>pickP(a,.99);
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
// 막대그래프: 값 목록을 한 줄 기둥으로. o={x,y,sp,w,d,unit,tone(i),id}
const chart=(v,o={})=>{ const {y=0,sp=44,w=34,d=56,unit=1,id="ch",min=4}=o, x=o.x??-(v.length-1)*sp/2; return v.map((k,i)=>part("bar",id+i,x+i*sp,y,{w,d,h:Math.max(min,k*unit),m:o.tone?.(i)||"acc",grow:1,delay:i*(o.lag??25)})); };
const go2=(dur=1.6,tone="sun",n=2)=>({n,dur,tone});
// 이미 있는 레슨에 단계를 이어 붙여요: more(레슨,{init:{…},acts:{…},goals:[[제목,새 단계 중 몇 번째(0부터)],…],steps:[{…, hud:S=>[…]}]}) 새 단계마다 hud를 꼭 적어요.
const more=(l,o)=>{ const n0=l.steps.length, init=l.init, hud=l.hud; l.init=()=>({...init(),...o.init}); l.hud=S=>S.step<n0?hud(S):l.steps[S.step].hud(S); Object.assign(l.acts??={},o.acts); (o.goals||[]).forEach(([t,i])=>l.goals.push([t,n0+i])); l.steps.push(...o.steps); };
