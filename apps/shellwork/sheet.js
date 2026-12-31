"use strict";
/* ═════════ 요약표 ═════════ data-go="레슨 id:단계"를 누르면 그 레슨으로 가요 */
const SHEET=()=>{
  const e=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
  const to=(id,t,s=1)=>`<a data-go="${id}:${s}" role="link" tabindex="0">${t}</a>`;
  const card=(t,rows,links,w)=>`<section class="card${w?" wide":""}"><h3>${t}</h3>${table(["명령","하는 일"],rows.map(([a,b])=>[`<code class="shc">${e(a)}</code>`,e(b)]))}<p>${links.map(([id,n])=>to(id,n)).join(", ")}</p></section>`;
  return `<style>.shc{font-family:var(--mono);font-size:.92em;white-space:pre-wrap;word-break:break-word;overflow-wrap:anywhere}.sheet td{vertical-align:top}</style><h1>요약표</h1><p class="lead">설치 없이 쓰는 명령만 모았어요. 상황으로 찾아 보세요. 파란 글씨를 누르면 그 레슨으로 가요.</p>
<div class="sheet">
${card("접속하면 먼저 볼 것",[
  ["whoami; hostname; id","누구로 어느 서버에 있는지"],
  ["cat /etc/os-release","리눅스 종류와 버전"],
  ["uptime; nproc","켜진 시간, 바쁜 정도, CPU 개수"],
  ["df -h; df -i","디스크 용량과 파일 개수 한도"],
  ["free -h","메모리. available 칸을 봐요"],
  ["systemctl --failed","실패한 서비스 목록"]
],[["first","처음 접속하면 볼 것"],["help","인터넷 없이 답 찾기"]])}
${card("빨리 치기",[
  ["Tab · ↑ · Ctrl+R","이름 완성 · 지난 명령 · 옛 명령 찾기"],
  ["Ctrl+A / E / U / K","줄 처음 / 끝 / 앞 지우기 / 뒤 지우기"],
  ["Ctrl+C / Ctrl+Z / Ctrl+D","멈추기 / 잠깐 세우기 / 입력 끝"],
  ["sudo !!  ·  !$","관리자로 다시 · 방금 명령의 마지막 낱말"],
  ["cd -","방금 있던 자리로"],
  ["man 명령 · 명령 --help · man -k 낱말","설명서 · 짧은 도움말 · 이름을 모를 때"]
],[["fast","빨리 치는 법"],["help","도움말"]])}
${card("vi 살아남기",[
  ["i … Esc  :wq  :q!","쓰기 시작, 저장하고 나가기, 버리고 나가기"],
  ["dd  yy  p  u  Ctrl+r","줄 지우기, 복사, 붙이기, 되돌리기, 다시 하기"],
  ["gg  G  /낱말  n","맨 위, 맨 아래, 찾기, 다음 것"],
  ["ciw  ci\"  .","낱말 바꾸기, 따옴표 안 바꾸기, 방금 한 일 다시"],
  [":%s/옛것/새것/gc","모두 바꾸되 하나씩 물어보기"],
  [":set nu  :set paste","줄 번호, 붙여넣기할 때 줄 밀림 막기"],
  [":w !sudo tee %","sudo 없이 연 파일을 저장해야 할 때"]
],[["vsurvive","살아남기"],["vmove","빠르게 고치기"],["vbulk","한꺼번에"],["vsafe","설정 파일"]])}
${card("로그 보기",[
  ["tail -f 파일 · less +F 파일","새로 쌓이는 줄 지켜보기"],
  ["grep -n -C3 '낱말' 파일","줄 번호와 앞뒤 3줄까지"],
  ["grep -v '빼기' · grep -c · grep -oE '무늬'","빼고 보기 · 개수 · 맞은 부분만"],
  ["sed -n '/02:10/,/02:34/p' 파일","시간 구간만 잘라 보기"],
  ["… | sort | uniq -c | sort -rn | head","많이 나온 순서대로"],
  ["zgrep 'ERROR' app.log-*.gz","압축된 옛 로그에서 바로 찾기"],
  ["journalctl -u 서비스 --since '1 hour ago'","서비스 로그를 시간으로"],
  ["journalctl -u 서비스 -p err -n 50","오류만 마지막 50줄"]
],[["ltail","지켜보기"],["lgrep","grep"],["lcount","순위"],["lsed","sed"],["lgz","옛 로그"],["ljournal","journalctl"],["ltrace","요청 따라가기"]],1)}
${card("awk 한 줄",[
  ["awk '{print $1, $NF}'","첫째 칸과 마지막 칸"],
  ["awk -F, '$3==\"서울\" && $5>3'","쉼표로 나누고 조건에 맞는 줄만"],
  ["awk -F, 'NR>1{s[$3]+=$5} END{for(k in s) print k, s[k]}'","제목 줄을 빼고 그룹별 합계"],
  ["awk '{n++; s+=$NF} END{printf \"%.3f\\n\", s/n}'","평균"],
  ["awk -F, 'NR==FNR{m[$1]=$2; next} {print $0, m[$7]}' 표 본문","다른 파일의 값을 붙이기"],
  ["awk '/시작/{f=1} f; /끝/{f=0}'","시작부터 끝까지 한 덩어리"],
  ["awk -v d=\"$날짜\" '$1==d'","셸 변수를 넘기기"],
  ["awk '!seen[$1]++'","처음 나온 것만 남기기"]
],[["acol","칸과 조건"],["agroup","그룹별 합계"],["ajoin","두 파일 합치기"],["ablock","여러 줄 묶기"],["afmt","표와 함수"],["atime","시간대 보고서"],["ascript","스크립트 파일"],["apuzzle","실전 문제"]],1)}
${card("찾고 묶고 옮기기",[
  ["find /app -name '*.log' -mtime +30","30일 넘은 로그 찾기"],
  ["find . -type f -size +100M -exec ls -lh {} +","큰 파일을 자세히"],
  ["find … -print0 | xargs -0 …","빈칸 든 이름도 안전하게"],
  ["tar -tzf a.tgz · tar -czf · tar -xzf a.tgz -C 폴더","목록 보기 · 묶기 · 풀기"],
  ["ln -sfn releases/1.4.2 current","링크를 새 버전으로 바꾸기"],
  ["rsync -avn --delete 원본/ 서버:대상/","먼저 -n으로 연습, 확인하고 n 빼기"],
  ["split -b 100M 큰파일 조각.","나누기. 합치기는 cat 조각.* > 큰파일"],
  ["sha256sum -c 목록.sha256","옮긴 파일이 그대로인지 확인"],
  ["iconv -f CP949 -t UTF-8","깨진 한글 바꾸기"],
  ["sed -i 's/\\r$//' 파일","윈도 줄바꿈 없애기"]
],[["ffind","find"],["ftar","tar"],["flink","링크 배포"],["fssh","ssh 키"],["fcopy","scp·rsync"],["fair","폐쇄망 반입"],["frpm","rpm·dnf"]],1)}
${card("권한과 계정",[
  ["chmod 640 파일 · chmod u+x 파일","r=4 w=2 x=1을 더해요"],
  ["sudo chown app:app 파일","주인과 그룹 바꾸기"],
  ["namei -l /긴/경로","어느 폴더에서 막히는지"],
  ["sudo -l · sudo -u app 명령","내가 되는 것 · 다른 계정으로 실행"],
  ["echo 내용 | sudo tee -a 파일","sudo는 > 까지 안 닿아요"],
  ["sudo usermod -aG 그룹 계정","-a를 빼면 다른 그룹이 사라져요"],
  ["chage -l 계정","비밀번호 만료 날짜"]
],[["pmode","권한"],["psudo","sudo"],["puser","계정"],["pspecial","특수 권한"],["pdeny","막힘 풀기"]])}
${card("프로세스와 서비스",[
  ["ps -ef | grep 이름 · pgrep -af 이름","떠 있는지 보기"],
  ["kill 번호 → 기다리기 → kill -9 번호","-9는 마지막에만"],
  ["nohup 명령 > 기록.log 2>&1 &","나가도 계속 돌리기"],
  ["systemctl status / restart 이름","상태 / 다시 켜기"],
  ["systemctl enable --now 이름","지금 켜고 부팅 때도 켜기"],
  ["systemctl daemon-reload","단위 파일을 고친 뒤"],
  ["crontab -l · */5 * * * * 명령","예약 보기 · 5분마다"]
],[["sps","ps·top"],["skill","kill"],["sjob","뒤에서 돌리기"],["sctl","systemctl"],["sunit","단위 파일"],["scron","cron"],["stimer","안 뜨는 서비스"]])}
${card("자원과 디스크",[
  ["du -xh --max-depth=1 / | sort -h","어디가 큰지 한 층씩"],
  ["lsof +L1","지웠는데 붙잡힌 파일"],
  ["sudo truncate -s 0 로그파일","지우지 않고 비우기"],
  ["ps aux --sort=-%mem | head","메모리 많이 쓰는 순서"],
  ["vmstat 1 5","CPU, 스왑, 디스크 기다림"],
  ["lsblk · blkid · mount -a","디스크 보기 · UUID · fstab 시험"],
  ["lvextend -r -L +5G /dev/vg/lv","켜 둔 채로 늘리기"]
],[["ndisk","꽉 찬 디스크"],["ndeleted","안 줄어들 때"],["nmem","메모리·CPU"],["nmount","디스크 붙이기"]])}
${card("네트워크",[
  ["ip a · ip r · cat /etc/resolv.conf","주소 · 길 · 이름 서버"],
  ["ss -lntp","어떤 포트를 누가 열었나"],
  ["getent hosts 이름","이름이 어느 주소로 풀리는지"],
  ["curl -sS -o /dev/null -w '%{http_code} %{time_total}\\n' 주소","상태 코드와 걸린 시간만"],
  ["timeout 3 bash -c '</dev/tcp/db01/5432' && echo 열림","nc 없이 포트 확인"],
  ["firewall-cmd --list-all","방화벽 규칙"],
  ["getenforce · ausearch -m avc -ts recent","SELinux 상태 · 막힌 기록"]
],[["nip","주소와 포트"],["ncurl","길 확인"],["nfire","방화벽·SELinux"]],1)}
${card("배시 스크립트",[
  ["set -euo pipefail","실패하면 멈추기, 빈 변수 막기"],
  ["\"$변수\" · \"$@\"","따옴표로 감싸기 · 인자를 그대로 넘기기"],
  ["${v:-기본} · ${v:?없어요}","없으면 기본값 · 없으면 멈추기"],
  ["${f##*/} · ${f%/*} · ${f%.*}","파일 이름 · 폴더 · 확장자 빼기"],
  ["for f in *.log; do …; done","파일마다"],
  ["while IFS=, read -r a b; do …; done < 파일","한 줄씩 읽기"],
  ["while getopts 'n:v' o; do case $o in …","옵션 받기"],
  ["t=$(mktemp); trap 'rm -f \"$t\"' EXIT","임시 파일을 꼭 치우기"],
  ["exec 9>/tmp/a.lock; flock -n 9 || exit 1","두 번 돌지 않게"],
  ["ssh -n 서버 명령","while read 안에서 ssh를 쓸 때"],
  ["bash -n a.sh · bash -x a.sh","문법 확인 · 한 줄씩 보며 실행"]
],[["bquote","따옴표"],["bexit","종료 코드"],["bcond","조건과 반복"],["bexpand","배열과 확장"],["bfunc","함수"],["btrap","trap과 락"],["bloop","여러 서버"],["bdebug","버그 찾기"],["bproject","배포 스크립트"]],1)}
${card("장애가 나면",[
  ["1. 언제부터, 무엇이, 얼마나","증상을 숫자로. curl로 직접 불러 봐요"],
  ["2. 최근에 바뀐 것","last · ls -lt · rpm -qa --last · 배포 기록"],
  ["3. 자원","df -h · free -h · uptime · ps aux --sort=-%cpu"],
  ["4. 서비스와 로그","systemctl status · journalctl -u · 앱 로그"],
  ["5. 앞에서 뒤로","nginx → 앱 → DB. 어디까지 되는지 좁혀요"],
  ["6. 고치기 전에","지금 상태를 남기고, 되돌릴 방법을 정해요"],
  ["7. 끝나면","시간, 원인, 한 일, 다시 안 생기게 할 일을 적어요"]
],[["x502","502"],["xdisk","디스크 100%"],["xport","포트 충돌"],["xnight","어젯밤 조사"],["xdeploy","꼬인 배포"],["xslow","느려진 서버"],["xcert","인증서"],["xexam","종합 시험"],["xfree","마음대로 쓰기"]],1)}
</div>`;
};
