"use strict";
/* 4장. awk 깊게 */
if(typeof module!=="undefined") global.SW=require("./mission.js");
const CH4=(()=>{
/* 채점 도우미: 명령 모양은 보지 않고 화면에 나온 줄을 봐요. 1,234 같은 쉼표는 지우고 견줘요. */
const lines=s=>s.replace(/\b\d{1,3}(,\d{3})+\b/g,m=>m.replace(/,/g,"")).split("\n").map(x=>x.trim()).filter(Boolean);
const out=(w,res,min=1,max=1e9)=>w.recs.some(r=>{ if(r.code!==0) return false; const L=lines(r.out); return L.length>=min&&L.length<=max&&res.every(e=>L.some(l=>e.test(l))); });
const raw=(w,res,min=1,max=1e9)=>w.recs.some(r=>{ if(r.code!==0) return false; const L=r.out.split("\n").map(x=>x.trim()).filter(Boolean); return L.length>=min&&L.length<=max&&res.every(e=>L.some(l=>e.test(l))); });
// 만든 스크립트를 조용히 돌려 봐요
const run=(w,cmd)=>lines(w.sh(cmd,{user:"dev",cwd:"/home/dev"}).out);
const file=(w,n)=>w.txt("/home/dev/"+n);
const data=w=>{ w.put("/home/dev/orders.csv",w.txt("/app/order/data/orders-202612.csv")); w.put("/home/dev/members.csv",w.txt("/app/order/data/members.csv")); };
const night=w=>{ const a=w.txt("/app/order/logs/app.log").split("\n"), i=a.findIndex(l=>l.startsWith("2027-01-11 02:09")), j=a.findIndex(l=>l.includes("batch finished")); w.put("/home/dev/night.log",a.slice(i,j+1).join("\n")+"\n"); };
const old=w=>{ w.put("/home/dev/access-0110.log",w.sh("zcat /var/log/nginx/access.log-20270110.gz").out); };
const asset=[["web01","10.10.20.11","web","minsu"],["web02","10.10.20.12","web","minsu"],["db01","10.10.30.21","db","jiyoung"],["repo01","10.10.10.5","repo","minsu"]].map(([h,i,r,o])=>`host: ${h}\nip: ${i}\nrole: ${r}\nowner: ${o}\n`).join("\n");

return [
SW.lesson({ id:"acol", title:"awk 첫걸음: 칸과 조건", sub:"표처럼 생긴 글에서 원하는 칸과 줄만 골라내요.",
  goals:[["-F로 나누는 글자를 정하고 칸을 골라요",0],["NR, NF, $NF를 써요",1],["조건을 여러 개 섞어요",3],["출력 모양을 OFS로 바꿔요",5]], key:"awk -F NR NF $NF OFS 칸 조건 csv 필드",
  setup:data,
  steps:[
  { n:"칸 고르기", h:"awk는 한 줄을 칸으로 나눠요", b:`<p><code>awk</code>는 파일을 <b>한 줄씩</b> 읽어요. 읽은 줄을 칸으로 쪼개서 첫 칸은 <code>$1</code>, 둘째 칸은 <code>$2</code>에 담아요. <code>$0</code>은 줄 전체예요. 그리고 <code>{ }</code> 안의 일을 줄마다 해요.</p><p>연습용으로 지난달 주문을 내 집의 <code>orders.csv</code>로 복사해 뒀어요. {{head -4 orders.csv}} 를 보면 쉼표로 나뉘어 있어요. awk는 보통 빈칸으로 나누니까 <code>-F,</code>로 쉼표를 알려 줘요.</p><p>{{awk -F, '{print $3, $4}' orders.csv | head -5}} 는 지역과 상품만 보여 줘요. 프로그램은 <b>작은따옴표</b>로 감싸요. 큰따옴표로 감싸면 셸이 <code>$3</code>을 먼저 바꿔 버려요.</p>`,
    t:[["지역(3번째)과 상품(4번째)을 골라 봐요",w=>out(w,[/^서울\W+keyboard$/,/^대구\W+hub$/],3)],["주문번호(1번째)와 수량(5번째)만 앞 5줄 봐요",w=>out(w,[/^order_id\W+qty$/,/^10001\W+4$/,/^10003\W+1$/],4,8)]], hint:"print $1, $5 로 바꾸고 뒤에 | head -5 를 붙여요.", sol:["awk -F, '{print $3, $4}' orders.csv | head -5","awk -F, '{print $1, $5}' orders.csv | head -5"],
    r:"<code>print $1, $5</code>의 쉼표는 두 값 사이에 빈칸을 넣어 달라는 뜻이에요. 쉼표 없이 <code>$1 $5</code>라고 쓰면 딱 붙어 나와요." },
  { n:"NR과 NF", h:"줄 번호와 칸 수도 알 수 있어요", b:`<p>awk에는 저절로 채워지는 값이 있어요.</p><ul><li><code>NR</code> 지금 읽는 줄 번호</li><li><code>NF</code> 이 줄의 칸 수</li><li><code>$NF</code> 마지막 칸. <code>$(NF-1)</code>은 끝에서 둘째 칸</li></ul><p><code>{ }</code> 앞에 조건을 쓰면 <b>조건이 맞는 줄에서만</b> 일을 해요. {{awk -F, 'NR<=3 {print NR, NF, $NF}' orders.csv}}</p><p>첫 줄은 제목이에요. 자료만 볼 때는 <code>NR&gt;1</code>을 붙여요.</p>`,
    t:[["제목 줄을 빼고 처음 주문 3건의 사용자(마지막 칸)를 1, 2, 3 번호와 함께 봐요",w=>out(w,[/^1\W+u110$/,/^2\W+u114$/,/^3\W+u117$/],3,3)],["/etc/passwd 에서 dev 계정의 로그인 셸(마지막 칸)만 뽑아요",w=>out(w,[/^\/bin\/bash$/],1,1)]], hint:"번호는 NR-1 이에요. 조건은 NR>1 && NR<=4. passwd는 -F: 로 나누고 $1==\"dev\" 인 줄의 $NF 를 찍어요.", sol:["awk -F, 'NR>1 && NR<=4 {print NR-1, $NF}' orders.csv","awk -F: '$1==\"dev\" {print $NF}' /etc/passwd"],
    r:"칸 수가 줄마다 다른 파일에서는 <code>$6</code>보다 <code>$NF</code>가 안전할 때가 많아요. 접속 로그의 걸린 시간도 맨 끝 칸이에요." },
  { n:"조건", h:"맞는 줄만 골라요", b:`<p>조건에는 <code>==</code>(같다), <code>!=</code>(다르다), <code>&gt;</code>, <code>&gt;=</code>, <code>&lt;</code>, <code>&lt;=</code>를 써요. 글자는 큰따옴표로 감싸요.</p><p>{{awk -F, '$3=="대전" {print $1, $4, $5}' orders.csv}}</p><p><code>==</code>를 <code>=</code>로 잘못 쓰면 조건이 아니라 <b>값을 넣는 것</b>이 돼요. 모든 줄이 이상하게 나오면 이 실수부터 봐요.</p>`,
    t:[["광주에서 들어온 monitor 주문의 주문번호와 수량을 봐요",w=>out(w,[/^10003\W+1$/,/^10078\W+1$/,/^10137\W+5$/,/^10204\W+2$/],4,4)]], hint:"조건 두 개를 && 로 이어요. 지역은 $3, 상품은 $4 예요.", sol:["awk -F, '$3==\"광주\" && $4==\"monitor\" {print $1, $5}' orders.csv"],
    r:"<code>grep 광주</code>는 어느 칸에 있든 걸려요. 칸을 정해서 고를 때는 awk가 정확해요." },
  { n:"그리고 또는", h:"&& 와 || 를 섞을 때는 괄호를 써요", b:`<p><code>&amp;&amp;</code>는 둘 다 맞을 때, <code>||</code>는 하나라도 맞을 때예요. <code>&amp;&amp;</code>가 <code>||</code>보다 먼저 묶여요. 그래서 섞을 때는 괄호를 써서 뜻을 분명히 해요.</p><pre>$4=="hub" || $4=="cable" &amp;&amp; $5&gt;=5       # hub 전부 + cable 5개 이상
($4=="hub" || $4=="cable") &amp;&amp; $5&gt;=5     # hub나 cable 중 5개 이상</pre><p>{{awk -F, '($4=="hub" || $4=="cable") && $5>=5 {print $1, $4, $5}' orders.csv}}</p>`,
    t:[["대구나 대전 주문 가운데 수량이 3개 이상인 것의 주문번호, 지역, 수량을 봐요",w=>out(w,[/^10002\W+대구\W+4$/,/^10039\W+대전\W+5$/,/^10196\W+대구\W+3$/],19,19)]], hint:"지역 조건 둘을 괄호로 묶고, 그 뒤에 && $5>=3 을 붙여요.", sol:["awk -F, '($3==\"대구\" || $3==\"대전\") && $5>=3 {print $1, $3, $5}' orders.csv"],
    r:"괄호를 빠뜨려도 오류는 안 나요. 결과만 조용히 틀려요. 보고하기 전에 몇 줄은 눈으로 확인해요." },
  { n:"계산", h:"칸끼리 계산해요", b:`<p>칸에 숫자가 있으면 바로 더하고 곱할 수 있어요. 주문 금액은 수량(<code>$5</code>)에 단가(<code>$6</code>)를 곱한 값이에요.</p><p>{{awk -F, 'NR>1 && NR<=6 {print $1, $5 "x" $6 "=" $5*$6}' orders.csv}}</p><p>따옴표 안 글자와 값을 나란히 쓰면 이어 붙어요. 조건에도 계산식을 쓸 수 있어요.</p>`,
    t:[["금액이 500000원 이상인 주문의 주문번호와 금액을 봐요",w=>out(w,[/^10007\W+840000$/,/^10009\W+630000$/,/^10013\W+1050000$/],33,34)],["그런 주문이 몇 건인지 answer 로 답해요",w=>w.is("33","33건")]], hint:"조건 자리에 $5*$6>=500000 을 써요. 줄 수는 결과 뒤에 | wc -l 을 붙여 세요.", sol:["awk -F, 'NR>1 && $5*$6>=500000 {print $1, $5*$6}' orders.csv","awk -F, 'NR>1 && $5*$6>=500000' orders.csv | wc -l","answer 33"],
    r:"조건만 쓰고 <code>{ }</code>를 안 쓰면 그 줄 전체를 찍어요." },
  { n:"OFS", h:"나오는 칸 사이를 바꿔요", b:`<p><code>FS</code>는 읽을 때 나누는 글자, <code>OFS</code>는 찍을 때 사이에 넣는 글자예요. <code>BEGIN { }</code>은 <b>파일을 읽기 전에 한 번</b> 하는 일이라 여기에 정해 둬요.</p><p>{{awk 'BEGIN{FS=","; OFS=" | "} NR<=4 {print $1, $3, $4}' orders.csv}}</p><p><code>print $0</code>은 원래 줄 그대로예요. <code>OFS</code>를 적용해 전체를 찍고 싶으면 <code>$1=$1</code>로 칸을 한 번 건드려서 줄을 다시 조립해요.</p>`,
    t:[["members.csv 를 칸 사이가 ' : ' 가 되게 모두 찍어요",w=>out(w,[/^user : name : grade$/,/^u101 : 김하늘 : VIP$/,/^u116 : 황수아 : VIP$/],17,17)]], hint:"BEGIN에서 FS=\",\"; OFS=\" : \" 를 정하고, { $1=$1; print } 를 써요.", sol:["awk 'BEGIN{FS=\",\"; OFS=\" : \"} {$1=$1; print}' members.csv"],
    r:"탭으로 바꾸려면 <code>OFS=\"\\t\"</code>예요. 엑셀에 붙여 넣을 때 편해요." },
  { n:"패턴", h:"~ 로 모양이 맞는지 봐요", b:`<p><code>~</code>는 그 칸이 정규식(글자 모양)에 <b>맞는다</b>, <code>!~</code>는 맞지 않는다는 뜻이에요. 정규식은 <code>/ /</code> 사이에 써요. <code>^</code>는 처음, <code>$</code>는 끝이에요.</p><p>{{awk -F, '$2 ~ /-01$/ {print $1, $2}' orders.csv}} 는 1일 주문이에요.</p><p><code>/글자/</code>만 쓰면 줄 전체(<code>$0</code>)에서 찾아요.</p>`,
    t:[["12월 30일과 31일 주문 가운데 서울이 아닌 것의 주문번호와 지역을 봐요",w=>out(w,[/^10213\W/,/^10214\W.*광주/,/^10218\W.*부산/,/^10220\W.*광주/],4,4)]], hint:"날짜가 2026-12-3 으로 시작하면 30일 아니면 31일이에요. $2 ~ /^2026-12-3/ && $3 !~ /서울/", sol:["awk -F, '$2 ~ /^2026-12-3/ && $3 != \"서울\" {print $1, $3}' orders.csv"],
    r:"정확히 같은 값을 찾을 때는 <code>==</code>가 나아요. <code>~ /u10/</code>은 u100부터 u109까지 다 걸려요." }] }),

SW.lesson({ id:"agroup", title:"묶어서 더하기: 배열과 END", sub:"상품별 매출, 지역별 평균 같은 집계를 한 줄로 만들어요.",
  goals:[["END에서 합계를 찍어요",0],["배열로 종류별로 세고 더해요",1],["sort로 순위를 만들어요",2],["그룹별 평균과 최댓값을 구해요",4]], key:"awk 배열 END for in 합계 평균 최댓값 집계 sort",
  setup:data,
  steps:[
  { n:"합계", h:"다 읽은 뒤에 END에서 찍어요", b:`<p>변수는 그냥 쓰면 0(또는 빈 글자)에서 시작해요. <code>s += $5</code>는 s에 더해 쌓는 거예요. <code>END { }</code>는 <b>마지막 줄까지 읽은 뒤 한 번</b> 해요.</p><p>{{awk -F, 'NR>1 {q += $5} END {print q}' orders.csv}} 는 팔린 개수의 합이에요.</p><p>읽는 순서대로 보면 이래요. 줄마다 q에 수량을 쌓고, 끝나면 q를 찍어요.</p>`,
    t:[["지난달 총 매출액(수량 곱하기 단가의 합)을 구해요",w=>out(w,[/(^|\D)50886500$/],1,3)],["그 값을 answer 로 답해요",w=>w.is("50886500","50886500원")]], hint:"쌓는 값을 $5 대신 $5*$6 으로 바꿔요.", sol:["awk -F, 'NR>1 {s += $5*$6} END {print s}' orders.csv","answer 50886500"],
    r:"큰 수가 <code>5.08865e+07</code>처럼 나오면 <code>printf \"%.0f\\n\", s</code>로 찍어요. 소수가 섞였을 때 생겨요." },
  { n:"배열", h:"이름표가 붙은 통에 나눠 담아요", b:`<p>배열은 <b>이름표마다 따로 값을 담는 통</b>이에요. <code>c[$3]++</code>는 지역 이름이 적힌 통의 숫자를 1 올려요. 통은 처음 쓸 때 저절로 생겨요.</p><pre>NR&gt;1 { c[$3]++ }                  # 줄마다: 지역 통에 1 더하기
END  { for (r in c) print r, c[r] }  # 끝: 통을 하나씩 꺼내 찍기</pre><p>{{awk -F, 'NR>1 {c[$3]++} END {for (r in c) print r, c[r]}' orders.csv}}</p><p><code>for (r in c)</code>가 꺼내는 순서는 <b>정해져 있지 않아요</b>. 순서가 필요하면 다음 단계처럼 정렬해요.</p>`,
    t:[["상품별 주문 건수를 세요",w=>out(w,[/^mouse\W+48$/,/^keyboard\W+37$/,/^hub\W+41$/,/^monitor\W+53$/,/^cable\W+41$/],5,5)]], hint:"통의 이름표를 지역($3) 대신 상품($4)으로 해요.", sol:["awk -F, 'NR>1 {c[$4]++} END {for (p in c) print p, c[p]}' orders.csv"],
    r:"IP별 접속 횟수, 오류 종류별 개수처럼 <b>종류마다 세기</b>는 전부 이 모양이에요." },
  { n:"정렬", h:"결과를 sort에 넘겨 순위를 만들어요", b:`<p>awk에서 나온 줄을 <code>sort</code>에 넘기면 순위표가 돼요. <code>-k2,2</code>는 둘째 칸을 기준으로, <code>n</code>은 숫자로, <code>r</code>은 큰 것부터예요.</p><p>{{awk -F, 'NR>1 {c[$4]++} END {for (p in c) print p, c[p]}' orders.csv | sort -k2,2nr}}</p><p><code>n</code>을 빼면 글자로 견줘서 9가 10보다 위에 와요.</p>`,
    t:[["상품별 매출액을 큰 순서로 봐요",w=>w.recs.some(r=>{ const L=lines(r.out); return L.length===5&&["monitor\\W+34650000","keyboard\\W+9790000","mouse\\W+3775000","hub\\W+1962000","cable\\W+709500"].every((e,i)=>new RegExp("^"+e+"$").test(L[i])); })]], hint:"c[$4]++ 를 s[$4] += $5*$6 으로 바꾸면 돼요.", sol:["awk -F, 'NR>1 {s[$4] += $5*$6} END {for (p in s) print p, s[p]}' orders.csv | sort -k2,2nr"],
    r:"칸 사이가 빈칸이 아니면 sort에도 <code>-t,</code>처럼 나누는 글자를 알려 줘요." },
  { n:"평균", h:"평균은 합과 개수를 따로 모아요", b:`<p>평균은 <b>합 나누기 개수</b>예요. 그래서 통을 두 개 써요.</p><pre>NR&gt;1 { n[$4]++; q[$4] += $5 }               # 건수 통, 수량 합 통
END  { for (p in n) print p, q[p]/n[p] }    # 통 두 개를 나눠서 찍기</pre><p>{{awk -F, 'NR>1 {n[$4]++; q[$4]+=$5} END {for (p in n) print p, q[p]/n[p]}' orders.csv}}</p><p>한 줄에서 일을 여러 개 할 때는 <code>;</code>로 나눠요.</p>`,
    t:[["지역별로 한 번 주문할 때의 평균 수량을 구해요",w=>out(w,[/^부산\W+2\.9[56]/,/^대구\W+3(\.0+)?$/,/^서울\W+3\.0[45]/,/^대전\W+3\.75/,/^광주\W+2\.7[67]/],5,5)]], hint:"상품($4) 통을 지역($3) 통으로 바꿔요.", sol:["awk -F, 'NR>1 {n[$3]++; q[$3]+=$5} END {for (r in n) print r, q[r]/n[r]}' orders.csv"],
    r:"파일에 자료가 한 줄도 없으면 0으로 나누게 돼요. 그럴 수 있는 스크립트는 <code>if (n &gt; 0)</code>으로 막아요." },
  { n:"최댓값", h:"더 큰 값을 만나면 바꿔 담아요", b:`<p>최댓값은 <b>지금까지의 1등보다 크면 바꾸기</b>예요. 그 줄 전체도 함께 담아 두면 누구였는지 알 수 있어요.</p><p>{{awk -F, 'NR>1 && $5*$6 > max {max = $5*$6; line = $0} END {print max; print line}' orders.csv}}</p><p>같은 금액이 여럿이면 <code>&gt;</code>는 <b>처음 만난 것</b>을 남겨요. 그룹별로 할 때는 <code>m[$3]</code>처럼 통마다 1등을 둬요.</p>`,
    t:[["지역별로 가장 큰 주문 금액을 구해요",w=>out(w,[/^부산\W+1050000$/,/^대구\W+1050000$/,/^서울\W+1050000$/,/^광주\W+1050000$/,/^대전\W+125000$/],5,5)],["대전에서 가장 큰 주문의 주문번호를 answer 로 답해요",w=>w.is("10039")]], hint:"$5*$6 > m[$3] 이면 m[$3] = $5*$6 으로 바꿔 담아요. 대전 주문은 $3==\"대전\" 으로 골라 보면 몇 건 안 돼요.", sol:["awk -F, 'NR>1 && $5*$6 > m[$3] {m[$3] = $5*$6} END {for (r in m) print r, m[r]}' orders.csv","awk -F, '$3==\"대전\" {print $1, $5*$6}' orders.csv","answer 10039"],
    r:"값이 음수일 수 있으면 첫 줄로 먼저 채우고 견줘야 해요. 빈 통은 0처럼 다뤄지니까요." },
  { n:"보고서", h:"건수, 합계, 평균을 한 표로", b:`<p>통을 여러 개 두면 한 번 읽고 보고서를 만들 수 있어요. <code>printf</code>는 모양을 정해 찍는 명령이에요. <code>%s</code>는 글자, <code>%d</code>는 정수 자리이고 줄 끝의 <code>\\n</code>은 직접 써요.</p><p>{{awk -F, 'NR>1 {n[$4]++; s[$4]+=$5*$6} END {for (p in n) printf "%s %d %d\\n", p, n[p], s[p]}' orders.csv}}</p>`,
    t:[["지역별로 건수, 매출 합, 주문 한 건의 평균 금액을 한 줄에 찍고, 매출이 큰 지역부터 보이게 해요",w=>w.recs.some(r=>{ const L=lines(r.out); return L.length===5&&[/^서울\W+132\W+34056000\W+258000(\.0+)?$/,/^부산\W+46\W+7744000\W+16834[78](\.\d+)?$/,/^대구\W+25\W+5777000\W+231080(\.0+)?$/,/^광주\W+13\W+3092000\W+23784[67](\.\d+)?$/,/^대전\W+4\W+217500\W+54375(\.0+)?$/].every((e,i)=>e.test(L[i])); })]], hint:"통 이름표는 $3 이고, 평균은 s[r]/n[r] 이에요. 매출 합이 셋째 칸이라 sort -k3,3nr 이에요.", sol:["awk -F, 'NR>1 {n[$3]++; s[$3]+=$5*$6} END {for (r in n) printf \"%s %d %d %d\\n\", r, n[r], s[r], s[r]/n[r]}' orders.csv | sort -k3,3nr"],
    r:"<code>%d</code>는 소수점 아래를 버려요. 반올림하려면 <code>%.0f</code>를 써요." }] }),

SW.lesson({ id:"ajoin", title:"두 파일 합치기: NR==FNR", sub:"주문에 회원 이름을 붙이고, 명단에 없는 것도 찾아요.",
  goals:[["NR과 FNR의 차이를 알아요",0],["다른 파일의 값을 찾아 붙여요",1],["한쪽에만 있는 것을 찾아요",2],["없는 값은 표시하고 모두 남겨요",3]], key:"awk NR==FNR FNR join 합치기 next in VLOOKUP",
  setup:data,
  steps:[
  { n:"FNR", h:"파일을 두 개 주면 번호가 두 가지예요", b:`<p>awk에 파일을 여러 개 주면 차례로 읽어요. <code>NR</code>은 <b>처음부터 이어지는</b> 번호, <code>FNR</code>은 <b>파일마다 1부터</b> 다시 세는 번호예요. <code>FILENAME</code>은 지금 읽는 파일 이름이에요.</p><p>{{awk 'FNR<=2 {print FILENAME, NR, FNR, $0}' members.csv orders.csv}}</p><p>그래서 <code>NR==FNR</code>은 <b>첫 번째 파일을 읽는 동안에만</b> 참이에요. 합치기는 모두 이 성질을 써요.</p>`,
    t:[["두 파일의 제목 줄만 파일 이름과 함께 찍어요",w=>out(w,[/members\.csv.*user,name,grade/,/orders\.csv.*order_id/],2,2)],["members.csv, orders.csv 순서로 읽었을 때 맨 마지막 줄의 NR을 answer 로 답해요",w=>w.is("238")]], hint:"제목 줄은 FNR==1 이에요. 마지막 NR은 END {print NR} 로 봐요.", sol:["awk 'FNR==1 {print FILENAME, $0}' members.csv orders.csv","awk 'END {print NR}' members.csv orders.csv","answer 238"],
    r:"제목 줄 빼기는 파일이 여럿이면 <code>NR&gt;1</code>이 아니라 <code>FNR&gt;1</code>이에요." },
  { n:"붙이기", h:"첫 파일을 외우고, 둘째 파일에 붙여요", b:`<p>주문에는 사용자 번호만 있고 이름은 <code>members.csv</code>에 있어요. 이렇게 합쳐요.</p><pre>NR==FNR { name[$1] = $2; next }   # 회원 파일: 번호 통에 이름을 담고, 다음 줄로
$7 in name { print $1, name[$7] }  # 주문 파일: 번호가 통에 있으면 이름과 함께 찍기</pre><p><code>next</code>는 <b>아래 규칙을 건너뛰고 다음 줄</b>로 가요. 빠뜨리면 회원 줄에도 둘째 규칙이 돌아요. <code>$7 in name</code>은 통에 그 이름표가 있는지 묻는 거예요.</p><p>{{awk -F, 'NR==FNR {name[$1]=$2; next} $7 in name && FNR<=8 {print $1, $7, name[$7]}' members.csv orders.csv}}</p>`,
    t:[["12월 31일 주문 모두를 주문번호와 회원 이름으로 봐요",w=>out(w,[/^10214\W.*강서준$/,/^10216\W.*장하윤$/,/^10220\W.*이도윤$/],7,7)]], hint:"둘째 규칙의 조건을 $2==\"2026-12-31\" 로 바꿔요. 파일 순서는 members.csv 가 먼저예요.", sol:["awk -F, 'NR==FNR {name[$1]=$2; next} $2==\"2026-12-31\" {print $1, name[$7]}' members.csv orders.csv"],
    r:"엑셀의 VLOOKUP과 같은 일이에요. 서버에서는 파일을 내려받지 않고 바로 할 수 있어요." },
  { n:"없는 것", h:"명단에 없는 것을 찾아요", b:`<p><code>in</code> 앞에 <code>!</code>를 붙이면 <b>통에 없는</b> 것이에요. 괄호로 묶어서 <code>!($7 in name)</code>이라고 써요.</p><p>주문은 있는데 회원 명단에 없는 사용자가 있으면 자료에 구멍이 있는 거예요. 같은 사용자가 여러 번 나오니, 그냥 찍지 말고 통에 모아 <code>END</code>에서 한 번씩 찍어요.</p><pre>NR==FNR { 회원 번호를 통에 담고 next }
FNR&gt;1 &amp;&amp; 통에 없으면 { 사용자별 건수 통 +1 }
END { 건수 통을 찍기 }</pre>`,
    t:[["회원 명단에 없는 사용자와 그 주문 건수를 찾아요",w=>out(w,[/^u117\W+12$/,/^u118\W+13$/],2,2)],["그 주문들의 금액 합을 answer 로 답해요",w=>w.is("5695000","5695000원")]], hint:"!($7 in name) { c[$7]++ } 로 모아요. 금액은 s += $5*$6 로 쌓아요.", sol:["awk -F, 'NR==FNR {name[$1]=$2; next} FNR>1 && !($7 in name) {c[$7]++} END {for (u in c) print u, c[u]}' members.csv orders.csv","awk -F, 'NR==FNR {name[$1]=$2; next} FNR>1 && !($7 in name) {s += $5*$6} END {print s}' members.csv orders.csv","answer 5695000"],
    r:"<code>name[$7]==\"\"</code>로 확인해도 될 것 같지만, 읽기만 해도 빈 통이 생겨요. 있는지 물을 때는 <code>in</code>을 써요." },
  { n:"왼쪽 합치기", h:"없어도 버리지 않고 표시해요", b:`<p>보고서에서는 명단에 없는 주문도 빠지면 안 돼요. 합계가 달라지니까요. <code>조건 ? 참일 때 : 거짓일 때</code>를 쓰면 한 줄에서 고를 수 있어요.</p><pre>who = ($7 in name) ? name[$7] : "(미등록)"</pre><p>오른쪽(회원)에 짝이 없어도 왼쪽(주문) 줄은 모두 남기는 것을 왼쪽 합치기라고 해요.</p>`,
    t:[["주문 10001부터 10005까지 5건을 주문번호와 이름으로 보되, 명단에 없으면 (미등록)이라고 나오게 해요",w=>out(w,[/^10001\W.*임주원$/,/^10003\W.*\(미등록\)$/,/^10005\W.*권도현$/],5,6)]], hint:"$1>=10001 && $1<=10005 조건에서 who를 정하고 print $1, who 를 해요.", sol:["awk -F, 'NR==FNR {name[$1]=$2; next} $1>=10001 && $1<=10005 {who = ($7 in name) ? name[$7] : \"(미등록)\"; print $1, who}' members.csv orders.csv"],
    r:"합친 뒤에는 줄 수와 합계가 원래 파일과 맞는지 꼭 견줘 봐요." },
  { n:"등급별", h:"붙인 값으로 다시 묶어요", b:`<p>가져온 값을 <b>배열의 이름표</b>로 쓰면 합치기와 집계를 한 번에 해요. 통이 두 종류예요.</p><ul><li><code>g[번호] = 등급</code> 첫 파일에서 외워 두는 통</li><li><code>s[등급] += 금액</code> 둘째 파일에서 쌓는 통</li></ul><p>명단에 없는 사용자는 <code>없음</code> 같은 이름표로 모아요.</p>`,
    t:[["회원 등급별 매출 합을 구해요. 명단에 없는 사람의 몫도 한 줄로 나와야 해요",w=>out(w,[/^VIP\W+(\d+\W+)?17275500$/,/^GOLD\W+(\d+\W+)?27916000$/,/(^|\W)5695000$/],3,3)]], hint:"NR==FNR {g[$1]=$3; next} FNR>1 {k = ($7 in g) ? g[$7] : \"없음\"; s[k] += $5*$6}", sol:["awk -F, 'NR==FNR {g[$1]=$3; next} FNR>1 {k = ($7 in g) ? g[$7] : \"없음\"; s[k] += $5*$6} END {for (k in s) print k, s[k]}' members.csv orders.csv"],
    r:"세 줄을 더하면 총매출 50886500이 돼야 해요. 이런 검산 한 번이 실수를 많이 잡아요." },
  { n:"거꾸로", h:"주문하지 않은 회원을 찾아요", b:`<p>이번에는 방향이 반대예요. <b>주문을 먼저 외우고</b> 회원 파일을 읽으면서 통에 없는 사람을 골라요. 파일 순서가 바뀌면 <code>$1</code>, <code>$7</code>의 뜻도 바뀌니 규칙마다 어느 파일인지 확인해요.</p><p>한 가지 함정이 있어요. 첫 파일이 <b>비어 있으면</b> 둘째 파일에서도 <code>NR==FNR</code>이 참이 돼요. 그래서 빈 파일일 수 있으면 <code>FILENAME=="orders.csv"</code>처럼 파일 이름으로 가려요.</p>`,
    t:[["12월 31일에 주문하지 않은 회원의 번호와 이름을 찾아요",w=>out(w,[/^u101\W+김하늘$/,/^u104\W+최민준$/,/^u115\W+권도현$/],11,11)]], hint:"주문 파일을 먼저 줘요. $2==\"2026-12-31\" 인 줄의 $7 을 통에 담고, 회원 파일에서 !($1 in a) 를 골라요. 제목 줄은 FNR>1 로 빼요.", sol:["awk -F, 'NR==FNR {if ($2==\"2026-12-31\") a[$7]=1; next} FNR>1 && !($1 in a) {print $1, $2}' orders.csv members.csv"],
    r:"‘설정에는 있는데 서버에는 없는 것’, ‘어제는 있었는데 오늘 없는 것’도 같은 방법으로 찾아요." }] }),

SW.lesson({ id:"ablock", title:"여러 줄을 한 덩어리로", sub:"스택 추적이나 설정 묶음처럼 여러 줄로 된 것을 다뤄요.",
  goals:[["깃발 변수로 구간을 잡아요",0],["범위 패턴을 써요",2],["빈 줄로 나뉜 문단을 읽어요",3],["스택 추적까지 통째로 골라요",5]], key:"awk 여러 줄 flag 범위 패턴 RS 문단 스택 추적 java",
  setup:w=>{ night(w); w.put("/home/dev/asset.txt",asset); w.put("/home/dev/blk.awk",
`# 시각으로 시작하는 줄에서 새 덩어리가 시작돼요
/^2027/ {
  if (n > 1) print block      # 앞 덩어리를 찍을지 정하는 곳
  block = $0; n = 1
  next
}
{ block = block "\\n" $0; n++ }   # 이어지는 줄은 덩어리에 붙여요
END { if (n > 1) print block }
`); },
  steps:[
  { n:"깃발", h:"켜고 끄는 변수를 둬요", b:`<p>새벽 장애 시간의 앱 로그를 <code>night.log</code>에 담아 뒀어요. {{cat night.log}} 를 보면 어떤 <code>ERROR</code> 아래에는 시각 없이 시작하는 줄이 붙어 있어요. 자바의 <b>스택 추적</b>(어디서 났는지 적은 목록)이에요.</p><p>한 줄씩 읽는 awk가 뒤따르는 줄을 잡으려면 <b>깃발</b>이 필요해요.</p><pre>/ERROR/ { f = 1; print; next }   # ERROR를 만나면 깃발을 올리고 찍어요
/^2027/ { f = 0 }                # 새 시각 줄이면 깃발을 내려요
f                                # 깃발이 올라 있으면 그 줄을 찍어요</pre><p>{{awk '/ERROR/ {f=1; print; next} /^2027/ {f=0} f' night.log | head -12}}</p>`,
    t:[["맨 처음 ERROR 와 그 아래 스택 추적만 봐요",w=>out(w,[/02:10:23.*ERROR/,/^java\.sql/,/OrderApi\.handle/],5,5)]], hint:"깃발이 오른 뒤에 다시 시각 줄을 만나면 exit 로 끝내요. 지금은 head -5 로 잘라도 돼요.", sol:["awk '/ERROR/ && !f {f=1; print; next} f && /^2027/ {exit} f' night.log"],
    r:"<code>grep -A4</code>는 줄 수를 정해야 해요. 스택 길이가 제각각일 때는 깃발이 정확해요." },
  { n:"앞 줄", h:"직전 줄을 기억해 둬요", b:`<p>awk는 지나간 줄을 다시 못 읽어요. 필요하면 <b>변수에 담아 두고</b> 다음 줄에서 꺼내요.</p><p><code>{ prev = $0 }</code>을 맨 끝에 두면, 다음 줄을 처리할 때 <code>prev</code>는 바로 앞 줄이에요. 규칙은 <b>위에서 아래로</b> 실행되니 순서가 중요해요.</p><p>{{awk '/^\\tat/ && prev !~ /^\\tat/ {print prev} {prev = $0}' night.log}}</p><p>이 줄은 <code>at</code> 목록이 시작될 때마다 그 앞 줄을 찍어요.</p>`,
    t:[["스택 추적이 붙어 있는 ERROR 줄만 골라 봐요",w=>out(w,[/02:10:23.*ERROR/,/02:29:47.*ERROR/],6,6)]], hint:"스택의 첫 줄은 java 로 시작해요. 그 줄을 만났을 때 prev 를 찍어요.", sol:["awk '/^java/ {print prev} {prev = $0}' night.log"],
    r:"‘오류 바로 앞에 무슨 일이 있었나’를 볼 때도 같은 방법이에요." },
  { n:"범위", h:"시작과 끝을 적으면 그 사이가 나와요", b:`<p><code>/시작/,/끝/</code>처럼 패턴 두 개를 쉼표로 이으면, 시작 줄부터 끝 줄까지 모두 고르는 <b>범위 패턴</b>이에요. 양 끝 줄도 포함돼요.</p><p>{{awk '/batch started/,/batch finished/' night.log | head -8}}</p><p>끝 패턴이 끝까지 안 나오면 파일 마지막까지 골라요.</p>`,
    t:[["거래번호 T70222 줄부터 'nearly full' 이 나오는 줄까지 봐요",w=>out(w,[/T70222/,/nearly full/,/OrderApi\.handle/],6,6)],["정산 일괄 작업이 도는 동안의 ERROR 수를 answer 로 답해요",w=>w.is("13","13건")]], hint:"범위 뒤에 { } 를 붙일 수 있어요. /batch started/,/batch finished/ { if (/ERROR/) n++ } END {print n}", sol:["awk '/T70222/,/nearly full/' night.log","awk '/batch started/,/batch finished/ {if (/ERROR/) n++} END {print n}' night.log","answer 13"],
    r:"시각으로 자를 때는 <code>/ 02:1/,/ 02:3/</code>보다 시각 칸을 직접 견주는 게 안전해요. 딱 맞는 줄이 없으면 범위가 어긋나요." },
  { n:"문단", h:"RS를 비우면 문단이 한 덩어리예요", b:`<p><code>RS</code>는 <b>한 덩어리(레코드)를 나누는 글자</b>예요. 보통은 줄바꿈이에요. <code>RS=\"\"</code>로 비우면 <b>빈 줄로 나뉜 문단</b> 하나가 통째로 <code>$0</code>이 돼요.</p><p>{{cat asset.txt}} 는 서버마다 네 줄씩 적혀 있어요. 조건이 문단의 어느 줄에 걸려도 문단 전체가 나와요.</p><p>{{awk -v RS= '/owner: jiyoung/' asset.txt}}</p><p><code>-v 이름=값</code>은 읽기 전에 변수를 정하는 방법이에요. <code>RS=</code>는 빈 값이에요.</p>`,
    t:[["역할(role)이 db 인 서버의 문단을 통째로 봐요",w=>out(w,[/^host: db01$/,/^ip: 10\.10\.30\.21$/,/^owner: jiyoung$/],4,4)]], hint:"조건을 /role: db/ 로 바꿔요.", sol:["awk -v RS= '/role: db/' asset.txt"],
    r:"설정 파일, 점검 결과처럼 빈 줄로 나뉜 글은 생각보다 많아요." },
  { n:"줄을 칸으로", h:"FS를 줄바꿈으로 해요", b:`<p>문단 모드에서 <code>FS=\"\\n\"</code>으로 정하면 <b>한 줄이 한 칸</b>이 돼요. <code>$1</code>은 host 줄, <code>$2</code>는 ip 줄이에요.</p><p><code>split(글, 배열, 나누는 글자)</code>는 글을 쪼개 배열에 담아요. <code>split($1, h, \": \")</code> 뒤에 <code>h[2]</code>가 값이에요.</p><p>{{awk 'BEGIN {RS=""; FS="\\n"} {split($1, h, ": "); split($4, o, ": "); print h[2], o[2]}' asset.txt}}</p>`,
    t:[["서버마다 한 줄씩 '이름 IP주소' 만 나오게 해요",w=>out(w,[/^web01\W+10\.10\.20\.11$/,/^web02\W+10\.10\.20\.12$/,/^db01\W+10\.10\.30\.21$/,/^repo01\W+10\.10\.10\.5$/],4,4)]], hint:"$4(owner 줄) 대신 $2(ip 줄)를 쪼개요.", sol:["awk 'BEGIN {RS=\"\"; FS=\"\\n\"} {split($1, h, \": \"); split($2, i, \": \"); print h[2], i[2]}' asset.txt"],
    r:"세로로 적힌 자료를 한 줄로 눕히면 그 뒤로는 grep, sort를 그대로 쓸 수 있어요." },
  { n:"덩어리", h:"덩어리를 모아서 조건을 걸어요", b:`<p>로그는 빈 줄로 나뉘지 않으니 덩어리를 직접 만들어요. {{cat blk.awk}} 를 읽어 보세요. 흐름은 이래요.</p><ul><li>시각 줄을 만나면 <b>앞에 모은 덩어리를 먼저 처리</b>하고 새로 시작해요</li><li>시각이 없는 줄은 <code>block</code> 뒤에 붙이고 줄 수 <code>n</code>을 올려요</li><li>마지막 덩어리는 다음 시각 줄이 없으니 <code>END</code>에서 처리해요</li></ul><p>{{awk -f blk.awk night.log}} 는 스택이 붙은 덩어리를 모두 찍어요. 여기에 <b>waiting 값이 25 이상</b>이라는 조건을 더해 보세요. 두 곳 다 고쳐야 해요.</p>`,
    t:[["스택 추적이 있고 waiting 이 25 이상인 오류만 덩어리째 찍어요",w=>out(w,[/T70228/,/T70233/,/T70238/,/OrderApi\.handle/],15,15)]], hint:"덩어리 첫 줄에서 match(block, /waiting=[0-9]+/) 를 하면 RSTART와 RLENGTH가 채워져요. 숫자는 substr(block, RSTART+8, RLENGTH-8)+0 이에요. 함수로 만들어 두 곳에서 불러도 좋아요. vi blk.awk",
    sol:["cat > blk.awk <<'EOF'\nfunction show() {\n  if (n > 1 && match(block, /waiting=[0-9]+/) && substr(block, RSTART+8, RLENGTH-8)+0 >= 25) print block\n}\n/^2027/ { show(); block = $0; n = 1; next }\n{ block = block \"\\n\" $0; n++ }\nEND { show() }\nEOF","awk -f blk.awk night.log"],
    r:"<code>END</code>에서 마지막 덩어리를 빠뜨리는 실수가 가장 흔해요. 하필 마지막 오류가 제일 중요할 때가 많아요." }] }),

SW.lesson({ id:"afmt", title:"표 모양 내기와 함수", sub:"줄 맞춘 표, 천 단위 쉼표, 글자 자르고 바꾸기를 배워요.",
  goals:[["printf로 칸 폭을 맞춰요",0],["-v로 셸의 값을 넘겨요",2],["substr, split로 글을 잘라요",3],["함수를 만들어 써요",4]], key:"awk printf -v function substr split gsub sub match 쉼표 정렬",
  setup:w=>{ data(w); night(w); },
  steps:[
  { n:"printf", h:"칸 폭을 정해 찍어요", b:`<p><code>printf</code>의 첫 값은 <b>모양</b>이에요. 뒤의 값이 순서대로 들어가요.</p><ul><li><code>%-10s</code> 글자를 10칸에, 왼쪽에 붙여서</li><li><code>%8d</code> 정수를 8칸에, 오른쪽에 붙여서</li><li><code>\\n</code> 줄바꿈. 안 쓰면 다음 것이 이어져요</li></ul><p>{{awk -F, 'NR>1 && NR<=6 {printf "%-10s|%3d|%8d\\n", $4, $5, $6}' orders.csv}}</p>`,
    t:[["상품별 매출 합을 상품 이름은 10칸 왼쪽, 금액은 10칸 오른쪽에 맞춰 찍어요",w=>raw(w,[/^monitor {4,}34650000$/,/^keyboard {3,}9790000$/,/^cable {6,}709500$/],5,6)]], hint:"END 안에서 for (p in s) printf \"%-10s%10d\\n\", p, s[p]", sol:["awk -F, 'NR>1 {s[$4]+=$5*$6} END {for (p in s) printf \"%-10s%10d\\n\", p, s[p]}' orders.csv"],
    r:"한글은 화면에서 두 칸을 차지해서 폭을 맞춰도 조금 어긋날 수 있어요. 한글 칸은 맨 뒤에 두면 편해요." },
  { n:"소수", h:"소수 자리를 정해요", b:`<p><code>%.2f</code>는 소수 둘째 자리까지 반올림해 찍어요. <code>%8.2f</code>처럼 전체 폭과 함께 쓸 수도 있어요. <code>%</code> 글자 자체는 <code>%%</code>라고 써요.</p><p>{{awk -F, 'NR>1 {n[$4]++; t++} END {for (p in n) printf "%-10s%5.1f%%\\n", p, n[p]*100/t}' orders.csv}} 는 상품별 주문 비율이에요.</p>`,
    t:[["지역별 주문 한 건의 평균 금액을 소수 둘째 자리까지 찍어요",w=>out(w,[/^부산\s+168347\.83$/,/^대구\s+231080\.00$/,/^서울\s+258000\.00$/,/^대전\s+54375\.00$/,/^광주\s+237846\.15$/],5,5)]], hint:"printf \"%s %.2f\\n\", r, s[r]/n[r]", sol:["awk -F, 'NR>1 {n[$3]++; s[$3]+=$5*$6} END {for (r in n) printf \"%s %.2f\\n\", r, s[r]/n[r]}' orders.csv"],
    r:"보고서의 숫자는 자리를 맞추면 틀린 값이 눈에 잘 띄어요." },
  { n:"-v", h:"셸의 값을 awk에 넘겨요", b:`<p>작은따옴표 안에서는 셸 변수가 바뀌지 않아요. 그래서 <code>-v 이름=값</code>으로 넘겨요.</p><p>{{min=1000000}} 을 치고 {{awk -F, -v m="$min" 'NR>1 && $5*$6>=m {n++} END {print n+0}' orders.csv}}</p><p><code>n+0</code>은 한 건도 없을 때 빈 줄 대신 0이 나오게 해요. awk 안에서 <code>$min</code>이라고 쓰면 셸 변수가 아니라 <b>칸 번호</b>로 읽히니 조심해요.</p>`,
    t:[["지역은 -v r= 로, 기준 금액은 -v m= 으로 넘겨서, 부산의 500000원 이상 주문 건수를 구해요",w=>w.recs.some(x=>/-v\s*["']?\w+=/.test(x.line)&&lines(x.out).join()==="5")]], hint:"-v r=부산 -v m=500000 을 쓰고, 조건은 $3==r && $5*$6>=m 이에요.", sol:["awk -F, -v r=부산 -v m=500000 '$3==r && $5*$6>=m {n++} END {print n+0}' orders.csv"],
    r:"값에 빈칸이 있을 수 있으니 <code>-v r=\"$region\"</code>처럼 큰따옴표로 감싸요. 따옴표를 끊어 가며 끼워 넣는 것보다 안전해요." },
  { n:"자르기", h:"substr과 split로 글을 잘라요", b:`<ul><li><code>substr(글, 시작, 길이)</code> 일부를 잘라요. 첫 글자가 1번이에요</li><li><code>split(글, 배열, 글자)</code> 쪼개서 <code>a[1]</code>, <code>a[2]</code>에 담아요</li><li><code>length(글)</code> 글자 수</li></ul><p>{{awk -F, 'NR>1 && NR<=4 {split($2, d, "-"); print substr($2, 9, 2), d[2] "월" d[3] "일"}' orders.csv}}</p><p><code>if ... else if</code>를 써서 값에 따라 이름표를 정할 수 있어요.</p>`,
    t:[["1일~10일은 상순, 11일~20일은 중순, 그 뒤는 하순으로 묶어 매출 합을 구해요",w=>out(w,[/^상순\W+14410500$/,/^중순\W+20571500$/,/^하순\W+15904500$/],3,3)]], hint:"d = substr($2, 9, 2) + 0 으로 날짜를 숫자로 만들고, k = d<=10 ? \"상순\" : d<=20 ? \"중순\" : \"하순\"", sol:["awk -F, 'NR>1 {d = substr($2,9,2)+0; k = d<=10 ? \"상순\" : d<=20 ? \"중순\" : \"하순\"; s[k] += $5*$6} END {for (k in s) print k, s[k]}' orders.csv"],
    r:"<code>+0</code>은 <code>05</code> 같은 글자를 숫자 5로 바꿔요. 안 바꾸면 글자 순서로 견줄 수 있어요." },
  { n:"함수", h:"천 단위 쉼표 함수를 만들어요", b:`<p>되풀이하는 일은 <code>function</code>으로 만들어요. 규칙 바깥에 써요.</p><pre>function comma(x,   s) {          # 빈칸 뒤의 s는 함수 안에서만 쓰는 변수
  s = sprintf("%d", x)
  while (s ~ /[0-9][0-9][0-9][0-9]/)      # 숫자가 4개 이어져 있으면
    sub(/[0-9][0-9][0-9](,|$)/, ",&amp;", s)    # 뒤 세 자리 앞에 쉼표
  return s
}</pre><p><code>sprintf</code>는 찍지 않고 글자를 돌려줘요. <code>sub</code>는 처음 한 곳을 바꾸고, 바꿀 글의 <code>&amp;</code>는 <b>찾은 부분 그대로</b>예요. 먼저 {{awk 'function twice(x) {return x*2} BEGIN {print twice(21)}'}} 로 모양을 확인해요.</p>`,
    t:[["상품별 매출 합을 34,650,000 처럼 천 단위 쉼표를 넣어 찍어요",w=>raw(w,[/^monitor\W+34,650,000$/,/^keyboard\W+9,790,000$/,/^hub\W+1,962,000$/,/^cable\W+709,500$/],5,6)]], hint:"설명의 comma 함수를 앞에 쓰고, END에서 print p, comma(s[p]) 를 해요. vi로 comma.awk 파일에 적고 awk -F, -f comma.awk orders.csv 로 돌려도 돼요.",
    sol:["cat > comma.awk <<'EOF'\nfunction comma(x,   s) {\n  s = sprintf(\"%d\", x)\n  while (s ~ /[0-9][0-9][0-9][0-9]/) sub(/[0-9][0-9][0-9](,|$)/, \",&\", s)\n  return s\n}\nNR>1 { s[$4] += $5*$6 }\nEND { for (p in s) print p, comma(s[p]) }\nEOF","awk -F, -f comma.awk orders.csv"],
    r:"함수 안에서만 쓸 변수를 매개변수 자리에 안 적으면 바깥 변수를 덮어써요. awk의 유명한 함정이에요." },
  { n:"바꾸고 찾기", h:"gsub과 match", b:`<ul><li><code>gsub(/모양/, 새글, 대상)</code> 모두 바꿔요. <code>sub</code>는 처음 한 곳만</li><li><code>match(글, /모양/)</code> 찾은 자리를 <code>RSTART</code>, 길이를 <code>RLENGTH</code>에 담아요. 없으면 0이에요</li></ul><p>{{awk 'match($0, /took [0-9]+ms/) {print substr($0, RSTART, RLENGTH)}' night.log}}</p><p>개인정보를 남에게 보낼 때는 이름을 가려요. 가운데 글자를 <code>*</code>로 바꾸려면 앞 한 글자, <code>*</code>, 셋째 글자부터를 이어 붙여요.</p>`,
    t:[["night.log 의 waiting= 값 가운데 가장 큰 숫자를 구해요",w=>out(w,[/(^|\D)40(\D|$)/],1,3)],["members.csv 의 번호와 가운데 글자를 가린 이름(김*늘)을 모두 찍어요",w=>out(w,[/^u101\W+김\*늘$/,/^u116\W+황\*아$/],16,17)]], hint:"match($0, /waiting=[0-9]+/) 뒤에 substr($0, RSTART+8, RLENGTH-8)+0 을 최댓값과 견줘요. 이름은 substr($2,1,1) \"*\" substr($2,3)", sol:["awk 'match($0, /waiting=[0-9]+/) {v = substr($0, RSTART+8, RLENGTH-8)+0; if (v > m) m = v} END {print m}' night.log","awk -F, 'NR>1 {print $1, substr($2,1,1) \"*\" substr($2,3)}' members.csv"],
    r:"서버의 글자 설정이 UTF-8이 아니면 <code>substr</code>이 한글을 바이트로 잘라 깨질 수 있어요. 결과를 눈으로 확인해요." }] }),

SW.lesson({ id:"atime", title:"시간대별 로그 보고서", sub:"접속 로그로 시간대별 요청 수, 상태 코드 표, 느린 응답을 뽑아요.",
  goals:[["로그의 시각을 잘라 시간대별로 세요",0],["상태 코드별 표를 만들어요",2],["응답 시간의 평균과 상위 95%를 구해요",4],["글자로 막대그래프를 그려요",5]], key:"awk 접속 로그 nginx 시간대별 상태 코드 p95 응답 시간 그래프",
  setup:old,
  steps:[
  { n:"시각 자르기", h:"시각 칸에서 시(hour)를 꺼내요", b:`<p>1월 10일 접속 로그를 풀어 <code>access-0110.log</code>에 뒀어요. 원래는 압축 파일이라 {{sudo zcat /var/log/nginx/access.log-20270110.gz | head -2}} 처럼 읽어요.</p><p>빈칸으로 나누면 <code>$4</code>가 시각이에요. <code>[10/Jan/2027:00:08:04</code> 처럼 생겼으니 <code>:</code>으로 쪼개면 둘째 조각이 시, 셋째가 분이에요. <code>$9</code>는 상태 코드, <code>$NF</code>는 걸린 시간(초)이에요.</p><p>{{awk '{split($4, t, ":"); print t[2], t[3], $9, $NF}' access-0110.log | head -5}}</p>`,
    t:[["1월 10일의 시간대별 요청 수를 시간 순서대로 봐요",w=>out(w,[/^(00\D+5|5\D+00)$/,/^(08\D+58|58\D+08)$/,/^(11\D+59|59\D+11)$/],24,24)]], hint:"c[t[2]]++ 로 세고 END에서 찍은 다음 | sort 를 붙여요.", sol:["awk '{split($4, t, \":\"); c[t[2]]++} END {for (h in c) print h, c[h]}' access-0110.log | sort"],
    r:"장애 보고서에는 ‘평소 같은 시간에는 몇 건이었나’가 꼭 필요해요. 그래서 전날 로그와 견줘요." },
  { n:"10분 단위", h:"더 잘게 나눠 봐요", b:`<p>한 시간은 뭉뚱그리기 쉬워요. <code>substr</code>로 원하는 만큼만 잘라 이름표로 쓰면 단위를 마음대로 정할 수 있어요.</p><p><code>$4</code>에서 14번째 글자부터 5글자는 <code>시:분</code>이에요. 4글자만 자르면 분의 앞자리까지라 10분 단위가 돼요.</p><p>{{awk '{print substr($4, 14, 5)}' access-0110.log | head -3}}</p>`,
    t:[["오늘 접속 로그에서 08시대를 10분 단위로 나눠 요청 수를 봐요 (6줄)",w=>out(w,[/^((08:)?00?\s+116|116\s+(08:)?00?)$/,/^((08:)?10?\s+111|111\s+(08:)?10?)$/,/^((08:)?50?\s+113|113\s+(08:)?50?)$/],6,6)]], hint:"파일은 /var/log/nginx/access.log 예요. substr($4,14,2)==\"08\" 인 줄만 골라 c[substr($4,14,4) \"0\"]++", sol:["awk 'substr($4,14,2)==\"08\" {c[substr($4,14,4) \"0\"]++} END {for (m in c) print m, c[m]}' /var/log/nginx/access.log | sort"],
    r:"큰 로그는 조건을 앞에 두어 필요한 줄만 일하게 하면 빨라요." },
  { n:"상태 표", h:"시간대마다 성공과 실패를 나란히", b:`<p>통을 두 개 두면 표의 열이 두 개가 돼요. <code>n[h]</code>에는 모든 요청, <code>e[h]</code>에는 <code>$9&gt;=500</code>(서버 쪽 오류)만 세요.</p><pre>{ split($4, t, ":"); h = t[2]; n[h]++; if ($9 &gt;= 500) e[h]++ }
END { for (h in n) printf "%s %d %d\\n", h, n[h], e[h] }</pre><p>오류가 없는 시간은 <code>e[h]</code>가 비어 있지만 <code>%d</code>가 0으로 찍어 줘요.</p>`,
    t:[["오늘 접속 로그의 00시~08시를 '시 전체요청 5xx건수' 표로 만들어요",w=>out(w,[/^02\s+79\s+13$/,/^03\s+79\s+2$/,/^05\s+84\s+0$/,/^08\s+685\s+2$/],9,10)]], hint:"09시는 아직 지나는 중이라 빼요. h < \"09\" 조건을 넣고, 끝에 | sort 를 붙여요.", sol:["awk '{split($4, t, \":\"); h = t[2]} h < \"09\" {n[h]++; if ($9 >= 500) e[h]++} END {for (h in n) printf \"%s %d %d\\n\", h, n[h], e[h]}' /var/log/nginx/access.log | sort"],
    r:"5xx는 서버 잘못, 4xx는 대개 요청한 쪽 잘못이에요. 둘을 섞어 세면 판단이 흐려져요." },
  { n:"주소별", h:"어느 주소가 느린지 봐요", b:`<p>주소는 <code>$7</code>이에요. <code>/api/orders/1001</code>처럼 번호가 붙은 것은 모두 다른 이름표가 되니, 먼저 <code>sub</code>로 번호를 <code>N</code>으로 바꿔 한 묶음으로 만들어요.</p><pre>{ p = $7; sub(/[0-9]+$/, "N", p)      # /api/orders/1001 → /api/orders/N
  c[p]++; s[p] += $NF               # 건수, 걸린 시간 합
  if ($NF &gt; m[p]) m[p] = $NF }      # 가장 오래 걸린 것</pre>`,
    t:[["1월 10일 로그로 주소별 '주소 건수 평균초 최대초' 표를 만들어요",w=>out(w,[/^\/api\/orders\s+259\s+0\.14\d*\s+3\.408/,/^\/api\/orders\/N\s+128\s+0\.07\d*\s+2\.71/,/^\/api\/products\s+71\s+0\.08\d*\s+3/],7,8)]], hint:"END 에서 printf \"%s %d %.3f %.3f\\n\", p, c[p], s[p]/c[p], m[p]", sol:["awk '{p = $7; sub(/[0-9]+$/, \"N\", p); c[p]++; s[p] += $NF; if ($NF > m[p]) m[p] = $NF} END {for (p in c) printf \"%s %d %.3f %.3f\\n\", p, c[p], s[p]/c[p], m[p]}' access-0110.log | sort -k3,3nr"],
    r:"평균만 보면 가끔 3초씩 걸리는 요청이 묻혀요. 최대와 함께 봐요." },
  { n:"상위 95%", h:"100명 중 95번째는 몇 초인가요", b:`<p><b>95번째 백분위수(p95)</b>는 빠른 것부터 줄 세웠을 때 95% 자리에 있는 값이에요. 요청 100개 중 95개는 이 시간 안에 끝났다는 뜻이에요.</p><p>방법은 세 조각이에요. 시간 칸만 뽑고, <code>sort -n</code>으로 줄 세우고, 다시 awk로 번호 통에 담아 95% 번째를 꺼내요.</p><pre>awk '{print $NF}' 파일 | sort -n |
  awk '{a[NR] = $1} END {print a[int(NR*0.95)]}'</pre><p>먼저 전체로 해 봐요. {{awk '{print $NF}' access-0110.log | sort -n | awk '{a[NR]=$1} END {print NR, a[int(NR*0.95)], a[NR]}'}}</p>`,
    t:[["1월 10일 로그에서 주소가 /api/orders 로 시작하는 요청만의 p95(초)를 answer 로 답해요",w=>w.is("0.132","0.132초")]], hint:"첫 awk에 $7 ~ /^\\/api\\/orders/ 조건을 넣어요.", sol:["awk '$7 ~ /^\\/api\\/orders/ {print $NF}' access-0110.log | sort -n | awk '{a[NR]=$1} END {print a[int(NR*0.95)]}'","answer 0.132"],
    r:"백분위수를 계산하는 방식은 도구마다 조금씩 달라요. 보고서에는 어떻게 구했는지 한 줄 적어 둬요." },
  { n:"막대그래프", h:"# 로 그래프를 그려요", b:`<p>숫자 표는 눈에 잘 안 들어와요. 건수만큼 <code>#</code>을 이어 붙이면 터미널에서도 모양이 보여요.</p><pre>bar = ""
for (i = 0; i &lt; int(c[h]/5); i++) bar = bar "#"   # 5건마다 # 하나</pre><p>{{awk 'BEGIN {for (i=0; i<20; i++) bar = bar "#"; print bar}'}}</p>`,
    t:[["1월 10일의 시간대별 요청을 '시 건수 막대' 로, 5건마다 # 하나씩 그려요",w=>out(w,[/^00\D+(5\D+)?#$/,/^08\D+(58\D+)?#{11,12}$/,/^11\D+(59\D+)?#{11,12}$/,/^15\D+(52\D+)?#{10,11}$/],24,24)]], hint:"END 의 for (h in c) 안에서 bar 를 비우고, 안쪽 for 로 # 을 붙인 뒤 print h, c[h], bar. 끝에 | sort.",
    sol:["cat > bar.awk <<'EOF'\n{ split($4, t, \":\"); c[t[2]]++ }\nEND {\n  for (h in c) {\n    bar = \"\"\n    for (i = 0; i < int(c[h]/5); i++) bar = bar \"#\"\n    printf \"%s %3d %s\\n\", h, c[h], bar\n  }\n}\nEOF","awk -f bar.awk access-0110.log | sort"],
    r:"<code>bar = \"\"</code>로 비우지 않으면 막대가 계속 길어져요." },
  { n:"사건 요약", h:"새벽 장애를 숫자로 정리해요", b:`<p>01-11 새벽 02:10부터 02:34까지 500과 504가 났던 일이 있었어요. 보고에 필요한 숫자를 뽑아 봐요.</p><p>시각은 글자로 견줄 수 있어요. 같은 날이라면 <code>$4 &gt;= "[11/Jan/2027:02:10"</code> 이고 <code>$4 &lt; "[11/Jan/2027:02:35"</code> 인 줄이 그 구간이에요.</p><p>비율은 <code>실패*100/전체</code>예요.</p>`,
    t:[["그 구간의 '전체요청 5xx건수 실패비율(%)' 을 한 줄로 찍어요",w=>out(w,[/^30\s+13\s+43(\.\d+)?\s*%?$/],1,1)],["구간에서 5xx를 받은 IP별 횟수를 많은 순으로 봐요",w=>out(w,[/^(10\.10\.8\.33\s+3|3\s+10\.10\.8\.33)$/,/^(10\.10\.7\.90\s+1|1\s+10\.10\.7\.90)$/],7,7)]], hint:"$4>=\"[11/Jan/2027:02:10\" && $4<\"[11/Jan/2027:02:35\" 를 조건으로 써요. IP는 $1 이에요.", sol:["awk '$4>=\"[11/Jan/2027:02:10\" && $4<\"[11/Jan/2027:02:35\" {n++; if ($9>=500) e++} END {printf \"%d %d %.1f\\n\", n, e, e*100/n}' /var/log/nginx/access.log","awk '$4>=\"[11/Jan/2027:02:10\" && $4<\"[11/Jan/2027:02:35\" && $9>=500 {print $1}' /var/log/nginx/access.log | sort | uniq -c | sort -rn"],
    r:"‘많이 실패했어요’보다 ‘30건 중 13건, 43%’가 훨씬 잘 전달돼요." }] }),

SW.lesson({ id:"ascript", title:"awk 스크립트 파일", sub:"길어진 awk는 파일로 저장해요. 2차원 표와 getline, 파이프까지.",
  goals:[["awk -f로 파일을 실행해요",0],["칸 번호 대신 칸 이름으로 찾아요",1],["2차원 표를 만들어요",2],["파이프와 getline을 안전하게 써요",3]], key:"awk -f 스크립트 BEGIN 피벗 2차원 배열 getline close sort 파이프",
  setup:w=>{ data(w);
    w.put("/home/dev/shuffled.csv",w.txt("/home/dev/orders.csv").trim().split("\n").map(l=>{ const c=l.split(","); return [c[5],c[0],c[6],c[4],c[3],c[2],c[1]].join(","); }).join("\n")+"\n");
    w.put("/home/dev/col.awk",`# 쓰는 법: awk -v want=칸이름 -f col.awk 파일.csv
BEGIN { FS = "," }
NR == 1 { for (i = 1; i <= NF; i++) pos[$i] = i; next }   # 제목 줄: 이름마다 칸 번호를 기억
{ sum += $3 }                                             # 고칠 곳
END { print sum }
`);
    w.put("/home/dev/pivot.awk",`BEGIN { FS = ","; n = split("cable hub keyboard monitor mouse", p, " ") }
NR > 1 { region[$3] = 1 }          # 지역 목록. 여기에 개수 세기를 더해요
END {
  for (r in region) {
    printf "%s", r
    for (i = 1; i <= n; i++) printf " %d", 0     # 0 대신 그 칸의 개수를
    printf "\\n"
  }
}
`);
    w.put("/home/dev/rank.awk",`BEGIN { FS = "," ; cmd = "sort -k2,2nr" }
NR > 1 { s[$4] += $5*$6; total += $5*$6 }
END {
  print "== 상품별 매출 =="
  for (p in s) print p, s[p] | cmd
  print "합계", total
}
`);
    w.put("/home/dev/names.awk",`BEGIN {
  FS = ","
  while (getline line < f) {          # 회원 파일을 직접 읽어요
    split(line, a, ",")
    name[a[1]] = a[2]
  }
  close(f)
}
NR > 1 && NR <= 6 { print $1, name[$7] }
`); },
  steps:[
  { n:"awk -f", h:"프로그램을 파일에 담아요", b:`<p>awk가 길어지면 따옴표 안에서 고치기 힘들어요. 파일에 적고 <code>awk -f 파일.awk 자료</code>로 돌려요. 파일 안에서는 <b>따옴표로 감싸지 않아요</b>. <code>#</code> 뒤는 설명이에요.</p><pre>cat &gt; region.awk &lt;&lt;'EOF'
BEGIN { FS = "," }
NR &gt; 1 { s[$3]++ }
END { for (r in s) print r, s[r] }
EOF</pre><p>이 모양으로 만들거나 {{vi region.awk}} 로 적어요. <code>'EOF'</code>에 따옴표를 붙여야 셸이 <code>$3</code>을 건드리지 않아요.</p>`,
    t:[["region.awk 를 만들어 지역별 매출 합을 찍게 해요",w=>{ if(!w.has("/home/dev/region.awk")) return false; const L=run(w,"awk -f region.awk orders.csv"); return L.length===5&&[/^서울\W+34056000$/,/^부산\W+7744000$/,/^대전\W+217500$/].every(e=>L.some(l=>e.test(l))); }],["만든 파일을 awk -f 로 돌려 봐요",w=>w.ran(/awk\b.*-f\s*\S*region\.awk/,{out:/34056000/})]], hint:"설명의 예시에서 s[$3]++ 를 s[$3] += $5*$6 으로 바꿔요.", sol:["cat > region.awk <<'EOF'\nBEGIN { FS = \",\" }\nNR > 1 { s[$3] += $5*$6 }\nEND { for (r in s) print r, s[r] }\nEOF","awk -f region.awk orders.csv"],
    r:"팀에서 자주 쓰는 awk는 파일로 두고, 맨 위에 쓰는 법을 한 줄 적어 둬요." },
  { n:"칸 이름", h:"칸 번호 대신 이름으로 찾아요", b:`<p>자료의 칸 순서는 바뀔 수 있어요. 제목 줄에서 <b>이름마다 몇 번째인지</b> 기억해 두면 순서가 바뀌어도 맞아요. {{cat col.awk}} 를 읽어 보세요.</p><pre>NR==1 { for (i=1; i&lt;=NF; i++) pos[$i] = i; next }   # pos["qty"] = 5</pre><p><code>pos[want]</code>는 번호이고, 앞에 <code>$</code>를 붙인 <code>$(pos[want])</code>가 그 칸의 값이에요. 지금 파일은 3번 칸만 더해서 틀려요. 고쳐 보세요.</p><p><code>shuffled.csv</code>는 같은 자료인데 칸 순서를 섞은 파일이에요.</p>`,
    t:[["col.awk 를 고쳐서 want 로 준 이름의 칸을 더하게 해요",w=>/want/.test(file(w,"col.awk"))&&run(w,"awk -v want=qty -f col.awk shuffled.csv").join()==="664"&&run(w,"awk -v want=price -f col.awk orders.csv").join()===run(w,"awk -v want=price -f col.awk shuffled.csv").join()],["shuffled.csv 의 qty 합을 직접 돌려 봐요",w=>w.ran(/awk\b.*col\.awk.*shuffled/,{out:/^664$/m})]], hint:"sum += $3 을 sum += $(pos[want]) 로 바꿔요. 돌릴 때는 awk -v want=qty -f col.awk shuffled.csv", sol:["cat > col.awk <<'EOF'\nBEGIN { FS = \",\" }\nNR == 1 { for (i = 1; i <= NF; i++) pos[$i] = i; next }\n{ sum += $(pos[want]) }\nEND { print sum }\nEOF","awk -v want=qty -f col.awk shuffled.csv"],
    r:"이름이 틀리면 <code>pos[want]</code>가 비어 <code>$0</code>을 더해요. 실무 스크립트는 <code>if (!(want in pos))</code>로 먼저 멈춰요." },
  { n:"2차원 표", h:"지역 × 상품 표를 만들어요", b:`<p><code>t[$3, $4]++</code>처럼 이름표를 두 개 쓰면 <b>(지역, 상품) 칸</b>마다 따로 세요. 이렇게 세로와 가로로 펼친 표를 피벗이라고 해요.</p><p>{{cat pivot.awk}} 를 보세요. <code>BEGIN</code>에서 상품 순서를 <code>p[1]</code>부터 <code>p[5]</code>까지 정해 뒀어요. 바깥 <code>for</code>는 지역(줄), 안쪽 <code>for</code>는 상품(칸)이에요. 줄바꿈은 안쪽이 끝난 뒤에 한 번만 해요.</p><p>지금은 모두 0이에요. 두 곳을 채워요.</p>`,
    t:[["pivot.awk 를 완성해 지역별 상품 주문 건수 표를 찍어요",w=>{ const s=file(w,"pivot.awk"); if(!/\[[^\]\n]*,[^\]\n]*\]|SUBSEP/.test(s)) return false; const L=run(w,"awk -f pivot.awk orders.csv"); return [/^서울\s+22\s+23\s+21\s+37\s+29$/,/^부산\s+10\s+8\s+7\s+7\s+14$/,/^대전\s+2\s+1\s+0\s+0\s+1$/].every(e=>L.some(l=>e.test(l))); }],["완성한 스크립트를 돌려 봐요",w=>w.ran(/awk\b.*-f\s*\S*pivot\.awk/,{out:/서울\s+22\s+23\s+21\s+37\s+29/})]], hint:"NR>1 안에 t[$3,$4]++ 를 더하고, 안쪽 printf의 0을 t[r, p[i]] 로 바꿔요.", sol:["sed -i 's/region\\[\\$3\\] = 1/region[$3] = 1; t[$3,$4]++/; s/\" %d\", 0/\" %d\", t[r,p[i]]/' pivot.awk","awk -f pivot.awk orders.csv"],
    r:"<code>t[r,c]</code>는 진짜 2차원이 아니라 두 이름표를 붙인 한 통이에요. 그래서 <code>(r,c) in t</code>처럼 괄호로 물어요." },
  { n:"파이프", h:"awk 안에서 sort로 보내고 닫아요", b:`<p>awk 안에서도 <code>print ... | \"명령\"</code>으로 보낼 수 있어요. 보낸 줄은 모였다가 <b>파이프를 닫을 때</b> 정렬되어 나와요. 안 닫으면 awk가 끝날 때 닫혀요.</p><p>{{awk -f rank.awk orders.csv}} 를 돌려 보세요. <code>합계</code> 줄이 표보다 먼저 나와요. 순위 줄을 다 보낸 뒤 <code>close(cmd)</code>를 부르면 그 자리에서 정렬 결과가 나와요. <code>close</code>의 글자는 보낼 때 쓴 것과 <b>똑같아야</b> 해요. 그래서 변수에 담아 써요.</p>`,
    t:[["rank.awk 를 고쳐서 합계가 순위표 맨 아래에 오게 해요",w=>{ if(!/close\s*\(/.test(file(w,"rank.awk"))) return false; const L=run(w,"awk -f rank.awk orders.csv"); return L.length===7&&/^monitor/.test(L[1])&&/^cable/.test(L[5])&&/합계\W+50886500/.test(L[6]); }],["고친 스크립트를 돌려 봐요",w=>w.ran(/awk\b.*-f\s*\S*rank\.awk/,{out:/cable[^\n]*\n합계/})]], hint:"for 줄과 print \"합계\" 줄 사이에 close(cmd) 를 넣어요.", sol:["sed -i 's/print \"합계\"/close(cmd); print \"합계\"/' rank.awk","awk -f rank.awk orders.csv"],
    r:"파일마다 나눠 쓰는 <code>print &gt; 파일이름</code>도 파일이 많으면 <code>close</code>를 해 줘야 해요." },
  { n:"getline", h:"getline은 결과를 꼭 확인해요", b:`<p><code>getline 변수 &lt; 파일</code>은 그 파일에서 한 줄을 읽어요. 돌려주는 값이 세 가지예요.</p><ul><li><code>1</code> 읽었어요</li><li><code>0</code> 파일 끝이에요</li><li><code>-1</code> 파일을 못 읽었어요</li></ul><p><code>-1</code>도 0이 아니라서 참이에요. 그래서 <code>while (getline line &lt; f)</code>는 파일 이름을 틀리면 <b>영원히 돌아요</b>. {{cat names.awk}} 에 그 실수가 있어요. <code>&gt; 0</code>으로 견주게 고쳐요. 고치기 전에는 없는 파일로 돌리지 마세요.</p>`,
    t:[["names.awk 의 while 조건을 고쳐요",w=>/getline[^\n]*<\s*f\s*\)\s*>\s*0/.test(file(w,"names.awk"))&&run(w,"awk -v f=members.csv -f names.awk orders.csv").some(l=>/^10001\W+임주원$/.test(l))],["-v f=members.csv 로 돌려 주문 5건의 이름을 봐요",w=>w.ran(/awk\b.*names\.awk/,{out:/10001\W+임주원/})]], hint:"while ((getline line < f) > 0) 처럼 괄호까지 써야 해요.", sol:["sed -i 's/while (getline line < f)/while ((getline line < f) > 0)/' names.awk","awk -v f=members.csv -f names.awk orders.csv"],
    r:"파일 두 개를 합치는 일은 대부분 <code>NR==FNR</code>이 더 짧고 안전해요. getline은 꼭 필요할 때만 써요." },
  { n:"마무리", h:"보고서 스크립트를 스스로 만들어요", b:`<p>배운 것을 모아 <code>report.awk</code>를 만들어요. 돌리는 방법은 이래요.</p><pre>awk -F, -f report.awk members.csv orders.csv</pre><ul><li>회원 파일에서 등급을 외워요 (<code>NR==FNR</code>)</li><li>등급마다 주문 건수와 매출 합을 쌓아요. 명단에 없으면 <code>미등록</code></li><li><code>END</code>에서 <code>등급 건수 합계</code>를 한 줄씩 찍어요</li></ul>`,
    t:[["report.awk 가 'GOLD 116 27916000' 같은 줄 세 개를 찍게 해요",w=>{ if(!w.has("/home/dev/report.awk")) return false; const L=run(w,"awk -F, -f report.awk members.csv orders.csv"); return [/^GOLD\W+116\W+27916000$/,/^VIP\W+79\W+17275500$/,/^\(?미등록\)?\W+25\W+5695000$/].every(e=>L.some(l=>e.test(l))); }],["직접 돌려 확인해요",w=>w.ran(/awk\b.*report\.awk/,{out:/27916000/})]], hint:"NR==FNR {g[$1]=$3; next} 다음에 FNR>1 {k = ($7 in g) ? g[$7] : \"미등록\"; n[k]++; s[k] += $5*$6}",
    sol:["cat > report.awk <<'EOF'\nNR==FNR { g[$1] = $3; next }\nFNR > 1 {\n  k = ($7 in g) ? g[$7] : \"미등록\"\n  n[k]++; s[k] += $5*$6\n}\nEND { for (k in n) print k, n[k], s[k] }\nEOF","awk -F, -f report.awk members.csv orders.csv"],
    r:"스크립트를 남에게 넘기기 전에 빈 파일, 없는 파일로도 한 번 돌려 봐요." }] }),

SW.lesson({ id:"apuzzle", title:"awk 실전 문제", sub:"업무에서 받을 법한 요청을 스스로 풀어요.",
  goals:[["두 파일과 여러 조건을 섞어요",0],["로그를 묶어 세요",2],["장애 로그에서 근거를 뽑아요",4]], key:"awk 실전 문제 연습 집계 조인 로그 분석",
  setup:w=>{ data(w); night(w); old(w); },
  steps:[
  { n:"VIP 모니터", h:"요청 1. VIP 모니터 매출", b:`<p>“12월 16일부터 31일까지, VIP 회원이 산 monitor 매출이 얼마인지 알려 주세요.”</p><p>쓸 파일은 <code>members.csv</code>(user,name,grade)와 <code>orders.csv</code>(order_id,date,region,product,qty,price,user)예요. 먼저 조건이 몇 개인지 세어 보고 시작해요.</p>`,
    t:[["금액을 answer 로 답해요",w=>w.is("4200000","4200000원")]], hint:"회원 파일에서 등급을 외우고, 주문에서 g[$7]==\"VIP\" && $4==\"monitor\" && $2>=\"2026-12-16\" 을 골라 더해요.", sol:["awk -F, 'NR==FNR {g[$1]=$3; next} g[$7]==\"VIP\" && $4==\"monitor\" && $2>=\"2026-12-16\" {s+=$5*$6} END {print s}' members.csv orders.csv","answer 4200000"],
    r:"요청을 받으면 기간의 끝 날짜가 포함인지부터 확인해요. 가장 자주 어긋나는 부분이에요." },
  { n:"1인당", h:"요청 2. 등급별 1인당 매출", b:`<p>“VIP와 GOLD 중 한 사람이 평균 얼마를 쓰는지 비교해 주세요. <code>등급 인원 1인당금액</code> 으로요.”</p><p>나누는 수는 주문 건수가 아니라 <b>그 등급의 회원 수</b>예요. 명단에 없는 사용자는 빼요. 제목 줄이 인원에 들어가지 않게 해요.</p>`,
    t:[["두 등급의 '등급 인원 1인당금액' 두 줄을 찍어요",w=>out(w,[/^VIP\W+6\W+2879250(\.\d+)?$/,/^GOLD\W+10\W+2791600(\.\d+)?$/],2,2)]], hint:"회원 파일에서 FNR>1 일 때 g[$1]=$3; n[$3]++ . 주문 파일에서 $7 in g 이면 s[g[$7]] += $5*$6 . END에서 s[k]/n[k].", sol:["awk -F, 'NR==FNR {if (FNR>1) {g[$1]=$3; n[$3]++}; next} $7 in g {s[g[$7]] += $5*$6} END {for (k in n) print k, n[k], s[k]/n[k]}' members.csv orders.csv"],
    r:"합계로는 인원이 많은 GOLD가 앞서지만 1인당으로는 VIP가 앞서요. 무엇으로 나눴는지 꼭 적어요." },
  { n:"API 호출", h:"요청 3. 어떤 API를 많이 불렀나", b:`<p>“1월 10일에 어떤 주소가 몇 번 불렸는지 많은 순으로 주세요. 주문 번호가 붙은 주소는 하나로 묶어 주세요.”</p><p>자료는 <code>access-0110.log</code>예요. 주소는 <code>$7</code>이에요.</p>`,
    t:[["'건수와 주소' 를 많은 순으로 7줄 안팎으로 찍어요",w=>out(w,[/^(259\s+\/api\/orders|\/api\/orders\s+259)$/,/^(128\s+\/api\/orders\/\S+|\/api\/orders\/\S+\s+128)$/,/^(71\s+\/api\/products|\/api\/products\s+71)$/],7,7)]], hint:"p=$7; sub(/[0-9]+$/, \"N\", p); c[p]++ 그리고 | sort -rn", sol:["awk '{p=$7; sub(/[0-9]+$/, \"N\", p); c[p]++} END {for (p in c) print c[p], p}' access-0110.log | sort -rn"],
    r:"번호를 안 묶으면 수백 줄이 나와서 아무것도 안 보여요." },
  { n:"겹친 주문", h:"요청 4. 같은 날 두 번 이상 주문", b:`<p>“한 사람이 같은 날 두 번 넘게 주문한 경우가 몇 건인지 확인해 주세요. 중복 결제인지 보려고요.”</p><p>(사용자, 날짜) 짝이 두 번 이상 나온 <b>짝의 수</b>를 구해요.</p>`,
    t:[["그런 (사용자, 날짜) 짝이 몇 개인지 answer 로 답해요",w=>w.is("33","33건","33개")]], hint:"c[$7, $2]++ 로 세고, END에서 c[k]>=2 인 것을 세어요. 제목 줄은 빼요.", sol:["awk -F, 'NR>1 {c[$7,$2]++} END {for (k in c) if (c[k]>=2) n++; print n+0}' orders.csv","answer 33"],
    r:"이런 결과는 ‘중복’이라고 단정하지 말고 후보로 넘겨요. 실제로 두 번 산 것일 수 있어요." },
  { n:"실패한 IP", h:"요청 5. 새벽에 여러 번 실패한 곳", b:`<p>“01-11 새벽 02:10~02:34에 5xx를 <b>두 번 이상</b> 받은 IP만 알려 주세요.”</p><p>파일은 <code>/var/log/nginx/access.log</code>예요. 시각 조건, 상태 조건, 그리고 <code>END</code>에서 횟수 조건이 필요해요.</p>`,
    t:[["두 번 이상 실패한 IP와 횟수만 찍어요",w=>out(w,[/^(10\.10\.8\.33\s+3|3\s+10\.10\.8\.33)$/,/^(10\.10\.6\.12\s+3|3\s+10\.10\.6\.12)$/,/^(10\.10\.7\.8\s+2|2\s+10\.10\.7\.8)$/,/^(10\.10\.5\.34\s+2|2\s+10\.10\.5\.34)$/],4,4)]], hint:"$4>=\"[11/Jan/2027:02:10\" && $4<\"[11/Jan/2027:02:35\" && $9>=500 {c[$1]++} END {for (i in c) if (c[i]>=2) print i, c[i]}", sol:["awk '$4>=\"[11/Jan/2027:02:10\" && $4<\"[11/Jan/2027:02:35\" && $9>=500 {c[$1]++} END {for (i in c) if (c[i]>=2) print i, c[i]}' /var/log/nginx/access.log"],
    r:"SQL의 HAVING처럼, 모은 뒤의 조건은 <code>END</code> 안에 써요." },
  { n:"장애 근거", h:"요청 6. 가장 심했던 순간", b:`<p>“DB 연결 대기(<code>waiting=</code>)가 가장 많았던 때가 몇 시 몇 분인지, 그리고 60000ms를 채우고 포기한 요청이 몇 건인지 알려 주세요.”</p><p>자료는 <code>night.log</code>예요. 시각은 <code>$2</code>에 <code>02:10:23,517</code>처럼 있어요.</p>`,
    t:[["waiting 이 가장 컸던 시각을 answer 로 답해요 (시:분)",w=>w.is("02:16",/^02:16(:13(,957)?)?$/)],["'after 60000ms' 인 오류 수를 answer 로 답해요",w=>w.is("4","4건")]], hint:"match($0, /waiting=[0-9]+/) 로 숫자를 꺼내 최댓값과 그때의 $2 를 담아요. 건수는 /after 60000ms/ {n++}", sol:["awk 'match($0, /waiting=[0-9]+/) {v=substr($0, RSTART+8, RLENGTH-8)+0; if (v>m) {m=v; t=$2}} END {print t, m}' night.log","answer 02:16","awk '/after 60000ms/ {n++} END {print n+0}' night.log","answer 4"],
    r:"장애 보고에는 결론만 적지 말고 그 숫자를 뽑은 명령도 함께 남겨요. 다른 사람이 다시 확인할 수 있어요." }] })
];
})();
if(typeof module!=="undefined") module.exports=CH4;
