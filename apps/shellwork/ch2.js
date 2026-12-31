"use strict";
/* 2장. vi */
if(typeof module!=="undefined") global.SW=require("./mission.js");
const CH2=(()=>{
const D="/home/dev/work/vi/", f=n=>D+n;
const dir=w=>w.put("/home/dev/work/vi",null);
const has=(w,re,n)=>re.test(w.txt(f(n)));
const is=(w,n,s)=>w.txt(f(n))===s;
const L=a=>a.join("\n")+"\n";
const MEMO=L(["server memo","web01 = order app","db01 = database"]);
const SRV=L(["port=8080","mode=prod","owner=ops"]);
const JOBS=Array.from({length:120},(_,i)=>`job-${String(i+1).padStart(3,"0")} code=${((i+1)*37)%101}`);
const EV=L(["09:00:01 INFO  tx=a101 order received","09:00:03 ERROR tx=a102 db timeout","09:00:04 INFO  tx=a103 order received","09:00:09 INFO  tx=a104 order saved","09:00:12 ERROR tx=b217 payment rejected","09:00:15 INFO  tx=a105 order received","09:00:19 WARN  tx=a106 slow query","09:00:22 INFO  tx=a107 order saved","09:00:27 ERROR tx=c309 db timeout","09:00:31 INFO  tx=a108 order received","09:00:40 ERROR tx=d412 disk write failed","09:00:44 INFO  tx=a109 order saved"]);
const OLD=L(["api.url=http://web-old:8080/api","health.url=http://web-old:8080/health","backup=web-old:/data,web-old:/logs"]);
const ENVS=L(["[test]","host=test01","level=DEBUG","","[prod]","host=web01","level=DEBUG","trace=DEBUG","audit=DEBUG"]);
const PORTS=L(["# old default port was 8080","server.port=8080","health.url=http://localhost:8080/health","wiki=http://wiki.corp.local/page/8080"]);
const CRON=L(["# order batch jobs","10 2 * * * app settle.sh","20 2 * * * app report.sh","30 2 * * * app mail.sh","# 40 3 * * * app old-a.sh","# 50 3 * * * app old-b.sh"]);
const OKCONF=L(["server.port=8080","db.host=db01","db.pool.max=20","log.level=INFO"]);

return [
SW.lesson({ id:"vsurvive", title:"vi 살아남기", sub:"열고, 쓰고, 저장하고, 빠져나와요. 여기까지만 알아도 급한 일은 할 수 있어요.",
  goals:[["vi를 열고 나와요",0],["글을 넣고 저장해요",1],["저장하지 않고 빠져나와요",2],["읽기 전용 파일(E45)에 대처해요",4]], key:"vi vim 편집기 저장 종료 wq q! esc 삽입 되돌리기 읽기전용 E45",
  setup:w=>{ dir(w); w.put(f("memo.txt"),MEMO); },
  steps:[
  { n:"열고 나가기", h:"일단 빠져나오는 법부터", b:`<p>회사 서버에는 메모장이 없어요. 대신 어느 리눅스에나 <code>vi</code>가 있어요. 처음 보면 글자가 안 쳐지거나 나가는 법을 몰라 당황하기 쉬워요.</p><p>vi는 켜면 <b>명령 모드</b>예요. 글쇠가 글자가 아니라 명령이에요. 나가려면 <kbd>Esc</kbd>를 누르고 <code>:q</code>를 친 뒤 <kbd>Enter</kbd>를 눌러요.</p><p>{{vi ~/work/vi/memo.txt}} 를 열고, 아무것도 바꾸지 말고 나와 보세요.</p>`,
    t:[["memo.txt 를 vi 로 열었다가 :q 로 나와요",w=>w.ran(/\bvi\b.*memo\.txt/)&&is(w,"memo.txt",MEMO)],["cat 으로 내용이 그대로인지 확인해요",w=>w.ran(/\bcat\b.*memo\.txt/)]], hint:"Esc, 그다음 :q 를 치고 Enter 예요. 콜론을 치면 맨 아래 줄에 글자가 보여요.", sol:["vi ~/work/vi/memo.txt ⌨ :q<CR>","cat ~/work/vi/memo.txt"],
    r:"어디를 누르는지 모르겠으면 <kbd>Esc</kbd>를 두 번 누르고 시작해요. 명령 모드로 돌아와요." },
  { n:"넣고 저장", h:"i로 쓰고 :wq로 저장해요", b:`<p>글을 쓰려면 <b>입력 모드</b>로 바꿔야 해요. 맨 아래에 <code>-- INSERT --</code>가 보이면 입력 모드예요.</p><ul><li><kbd>i</kbd> 커서 앞에서 쓰기, <kbd>a</kbd> 커서 뒤에서 쓰기</li><li><kbd>o</kbd> 아래에 새 줄을 만들고 쓰기</li><li><kbd>G</kbd> 맨 끝 줄로 가기 (명령 모드에서)</li></ul><p>다 썼으면 <kbd>Esc</kbd>를 누르고 <code>:wq</code>. w는 저장(write), q는 나가기(quit)예요.</p>`,
    t:[["memo.txt 맨 아래에 checked by dev 한 줄을 넣고 저장해요",w=>has(w,/^checked by dev$/m,"memo.txt")&&has(w,/^server memo$/m,"memo.txt")]], hint:"G 로 맨 끝 줄에 가서 o 를 누르면 새 줄에서 바로 쓸 수 있어요.", sol:["vi ~/work/vi/memo.txt ⌨ Gochecked by dev<Esc>:wq<CR>"],
    r:"저장만 하고 계속 고치려면 <code>:w</code>예요. 긴 작업에서는 중간중간 눌러 둬요." },
  { n:"버리고 나가기", h:"망쳤으면 :q!", b:`<p>파일을 고친 뒤에 <code>:q</code>를 치면 <code>E37: No write since last change</code>가 나와요. 저장하지 않은 내용이 있다는 뜻이에요.</p><p>고친 것을 <b>버리고</b> 나가려면 <code>:q!</code>예요. 느낌표는 "알고 있으니 그냥 해"라는 뜻이에요.</p><p>무엇을 눌렀는지 모르겠는데 화면이 이상해졌다면, 저장하지 말고 <code>:q!</code>로 나가서 다시 열어요.</p>`,
    pre:w=>w.put(f("server.txt"),SRV),
    t:[["server.txt 를 열어 아무 줄이나 고친 다음, 저장하지 말고 나와요",w=>w.ran(/\bvi\b.*server\.txt/)&&is(w,"server.txt",SRV)],["cat 으로 원래 내용인지 확인해요",w=>w.ran(/\bcat\b.*server\.txt/)&&is(w,"server.txt",SRV)]], hint:"고쳤으면 Esc 를 누르고 :q! 를 쳐요. 이미 저장해 버렸다면 port=8080, mode=prod, owner=ops 세 줄로 되돌려 저장해요.", sol:["vi ~/work/vi/server.txt ⌨ ddiwrong<Esc>:q!<CR>","cat ~/work/vi/server.txt"],
    r:"남이 만든 설정 파일을 <b>보기만</b> 할 때는 <code>view 파일</code>이나 <code>less</code>를 쓰면 실수로 고칠 일이 적어요." },
  { n:"지우고 되돌리기", h:"x, dd, 그리고 u", b:`<p>명령 모드에서 바로 지울 수 있어요.</p><ul><li><kbd>x</kbd> 커서가 있는 글자 하나 지우기</li><li><kbd>dd</kbd> 줄 하나 지우기</li><li><kbd>u</kbd> 방금 한 일 되돌리기, <kbd>Ctrl+R</kbd> 되돌린 것 다시 하기</li></ul><p>커서는 화살표나 <kbd>h</kbd> <kbd>j</kbd> <kbd>k</kbd> <kbd>l</kbd>(왼쪽, 아래, 위, 오른쪽)로 옮겨요. 줄 끝 글자는 <kbd>$</kbd>로 바로 가요.</p>`,
    pre:w=>w.put(f("list.txt"),L(["web01","web02","TEMP delete this line","db01","repo01X"])),
    t:[["list.txt 에서 TEMP 로 시작하는 줄을 지워요",w=>w.has(f("list.txt"))&&!has(w,/TEMP/,"list.txt")&&has(w,/^db01$/m,"list.txt")],["repo01X 의 끝 글자 X 를 지우고 저장해요",w=>is(w,"list.txt",L(["web01","web02","db01","repo01"]))]], hint:"j 로 TEMP 줄에 가서 dd, 맨 끝 줄에서 $ 를 누르고 x 예요.", sol:["vi ~/work/vi/list.txt ⌨ jjddG$x:wq<CR>"],
    r:"잘못 지웠을 때 당황해서 저장하지 마세요. <kbd>u</kbd>를 여러 번 누르거나 <code>:q!</code>로 나가면 돼요." },
  { n:"읽기 전용", h:"E45가 나올 때", b:`<p>읽기 전용 파일을 열면 아래에 <code>[readonly]</code>가 보여요. 고치고 <code>:wq</code>를 치면 <code>E45: 'readonly' option is set</code>이 나와요.</p><p>내 파일이라면 <code>:wq!</code>로 눌러서 저장할 수 있어요. 그 전에 <b>왜 읽기 전용으로 해 두었는지</b> 먼저 생각해요. {{ls -l ~/work/vi}} 로 주인과 권한을 볼 수 있어요.</p>`,
    pre:w=>w.put(f("version.txt"),"version=1.4.1\n",{mode:0o444}),
    t:[["version.txt 의 버전을 1.4.2 로 바꿔 저장해요",w=>is(w,"version.txt","version=1.4.2\n")],["ls -l 로 저장한 뒤의 권한을 봐요",w=>w.ran(/\b(ls|ll)\b/,{out:/version\.txt/})&&is(w,"version.txt","version=1.4.2\n")]], hint:"$ 로 줄 끝에 가서 x 로 1을 지우고 a 로 뒤에 2를 써요. 그다음 Esc, :wq!", sol:["vi ~/work/vi/version.txt ⌨ $xa2<Esc>:wq!<CR>","ls -l ~/work/vi/version.txt"],
    r:"<code>:wq!</code>는 내 파일이거나 root일 때만 통해요. 남의 파일이면 저장이 안 돼요. 다음 단계에서 봐요." },
  { n:"남의 파일", h:"저장이 안 될 때는 다른 이름으로", b:`<p><code>/etc/hosts</code>는 root의 파일이에요. 일반 계정으로 열어 고치면 <code>:w</code>도 <code>:w!</code>도 실패해요.</p><p>이럴 때 쓴 내용을 버리기 아까우면 <code>:w 다른경로</code>로 내 폴더에 복사해 저장해요. 그다음 <code>:q!</code>로 나와요. 원본은 그대로예요.</p><p>경로는 <code>/home/dev/work/vi/hosts.new</code>처럼 전부 적어요.</p>`,
    t:[["/etc/hosts 끝에 10.10.10.5 repo01 줄을 넣은 사본을 ~/work/vi/hosts.new 로 저장해요",w=>has(w,/^10\.10\.10\.5\s+repo01/m,"hosts.new")&&has(w,/web01/,"hosts.new")],["원본 /etc/hosts 는 바뀌지 않게 나와요",w=>w.has(f("hosts.new"))&&!/repo01/.test(w.txt("/etc/hosts"))]], hint:"vi /etc/hosts 에서 G 와 o 로 줄을 넣고, Esc 를 누른 뒤 :w /home/dev/work/vi/hosts.new, 그리고 :q!", sol:["vi /etc/hosts ⌨ Go10.10.10.5 repo01<Esc>:w<CR>:w /home/dev/work/vi/hosts.new<CR>:q!<CR>"],
    r:"처음부터 고칠 생각이면 <code>sudo vi /etc/hosts</code>로 열어야 해요. 뒤늦게 눈치챘을 때의 방법은 ‘설정 파일 안전하게’에서 배워요." }] }),

SW.lesson({ id:"vmove", title:"빠르게 움직이고 고치기", sub:"화살표만 쓰지 않아도 돼요. 낱말, 줄, 검색으로 한 번에 가요.",
  goals:[["줄 안과 파일 안을 빠르게 다녀요",1],["/로 찾아서 다녀요",2],["줄을 지우고 옮기고 붙여요",3],["cw와 .으로 되풀이해 고쳐요",4]], key:"w b 0 $ gg G 검색 n dd yy p cw ciw 점 반복 되돌리기 set nu",
  setup:w=>{ dir(w); w.put(f("hosts.txt"),"web01 web02 db01\n"); },
  steps:[
  { n:"줄 안", h:"0, $, w, b로 줄 안을 다녀요", b:`<p>글자를 하나씩 옮기면 느려요. 명령 모드에서 이렇게 가요.</p><ul><li><kbd>0</kbd> 줄 맨 앞, <kbd>$</kbd> 줄 맨 끝</li><li><kbd>w</kbd> 다음 낱말, <kbd>b</kbd> 이전 낱말</li><li><kbd>I</kbd> 줄 맨 앞에서 쓰기, <kbd>A</kbd> 줄 맨 끝에서 쓰기</li></ul><p><code>I</code>와 <code>A</code>는 가는 것과 쓰기를 한 번에 해요. {{vi ~/work/vi/hosts.txt}} 로 연습해요.</p>`,
    t:[["hosts.txt 줄 맨 앞에 샵과 빈칸(# )을 붙여요",w=>has(w,/^# web01/,"hosts.txt")],["같은 줄 맨 끝에 빈칸과 repo01 을 붙이고 저장해요",w=>is(w,"hosts.txt","# web01 web02 db01 repo01\n")]], hint:"I 를 누르면 맨 앞에서, A 를 누르면 맨 끝에서 쓰기 시작해요. 각각 Esc 로 끝내요.", sol:["vi ~/work/vi/hosts.txt ⌨ I# <Esc>A repo01<Esc>:wq<CR>"],
    r:"설정 끝에 옵션 하나를 덧붙일 때 <kbd>A</kbd>를 가장 많이 써요." },
  { n:"파일 안", h:"gg, G, 줄 번호로 뛰어요", b:`<p>긴 파일에서는 <kbd>gg</kbd>로 첫 줄, <kbd>G</kbd>로 끝 줄로 가요. <code>57G</code>나 <code>:57</code>은 57번째 줄로 가요.</p><p><code>:set nu</code>를 치면 줄 번호가 보여요. <kbd>Ctrl+D</kbd>와 <kbd>Ctrl+U</kbd>는 반 화면씩 내리고 올려요.</p><p>{{vi ~/work/vi/jobs.txt}} 에는 작업 120개가 적혀 있어요.</p>`,
    pre:w=>w.put(f("jobs.txt"),L(JOBS)),
    t:[["57번째 줄의 code 값을 answer 로 답해요",w=>w.is("89")],["맨 끝 줄의 code 값을 answer 로 답해요",w=>w.is("97")]], hint:"57G 를 치면 57번째 줄이에요. 끝 줄은 G. 나온 뒤에 answer 숫자 를 쳐요.", sol:["vi ~/work/vi/jobs.txt ⌨ :set nu<CR>57G:q<CR>","answer 89","vi + ~/work/vi/jobs.txt ⌨ :q<CR>","answer 97"],
    r:"오류 메시지가 <code>line 57</code>이라고 알려 주면 <code>vi +57 파일</code>로 열어요. 바로 그 줄에서 시작해요." },
  { n:"찾기", h:"/로 찾고 n으로 다음", b:`<p>명령 모드에서 <code>/찾을말</code>을 치고 <kbd>Enter</kbd>를 누르면 그 자리로 가요. <kbd>n</kbd>은 다음 것, <kbd>N</kbd>은 앞의 것이에요. <code>?</code>는 위쪽으로 찾아요.</p><p>끝까지 가면 <code>search hit BOTTOM</code>이라며 처음부터 다시 찾아요. <code>:noh</code>로 색칠을 끌 수 있어요.</p>`,
    pre:w=>w.put(f("event.log"),EV),
    t:[["event.log 에서 세 번째 ERROR 줄의 tx 값을 answer 로 답해요",w=>w.ran(/\b(vi|view|less|grep)\b.*event\.log/)&&w.is("c309","tx=c309")]], hint:"/ERROR 를 치고 Enter, 그다음 n 을 두 번 눌러요.", sol:["vi ~/work/vi/event.log ⌨ /ERROR<CR>nn:q<CR>","answer c309"],
    r:"로그를 읽기만 할 때는 <code>less</code>도 같은 <code>/</code>, <code>n</code>을 써요. 3장에서 다뤄요." },
  { n:"줄 옮기기", h:"dd는 잘라내기, p는 붙이기", b:`<p>지운 줄은 버려지지 않고 잠깐 보관돼요. 그래서 <kbd>dd</kbd> 다음에 <kbd>p</kbd>를 누르면 <b>커서 아래</b>에 붙어요.</p><ul><li><kbd>yy</kbd> 줄 복사, <kbd>p</kbd> 아래에 붙이기, <kbd>P</kbd> 위에 붙이기</li><li><code>3dd</code>, <code>3yy</code>처럼 숫자를 붙이면 세 줄</li></ul><p>배포 순서가 뒤섞인 파일을 바로잡아 볼게요. 올바른 순서는 <code>backup, stop, deploy, start, check</code>예요.</p>`,
    pre:w=>w.put(f("steps.txt"),L(["stop","backup","deploy","check","start"])),
    t:[["steps.txt 를 backup, stop, deploy, start, check 순서로 저장해요",w=>has(w,/^backup\nstop\ndeploy\nstart\ncheck\n$/m,"steps.txt")],["마지막 check 줄을 복사해 첫 줄 위에도 붙여요",w=>is(w,"steps.txt",L(["check","backup","stop","deploy","start","check"]))]], hint:"줄에서 dd 하고, 옮길 자리의 윗줄에서 p. 복사는 yy, 맨 위에 붙일 때는 gg 다음 P.", sol:["vi ~/work/vi/steps.txt ⌨ ggddp2jddp:wq<CR>","vi ~/work/vi/steps.txt ⌨ GyyggP:wq<CR>"],
    r:"설정 블록을 통째로 복사해 값만 바꾸면 오타가 줄어요." },
  { n:"바꿔 쓰기", h:"cw와 ci\"로 낱말만 바꿔요", b:`<p><kbd>c</kbd>는 지우고 바로 입력 모드로 가요. 뒤에 무엇을 지울지 붙여요.</p><ul><li><kbd>cw</kbd> 커서부터 낱말 끝까지 바꾸기, <kbd>ciw</kbd> 낱말 전체 바꾸기</li><li><code>ci"</code> 따옴표 안만 바꾸기</li><li><code>f=</code> 그 줄에서 다음 <code>=</code> 글자로 뛰기</li></ul><p><kbd>Esc</kbd>를 눌러야 바꾸기가 끝나요.</p>`,
    pre:w=>w.put(f("app.env"),L(['HOST="web01"',"PORT=8080","MODE=test"])),
    t:[["app.env 의 HOST 를 web02 로 바꿔요. 따옴표는 남겨요",w=>has(w,/^HOST="web02"$/m,"app.env")],["PORT 는 9090, MODE 는 prod 로 바꾸고 저장해요",w=>is(w,"app.env",L(['HOST="web02"',"PORT=9090","MODE=prod"]))]], hint:"HOST 줄에서 ci\" 를 치고 새 값을 써요. 다른 줄은 f= 로 = 까지 간 뒤 l 로 한 칸 가서 cw 예요.", sol:['vi ~/work/vi/app.env ⌨ ci"web02<Esc>j0f=lcw9090<Esc>j0f=lcwprod<Esc>:wq<CR>'],
    r:"<code>ci(</code>, <code>ci{</code>도 돼요. 괄호 안만 바꿀 때 좋아요." },
  { n:"점 반복", h:". 하나로 같은 일을 다시", b:`<p><kbd>.</kbd>은 <b>마지막으로 고친 일</b>을 한 번 더 해요. <code>cwyes</code> 뒤에 <code>.</code>을 누르면 커서 자리의 낱말이 <code>yes</code>로 바뀌어요.</p><p>찾기와 같이 쓰면 편해요. <code>/no</code>로 찾고, <kbd>n</kbd>으로 다음으로 가서, 바꿀 곳에서만 <kbd>.</kbd>을 눌러요. 건너뛰고 싶으면 <kbd>n</kbd>만 눌러요.</p>`,
    pre:w=>w.put(f("svc.conf"),L(["web=no","api=no","batch=no","debug=no"])),
    t:[["svc.conf 에서 web, api, batch 만 yes 로 바꾸고 debug 는 no 로 둬요",w=>is(w,"svc.conf",L(["web=yes","api=yes","batch=yes","debug=no"]))]], hint:"/no 로 첫 번째를 찾아 cwyes 하고 Esc. 그다음 n . n . 이에요.", sol:["vi ~/work/vi/svc.conf ⌨ /no<CR>cwyes<Esc>n.n.:wq<CR>"],
    r:"한 곳씩 눈으로 보며 바꾸니까, 일괄 바꾸기보다 안전할 때가 많아요." }] }),

SW.lesson({ id:"vbulk", title:"한꺼번에 바꾸기", sub:"수십 줄을 한 번에 고쳐요. 범위를 정하고 확인하는 습관이 중요해요.",
  goals:[["치환 명령과 범위를 써요",1],["하나씩 확인하며 바꿔요",2],["패턴에 맞는 줄만 지워요",3],["블록과 매크로로 여러 줄을 고쳐요",5]], key:"치환 substitute %s g c 범위 global 비주얼 블록 주석 매크로 qa",
  setup:w=>{ dir(w); w.put(f("old.conf"),OLD); },
  steps:[
  { n:":%s", h:"파일 전체에서 바꿔요", b:`<p><code>:%s/옛말/새말/g</code> 를 치면 파일 전체에서 바꿔요. 하나씩 뜯어보면 이래요.</p><ul><li><code>%</code> 파일 전체, <code>s</code> 바꾸기(substitute)</li><li>끝의 <code>g</code>는 한 줄에 여러 개가 있으면 <b>모두</b> 바꾸기. 없으면 줄마다 첫 번째만 바뀌어요</li></ul><p>바꾼 뒤 아래에 몇 곳을 바꿨는지 나와요. 마음에 안 들면 <kbd>u</kbd>예요.</p><p>{{vi ~/work/vi/old.conf}} 의 옛 서버 이름을 새 서버로 바꿔요.</p>`,
    t:[["old.conf 의 web-old 를 모두 web02 로 바꾸고 저장해요",w=>is(w,"old.conf",OLD.replace(/web-old/g,"web02"))]], hint:":%s/web-old/web02/g 뒤에 :wq. g 를 빼면 셋째 줄에 web-old 가 하나 남아요.", sol:["vi ~/work/vi/old.conf ⌨ :%s/web-old/web02/g<CR>:wq<CR>"],
    r:"경로처럼 <code>/</code>가 든 글자를 바꿀 때는 구분 글자를 바꿔요. <code>:%s#/app/old#/app/new#g</code>" },
  { n:"범위", h:"정한 줄 안에서만 바꿔요", b:`<p><code>%</code> 대신 줄 범위를 적을 수 있어요.</p><ul><li><code>:3,7s/a/b/g</code> 3번째부터 7번째 줄</li><li><code>:.,$s/a/b/g</code> 지금 줄부터 끝까지</li></ul><p>test와 prod 설정이 한 파일에 있어요. <b>prod 쪽만</b> 로그 수준을 낮춰야 해요. <code>:set nu</code>로 줄 번호를 먼저 확인해요.</p>`,
    pre:w=>w.put(f("env.ini"),ENVS),
    t:[["env.ini 의 [prod] 아래 DEBUG 만 INFO 로 바꿔요. [test] 는 그대로예요",w=>is(w,"env.ini",ENVS.split("\n").map((s,i)=>i>=4?s.replace("DEBUG","INFO"):s).join("\n"))]], hint:"[prod] 가 몇 번째 줄인지 보고, 그 줄부터 $ (끝)까지를 범위로 적어요.", sol:["vi ~/work/vi/env.ini ⌨ :5,$s/DEBUG/INFO/g<CR>:wq<CR>"],
    r:"<code>/\\[prod\\]/,$s/…</code>처럼 줄 번호 대신 패턴으로 범위를 줄 수도 있어요." },
  { n:"확인하며", h:"c를 붙여 하나씩 물어봐요", b:`<p>끝에 <code>c</code>를 붙이면 바꿀 곳마다 물어봐요. <code>:%s/8080/9090/gc</code></p><ul><li><kbd>y</kbd> 바꾸기, <kbd>n</kbd> 건너뛰기</li><li><kbd>a</kbd> 남은 것 모두 바꾸기, <kbd>q</kbd> 그만두기</li></ul><p>같은 숫자가 포트가 아닌 뜻으로도 쓰일 수 있어요. 주석과 문서 주소는 그대로 둬야 해요.</p>`,
    pre:w=>w.put(f("ports.conf"),PORTS),
    t:[["ports.conf 에서 앱이 쓰는 포트(server.port 와 health.url)만 9090 으로 바꿔요",w=>is(w,"ports.conf",PORTS.replace("server.port=8080","server.port=9090").replace("localhost:8080","localhost:9090"))]], hint:"네 번 물어봐요. 첫 번째(주석)는 n, 다음 두 개는 y, 마지막 wiki 주소는 n.", sol:["vi ~/work/vi/ports.conf ⌨ :%s/8080/9090/gc<CR>nyyn:wq<CR>"],
    r:"운영 설정을 바꿀 때는 <code>gc</code>를 버릇으로 들여요. 생각지 못한 곳이 걸리는 것을 잡아 줘요." },
  { n:":g", h:"패턴에 맞는 줄을 한 번에 지워요", b:`<p><code>:g/패턴/d</code>는 패턴이 든 줄을 모두 지워요(global, delete). <code>:v/패턴/d</code>는 반대로 패턴이 <b>없는</b> 줄을 지워요.</p><p><code>^#</code>은 #으로 시작하는 줄, <code>^$</code>는 빈 줄이에요.</p><p>지우기 전에 <code>:g/패턴</code>만 치면 어떤 줄이 걸리는지 먼저 볼 수 있어요.</p>`,
    pre:w=>w.put(f("noisy.conf"),L(["# listen settings","port=8080","","# debug lines below","debug.sql=true","debug.http=true","","timeout=30","workers=4"])),
    t:[["noisy.conf 에서 주석 줄과 빈 줄을 모두 지워요",w=>w.has(f("noisy.conf"))&&!has(w,/^#/m,"noisy.conf")&&!has(w,/^\n/m,"noisy.conf")&&has(w,/^port=8080$/m,"noisy.conf")],["debug 로 시작하는 줄도 지우고 저장해요",w=>is(w,"noisy.conf",L(["port=8080","timeout=30","workers=4"]))]], hint:":g/^#/d 다음에 :g/^$/d, 그리고 :g/^debug/d", sol:["vi ~/work/vi/noisy.conf ⌨ :g/^#/d<CR>:g/^$/d<CR>:g/^debug/d<CR>:wq<CR>"],
    r:"설정 파일 원본의 주석은 귀한 설명이에요. 지운 것은 보기용 사본에만 저장해요. <code>:w /tmp/short.conf</code>" },
  { n:"블록 주석", h:"Ctrl+V로 세로로 골라요", b:`<p>여러 줄 앞에 한꺼번에 <code>#</code>을 붙여 볼게요. 크론 줄을 잠시 끌 때 써요.</p><ol><li>첫 줄 맨 앞(<kbd>0</kbd>)에서 <kbd>Ctrl+V</kbd></li><li><kbd>j</kbd>로 아래 줄까지 골라요</li><li><kbd>I</kbd>를 누르고 <code># </code>를 쓴 뒤 <kbd>Esc</kbd></li></ol><p>주석을 뗄 때는 <code># </code> 두 글자를 블록으로 골라 <kbd>x</kbd>예요. 범위 치환 <code>:2,4s/^/# /</code>로 붙여도 돼요.</p>`,
    pre:w=>w.put(f("cron.txt"),CRON),
    t:[["cron.txt 의 2~4번째 줄(10, 20, 30분 작업)을 # 주석으로 만들어요",w=>[/^# ?10 2 .*settle/m,/^# ?20 2 .*report/m,/^# ?30 2 .*mail/m].every(r=>has(w,r,"cron.txt"))],["old-a, old-b 두 줄은 주석을 떼고 저장해요",w=>has(w,/^40 3 .*old-a\.sh$/m,"cron.txt")&&has(w,/^50 3 .*old-b\.sh$/m,"cron.txt")&&has(w,/^# order batch jobs$/m,"cron.txt")]], hint:"2G0 다음 Ctrl+V, 2j, I, # 빈칸, Esc. 떼기는 5G0, Ctrl+V, j, l, x.", sol:["vi ~/work/vi/cron.txt ⌨ 2G0<C-v>2jI# <Esc>5G0<C-v>jlx:wq<CR>"],
    r:"서버의 <code>vi</code>가 작은 판이면 블록에서 <kbd>I</kbd>가 안 될 수 있어요. 그때는 범위 치환을 써요. 윈도 터미널에서 <kbd>Ctrl+V</kbd>가 붙여넣기가 되면 <kbd>Ctrl+Q</kbd>를 써요(이 연습에서는 <kbd>Ctrl+V</kbd>)." },
  { n:"매크로", h:"qa로 녹화하고 @a로 재생해요", b:`<p>줄마다 같은 일을 할 때는 한 번 한 것을 녹화해요.</p><ol><li><code>qa</code> 녹화 시작(a는 저장 칸 이름)</li><li>한 줄을 고치고, 마지막에 <kbd>j</kbd>로 다음 줄에 가요</li><li><kbd>q</kbd> 녹화 끝</li><li><code>@a</code> 한 번 재생, <code>4@a</code> 네 번</li></ol><p>녹화를 <kbd>I</kbd>처럼 줄 맨 앞에서 시작하면 어느 줄에서든 똑같이 돼요.</p>`,
    pre:w=>w.put(f("users.txt"),L(["minsu","jiyoung","dev","app","nginx"])),
    t:[["users.txt 의 다섯 줄을 모두 'minsu', 처럼 작은따옴표와 쉼표로 감싸 저장해요",w=>is(w,"users.txt",L(["minsu","jiyoung","dev","app","nginx"].map(n=>`'${n}',`)))]], hint:"gg qa I' Esc A', Esc j q 로 첫 줄을 녹화한 뒤 4@a.", sol:["vi ~/work/vi/users.txt ⌨ ggqaI'<Esc>A',<Esc>jq4@a:wq<CR>"],
    r:"DB 조회에 쓸 ID 목록을 받아 따옴표를 붙일 때 자주 써요. 먼저 한두 줄로 맞는지 보고 나머지를 돌려요." }] }),

SW.lesson({ id:"vsafe", title:"설정 파일 안전하게 고치기", sub:"백업, 확인, 검사 순서를 지키면 사고가 크게 줄어요.",
  goals:[["고치기 전에 백업하고 diff로 봐요",0],["권한이 없을 때 sudo로 저장해요",2],["스왑 파일 경고를 처리해요",3],["검사한 뒤에 적용해요",4]], key:"백업 diff sudo tee 스왑 swp E325 set paste nginx -t reload",
  setup:w=>{ dir(w); },
  steps:[
  { n:"백업 후 수정", h:"cp, vi, diff 순서로", b:`<p>설정을 고치는 순서는 늘 같아요. <b>백업, 수정, 비교</b>예요.</p><p>{{cp -p /app/order/conf/order.conf ~/work/vi/order.conf.bak}}</p><p>고친 뒤 <code>diff -u 백업 원본</code>으로 바뀐 줄을 봐요. 두 파일을 나란히 보는 <code>vimdiff</code>는 vim-enhanced를 설치한 서버에만 있어서, 여기서는 <code>diff</code>를 써요.</p>`,
    t:[["order.conf 를 ~/work/vi/order.conf.bak 으로 백업해요",w=>has(w,/^log\.level=INFO$/m,"order.conf.bak")],["vi 로 /app/order/conf/order.conf 의 log.level 을 WARN 으로 바꿔요",w=>/^log\.level=WARN$/m.test(w.txt("/app/order/conf/order.conf"))],["diff 로 바뀐 줄을 확인해요",w=>w.recs.some(r=>/\bdiff\b/.test(r.line)&&/log\.level=WARN/.test(r.out)&&/log\.level=INFO/.test(r.out))]], hint:"/level 로 그 줄을 찾고 $ 로 끝에 간 뒤 ciw 로 낱말을 바꿔요. diff 는 옛 파일을 앞에.", sol:["cp -p /app/order/conf/order.conf ~/work/vi/order.conf.bak","vi /app/order/conf/order.conf ⌨ /level<CR>$ciwWARN<Esc>:wq<CR>","diff -u ~/work/vi/order.conf.bak /app/order/conf/order.conf"],
    r:"백업을 설정 폴더 안에 둘 때는 <code>*.conf</code>로 읽어 가는 폴더인지 봐요. 이름이 걸리면 백업까지 설정으로 읽어요." },
  { n:"붙여넣기", h:"붙여넣기 전에 :set paste", b:`<p>다른 문서에서 복사한 설정 덩어리를 붙여 넣으면, 자동 들여쓰기가 켜진 vim에서는 줄이 <b>계단처럼 밀릴</b> 수 있어요.</p><p>명령 모드에서 <code>:set paste</code>를 치고, 입력 모드로 들어가 붙여 넣어요. 끝나면 <code>:set nopaste</code>로 되돌려요.</p><p><code>app.yml</code> 끝에 아래를 넣어 보세요. 들여쓰기는 빈칸 두 칸이에요.</p><pre>logging:
  level: info
  file: app.log</pre>`,
    pre:w=>w.put(f("app.yml"),L(["server:","  port: 8080"])),
    t:[["app.yml 끝에 logging 블록 세 줄을 들여쓰기까지 맞게 넣고 저장해요",w=>is(w,"app.yml",L(["server:","  port: 8080","logging:","  level: info","  file: app.log"]))]], hint:"G 와 o 로 새 줄을 열고 한 줄씩 써요. 두 번째, 세 번째 줄 앞에는 빈칸 두 개.", sol:["vi ~/work/vi/app.yml ⌨ :set paste<CR>Gologging:<CR>  level: info<CR>  file: app.log<Esc>:set nopaste<CR>:wq<CR>"],
    r:"YAML은 들여쓰기가 뜻이에요. 탭 글자를 섞으면 읽지 못하니 빈칸만 써요." },
  { n:"sudo 저장", h:"root 파일을 그냥 열어 버렸을 때", b:`<p>오래 고친 뒤에야 root 파일인 걸 알았다면, 나가지 않고 저장할 수 있어요.</p><p><code>:w !sudo tee %</code></p><ul><li><code>:w !명령</code>은 화면의 내용을 그 명령에 넘겨요</li><li><code>sudo tee</code>는 받은 내용을 root 권한으로 파일에 써요</li><li><code>%</code>는 지금 연 파일 이름이에요</li></ul><p>그다음 <code>:q!</code>로 나와요. 진짜 vim에서 파일이 바뀌었다는 경고가 나오면, 읽고 <kbd>L</kbd>(다시 읽기)을 누르면 돼요.</p>`,
    t:[["sudo 없이 /etc/hosts 를 열어 10.10.10.5 repo01 줄을 넣고, :w !sudo tee % 로 저장해요",w=>/^10\.10\.10\.5\s+repo01/m.test(w.txt("/etc/hosts"))&&/web01/.test(w.txt("/etc/hosts"))&&w.own("/etc/hosts")==="root:root"],["cat 으로 /etc/hosts 를 확인해요",w=>w.ran(/\bcat\b.*\/etc\/hosts/,{out:/repo01/})]], hint:"vi /etc/hosts 에서 G o 로 줄을 넣고 Esc, :w !sudo tee % , Enter, 그리고 :q!", sol:["vi /etc/hosts ⌨ Go10.10.10.5 repo01<Esc>:w !sudo tee %<CR><CR>:q!<CR>","cat /etc/hosts"],
    r:"처음부터 <code>sudo vi</code>나 <code>sudoedit</code>로 여는 것이 정석이에요. <code>sudoedit</code>은 사본을 고치고 저장할 때만 권한을 써요." },
  { n:"스왑 파일", h:"E325 ATTENTION이 나오면", b:`<p>vi는 편집 중에 <code>.파일이름.swp</code>라는 임시 파일을 만들어요. 이미 있으면 <code>E325: ATTENTION</code> 화면이 떠요. 이유는 둘 중 하나예요. 누가 <b>지금 열고 있거나</b>, 전에 <b>비정상으로 끊겼거나</b>.</p><p>바로 <code>E</code>(그냥 열기)를 누르지 마세요. 먼저 <kbd>Q</kbd>로 나와서, {{ps -ef | grep vi}} 로 누가 열고 있는지 봐요. 아무도 없으면 그때 처리해요.</p><p>고치던 내용을 살리려면 <kbd>R</kbd>(복구)예요. 확인한 뒤에 swp 파일을 지워요.</p>`,
    pre:w=>{ w.put(f("deploy.conf"),L(["target=web02","timeout=30"])); w.put(f(".deploy.conf.swp"),"b0VIM 8.2",{mode:0o600}); },
    t:[["deploy.conf 를 열어 경고를 읽고 Q 로 나와요",w=>w.ran(/\bvi\b.*deploy\.conf/,{any:1})],["ps 로 지금 열고 있는 vi 가 있는지 확인해요",w=>w.ran(/\bps\b/,{any:1})],["남은 swp 를 지우고 timeout 을 45 로 바꿔 저장해요",w=>!w.has(f(".deploy.conf.swp"))&&has(w,/^timeout=45$/m,"deploy.conf")]], hint:"swp 는 점으로 시작해서 ls -a 로 보여요. 지운 뒤에 다시 열면 경고가 없어요. 경고 화면에서 D 를 눌러도 지워져요.", sol:["vi ~/work/vi/deploy.conf ⌨ q","ps -ef | grep vi","rm ~/work/vi/.deploy.conf.swp","vi ~/work/vi/deploy.conf ⌨ /timeout<CR>f=lcw45<Esc>:wq<CR>"],
    r:"터미널이 끊기면 swp가 남아요. 오래 걸리는 작업은 <code>tmux</code>나 <code>screen</code> 안에서 하면 끊겨도 이어갈 수 있어요." },
  { n:"적용 전 검사", h:"nginx -t 다음에 reload", b:`<p>설정에 오타가 있으면 서비스가 다시 뜨지 않을 수 있어요. 그래서 적용 전에 <b>검사 명령</b>을 돌려요.</p><p>{{sudo cp -p /etc/nginx/conf.d/order.conf ~/work/vi/nginx-order.bak}}</p><p>고친 뒤 <code>sudo nginx -t</code>가 <code>test is successful</code>이면 <code>sudo systemctl reload nginx</code>로 적용해요. reload는 서비스를 끄지 않고 설정만 다시 읽어요.</p>`,
    t:[["백업한 뒤 sudo vi 로 proxy_read_timeout 을 90s 로 바꿔요",w=>w.has(f("nginx-order.bak"))&&/proxy_read_timeout\s+90s;/.test(w.txt("/etc/nginx/conf.d/order.conf"))],["sudo nginx -t 로 검사해요",w=>/proxy_read_timeout\s+90s;/.test(w.txt("/etc/nginx/conf.d/order.conf"))&&w.ran(/\bnginx\s+-t\b/)],["sudo systemctl reload nginx 로 적용해요",w=>/90s;/.test(w.txt("/etc/nginx/conf.d/order.conf"))&&w.ran(/systemctl\s+reload\s+nginx/)]], hint:"/read_timeout 으로 찾아 $ 로 끝에 가서 F6 으로 6 에 간 뒤 cw 90s. 세미콜론을 지우지 마세요.", sol:["sudo cp -p /etc/nginx/conf.d/order.conf ~/work/vi/nginx-order.bak","sudo vi /etc/nginx/conf.d/order.conf ⌨ :%s/proxy_read_timeout 60s/proxy_read_timeout 90s/<CR>:wq<CR>","sudo nginx -t","sudo systemctl reload nginx"],
    r:"<code>sshd -t</code>, <code>visudo -c</code>, <code>named-checkconf</code>처럼 검사 명령이 있는 서비스가 많아요. 있으면 꼭 써요." },
  { n:"오타 찾기", h:"검사 결과의 줄 번호로 가요", b:`<p>누군가 nginx 설정을 고치다가 오타를 남겼어요. 아직 reload 전이라 서비스는 옛 설정으로 돌고 있어요.</p><p>{{sudo nginx -t}} 를 치면 <code>파일:줄번호</code>를 알려 줘요. <code>sudo vi +줄번호 파일</code>로 열면 바로 그 줄이에요.</p>`,
    pre:w=>w.root("sed -i 's/proxy_set_header Host/proxy_set_heder Host/' /etc/nginx/conf.d/order.conf"),
    t:[["검사해서 문제가 있는 줄 번호를 answer 로 답해요",w=>w.ran(/\bnginx\s+-t\b/,{any:1})&&w.is("12")],["그 줄을 고치고 검사를 통과시켜요",w=>{ const s=w.txt("/etc/nginx/conf.d/order.conf"); return /proxy_set_header\s+Host\s+\$host;/.test(s)&&!/heder/.test(s)&&w.sh("nginx -t").code===0; }],["reload 해서 적용해요",w=>!/heder/.test(w.txt("/etc/nginx/conf.d/order.conf"))&&w.ran(/systemctl\s+reload\s+nginx/)]], hint:"unknown directive 뒤의 낱말이 잘못 쓴 글자예요. :12 뒤의 숫자가 줄 번호예요.", sol:["sudo nginx -t","answer 12","sudo vi +12 /etc/nginx/conf.d/order.conf ⌨ :s/heder/header/<CR>:wq<CR>","sudo nginx -t","sudo systemctl reload nginx"],
    r:"줄 끝 세미콜론이 빠지면 진짜 nginx는 다음 줄을 탓할 때가 있어요. 알려 준 줄과 그 윗줄을 함께 봐요." }] }),

SW.lesson({ id:"vscript", title:"vi로 짧은 스크립트 쓰기", sub:"쓰고, 저장하고, 바로 돌려 보고, 고쳐요.",
  goals:[["스크립트를 만들어 실행해요",0],["윈도 줄바꿈을 고쳐요",2],["오류의 줄 번호로 버그를 고쳐요",3],["변수와 인자를 써요",5]], key:"shebang chmod 실행 스크립트 CRLF fileformat 줄번호 인자 변수",
  setup:w=>{ dir(w); },
  steps:[
  { n:"첫 스크립트", h:"#!로 시작하고 chmod +x", b:`<p>스크립트는 명령을 적어 둔 파일이에요. 첫 줄 <code>#!/bin/bash</code>(셔뱅)는 "bash로 실행해"라는 표시예요.</p><p>{{vi ~/bin/hello.sh}} 를 열고 아래를 써요.</p><pre>#!/bin/bash
echo "server: $(hostname)"</pre><p>저장한 뒤 <code>chmod +x ~/bin/hello.sh</code>로 실행 권한을 줘요. <code>~/bin</code>은 PATH에 있어서 이름만 쳐도 실행돼요.</p>`,
    t:[["hello.sh 를 만들어요. 실행하면 서버 이름이 나와야 해요",w=>/^#!.*bash/.test(w.txt("/home/dev/bin/hello.sh"))&&/web01/.test(w.sh("bash /home/dev/bin/hello.sh",{user:"dev"}).out)],["실행 권한을 줘요",w=>/[1357]/.test(w.mode("/home/dev/bin/hello.sh"))],["이름만 쳐서 실행해요",w=>w.ran(/^\s*hello\.sh\b/,{out:/web01/})]], hint:"i 를 누르고 두 줄을 쓴 뒤 Esc, :wq. 그다음 chmod +x", sol:['vi ~/bin/hello.sh ⌨ i#!/bin/bash<CR>echo "server: $(hostname)"<Esc>:wq<CR>',"chmod +x ~/bin/hello.sh","hello.sh"],
    r:"<code>Permission denied</code>가 나오면 실행 권한을, <code>command not found</code>면 PATH를 먼저 봐요." },
  { n:"vi 안에서 시험", h:":!로 나가지 않고 돌려요", b:`<p>고치고, 나가고, 실행하고, 다시 여는 것은 번거로워요. <code>:w</code>로 저장한 뒤 <code>:!bash %</code>를 치면 vi 안에서 돌려 볼 수 있어요. <kbd>Enter</kbd>를 누르면 편집 화면으로 돌아와요.</p><p><code>:r !명령</code>은 명령의 결과를 파일에 끼워 넣어요.</p><p><code>~/bin/disk.sh</code>를 만들어요. 첫 줄 뒤에 <code>== disk ==</code>를 출력하고, <code>/app</code> 디스크 사용량을 보여 줘야 해요.</p>`,
    t:[["disk.sh 를 만들어요. == disk == 다음에 /app 의 df 결과가 나와야 해요",w=>{ if(!w.has("/home/dev/bin/disk.sh")) return false; const o=w.sh("bash /home/dev/bin/disk.sh",{user:"dev"}).out; return /== disk ==[\s\S]*\/app/.test(o); }],["vi 안에서나 밖에서 실행해서 확인해요",w=>w.ran(/disk\.sh/)&&w.has("/home/dev/bin/disk.sh")]], hint:"echo \"== disk ==\" 한 줄, df -h /app 한 줄이에요. 저장한 뒤 :!bash % 로 확인해요.", sol:['vi ~/bin/disk.sh ⌨ i#!/bin/bash<CR>echo "== disk =="<CR>df -h /app<Esc>:w<CR>:!bash %<CR><CR>:q<CR>'],
    r:"<code>:!</code>로 돌릴 때도 지우거나 바꾸는 명령이면 진짜로 실행돼요. 시험용인지 확인해요." },
  { n:"윈도 줄바꿈", h:"^M 때문에 안 돌 때", b:`<p>윈도에서 만든 파일은 줄 끝에 보이지 않는 글자(CR)가 하나 더 있어요. 그래서 <code>bad interpreter: /bin/bash^M</code> 같은 오류가 나요. 화면에 안 보여서 헷갈려요. {{cat -A ~/inbox/run_report.sh}} 로 보면 줄 끝에 <code>^M$</code>가 보여요.</p><p>vi에서 열고 <code>:set ff=unix</code>를 친 뒤 저장하면 고쳐져요. ff는 fileformat이에요.</p>`,
    t:[["run_report.sh 를 ./ 로 실행해서 오류를 확인해요",w=>w.ran(/\.\/run_report\.sh/,{any:1,err:/\^M|bad interpreter/})||w.has("/home/dev/inbox/run_report.sh")&&!/\r/.test(w.txt("/home/dev/inbox/run_report.sh"))],["vi 에서 줄바꿈을 고쳐 저장해요",w=>w.has("/home/dev/inbox/run_report.sh")&&!/\r/.test(w.txt("/home/dev/inbox/run_report.sh"))],["다시 실행해서 날짜가 나오는지 봐요",w=>w.ran(/run_report\.sh/,{out:/2027-01-11/})]], hint:"cd ~/inbox 하고 ./run_report.sh. 고칠 때는 vi run_report.sh 안에서 :set ff=unix, :wq", sol:["cd ~/inbox","./run_report.sh","vi run_report.sh ⌨ :set ff=unix<CR>:wq<CR>","./run_report.sh"],
    r:"파일을 받아 왔는데 이유 없이 안 돌면 <code>file 파일</code>로 <code>CRLF</code>가 적혀 있는지 봐요." },
  { n:"줄 번호", h:"오류가 알려 준 줄로 가요", b:`<p>스크립트 오류는 <code>line 5: ...</code>처럼 줄 번호를 알려 줘요. <code>vi +5 파일</code>이면 그 줄에서 열려요.</p><p>{{bash ~/bin/clean.sh}} 를 돌려 보고 고쳐요. 끝까지 돌아 <code>done</code>이 나오고 오류가 없어야 해요.</p>`,
    pre:w=>w.put("/home/dev/bin/clean.sh",L(["#!/bin/bash","# clean old temp files","dir=/tmp","echo start","ehco \"target: $dir\"","echo done"]),{mode:0o755}),
    t:[["오류가 난 줄 번호를 answer 로 답해요",w=>w.ran(/clean\.sh/,{any:1})&&w.is("5")],["그 줄을 고쳐 오류 없이 끝나게 해요",w=>{ const r=w.sh("bash /home/dev/bin/clean.sh",{user:"dev"}); return /target: \/tmp/.test(r.out)&&/done/.test(r.out)&&!/not found/.test(r.out); }]], hint:"ehco 는 echo 를 잘못 쓴 거예요. vi +5 로 열어 cw 로 바꿔요.", sol:["bash ~/bin/clean.sh","answer 5","vi +5 ~/bin/clean.sh ⌨ cwecho<Esc>:wq<CR>"],
    r:"이 스크립트는 오류가 나도 다음 줄을 계속 실행해요. 지우는 일이 있다면 위험해요. 9장의 <code>set -e</code>에서 막아요." },
  { n:"변수", h:"날짜를 붙여 백업하는 스크립트", b:`<p>매번 손으로 치던 백업을 스크립트로 만들어요. 빈칸(<code>____</code>)을 채워 주세요.</p><p><code>$(date +%Y%m%d)</code>는 오늘 날짜, <code>$src</code>처럼 <code>$</code>를 붙이면 변수에 넣은 값이에요. 값을 넣을 때는 <code>=</code> 양옆에 <b>빈칸을 두지 않아요</b>.</p><p>{{vi ~/bin/backup.sh}}</p>`,
    pre:w=>w.put("/home/dev/bin/backup.sh",L(["#!/bin/bash","src=/app/order/conf/order.conf","dest=/home/dev/work/vi","day=____",'cp -p "$src" "$dest/order.conf.$day"','ls -l "$dest"']),{mode:0o755}),
    t:[["____ 를 오늘 날짜(YYYYMMDD)를 만드는 명령으로 바꾸고 저장해요",w=>/^day=(\$\(|`)date \+/m.test(w.txt("/home/dev/bin/backup.sh"))],["실행해서 날짜가 붙은 백업이 생기게 해요",w=>w.has(f("order.conf.20270111"))&&w.ran(/backup\.sh/)]], hint:"day=$(date +%Y%m%d) 예요. /____ 로 찾고 cw 로 바꿔요.", sol:["vi ~/bin/backup.sh ⌨ /____<CR>cw$(date +%Y%m%d)<Esc>:wq<CR>","backup.sh"],
    r:"스크립트의 변수는 <code>\"$변수\"</code>처럼 따옴표로 감싸요. 빈칸이 든 이름에서 깨지지 않아요." },
  { n:"인자 받기", h:"$1로 서비스 이름을 받아요", b:`<p>스크립트 뒤에 붙인 낱말은 <code>$1</code>, <code>$2</code>로 받아요. <code>svc.sh nginx</code>라고 치면 <code>$1</code>이 <code>nginx</code>예요.</p><p><code>~/bin/svc.sh</code>를 만들어요. 서비스 이름을 받아 <code>nginx: active</code>처럼 한 줄로 보여 줘야 해요. 상태는 <code>systemctl is-active 이름</code>이 알려 줘요.</p>`,
    t:[["svc.sh 를 만들어요. svc.sh nginx 는 nginx: active 를 출력해야 해요",w=>w.has("/home/dev/bin/svc.sh")&&["nginx","orderapp"].every(n=>new RegExp(`^${n}: active$`,"m").test(w.sh(`bash /home/dev/bin/svc.sh ${n}`,{user:"dev"}).out))],["orderapp 을 넣어 직접 실행해요",w=>w.ran(/svc\.sh\s+orderapp/,{out:/orderapp: active/})]], hint:"echo \"$1: $(systemctl is-active \"$1\")\" 한 줄이에요. 실행은 bash ~/bin/svc.sh orderapp", sol:['vi ~/bin/svc.sh ⌨ i#!/bin/bash<CR>echo "$1: $(systemctl is-active "$1")"<Esc>:wq<CR>',"bash ~/bin/svc.sh orderapp"],
    r:"인자가 없으면 엉뚱한 일을 할 수 있어요. 9장에서 인자를 확인하고 사용법을 알려 주는 법을 배워요." },
  { n:"요약 보고", h:"배운 것을 모아 점검 스크립트", b:`<p>마지막으로 아침 점검용 <code>~/bin/report.sh</code>를 만들어요. 앱 로그 <code>/app/order/logs/app.log</code>에서 <code>ERROR</code>가 든 줄 수를 세어 <code>ERROR=12</code> 모양으로 출력해야 해요.</p><p>줄 수를 세는 명령은 <code>grep -c 낱말 파일</code>이에요. 결과는 <code>$( )</code>로 받아 글자에 끼워요. vi 안에서 <code>:!bash %</code>로 확인하며 만들어요.</p>`,
    t:[["report.sh 를 만들어요. ERROR=숫자 가 정확해야 해요",w=>{ if(!w.has("/home/dev/bin/report.sh")) return false; const n=w.sh("grep -c ERROR /app/order/logs/app.log").out.trim(); return new RegExp(`^ERROR=${n}$`,"m").test(w.sh("bash /home/dev/bin/report.sh",{user:"dev"}).out); }],["실행해서 결과를 봐요",w=>w.ran(/report\.sh/,{out:/ERROR=\d+/})]], hint:"echo \"ERROR=$(grep -c ERROR /app/order/logs/app.log)\"", sol:['vi ~/bin/report.sh ⌨ i#!/bin/bash<CR>echo "ERROR=$(grep -c ERROR /app/order/logs/app.log)"<Esc>:w<CR>:!bash %<CR><CR>:q<CR>',"bash ~/bin/report.sh"],
    r:"이런 작은 점검 스크립트를 크론에 걸면 아침 보고가 자동이 돼요. 7장에서 걸어 봐요." }] }),
];
})();
if(typeof module!=="undefined") module.exports=CH2;
