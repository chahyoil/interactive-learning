"use strict";
/* ═════════ 요약표 ═════════ data-go="레슨 id:단계"를 누르면 그 레슨으로 가요 */
const SHEET=()=>{
  const to=(id,t)=>`<a data-go="${id}:1" role="link" tabindex="0">${t}</a>`;
  const card=(t,b,w)=>`<section class="card${w?" wide":""}"><h3>${t}</h3>${b}</section>`;
  const roman=n=>{ let s=""; for(const [v,r] of [[1000,"M"],[900,"CM"],[500,"D"],[400,"CD"],[100,"C"],[90,"XC"],[50,"L"],[40,"XL"],[10,"X"],[9,"IX"],[5,"V"],[4,"IV"],[1,"I"]]) while(n>=v){ s+=r; n-=v; } return s; };
  const bead=n=>[...String(n)].map(d=>`${d>=5?1:0}+${d%5}`).join(" · ");
  const bin=n=>n.toString(2);
  const pw=seq(5,i=>[i+1,2**(i+1)]);
  const diff=seq(6,i=>(i+1)**2+(i+1)+1);
  const d1=diff.slice(1).map((v,i)=>v-diff[i]), d2=d1.slice(1).map((v,i)=>v-d1[i]);
  const comp=(a,b)=>{ const c=99-b, s=a+c; return `${a} − ${b} = ${a} + ${c} = ${s} → 맨 앞 1을 떼어 더하면 ${s-100+1}`; };
  const tr=[["1945","에니악(진공관)",18000],["1971","인텔 4004",2300],["1978","인텔 8086",29000],["2020","애플 M1",16e9]];
  const dbl=Math.log2(tr[3][2]/tr[1][2]), yrs=(2020-1971)/dbl;
  return `<h1>요약표</h1><p class="lead">계산 기계의 역사를 곁에 두고 보는 표예요. 파란 글씨를 누르면 그 레슨으로 가요.</p>
<div class="sheet">
${card("자리값과 막대 계산",table(["수","로마 숫자","주판 알(윗알+아랫알)","이진수"],[7,46,249,1984].map(n=>[num(n),roman(n),bead(n),bin(n)]))+`<p>같은 3도 자리에 따라 306, 36처럼 값이 달라요. 주판은 윗알이 5, 아랫알이 1이에요. ${to("finger-count","손가락")}, ${to("sangpyo","산가지")}, ${to("abacus","주판")}, ${to("napier-bones","네이피어 막대")}</p>`)}
${card("로그와 계산자",table(["곱하기","지수로 바꾸면","답"],[[8,16],[4,32],[16,64]].map(([a,b])=>[`${a} × ${b}`,`2^${Math.log2(a)} × 2^${Math.log2(b)} = 2^${Math.log2(a)+Math.log2(b)}`,num(a*b)]))+`<p>곱셈이 지수의 덧셈이 돼요. 계산자는 이 길이를 자로 더해요. ${to("log-idea","로그")}, ${to("slide-rule","계산자")}</p>`)}
${card("톱니 올림과 차분법",table(["n","1","2","3","4","5","6"],[["n²+n+1",...diff],["1차 차분","",...d1],["2차 차분","","",...d2]])+`<p>2차식은 2차 차분이 늘 같아서 덧셈만으로 표를 이어요. 빼기는 9의 보수로: ${comp(73,28)}. ${to("pascaline","파스칼")}, ${to("leibniz-wheel","라이프니츠")}, ${to("table-error","수표 오류")}, ${to("difference-engine","차분기관")}</p>`,1)}
${card("천공카드와 프로그램",table(["이야기","구멍과 조합","배우는 곳"],[["자카드 직기 1804년","구멍 8칸이면 무늬 "+num(2**8)+"가지",to("jacquard-loom","직기")],["홀러리스 1890년","구멍 위치 하나가 한 칸의 정보",to("hollerith","인구조사")],["해석기관, 에이다","카드가 곧 순서(프로그램)",to("analytical-engine","해석기관")+", "+to("ada-lovelace","에이다")],["에니그마(원리)","26³ = "+num(26**3)+", 순서까지 "+num(26**3*6),to("enigma-principle","에니그마")+", "+to("codebreaking","해독")]]))}
${card("켜짐·꺼짐과 이진수",table(["비트 수","나타내는 가짓수","가장 큰 수"],[1,4,8,10,16].map(n=>[n,num(2**n),num(2**n-1)]))+`<p>비트가 하나 늘면 가짓수는 두 배예요. 켜짐 꺼짐 스위치는 ${to("relay-computer","릴레이")}, ${to("tube-computer","진공관")}, ${to("microprocessor","마이크로프로세서")}에서 만나요.</p>`)}
${card("저장된 프로그램",table(["단계","CPU가 하는 일"],[["가져오기","메모리 칸의 숫자 하나를 가져와요"],["읽기","그 숫자가 어떤 명령인지 풀어요"],["실행","계산하고 다음 칸으로 가요"]])+`<p>프로그램도 메모리 속 숫자라서 바꾸기 쉬워요. 이 앱의 예: 28은 ‘더하기 8번’, 38은 ‘빼기 8번’이에요. ${to("stored-program","기억 속의 프로그램")}</p>`)}
${card("트랜지스터와 칩",table(["연도","기계 또는 칩","스위치 수(어림)"],tr.map(([y,n,v])=>[y,n,big(v)]))+`<p>4004에서 M1까지 부품 수가 두 배가 된 횟수는 약 ${num1(dbl)}번이라, 평균 ${num1(yrs)}년마다 두 배예요. ${to("transistor","트랜지스터")}, ${to("integrated-circuit","집적회로")}, ${to("early-pc","초기 개인용 컴퓨터")}</p>`,1)}
</div>`;
};
