"use strict";
Object.assign(QUIZ,{
sps:[
 {q:"서버 전체의 프로세스를 부모 번호(PPID)까지 보려면?",a:["ps -ef","ps","jobs -l"],s:1,why:"ps 만 치면 내 터미널 것만, jobs 는 이 셸에서 띄운 작업만 보여요. ps -ef 는 전체와 PPID 를 보여 줘요."},
 {q:"ps aux 에서 CPU를 많이 쓰는 것부터 보려면?",a:["ps aux --sort=-%cpu","ps aux --sort=%cpu","ps aux | sort -u"],s:3,why:"--sort 뒤에 - 를 붙이면 큰 것부터예요."},
 {q:"명령 인자에 든 글자로 프로세스를 찾으려면 pgrep 에 무엇을 붙일까요?",a:["-f","-c","-n"],s:4,why:"pgrep 은 보통 프로그램 이름만 견줘요. -f 는 명령 전체에서 찾아요."},
 {q:"top 에서 메모리를 많이 쓰는 순서로 바꾸는 키는?",a:["M","P","q"],s:5,why:"M 은 메모리 순, P 는 CPU 순, q 는 나가기예요."}],
skill:[
 {q:"kill 1234 처럼 신호를 안 적으면 무엇이 갈까요?",a:["TERM","KILL","HUP"],s:1,why:"기본은 TERM(15)이에요. 프로그램이 정리하고 끝낼 수 있어요."},
 {q:"KILL(-9)을 먼저 쓰면 안 되는 까닭은?",a:["정리할 틈 없이 사라져요","root만 쓸 수 있어요","잠시 뒤에 다시 살아나요"],s:3,why:"KILL 은 프로그램이 받아서 처리할 수 없어서, 쓰던 파일이 반만 남을 수 있어요."},
 {q:"많은 서버 프로그램에서 HUP 신호의 뜻은?",a:["설정을 다시 읽어요","잠깐 멈춰요","강제로 끝내요"],s:4,why:"HUP 을 설정 다시 읽기로 쓰는 프로그램이 많아요. 준비가 없는 프로그램은 그냥 꺼져요."},
 {q:"pkill -f 를 치기 전에 할 일은?",a:["pgrep -af 로 대상을 확인","history 를 지우기","서버를 다시 켜기"],s:5,why:"같은 모양의 pgrep -af 로 무엇이 걸리는지 먼저 봐요."}],
sjob:[
 {q:"명령 끝에 & 를 붙이면?",a:["뒤에서 돌고 바로 다음 명령 가능","접속이 끊겨도 반드시 계속 실행","출력이 자동으로 파일에 저장"],s:1,why:"& 는 뒤에서 돌리기만 해요. 끊김 대비는 nohup, 출력 저장은 > 가 필요해요."},
 {q:"Ctrl+Z 를 누르면 돌던 명령은?",a:["멈춤 상태가 돼요","완전히 끝나요","뒤에서 계속 돌아요"],s:2,why:"Stopped 상태가 돼요. bg 로 뒤에서, fg 로 앞에서 이어 돌려요."},
 {q:"> log.txt 2>&1 에서 2>&1 의 뜻은?",a:["오류 메시지도 같은 파일로","파일 끝에 이어서 쓰기","두 번 실행하기"],s:4,why:"2 는 오류 출력, 1 은 일반 출력이에요."},
 {q:"nohup 이 해 주는 일은?",a:["HUP 신호를 무시하게 해요","CPU를 덜 쓰게 해요","죽으면 다시 켜 줘요"],s:5,why:"접속이 끊길 때 오는 HUP 을 무시해요. 다시 켜 주는 것은 서비스의 Restart 예요."}],
sctl:[
 {q:"start 와 enable 의 차이는?",a:["지금 켜기와 부팅 때 켜기","설정 읽기와 설정 검사","한 번 켜기와 죽으면 다시 켜기"],s:4,why:"start 는 지금, enable 은 다음 부팅부터예요. enable --now 는 둘 다 해요."},
 {q:"서비스를 끄지 않고 설정만 다시 읽게 하는 것은?",a:["reload","restart","daemon-reload"],s:3,why:"reload 는 지원하는 서비스만 돼요. daemon-reload 는 systemd 가 단위 파일을 다시 읽는 거예요."},
 {q:"실패한 서비스만 모아 보려면?",a:["systemctl --failed","systemctl status all","journalctl --failed"],s:5,why:"systemctl --failed 는 failed 상태인 것만 보여 줘요."},
 {q:"status=203/EXEC 가 뜻하는 것은?",a:["실행 파일을 실행하지 못함","설정 파일에 오타가 있음","포트가 이미 사용 중"],s:6,why:"경로가 틀렸거나 실행 권한이 없을 때 자주 나와요."}],
sunit:[
 {q:"직접 만든 단위 파일을 두는 곳은?",a:["/etc/systemd/system","/var/log/systemd","/usr/local/bin"],s:2,why:"관리자가 만든 단위 파일은 /etc/systemd/system 에 둬요."},
 {q:"단위 파일을 고친 뒤 먼저 해야 하는 것은?",a:["systemctl daemon-reload","systemctl reset-failed","systemctl enable"],s:3,why:"systemd 가 파일을 다시 읽어야 바뀐 내용이 적용돼요."},
 {q:"Restart=always 를 넣어도 다시 켜지지 않는 때는?",a:["systemctl stop 으로 껐을 때","kill -9 로 죽었을 때","오류로 스스로 끝났을 때"],s:5,why:"사람이 systemctl stop 으로 끈 것은 다시 켜지 않아요."},
 {q:"만든 서비스를 치울 때 맨 먼저 할 일은?",a:["disable --now 로 끄기","단위 파일 지우기","daemon-reload"],s:6,why:"먼저 끄고 자동 시작을 푼 다음 파일을 지우고 daemon-reload 해요."}],
scron:[
 {q:"*/10 9-18 * * 1-5 는 언제 실행될까요?",a:["평일 9~18시대에 10분마다","매일 9시 10분과 18시 10분","10시간마다 월~금에 한 번"],s:3,why:"분 */10, 시 9-18, 요일 1-5(월~금)예요."},
 {q:"손으로는 되는 스크립트가 cron 에서 command not found 가 나는 흔한 까닭은?",a:["cron 의 PATH 가 짧아서","cron 은 bash 를 못 써서","cron 은 root 만 되어서"],s:4,why:"cron 의 기본 PATH 는 /usr/bin:/bin 이에요. 전체 경로를 쓰거나 PATH 를 정해요."},
 {q:"crontab 줄에 date +%F 를 그대로 쓰려면?",a:["date +\\%F","date +%%F","date +/%F"],s:5,why:"cron 줄의 % 는 줄바꿈이라서 \\% 로 적어요."},
 {q:"내 예약을 묻지 않고 전부 지우는 것은?",a:["crontab -r","crontab -e","crontab -l"],s:2,why:"-r 은 전부 지우기, -e 는 고치기, -l 은 보기예요."}],
stimer:[
 {q:"status 에 activating (auto-restart) 가 보이면?",a:["죽고 다시 켜기를 반복 중","처음 켜는 중이라 정상","사람이 꺼 둔 상태"],s:1,why:"켜지자마자 죽어서 systemd 가 다시 켜고 있어요. 로그를 봐요."},
 {q:"안 뜨는 서비스의 원인을 찾을 때 먼저 볼 것은?",a:["journalctl -u 로 로그","df -h 로 디스크 크기","who 로 접속한 사람"],s:2,why:"죽기 직전에 남긴 줄이 가장 정확한 단서예요."},
 {q:"Address already in use 일 때 누가 포트를 잡았는지 보려면?",a:["sudo ss -lntp","ip addr","ping localhost"],s:5,why:"-p 는 프로세스를 보여 줘요. sudo 가 있어야 남의 것도 보여요."},
 {q:"비밀번호가 든 설정 파일이 안 읽힐 때 알맞은 조치는?",a:["주인과 권한을 원래대로","chmod 777 로 모두 열기","앱을 root 로 실행하기"],s:4,why:"필요한 계정만 읽게 원래 주인과 권한을 돌려놔요."}]
});
CASES.push(
 {l:"skill",s:3,q:"배치 작업이 멈춘 듯해요. kill 을 보냈는데도 pgrep 에 계속 보여요. 다음은?",a:["확인하고 kill -9 를 보내요","kill 을 백 번 반복해요","서버를 바로 다시 켜요"],why:"TERM 을 먼저 보내고 살아 있을 때만 KILL 을 써요."},
 {l:"sjob",s:5,q:"3시간 걸리는 작업을 ssh 에서 돌려야 해요. 접속이 끊길까 걱정돼요.",a:["nohup 으로 뒤에서 돌리고 로그를 받아요","그냥 실행하고 창을 계속 지켜봐요","Ctrl+Z 로 멈춘 채 나가요"],why:"nohup 은 HUP 을 무시해요. 출력은 파일로 받아 두면 나중에 확인할 수 있어요."},
 {l:"sctl",s:4,q:"점검으로 재부팅했더니 웹 서버만 안 켜졌어요. 수동으로 켜면 잘 돼요.",a:["enable 이 안 되어 있는지 확인해요","설정 파일을 지우고 다시 깔아요","cron 으로 매분 restart 해요"],why:"start 만 하고 enable 을 안 하면 부팅 때 안 켜져요."},
 {l:"scron",s:5,q:"cron 로그에는 실행했다고 남는데 date +%Y 가 든 줄의 결과 파일이 안 생겨요.",a:["% 앞에 \\ 를 붙여요","파일 권한을 777 로 바꿔요","분 칸을 * 대신 0 으로 바꿔요"],why:"cron 줄의 % 는 줄바꿈이라 뒤가 잘려요."}
);
