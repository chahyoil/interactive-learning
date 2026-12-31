"use strict";
/* 7장. 프로세스와 서비스 */
if(typeof module!=="undefined") global.SW=require("./mission.js");
const CH7=(()=>{
// 연습용 프로세스 띄우기(파일도 함께 놓아요)
const run=(w,file,o={})=>{ const p="/app/order/bin/"+file.split(" ")[0]; if(!w.has(p)) w.put(p,"#!/bin/bash\n# 연습용 작업\nwhile true; do sleep 60; done\n",{u:"app",mode:0o755}); return w.web.spawn({user:"app",cmd:"/bin/bash /app/order/bin/"+file,comm:file.split(" ")[0],start:w.web.t-36e5,...o}); };
const hog=w=>run(w,"report.sh",{cpu:92,rss:310000,stat:"R"});
const alive=(w,re)=>w.ps(re).length>0;
const cronOf=w=>w.txt("/var/spool/cron/dev");
const UP=w=>w.http("http://localhost:8080/health")===200;
const unit=w=>w.txt("/etc/systemd/system/beat.service");
const jobs=(w,re,st)=>w.term.sh.jobs.some(j=>re.test(j.src)&&j.st===st);

return [
SW.lesson({ id:"sps", title:"돌고 있는 프로그램 보기", sub:"ps, pgrep, top으로 지금 서버에서 무엇이 도는지 알아내요.",
  goals:[["ps로 프로세스 목록을 읽어요",0],["CPU와 메모리를 많이 쓰는 것을 찾아요",2],["pgrep으로 이름으로 골라요",3],["부모와 자식 관계를 봐요",5]], key:"ps aux ps -ef pgrep top pstree 프로세스 PID PPID",
  setup:w=>{ hog(w); },
  steps:[
  { n:"ps -ef", h:"돌고 있는 프로그램을 모두 봐요", b:`<p>실행 중인 프로그램 하나를 <b>프로세스</b>라고 해요. 프로세스마다 번호(<b>PID</b>)가 붙어요.</p><p>{{ps}} 만 치면 내 터미널에서 도는 것만 나와요. 서버 전체는 {{ps -ef}} 로 봐요. <code>UID</code>는 누가 돌리는지, <code>PID</code>는 번호, <code>PPID</code>는 나를 띄운 부모의 번호, <code>CMD</code>는 실행한 명령이에요.</p><p>많으면 {{ps -ef | grep nginx}} 처럼 골라 봐요.</p>`,
    t:[["서버의 모든 프로세스를 봐요",w=>w.ran(/\bps\s+(-\w*[eA]|a?u?x|aux)/,{out:/crond/})],["예약 작업을 돌리는 crond 의 PID를 answer 로 답해요",w=>w.is("634")]], hint:"ps -ef | grep crond 에서 두 번째 칸이 PID예요. grep 자신이 걸린 줄은 빼고 봐요.", sol:["ps -ef","ps -ef | grep crond","answer 634"],
    r:"PID는 서버를 껐다 켜거나 서비스를 다시 켜면 바뀌어요. 어제 적어 둔 번호를 믿고 끄면 안 돼요." },
  { n:"ps aux", h:"CPU와 메모리 칸을 읽어요", b:`<p>{{ps aux}} 도 전체를 보여 줘요. 대신 자원 칸이 있어요.</p><ul><li><code>%CPU</code> <code>%MEM</code> CPU와 메모리를 쓰는 비율</li><li><code>RSS</code> 실제로 차지한 메모리(KB)</li><li><code>STAT</code> 상태. <code>S</code>는 기다림, <code>R</code>은 일하는 중, <code>T</code>는 멈춤, <code>Z</code>는 끝났는데 정리가 안 된 것</li></ul>`,
    t:[["ps aux 로 자원 칸까지 봐요",w=>w.ran(/\bps\b/,{out:/%MEM/})],["주문 앱(orderapp)을 돌리는 계정을 answer 로 답해요",w=>w.is("app")]], hint:"ps aux | grep orderapp 에서 맨 앞 칸이 계정이에요.", sol:["ps aux","ps aux | grep orderapp","answer app"],
    r:"앱을 root가 아니라 전용 계정으로 돌리면, 앱이 뚫려도 피해가 작아져요." },
  { n:"많이 먹는 것", h:"누가 CPU를 먹고 있나요", b:`<p>“서버가 느려요”라는 말을 들으면 먼저 많이 쓰는 순서로 줄을 세워요.</p><p>{{ps aux --sort=-%cpu | head -5}}</p><p><code>--sort</code> 뒤의 <code>-</code>는 큰 것부터라는 뜻이에요. 메모리로 줄 세우려면 <code>%cpu</code> 자리를 <code>%mem</code>이나 <code>rss</code>로 바꿔요.</p>`,
    t:[["CPU를 많이 쓰는 순서로 위에서 몇 줄만 봐요",w=>w.ran(/\bps\b.*--sort[= ]?-%?p?cpu.*\|\s*head/,{out:/report\.sh/})||w.ran(/\btop\b.*\|\s*head/,{out:/report/})],["CPU를 가장 많이 쓰는 스크립트 이름을 answer 로 답해요",w=>w.is("report.sh","report","/app/order/bin/report.sh")],["메모리를 많이 쓰는 순서로도 봐요",w=>w.ran(/\bps\b.*--sort[= ]?-(%mem|pmem|rss|vsz)/)]], hint:"두 번째는 --sort=-%mem 으로 바꾸면 돼요.", sol:["ps aux --sort=-%cpu | head -5","answer report.sh","ps aux --sort=-rss | head -5"],
    r:"CPU를 많이 쓴다고 바로 끄지 않아요. 정해진 시간에 도는 보고서 작업일 수도 있어요. 먼저 누가 왜 돌렸는지 확인해요." },
  { n:"pgrep", h:"이름으로 PID만 골라요", b:`<p><code>ps | grep</code> 대신 {{pgrep -a nginx}} 를 쓰면 편해요. <code>-a</code>는 명령 전체도 보여 줘요. <code>-c</code>는 몇 개인지 세요.</p><p>pgrep은 보통 <b>프로그램 이름</b>만 견줘요. 경로나 인자에 있는 글자로 찾으려면 <code>-f</code>를 붙여요. 예를 들어 {{pgrep -af order.conf}} 처럼요.</p>`,
    t:[["nginx 프로세스가 몇 개인지 pgrep 으로 세요",w=>w.ran(/pgrep\s+.*(-\w*c|--count).*nginx|pgrep\s+nginx.*-c|pgrep.*nginx.*\|\s*wc\s+-l/)],["그 개수를 answer 로 답해요",w=>w.is("3")],["설정 파일 이름(order.conf)이 들어간 명령을 찾아요",w=>w.ran(/pgrep\s+.*(-\w*f|--full)/,{out:/\d/})]], hint:"pgrep -c nginx 그리고 pgrep -af order.conf", sol:["pgrep -c nginx","answer 3","pgrep -af order.conf"],
    r:"3개는 관리하는 프로세스(master) 하나와 일꾼(worker) 둘이에요." },
  { n:"top", h:"top으로 실시간으로 봐요", b:`<p>{{top}} 은 화면이 몇 초마다 새로 바뀌어요. <kbd>P</kbd>는 CPU 순, <kbd>M</kbd>은 메모리 순, <kbd>q</kbd>는 나가기예요.</p><p>윗부분의 <code>%Cpu(s)</code> 줄에서 <code>id</code>는 노는 비율, <code>wa</code>는 디스크를 기다리는 비율이에요.</p><p>장애 기록을 남길 때는 한 번만 찍는 방식이 좋아요. {{top -b -n 1 | head -15}} 처럼 써요.</p>`,
    t:[["top 을 열었다가 q 로 나와요",w=>w.ran(/^\s*(sudo\s+)?top\b(?!.*-\w*b)/)],["top 을 한 번만 찍어서 ~/work/top.txt 에 저장해요",w=>/report\.sh/.test(w.txt("/home/dev/work/top.txt"))&&/load average/.test(w.txt("/home/dev/work/top.txt"))]], hint:"-b 는 화면 없이, -n 1 은 한 번만이에요. 뒤에 > 파일 을 붙여요.", sol:["top ⌨ Mq","top -b -n 1 > ~/work/top.txt"],
    r:"문제가 지나가면 증거도 사라져요. 손대기 전에 top과 ps 결과를 파일로 남겨 두세요." },
  { n:"부모 자식", h:"누가 띄웠는지 따라가요", b:`<p>프로세스는 다른 프로세스가 띄워요. <code>PPID</code>를 따라가면 누가 만들었는지 알 수 있어요.</p><p>{{ps -ef --forest}} 는 가족 관계를 나무 모양으로 보여 줘요. 원하는 칸만 고를 때는 <code>-o</code>를 써요.</p><p>{{ps -o pid,ppid,user,etime,cmd -C nginx}}</p><p><code>-C</code>는 이름으로 고르기, <code>etime</code>은 켜진 지 지난 시간이에요.</p>`,
    t:[["report.sh 만 골라 PID, PPID, 지난 시간이 나오게 봐요",w=>w.recs.some(r=>/\bps\b/.test(r.line)&&/PPID/.test(r.out)&&/ELAPSED/.test(r.out)&&/report\.sh/.test(r.out)&&!/orderapp/.test(r.out))],["nginx 일꾼들의 부모 PID를 answer 로 답해요",w=>w.is("641")]], hint:"-C 뒤의 이름만 report.sh 로 바꿔요. 부모 PID는 nginx 를 같은 방법으로 보면 PPID 칸에 있어요.", sol:["ps -o pid,ppid,user,etime,cmd -C report.sh","ps -o pid,ppid,user,etime,cmd -C nginx","answer 641"],
    r:"끝낸 프로세스가 자꾸 다시 생기면 부모를 봐요. 부모가 다시 띄우고 있을 때가 많아요." }] }),

SW.lesson({ id:"skill", title:"신호로 끄기와 kill", sub:"kill은 프로세스에게 신호를 보내요. 순서를 지키면 사고가 줄어요.",
  goals:[["TERM, KILL, HUP 신호를 구분해요",0],["TERM을 먼저, KILL은 마지막에 써요",2],["HUP으로 설정을 다시 읽혀요",3],["pkill 전에 pgrep으로 확인해요",4]], key:"kill pkill killall signal SIGTERM SIGKILL SIGHUP 신호 종료",
  steps:[
  { n:"신호", h:"kill은 사실 신호 보내기예요", b:`<p>이름은 kill이지만 하는 일은 프로세스에게 <b>신호</b>를 보내는 거예요. 자주 쓰는 것은 셋이에요.</p><ul><li><code>TERM</code> 정리하고 끝내 주세요. 아무것도 안 적으면 이것</li><li><code>KILL</code> 바로 없애요. 프로그램이 막거나 정리할 수 없어요</li><li><code>HUP</code> 원래는 ‘연결이 끊겼어요’. 많은 서버 프로그램이 ‘설정을 다시 읽어요’로 써요</li></ul><p>전체 목록은 {{kill -l}} 로 봐요.</p>`,
    t:[["신호 목록을 띄워요",w=>w.saw(/SIGTERM/)],["TERM 신호의 번호를 answer 로 답해요",w=>w.is("15")]], hint:"SIGTERM 앞에 있는 숫자예요.", sol:["kill -l","answer 15"],
    r:"<code>kill -9</code>의 9가 KILL, 아무것도 안 붙인 <code>kill</code>의 15가 TERM이에요." },
  { n:"TERM", h:"먼저 부드럽게 끝내요", pre:w=>{ hog(w); }, b:`<p><code>report.sh</code>가 CPU를 계속 쓰고 있어요. 담당자에게 확인했고, 꺼도 된다고 해요.</p><p>먼저 {{pgrep -af report}} 로 번호를 확인하고 <code>kill PID</code>를 써요.</p><p>이 작업은 app 계정 것이에요. 남의 프로세스는 일반 계정으로 끌 수 없어서 <code>sudo</code>가 필요해요. 한번 그냥 해 보고 어떤 말이 나오는지 보세요.</p>`,
    t:[["sudo 없이 kill 해서 거절당해요",w=>w.ran(/\b(p?kill|killall)\b/,{any:1,err:/not permitted/})],["관리자 권한으로 report.sh 를 끝내요",w=>!alive(w,/report\.sh/)]], hint:"kill $(pgrep report.sh) 처럼 pgrep 결과를 바로 넣을 수도 있어요.", sol:["kill $(pgrep report.sh)","sudo kill $(pgrep report.sh)","pgrep -af report"],
    r:"<code>$( )</code>가 비면 kill은 쓰는 법만 알려 주고 끝나요. 그래도 먼저 pgrep 결과를 눈으로 보고 넣는 습관이 안전해요." },
  { n:"KILL", h:"안 죽을 때만 -9를 써요", pre:w=>{ run(w,"sync.sh",{deaf:true}); }, b:`<p><code>sync.sh</code>가 멈춘 것처럼 일을 안 해요. 먼저 그냥 <code>kill</code>(TERM)을 보내고, <b>정말 살아 있는지</b> 확인해요.</p><p>TERM을 무시하면 그때 <code>kill -9 PID</code>를 써요. KILL은 프로그램에게 정리할 틈을 주지 않아서, 쓰던 파일이 반만 남을 수 있어요.</p>`,
    t:[["sync.sh 에 TERM 을 보낸 뒤에도 살아 있는 것을 확인해요",w=>{ const i=w.recs.findIndex(r=>/\b(p?kill|killall)\b/.test(r.line)&&!/-(9|KILL|SIGKILL)\b/.test(r.line)&&r.code===0); return i>=0&&w.recs.slice(i).some(r=>/sync\.sh/.test(r.out))&&alive(w,/sync\.sh/); }],["이제 KILL 신호로 끝내요",w=>!alive(w,/sync\.sh/)]], hint:"sudo pkill -f sync.sh 를 먼저, 그다음 pgrep -af sync.sh, 마지막에 sudo pkill -9 -f sync.sh", sol:["sudo pkill -f sync.sh","pgrep -af sync.sh","sudo pkill -9 -f sync.sh"],
    r:"DB나 파일을 쓰는 프로그램에 <code>-9</code>부터 보내지 마세요. TERM을 보내고 잠시 기다리는 것이 순서예요." },
  { n:"HUP", h:"끄지 않고 설정을 다시 읽혀요", pre:w=>{ w.put("/app/order/logs/notify.log","알림 작업을 시작했어요\n",{u:"app"}); run(w,"notify.sh",{hup:()=>{ const f=w.web.get("/app/order/logs/notify.log"); if(f) f.s+="SIGHUP 을 받아 설정을 다시 읽었어요\n"; }}); }, b:`<p><code>notify.sh</code>는 HUP을 받으면 설정을 다시 읽게 만들어져 있어요. 끄지 않고 바뀐 설정만 적용할 수 있어요.</p><p>신호는 <code>kill -HUP PID</code>나 <code>pkill -HUP -f 이름</code>으로 보내요. 결과는 {{tail -3 /app/order/logs/notify.log}} 로 확인해요.</p><p>모든 프로그램이 이렇게 동작하지는 않아요. 아무 준비가 없는 프로그램은 HUP을 받으면 그냥 꺼져요.</p>`,
    t:[["notify.sh 에 HUP 신호를 보내요",w=>/SIGHUP/.test(w.txt("/app/order/logs/notify.log"))&&alive(w,/notify\.sh/)],["로그에서 다시 읽었다는 줄을 확인해요",w=>w.saw(/SIGHUP/)]], hint:"sudo pkill -HUP -f notify.sh", sol:["sudo pkill -HUP -f notify.sh","tail -3 /app/order/logs/notify.log"],
    r:"서비스라면 신호를 직접 보내지 말고 <code>systemctl reload 이름</code>을 써요. 무엇을 보내야 하는지 단위 파일에 이미 적혀 있어요." },
  { n:"pkill 조심", h:"지우기 전에 ls, 끄기 전에 pgrep", pre:w=>{ for(const i of [1,2,3]) run(w,"worker.sh "+i); run(w,"worker-keeper.sh"); }, b:`<p><code>pkill</code>은 맞는 것을 <b>한꺼번에</b> 끝내요. 글자를 조금만 넓게 적어도 옆의 것까지 죽어요. 그래서 같은 모양으로 <code>pgrep -af</code>를 먼저 쳐요.</p><p>{{pgrep -af worker}}</p><p>번호가 붙은 <code>worker.sh</code> 셋만 끄고, <code>worker-keeper.sh</code>는 남겨야 해요.</p>`,
    t:[["pgrep 으로 무엇이 걸리는지 먼저 봐요",w=>w.ran(/pgrep\s+-\w*[af]/,{out:/worker/})],["worker.sh 셋만 끝내고 worker-keeper.sh 는 남겨요",w=>!alive(w,/worker\.sh/)&&alive(w,/worker-keeper\.sh/)]], hint:"worker.sh 처럼 확장자까지 적으면 keeper 는 안 걸려요. pgrep -af worker.sh 로 먼저 확인해요.", sol:["pgrep -af worker","pgrep -af worker.sh","sudo pkill -f worker.sh","pgrep -af worker"],
    r:"<code>killall</code>도 한꺼번에 끝내요. 유닉스 계열 가운데에는 killall이 모든 프로세스를 끄는 것도 있으니, 낯선 서버에서는 조심해요." },
  { n:"혼자서", h:"순서대로 끝내 보세요", pre:w=>{ run(w,"export.sh",{deaf:true,cpu:35}); }, b:`<p><code>export.sh</code>를 끝내 달라는 요청이 왔어요. 배운 순서대로 해 보세요.</p><ol><li>번호와 주인 확인</li><li>TERM 보내기</li><li>살아 있는지 확인</li><li>필요할 때만 더 센 신호</li></ol>`,
    t:[["export.sh 를 끝내요",w=>!alive(w,/export\.sh/)],["끝내는 데 필요했던 신호를 answer 로 답해요",w=>w.is("kill","sigkill","9","-9")]], hint:"TERM 을 보내고 pgrep -af export.sh 로 확인해 보세요.", sol:["pgrep -af export.sh","sudo pkill -f export.sh","pgrep -af export.sh","sudo pkill -9 -f export.sh","answer KILL"],
    r:"KILL까지 썼다면 임시 파일이나 잠금 파일이 남았는지 살펴보고, 왜 TERM을 안 받았는지 담당자에게 알려요." }] }),

SW.lesson({ id:"sjob", title:"뒤에서 돌리기", sub:"오래 걸리는 일을 뒤로 보내고, 접속이 끊겨도 계속 돌게 해요.",
  goals:[["&와 jobs로 뒤에서 돌려요",0],["Ctrl+Z, bg로 멈추고 이어 돌려요",2],["출력을 파일로 받아요",3],["nohup으로 접속 끊김에 대비해요",4]], key:"nohup & jobs fg bg ctrl+z disown 백그라운드",
  setup:w=>{ w.put("/home/dev/bin/collect.sh",'#!/bin/bash\n# 5초마다 한 줄씩, 1분 동안 일해요\nfor i in {1..12}; do\n  echo "$(date +%T) 수집 $i/12"\n  sleep 5\ndone\necho "$(date +%T) 끝"\n',{mode:0o755}); },
  steps:[
  { n:"&", h:"명령 끝에 &를 붙여요", b:`<p>명령을 실행하면 끝날 때까지 프롬프트가 안 돌아와요. 끝에 <code>&amp;</code>를 붙이면 뒤에서 돌고, 바로 다음 명령을 칠 수 있어요.</p><p>{{sleep 100 &}}</p><p><code>[1] 21420</code>처럼 나오면 앞은 <b>작업 번호</b>, 뒤는 PID예요. {{jobs}} 로 내 작업 목록을 봐요. 작업 번호는 <code>%1</code>처럼 <code>%</code>를 붙여 불러요.</p>`,
    t:[["sleep 100 을 뒤에서 돌려요",w=>w.ran(/sleep\s+\d+\s*&\s*$/)],["jobs 로 작업 목록을 봐요",w=>w.ran(/^\s*jobs\b/,{out:/Running/})]], hint:"sleep 100 & 를 치고 jobs 를 쳐요.", sol:["sleep 100 &","jobs"],
    r:"jobs는 <b>지금 이 셸에서</b> 띄운 것만 보여 줘요. 다른 창이나 다시 접속한 뒤에는 ps나 pgrep으로 찾아요." },
  { n:"Ctrl+Z", h:"돌던 것을 잠깐 멈춰요", b:`<p>&amp; 없이 실행했는데 오래 걸리면 <kbd>Ctrl+Z</kbd>를 눌러요. 끝나는 게 아니라 <b>멈춤</b>(<code>Stopped</code>) 상태가 돼요. <kbd>Ctrl+C</kbd>는 끝내기라서 달라요.</p><p>{{sleep 300}} 을 치고 <kbd>Ctrl+Z</kbd>를 눌러 보세요. 필요 없으면 <code>kill %번호</code>로 끝내요.</p><p>(정답에는 같은 일을 하는 <code>kill -STOP</code>으로 적어 두었어요. <code>%%</code>는 가장 최근 작업이에요.)</p>`,
    t:[["sleep 300 을 멈춤 상태로 만들고 jobs 로 확인해요",w=>w.ran(/^\s*jobs\b/,{out:/Stopped\s+sleep 300/})],["멈춘 작업을 작업 번호로 끝내요",w=>w.ran(/kill\s+(-\w+\s+)?%/)&&w.saw(/Stopped\s+sleep 300/)&&!alive(w,/sleep 300/)]], hint:"jobs 에 나온 [번호]를 보고 kill %번호 를 쳐요.", sol:["sleep 300 &","kill -STOP %%","jobs","kill %%"],
    r:"vi에서 실수로 Ctrl+Z를 누르면 사라진 것처럼 보여요. <code>fg</code>를 치면 다시 나와요." },
  { n:"bg", h:"멈춘 것을 이어서 돌려요", b:`<p>멈춘 작업은 두 가지로 살려요.</p><ul><li><code>bg %번호</code> 뒤에서 이어 돌려요</li><li><code>fg %번호</code> 앞으로 가져와요. 끝날 때까지 기다려요</li></ul><p>그래서 &amp;를 깜빡했을 때는 <kbd>Ctrl+Z</kbd> 다음에 <code>bg</code>를 쳐요. 여기서는 {{sleep 200 &}} 을 띄우고 <code>kill -STOP %번호</code>로 멈춘 뒤 살려 보세요.</p>`,
    t:[["sleep 200 을 띄우고 멈춘 상태를 jobs 로 확인해요",w=>w.ran(/^\s*jobs\b/,{out:/Stopped\s+sleep 200/})],["bg 로 뒤에서 다시 돌게 해요",w=>w.ran(/^\s*bg\b/)&&jobs(w,/sleep 200/,"Running")]], hint:"번호는 jobs 로 확인해요. kill -STOP %2 처럼 쓰고, 살릴 때는 bg %2.", sol:["sleep 200 &","kill -STOP %%","jobs","bg %%","jobs"],
    r:"fg로 앞에 가져온 작업은 <kbd>Ctrl+C</kbd>로 끝낼 수 있어요." },
  { n:"출력 받기", h:"뒤에서 돌 때는 출력을 파일로", b:`<p>뒤에서 도는 작업의 출력이 화면에 섞이면 보기 힘들어요. 파일로 보내요.</p><pre>명령 &gt; 파일 2&gt;&amp;1 &amp;</pre><p><code>2&gt;&amp;1</code>은 오류 메시지도 같은 파일에 넣으라는 뜻이에요. <code>~/bin/collect.sh</code>는 5초마다 한 줄씩 1분 동안 써요. 돌려 놓고 <code>tail</code>로 지켜보세요.</p>`,
    t:[["collect.sh 를 뒤에서 돌리고 출력은 ~/work/collect.log 에 받아요",w=>/수집 1\/12/.test(w.txt("/home/dev/work/collect.log"))&&w.ran(/collect\.sh.*&\s*$/)],["끝나기를 기다리지 말고 로그를 들여다봐요",w=>w.recs.some(r=>/collect\.log/.test(r.line)&&/수집 \d+\/12/.test(r.out))]], hint:"~/bin/collect.sh > ~/work/collect.log 2>&1 & 다음에 tail -3 ~/work/collect.log", sol:["~/bin/collect.sh > ~/work/collect.log 2>&1 &","sleep 10","tail -3 ~/work/collect.log"],
    r:"<code>tail -f</code>로 지켜보다가 <kbd>Ctrl+C</kbd>를 눌러도 뒤의 작업은 계속 돌아요. 끊는 것은 tail뿐이에요." },
  { n:"nohup", h:"접속이 끊겨도 살아남게 해요", b:`<p>회사에서는 ssh로 접속해요. 창이 닫히거나 네트워크가 끊기면 셸이 내 작업에 <code>HUP</code> 신호를 보내서 함께 꺼질 수 있어요.</p><p><code>nohup</code>을 앞에 붙이면 HUP을 무시해요. 출력을 따로 정하지 않으면 <code>nohup.out</code>에 쌓여요.</p><p>{{nohup ~/bin/collect.sh &}}</p>`,
    t:[["collect.sh 를 nohup 으로 뒤에서 돌려요",w=>w.ps(/collect\.sh/).some(p=>p.nohup)],["nohup.out 에 쌓이는 내용을 봐요",w=>w.recs.some(r=>/nohup\.out/.test(r.line)&&/수집/.test(r.out))]], hint:"nohup 명령 & 순서예요. 내용은 cat nohup.out", sol:["nohup ~/bin/collect.sh &","sleep 6","cat nohup.out"],
    r:"몇 시간 걸리는 작업은 nohup에 로그 파일 이름을 날짜로 붙여 두면 다음 날 확인하기 좋아요. tmux나 screen이 깔려 있으면 그것도 많이 써요." },
  { n:"끊김 실험", h:"HUP을 보내서 확인해요", b:`<p>접속이 끊긴 것처럼 직접 HUP을 보내 볼게요. 하나는 그냥, 하나는 nohup으로 띄운 뒤 둘 다에 <code>kill -HUP</code>을 보내요.</p><pre>sleep 500 &amp;
nohup sleep 600 &gt; /dev/null 2&gt;&amp;1 &amp;
jobs
kill -HUP %번호 %번호</pre><p>이미 돌고 있는 작업을 셸 목록에서 빼는 <code>disown -h</code>도 있어요. nohup을 깜빡했을 때 써요.</p>`,
    t:[["sleep 600 을 nohup 으로 띄워요",w=>w.ps(/sleep 600/).some(p=>p.nohup)],["sleep 500 도 띄우고 둘 다에 HUP 을 보내 nohup 쪽만 남겨요",w=>w.ran(/kill\s+-(HUP|1|SIGHUP)\b/)&&!alive(w,/sleep 500/)&&w.ps(/sleep 600/).some(p=>p.nohup)]], hint:"jobs 로 두 작업의 번호를 본 다음 kill -HUP %번호 %번호", sol:["sleep 500 &","nohup sleep 600 > /dev/null 2>&1 &","kill -HUP $(pgrep -f 'sleep [56]00')","jobs"],
    r:"정상적으로 <code>exit</code>했을 때 뒤의 작업이 꺼지는지는 셸 설정에 따라 달라요. 끊겨도 돌아야 하는 일은 처음부터 nohup을 붙여요." }] }),

SW.lesson({ id:"sctl", title:"systemctl로 서비스 다루기", sub:"서버에서 늘 돌아야 하는 프로그램은 서비스로 관리해요.",
  goals:[["status를 읽어요",0],["restart와 reload를 구분해요",2],["enable과 start를 구분해요",3],["실패한 서비스를 찾아 고쳐요",5]], key:"systemctl status start stop restart reload enable disable failed journalctl 서비스",
  steps:[
  { n:"status", h:"status 화면을 읽어요", b:`<p><b>서비스</b>는 화면 없이 계속 도는 프로그램이에요. systemd가 켜고 끄고 지켜봐요.</p><p>{{systemctl status orderapp}} 에서 볼 것은 이래요.</p><ul><li><code>Loaded</code> 단위 파일 위치, 그리고 <code>enabled</code>면 서버를 켤 때 자동 시작</li><li><code>Active</code> 지금 상태와 언제부터인지</li><li><code>Main PID</code> 대표 프로세스 번호</li><li>맨 아래는 최근 로그</li></ul>`,
    t:[["orderapp 의 상태를 봐요",w=>w.ran(/systemctl\s+status\s+orderapp/)],["Main PID 번호를 answer 로 답해요",w=>w.is("639")]], hint:"Main PID: 뒤의 숫자예요. 화면이 멈춰 있으면 q 를 눌러요.", sol:["systemctl status orderapp","answer 639"],
    r:"스크립트에서는 <code>systemctl is-active 이름</code>이 편해요. 한 낱말만 나와요." },
  { n:"restart", h:"다시 켜고, 꼭 확인해요", b:`<p><code>start</code> 켜기, <code>stop</code> 끄기, <code>restart</code> 껐다 켜기예요. 바꾸는 일이라 <code>sudo</code>가 필요해요.</p><p>운영 서버에서는 다시 켜는 동안 요청이 실패할 수 있어요. <b>지금 해도 되는지</b> 확인하고, 켠 뒤에는 바로 불러 봐요.</p><p>{{curl localhost:8080/health}}</p>`,
    t:[["orderapp 을 다시 켜요",w=>w.svc("orderapp")==="active"&&w.ps(/bin\/orderapp/).some(p=>p.pid!==639)],["앱이 UP 이라고 답하는지 확인해요",w=>w.ran(/curl.*health/,{out:/UP/})&&w.ps(/bin\/orderapp/).some(p=>p.pid!==639)]], hint:"sudo systemctl restart orderapp", sol:["sudo systemctl restart orderapp","curl localhost:8080/health"],
    r:"restart는 성공해도 아무 말이 없어요. 조용하다고 끝내지 말고 상태와 응답을 확인해요." },
  { n:"reload", h:"끄지 않고 설정만 다시 읽어요", b:`<p><code>reload</code>는 서비스를 끄지 않고 설정을 다시 읽게 해요. nginx처럼 지원하는 서비스만 돼요.</p><p>설정에 오타가 있으면 안 되니 <b>먼저 검사</b>해요. nginx는 {{sudo nginx -t}} 예요. 통과한 뒤에 <code>reload</code>해요.</p>`,
    t:[["nginx 설정을 검사해요",w=>w.ran(/nginx\s+-t\b/)],["nginx 를 끄지 않고 설정만 다시 읽혀요",w=>w.web.journal.some(e=>e.unit==="nginx.service"&&/^Reloaded/.test(e.msg))]], hint:"sudo systemctl reload nginx", sol:["sudo nginx -t","sudo systemctl reload nginx"],
    r:"<code>nginx -t &amp;&amp; systemctl reload nginx</code>처럼 이어 쓰면 검사에 실패했을 때 reload가 실행되지 않아요." },
  { n:"enable", h:"재부팅하고 나면 안 켜져요", pre:w=>{ w.root("systemctl disable --now nginx"); }, b:`<p>web01을 점검하고 났더니 nginx가 안 켜져 있다고 해요. <code>start</code>는 <b>지금</b> 켜기, <code>enable</code>은 <b>다음에 서버가 켜질 때</b> 자동으로 켜기예요. 둘은 따로예요.</p><p>{{systemctl is-enabled nginx}} 로 확인해요. <code>enable --now</code>는 두 가지를 한 번에 해요.</p>`,
    t:[["nginx 가 자동 시작 설정인지 확인해요",w=>w.ran(/systemctl\s+(is-enabled|status|list-unit-files).*nginx|list-unit-files/,{any:1})],["지금 켜고, 다음 부팅에도 켜지게 해요",w=>w.svc("nginx")==="active"&&w.on("nginx")]], hint:"sudo systemctl enable --now nginx", sol:["systemctl is-enabled nginx","sudo systemctl enable --now nginx","systemctl status nginx"],
    r:"start만 해 두고 enable을 잊으면 몇 달 뒤 재부팅 때 장애가 나요." },
  { n:"--failed", h:"실패한 서비스를 찾아요", pre:w=>{ w.put("/usr/local/bin/report-sync.sh",'#!/bin/bash\necho "보고서 동기화 끝"\n',{u:"root",mode:0o644}); w.put("/etc/systemd/system/report-sync.service","[Unit]\nDescription=Report Sync\n\n[Service]\nType=oneshot\nExecStart=/usr/local/bin/report-sync.sh\n",{u:"root"}); w.root("systemctl daemon-reload"); w.root("systemctl start report-sync"); }, b:`<p>서버에 들어오면 실패한 서비스부터 훑어봐요.</p><p>{{systemctl --failed}}</p><p>이름을 찾았으면 <code>systemctl status 이름</code>과 <code>journalctl -u 이름</code>으로 이유를 봐요. <code>-u</code>는 그 서비스의 로그만, <code>-n 20</code>은 마지막 20줄이에요.</p>`,
    t:[["실패한 서비스 이름을 찾아 answer 로 답해요",w=>w.is("report-sync","report-sync.service")],["그 서비스의 로그에서 실패 이유를 봐요",w=>w.saw(/report-sync\.sh: Permission denied/)]], hint:"journalctl -u report-sync -n 20", sol:["systemctl --failed","answer report-sync","journalctl -u report-sync -n 20"],
    r:"<code>status=203/EXEC</code>는 실행 파일을 실행하지 못했다는 뜻이에요. 경로, 실행 권한, 첫 줄(<code>#!</code>)을 봐요." },
  { n:"고치기", h:"원인을 고치고 다시 켜요", b:`<p>로그가 <code>Permission denied</code>라고 했어요. 파일 권한을 {{ls -l /usr/local/bin/report-sync.sh}} 로 확인하고 고친 뒤 다시 실행해요.</p><p>이 서비스는 한 번 일하고 끝나는 종류(<code>oneshot</code>)라서, 성공하면 <code>inactive</code>가 정상이에요. 로그에 결과가 남았는지 봐요.</p>`,
    t:[["report-sync 가 성공하게 만들어요",w=>w.svc("report-sync")!=="failed"&&w.web.journal.some(e=>e.unit==="report-sync.service"&&/동기화 끝/.test(e.msg))],["실패한 서비스가 없는지 다시 확인해요",w=>w.ran(/systemctl\s+.*(--failed|--state[= ]failed)/,{out:/^0 loaded/m})]], hint:"sudo chmod +x 파일, 그다음 sudo systemctl start report-sync", sol:["sudo chmod +x /usr/local/bin/report-sync.sh","sudo systemctl start report-sync","journalctl -u report-sync -n 5","systemctl --failed"],
    r:"원인을 고치지 않고 <code>systemctl reset-failed</code>만 하면 표시만 지워져요." }] }),

SW.lesson({ id:"sunit", title:"서비스 직접 만들기", sub:"스크립트 하나를 단위 파일로 만들어 systemd에게 맡겨요.",
  goals:[["단위 파일의 세 칸을 읽어요",0],["서비스를 만들어 켜요",2],["죽으면 다시 살아나게 해요",4],["만든 서비스를 깨끗이 치워요",5]], key:"unit file systemd service daemon-reload enable Restart User ExecStart 단위 파일",
  setup:w=>{ w.put("/usr/local/bin/beat.sh",'#!/bin/bash\n# 10초마다 살아 있다고 알려요\nwhile true; do\n  echo "beat $(date +%T)"\n  sleep 10\ndone\n',{u:"root",mode:0o755}); },
  steps:[
  { n:"본보기", h:"이미 있는 단위 파일을 읽어요", b:`<p>서비스를 어떻게 켤지는 <b>단위 파일</b>에 적혀 있어요. {{systemctl cat orderapp}} 으로 봐요.</p><ul><li><code>[Unit]</code> 설명과 순서</li><li><code>[Service]</code> <code>ExecStart</code> 실행할 명령(절대 경로), <code>User</code> 실행 계정, <code>Restart</code> 다시 켤 때</li><li><code>[Install]</code> <code>enable</code>했을 때 어디에 걸지</li></ul>`,
    t:[["orderapp 의 단위 파일을 봐요",w=>w.saw(/\[Service\][\s\S]*ExecStart=/)],["orderapp 의 Restart 값을 answer 로 답해요",w=>w.is("on-failure")]], hint:"Restart= 뒤의 글자예요.", sol:["systemctl cat orderapp","answer on-failure"],
    r:"<code>on-failure</code>는 비정상으로 끝났을 때만, <code>always</code>는 어떻게 끝나든 다시 켜요. 둘 다 <code>systemctl stop</code>으로 끈 것은 다시 켜지 않아요." },
  { n:"작성", h:"beat 서비스의 단위 파일을 써요", b:`<p><code>/usr/local/bin/beat.sh</code>를 서비스로 만들어요. 직접 만든 단위 파일은 <code>/etc/systemd/system/</code>에 둬요. <code>sudo vi /etc/systemd/system/beat.service</code>로 아래 내용을 쓰세요.</p><pre>[Unit]
Description=Beat

[Service]
User=(실행 계정)
ExecStart=(스크립트의 전체 경로)

[Install]
WantedBy=multi-user.target</pre><p>실행 계정은 root 대신 <code>app</code>으로 해요.</p>`,
    t:[["beat.service 에 ExecStart 로 beat.sh 를 적어요",w=>/^\[Service\][\s\S]*^ExecStart=\/usr\/local\/bin\/beat\.sh\s*$/m.test(unit(w))],["app 계정으로 돌게 해요",w=>/^User=app\s*$/m.test(unit(w))],["enable 할 수 있게 [Install] 칸을 넣어요",w=>/^\[Install\][\s\S]*^WantedBy=multi-user\.target/m.test(unit(w))]], hint:"괄호 부분만 바꾸면 돼요. 저장은 Esc 다음 :wq", sol:["sudo tee /etc/systemd/system/beat.service <<'EOF'\n[Unit]\nDescription=Beat\n\n[Service]\nUser=app\nExecStart=/usr/local/bin/beat.sh\n\n[Install]\nWantedBy=multi-user.target\nEOF"],
    r:"<code>ExecStart</code>는 셸을 거치지 않아요. <code>|</code>나 <code>&gt;</code>가 필요하면 스크립트 안에 넣어요." },
  { n:"켜기", h:"daemon-reload 다음에 enable --now", b:`<p>단위 파일을 새로 만들거나 고친 뒤에는 {{sudo systemctl daemon-reload}} 로 systemd에게 다시 읽으라고 알려요.</p><p>그다음 켜면서 자동 시작도 걸어요. <code>systemd-analyze verify 파일</code>로 실행 파일 경로 같은 것을 미리 검사할 수도 있어요.</p>`,
    t:[["systemd 가 단위 파일을 다시 읽게 해요",w=>w.ran(/systemctl\s+daemon-reload/)],["beat 를 지금 켜고 자동 시작도 걸어요",w=>w.svc("beat")==="active"&&w.on("beat")]], hint:"sudo systemctl enable --now beat", sol:["sudo systemctl daemon-reload","sudo systemctl enable --now beat","systemctl status beat"],
    r:"daemon-reload를 빼먹으면 옛 내용으로 켜지고 <code>changed on disk</code> 경고가 나와요." },
  { n:"확인", h:"로그와 계정을 확인해요", b:`<p>서비스가 화면에 찍는 글은 journal에 모여요. 로그 파일을 따로 만들 필요가 없어요.</p><p>{{journalctl -u beat -n 10}}</p><p>정말 app 계정으로 도는지도 {{ps -ef | grep beat}} 로 봐요.</p>`,
    t:[["beat 가 남긴 로그를 봐요",w=>w.saw(/beat \d\d:\d\d:\d\d/,{line:/journalctl|status/})],["beat.sh 를 돌리는 계정을 눈으로 확인해요",w=>w.saw(/^app\s.*beat\.sh/m)]], hint:"ps -ef 의 첫 칸이 계정이에요.", sol:["journalctl -u beat -n 10","ps -ef | grep beat"],
    r:"<code>journalctl -u beat -f</code>는 새 줄을 계속 따라가며 보여 줘요. <kbd>Ctrl+C</kbd>로 나와요." },
  { n:"Restart", h:"죽어도 다시 살아나게 해요", b:`<p>지금은 beat가 비정상으로 죽으면 그대로예요. <code>[Service]</code> 칸에 두 줄을 더해요.</p><pre>Restart=always
RestartSec=5</pre><p>고치고, 다시 읽고, 다시 켠 다음, 일부러 죽여서 확인해요.</p><p>{{sudo kill -9 $(pgrep -f beat.sh)}}</p><p>5초쯤 뒤에 살아나요. {{sleep 8}} 로 기다려요.</p>`,
    t:[["단위 파일에 Restart 를 넣어요",w=>/^\[Service\][^\[]*^Restart=(always|on-failure)\s*$/m.test(unit(w))],["프로세스를 죽였는데 다시 살아나는 것을 확인해요",w=>w.svc("beat")==="active"&&w.web.journal.some(e=>e.unit==="beat.service"&&/Scheduled restart job/.test(e.msg))]], hint:"sudo vi 로 User= 줄 아래에 두 줄을 넣고, daemon-reload 와 restart 를 해요.", sol:["sudo sed -i -e '/^User=app/a Restart=always' -e '/^User=app/a RestartSec=5' /etc/systemd/system/beat.service","sudo systemctl daemon-reload","sudo systemctl restart beat","sudo kill -9 $(pgrep -f beat.sh)","sleep 8","systemctl status beat"],
    r:"자동 재시작은 원인을 고쳐 주지 않아요. 로그에 <code>restart counter</code>가 자꾸 늘면 왜 죽는지 찾아야 해요." },
  { n:"치우기", h:"다 쓴 서비스는 깨끗이 치워요", b:`<p>연습이 끝났으니 지워요. 순서가 있어요.</p><ol><li>끄고 자동 시작 풀기: <code>disable --now</code></li><li>단위 파일 지우기</li><li><code>daemon-reload</code></li></ol><p>지우기 전에 {{ls -l /etc/systemd/system/beat.service}} 로 이름을 확인하세요. 남의 단위 파일을 지우면 큰일이에요.</p>`,
    t:[["beat 를 끄고 자동 시작도 풀어요",w=>w.svc("beat")!=="active"&&!w.web.has("/etc/systemd/system/multi-user.target.wants/beat.service")],["beat.service 파일을 지우고 다시 읽혀요",w=>!w.has("/etc/systemd/system/beat.service")&&w.ran(/daemon-reload/)]], hint:"sudo systemctl disable --now beat 먼저", sol:["sudo systemctl disable --now beat","sudo rm /etc/systemd/system/beat.service","sudo systemctl daemon-reload"],
    r:"파일부터 지우면 켜진 채로 남고 자동 시작 링크가 엉켜요. 끄는 것이 먼저예요." }] }),

SW.lesson({ id:"scron", title:"cron으로 예약하기", sub:"정해진 시간에 저절로 실행해요. 함정 두 개를 꼭 알아야 해요.",
  goals:[["다섯 칸 시간표를 읽고 써요",2],["crontab -e로 예약해요",1],["PATH 함정을 풀어요",3],["% 함정을 풀어요",4]], key:"cron crontab 예약 */5 PATH % /var/log/cron",
  setup:w=>{ w.put("/home/dev/work",null); },
  steps:[
  { n:"시간표", h:"다섯 칸을 읽어요", b:`<p>cron 한 줄은 시간 다섯 칸과 명령이에요.</p><pre>분  시  일  월  요일  명령
*/5 *   *   *   *     ...</pre><p><code>*</code>는 매번, <code>*/5</code>는 5마다, <code>9-18</code>은 범위, <code>1,15</code>는 여러 개예요. 요일은 0이 일요일, 1이 월요일이에요.</p><p>시스템 예약은 {{cat /etc/cron.d/order}} 처럼 <code>/etc/cron.d</code>에 있고, 시간 뒤에 <b>실행 계정</b> 칸이 하나 더 있어요. 실행 기록은 {{sudo tail -5 /var/log/cron}} 에 남아요.</p>`,
    t:[["주문 앱 확인 예약을 봐요",w=>w.saw(/healthcheck\.sh/,{line:/cron\.d/})],["몇 분마다 실행되는지 answer 로 답해요",w=>w.is("5",/^5\s*분/)],["실행 기록을 로그에서 확인해요",w=>w.saw(/CROND\[\d+\]/)]], hint:"첫 칸이 */5 예요. 로그는 sudo 가 필요해요.", sol:["cat /etc/cron.d/order","answer 5","sudo tail -5 /var/log/cron"],
    r:"장애 시각이 매시 정각이나 새벽 같은 때라면 cron부터 의심해 봐요." },
  { n:"crontab", h:"매분 실행해 봐요", b:`<p>내 예약은 {{crontab -e}} 로 고쳐요. vi가 열려요. {{crontab -l}} 은 지금 내용을 보여 줘요.</p><p>아래 한 줄을 넣어요. cron에서는 <b>파일 경로를 전체로</b> 적어요.</p><pre>* * * * * date &gt;&gt; /home/dev/work/tick.txt</pre><p>분이 바뀔 때 실행되니 {{sleep 65}} 로 기다린 뒤 파일을 봐요.</p>`,
    t:[["매분 tick.txt 에 시각을 쌓는 예약을 걸어요",w=>/^\*\s+\*\s+\*\s+\*\s+\*\s+.*>>\s*\S*tick\.txt/m.test(cronOf(w))],["실행된 결과를 파일에서 확인해요",w=>w.saw(/KST 2027/,{line:/tick\.txt/})]], hint:"crontab -e 에서 i 를 눌러 쓰고, Esc 다음 :wq", sol:["crontab -e ⌨ i* * * * * date >> /home/dev/work/tick.txt<Esc>:wq<CR>","sleep 65","cat ~/work/tick.txt"],
    r:"<code>crontab -r</code>은 내 예약을 <b>묻지 않고 전부</b> 지워요. <code>-e</code>와 글쇠가 가까우니 조심해요." },
  { n:"식 쓰기", h:"요청을 시간표로 옮겨요", b:`<p>원래 예약은 지키면서 두 줄을 더해요. 고치기 전에 백업부터 해요.</p><p>{{crontab -l > ~/work/cron.bak}}</p><ul><li>평일(월~금) 9시부터 18시대까지 10분마다</li><li>매일 새벽 3시 30분</li></ul><p>명령 자리에는 <code>/bin/true</code>(아무것도 안 하고 성공)를 적어요.</p>`,
    t:[["평일 9~18시에 10분마다 실행하는 줄을 더해요",w=>/^\*\/10\s+9-18\s+\*\s+\*\s+(1-5|mon-fri)\s+\S/im.test(cronOf(w))],["매일 3시 30분에 실행하는 줄을 더해요",w=>/^30\s+0?3\s+\*\s+\*\s+\*\s+\S/m.test(cronOf(w))],["원래 있던 tick 예약은 그대로 둬요",w=>/tick\.txt/.test(cronOf(w))&&/^\*\/10/m.test(cronOf(w))&&/^30\s/m.test(cronOf(w))]], hint:"순서는 분 시 일 월 요일이에요. crontab -e 로 아래에 두 줄을 넣어요.", sol:["crontab -l > ~/work/cron.bak","crontab -e ⌨ Go*/10 9-18 * * 1-5 /bin/true<CR>30 3 * * * /bin/true<Esc>:wq<CR>","crontab -l"],
    r:"<code>9-18</code>은 18시 50분까지 실행돼요. 18시 정각에 끝내야 하면 시간 칸을 나눠 적어요." },
  { n:"PATH", h:"손으로는 되는데 cron에서는 안 돼요", pre:w=>{ w.put("/home/dev/bin/net.sh",'#!/bin/bash\n# 네트워크 상태를 남겨요\nip -br addr\n',{mode:0o755}); w.put("/etc/cron.d/netcheck","* * * * * dev /home/dev/bin/net.sh >> /home/dev/work/net.log 2>&1\n",{u:"root"}); }, b:`<p>누군가 <code>~/bin/net.sh</code>를 매분 돌게 해 뒀어요. 직접 {{~/bin/net.sh}} 를 치면 잘 돼요. 그런데 {{cat ~/work/net.log}} 를 보면 달라요(1분 지나야 생겨요).</p><p>cron은 <b>아주 짧은 PATH</b>(<code>/usr/bin:/bin</code>)로 실행해요. <code>/usr/sbin</code>에 있는 명령은 못 찾아요. {{which ip}} 로 위치를 보고, 스크립트에 전체 경로를 쓰거나 스크립트 위쪽에서 <code>PATH=</code>를 정해요.</p>`,
    t:[["net.log 에서 실패한 이유를 찾아요",w=>w.saw(/ip: command not found/)],["고쳐서 net.log 에 ens192 줄이 쌓이게 해요",w=>/ens192/.test(w.txt("/home/dev/work/net.log"))]], hint:"vi ~/bin/net.sh 에서 ip 를 /usr/sbin/ip 로 바꾸고 sleep 65", sol:["sleep 65","cat ~/work/net.log","sed -i 's|^ip |/usr/sbin/ip |' ~/bin/net.sh","sleep 65","tail -3 ~/work/net.log"],
    r:"cron용 스크립트는 맨 위에 <code>PATH=/usr/sbin:/usr/bin</code> 한 줄을 적어 두면 편해요." },
  { n:"% 함정", h:"date의 %가 문제예요", pre:w=>{ w.put("/etc/cron.d/daystamp","* * * * * dev date +%Y%m%d >> /home/dev/work/day.txt\n",{u:"root"}); }, b:`<p><code>/etc/cron.d/daystamp</code>는 날짜를 <code>day.txt</code>에 쌓아야 하는데 파일이 안 생겨요. 로그에는 실행했다고 남아요.</p><p>cron 줄에서 <code>%</code>는 <b>줄바꿈</b>이라는 특별한 뜻이에요. 글자 그대로 쓰려면 <code>\\%</code>로 적어야 해요. 이 파일은 root 것이라 <code>sudo vi</code>로 고쳐요.</p>`,
    t:[["/var/log/cron 에서 이 예약이 실행된 기록을 찾아요",w=>w.ran(/\/var\/log\/cron/,{out:/day\.txt/})],["고쳐서 day.txt 에 20270111 이 쌓이게 해요",w=>/^20270111$/m.test(w.txt("/home/dev/work/day.txt"))]], hint:"% 두 개 모두 앞에 \\ 를 붙여요. 고친 뒤 sleep 65", sol:["sleep 65","sudo grep day.txt /var/log/cron","sudo sed -i 's/%/\\\\%/g' /etc/cron.d/daystamp","sleep 65","cat ~/work/day.txt"],
    r:"스크립트 파일 안에서는 <code>%</code>를 그냥 써도 돼요. 긴 명령은 스크립트로 만들고 cron에는 그 경로만 적으면 이런 함정을 피해요." },
  { n:"정리", h:"필요 없는 줄만 빼요", b:`<p>매분 도는 tick 예약은 이제 필요 없어요. 그 줄만 빼고 나머지는 남겨요. {{crontab -e}} 에서 그 줄에 커서를 두고 <kbd>dd</kbd>를 누르면 지워져요.</p><p>끝나면 {{crontab -l}} 로 꼭 확인해요.</p>`,
    t:[["tick 줄만 지우고 다른 두 줄은 남겨요",w=>{ const s=cronOf(w); return !/tick/.test(s)&&/^\*\/10\s/m.test(s)&&/^30\s+0?3\s/m.test(s); }],["crontab -l 로 결과를 확인해요",w=>w.ran(/crontab\s+-l/)&&!/tick/.test(cronOf(w))]], hint:"crontab -l | grep -v tick | crontab - 로도 할 수 있어요. 먼저 grep 까지만 쳐서 확인해요.", sol:["crontab -l | grep -v tick","crontab -l | grep -v tick | crontab -","crontab -l"],
    r:"crontab을 고치기 전에 파일로 백업해 두면 <code>crontab 파일</code> 한 번으로 되돌릴 수 있어요." }] }),

SW.lesson({ id:"stimer", title:"안 뜨는 서비스 고치기", sub:"켜지자마자 죽는 서비스는 로그가 답을 알려 줘요.",
  goals:[["재시작이 반복되는 것을 알아봐요",0],["journalctl에서 원인 줄을 찾아요",1],["설정, 권한, 포트 문제를 고쳐요",4],["단위 파일 오류를 고쳐요",5]], key:"journalctl auto-restart Address already in use Permission denied 203/EXEC 장애 서비스",
  steps:[
  { n:"증상", h:"주문 앱이 대답을 안 해요", pre:w=>{ w.root("sed -i 's/^db.port=5432/db.port 5432/' /app/order/conf/order.conf"); w.root("systemctl restart orderapp"); }, b:`<p>“주문 화면이 안 떠요”라는 연락이 왔어요. 먼저 눈으로 증상을 확인해요.</p><p>{{curl localhost:8080/health}} 그리고 {{systemctl status orderapp}}</p><p><code>activating (auto-restart)</code>는 <b>죽고 다시 켜기를 반복</b>한다는 뜻이에요. 잠깐 <code>active</code>로 보일 수 있으니 상태만 믿지 말고 응답까지 봐요.</p>`,
    t:[["앱이 대답하지 않는 것을 확인해요",w=>w.ran(/curl/,{any:1,err:/Connect|refused/i})],["서비스 상태에서 반복 재시작을 확인해요",w=>w.saw(/auto-restart|failed/)]], hint:"두 명령을 차례로 눌러 보세요.", sol:["curl localhost:8080/health","systemctl status orderapp"],
    r:"먼저 연락할 사람에게 “확인 중이에요”라고 알리고, 시각을 적어 두세요." },
  { n:"로그", h:"죽을 때 남긴 말을 찾아요", b:`<p>{{journalctl -u orderapp -n 20}} 에서 <code>Scheduled restart job</code>의 숫자가 늘고 있어요. 그 앞의 <code>FATAL</code> 줄이 진짜 이유예요.</p><p>맨 끝의 <code>Failed with result</code>는 결과일 뿐이에요. 그보다 <b>위쪽</b>을 읽어요. 시간으로 좁히려면 <code>--since '10 min ago'</code>를 써요.</p>`,
    t:[["로그에서 FATAL 줄을 찾아요",w=>w.saw(/FATAL .*syntax error/)],["설정의 어느 항목이 잘못됐는지 answer 로 답해요",w=>w.is("db.port",/^db\.port( 5432)?$/)]], hint:"syntax error: 뒤에 잘못된 줄이 그대로 나와요. 항목 이름만 적어요.", sol:["journalctl -u orderapp -n 20","answer db.port"],
    r:"<code>journalctl -u orderapp | grep -m1 FATAL</code>로 처음 죽은 때를 찾으면 언제부터였는지 알 수 있어요." },
  { n:"설정", h:"백업하고 고치고 확인해요", b:`<p>설정 파일을 고쳐요. 순서를 지켜요.</p><ol><li>백업: <code>sudo cp -p</code></li><li>고치기: <code>sudo vi /app/order/conf/order.conf</code></li><li>검사: {{/app/order/current/bin/orderapp --check}}</li><li>다시 켜고 응답 확인</li></ol>`,
    t:[["db.port 줄을 바르게 고쳐요",w=>/^db\.port=5432\s*$/m.test(w.txt("/app/order/conf/order.conf"))],["앱이 다시 UP 이라고 답하게 해요",w=>w.ran(/curl.*health/,{out:/UP/})]], hint:"항목=값 모양이에요. 고친 뒤 sudo systemctl restart orderapp", sol:["sudo cp -p /app/order/conf/order.conf /app/order/conf/order.conf.bak","sudo sed -i 's/^db.port 5432/db.port=5432/' /app/order/conf/order.conf","/app/order/current/bin/orderapp --check","sudo systemctl restart orderapp","curl localhost:8080/health"],
    r:"검사 명령이 있는 프로그램은 다시 켜기 전에 꼭 돌려요. nginx는 <code>nginx -t</code>, sshd는 <code>sshd -t</code>예요." },
  { n:"권한", h:"이번에는 또 다른 이유예요", pre:w=>{ w.root("chown root:root /app/order/conf/order.conf; chmod 600 /app/order/conf/order.conf"); w.root("systemctl restart orderapp"); }, b:`<p>누군가 설정을 고친 뒤 또 안 떠요. 이번에도 <b>로그부터</b> 봐요. 그리고 {{ls -l /app/order/conf}} 로 옆의 다른 파일과 견줘요.</p><p><code>chmod 777</code>은 답이 아니에요. 비밀번호가 든 설정 파일이에요. 원래 주인과 권한으로 돌려놔요.</p>`,
    t:[["로그에서 권한 문제라는 것을 확인해요",w=>w.saw(/cannot read config.*Permission denied/)],["남에게는 안 보이게 하면서 앱을 다시 살려요",w=>{ const n=w.node("/app/order/conf/order.conf"); return !!n&&!(n.mode&0o007)&&UP(w); }]], hint:"주인과 그룹은 app:app, 권한은 660 이에요. 백업 파일의 ls -l 과 같아요.", sol:["journalctl -u orderapp -n 10","ls -l /app/order/conf","sudo chown app:app /app/order/conf/order.conf","sudo chmod 660 /app/order/conf/order.conf","sudo systemctl restart orderapp","curl localhost:8080/health"],
    r:"vi를 <code>sudo</code>로 열어 <b>새 파일</b>을 만들거나 <code>mv</code>로 바꿔 넣으면 주인이 root가 되기 쉬워요. 고친 뒤 <code>ls -l</code>을 한 번 봐요." },
  { n:"포트", h:"이미 누가 쓰고 있어요", pre:w=>{ w.root("systemctl stop orderapp"); w.web.spawn({user:"minsu",cmd:"/usr/bin/python3 /home/minsu/test_server.py",comm:"python3",ports:[{port:8080,addr:"0.0.0.0"}]}); w.root("systemctl start orderapp"); }, b:`<p>또 안 떠요. 로그에 <code>Address already in use</code>가 있으면 그 포트를 다른 프로세스가 잡고 있는 거예요.</p><p>{{sudo ss -lntp}} 로 누가 잡았는지 봐요. <code>sudo</code>가 있어야 프로세스 이름이 나와요. PID를 알면 <code>ps -fp PID</code>로 정체를 확인해요.</p><p>민수 님이 띄워 둔 시험용 서버라면 <b>물어보고</b> 끄는 게 맞아요. 여기서는 허락을 받았다고 해요.</p>`,
    t:[["8080 포트를 잡고 있는 프로세스를 찾아요",w=>w.recs.some(r=>/\b(ss|lsof|fuser)\b/.test(r.line)&&!!r.out.trim()&&/python3|8080\/tcp/.test(r.out+r.line))],["그 프로세스를 끝내고 주문 앱을 살려요",w=>!alive(w,/test_server/)&&UP(w)]], hint:"sudo ss -lntp | grep 8080 에 pid= 가 나와요. sudo kill PID", sol:["journalctl -u orderapp -n 10","sudo ss -lntp | grep 8080","sudo pkill -f test_server.py","sleep 8","curl localhost:8080/health"],
    r:"재시작이 반복되는 서비스는 방해물을 치우면 다음 재시작 때 저절로 떠요. 그래도 상태와 응답은 확인해요." },
  { n:"단위 파일", h:"단위 파일이 틀렸을 때", pre:w=>{ w.root("sed -i 's|current/bin/orderapp |current/bin/orderap |' /etc/systemd/system/orderapp.service"); w.root("systemctl daemon-reload"); w.root("systemctl restart orderapp"); }, b:`<p>마지막 문제예요. 이번에는 앱이 시작조차 못 해요. 로그에서 <code>status=203/EXEC</code>를 찾고, {{systemctl cat orderapp}} 으로 단위 파일을 읽어 보세요.</p><p>고친 뒤에 빠뜨리기 쉬운 것이 하나 있어요. 짧은 시간에 너무 여러 번 실패하면 <code>Start request repeated too quickly</code>가 나와요. 그때는 <code>systemctl reset-failed 이름</code> 다음에 다시 켜요.</p>`,
    t:[["로그에서 실행 파일을 못 찾는다는 줄을 봐요",w=>w.saw(/203\/EXEC/)],["단위 파일을 고치고 앱을 살려요",w=>/^ExecStart=\/app\/order\/current\/bin\/orderapp /m.test(w.txt("/etc/systemd/system/orderapp.service"))&&UP(w)]], hint:"ExecStart 의 프로그램 이름을 ls /app/order/current/bin 과 견줘요. 고친 뒤 daemon-reload 와 restart.", sol:["journalctl -u orderapp -n 10","systemctl cat orderapp","sudo sed -i 's|bin/orderap |bin/orderapp |' /etc/systemd/system/orderapp.service","sudo systemctl daemon-reload","sudo systemctl restart orderapp","curl localhost:8080/health"],
    r:"장애를 닫을 때는 언제, 무엇이 원인이었고, 무엇을 바꿨는지 세 줄로 남겨요. 다음 사람이 같은 일을 겪지 않아요." }] }),
];
})();
if(typeof module!=="undefined") module.exports=CH7;
