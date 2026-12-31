"use strict";
/* 9장. 배시 스크립트 깊게 */
if(typeof module!=="undefined") global.SW=require("./mission.js");
const CH9=(()=>{
// R`...` 안의 §{ 는 배시의 달러 중괄호가 돼요. 역슬래시는 적은 그대로 남아요.
const R=s=>s.raw.join("").replace(/§\{/g,"$"+"{");
const esc=s=>s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const P=s=>"<pre>"+esc(s.replace(/\n$/,""))+"</pre>";
const BIN="/home/dev/bin/";
const put=(w,name,code)=>w.put(BIN+name,code,{mode:0o755});
const W=(name,code)=>"cat > ~/bin/"+name+" <<'EOF'\n"+code+"EOF";
const G=(w,cmd)=>w.sh(cmd,{user:"dev",cwd:"/home/dev"});
const changed=(w,name,code)=>w.txt(BIN+name)!==code&&w.txt(BIN+name).length>0;
// 채점용 빈 폴더 /tmp/g9 를 새로 만들고 그 안에서 돌려요
const T=(w,cmd)=>G(w,"rm -rf /tmp/g9; mkdir -p /tmp/g9; cd /tmp/g9; "+cmd);

/* ───── 1. 따옴표 ───── */
const count0=R`#!/bin/bash
# 파일의 줄 수를 알려 줘요
f=$1
n=$(wc -l < $f)
echo "$f: §{n}줄"
`, count1=R`#!/bin/bash
# 파일의 줄 수를 알려 줘요
f="$1"
n=$(wc -l < "$f")
echo "$f: §{n}줄"
`;
const args0=R`#!/bin/bash
# 받은 인자를 한 줄씩 보여 줘요
echo "개수: $#"
for f in $*; do
  echo "파일: $f"
done
`, args1=args0.replace("in $*","in \"$@\"");
const size0=R`#!/bin/bash
# 폴더가 얼마나 큰지 알려 줘요
dir=$1
du -sh $dir
`, size1=R`#!/bin/bash
# 폴더가 얼마나 큰지 알려 줘요
dir=§{1:-/app/order/logs}
du -sh "$dir"
`;
const clean0=R`#!/bin/bash
# DIR 폴더의 임시 파일(.tmp)을 지워요
rm -fv $DIR/*.tmp
`, clean1=R`#!/bin/bash
# DIR 폴더의 임시 파일(.tmp)을 지워요
rm -fv "§{DIR:?DIR 을 정해 주세요}"/*.tmp
`;
const bak0=R`#!/bin/bash
# 폴더 안의 .conf 파일을 .bak 으로 복사해요
dir=§{1:?폴더를 알려 주세요}
for f in $(ls $dir); do
  cp $dir/$f $dir/$f.bak
done
`, bak1=R`#!/bin/bash
# 폴더 안의 .conf 파일을 .bak 으로 복사해요
dir=§{1:?폴더를 알려 주세요}
for f in "$dir"/*.conf; do
  [[ -e $f ]] || continue
  cp "$f" "$f.bak"
done
`;

/* ───── 2. 종료 코드 ───── */
const hl0=R`#!/bin/bash
url=§{1:-http://localhost:8080/health}
curl -fsS "$url"
echo
echo "OK"
`, hl1=R`#!/bin/bash
url=§{1:-http://localhost:8080/health}
if curl -fsS "$url" > /dev/null; then
  echo "OK"
else
  echo "FAIL"
  exit 1
fi
`;
const cl0=R`#!/bin/bash
# 받은 폴더로 가서 .tmp 파일을 지워요
cd "$1"
rm -f *.tmp
echo "청소 끝"
`, cl1=cl0.replace("#!/bin/bash\n","#!/bin/bash\nset -euo pipefail\n");
const ln0=R`#!/bin/bash
set -eu
n=$(zcat "$1" | wc -l)
echo "줄 수: $n"
`, ln1=ln0.replace("set -eu","set -euo pipefail");
const er0=R`#!/bin/bash
# 파일마다 ERROR 줄을 세요
set -euo pipefail
files=0
for f in "$@"; do
  c=$(grep -c ERROR "$f")
  echo "$f: $c"
  ((files++))
done
echo "파일 §{files}개"
`, er1=er0.replace('grep -c ERROR "$f")','grep -c ERROR "$f" || true)').replace("((files++))","files=$((files+1))");
const cp0=R`#!/bin/bash
set -euo pipefail
copy() {
  cp "$1" "$2"
  echo "복사 완료: $1"
}
if copy "$1" "$2"; then
  echo "성공"
else
  echo "실패"
  exit 1
fi
`, cp1=cp0.replace('cp "$1" "$2"\n','cp "$1" "$2" || return 1\n');

/* ───── 3. 조건과 반복 ───── */
const wh0=R`#!/bin/bash
p=§{1:?경로를 알려 주세요}
# 여기를 채워요
# 보통 파일이면 파일, 폴더면 폴더, 아무것도 없으면 없음 을 출력해요
`, wh1=R`#!/bin/bash
p=§{1:?경로를 알려 주세요}
if [[ -f $p ]]; then
  echo "파일"
elif [[ -d $p ]]; then
  echo "폴더"
else
  echo "없음"
fi
`;
const dk0=R`#!/bin/bash
# /app 사용률이 기준 이상이면 경고
limit=§{1:-80}
use=$(df -P /app | awk 'NR==2{print $5}')
if [[ $use > $limit ]]; then
  echo "경고 $use"
else
  echo "정상 $use"
fi
`, dk1=R`#!/bin/bash
# /app 사용률이 기준 이상이면 경고
limit=§{1:-80}
use=$(df -P /app | awk 'NR==2{print $5}')
use=§{use%\%}
if (( use >= limit )); then
  echo "경고 $use%"
else
  echo "정상 $use%"
fi
`;
const kd0=R`#!/bin/bash
for f in "$@"; do
  if [[ $f =~ ^app\.log-([0-9]{4})([0-9]{2})([0-9]{2})\.gz$ ]]; then
    echo "날짜 ??"
  # 여기에 .gz 와 .log 를 가르는 elif 를 넣어요
  else
    echo "기타: $f"
  fi
done
`, kd1=R`#!/bin/bash
for f in "$@"; do
  if [[ $f =~ ^app\.log-([0-9]{4})([0-9]{2})([0-9]{2})\.gz$ ]]; then
    echo "날짜 §{BASH_REMATCH[1]}-§{BASH_REMATCH[2]}-§{BASH_REMATCH[3]}"
  elif [[ $f == *.gz ]]; then
    echo "압축: $f"
  elif [[ $f == *.log ]]; then
    echo "로그: $f"
  else
    echo "기타: $f"
  fi
done
`;
const sv0=R`#!/bin/bash
case "$1" in
  status)
    systemctl is-active orderapp
    ;;
esac
`, sv1=R`#!/bin/bash
case "§{1:-}" in
  status)
    systemctl is-active orderapp
    ;;
  start|stop)
    echo "$1 은 담당자 확인이 필요해요"
    exit 3
    ;;
  *)
    echo "사용법: §{0##*/} {status|start|stop}" >&2
    exit 2
    ;;
esac
`;
const rd0=R`#!/bin/bash
while read h; do
  echo "서버: $h"
done < "$1"
`, rd1=R`#!/bin/bash
while IFS= read -r h || [[ -n $h ]]; do
  [[ -z $h || $h == \#* ]] && continue
  echo "서버: $h"
done < "$1"
`;
const fx0=R`#!/bin/bash
# 접속 기록에서 5xx 응답을 세요
n=0
cat "$1" | while read -r -a F; do
  if [[ §{F[8]} == 5?? ]]; then
    n=$((n+1))
  fi
done
echo "5xx: §{n}건"
`, fx1=fx0.replace('cat "$1" | while','while').replace("\ndone\n",'\ndone < "$1"\n');

/* ───── 4. 배열과 확장 ───── */
const rn0=R`#!/bin/bash
# a.log 를 a-20270111.log 로 바꿔요
dir=§{1:?폴더를 알려 주세요}
for f in "$dir"/*.log; do
  [[ -e $f ]] || continue
  new="$f"          # 여기를 고쳐요
  mv "$f" "$new"
done
`, rn1=rn0.replace('new="$f"          # 여기를 고쳐요',R`new="§{f%.log}-20270111.log"`);
const sl0=R`#!/bin/bash
# 파일 이름을 다루기 쉽게 바꿔 보여 줘요
name=§{1:?이름을 알려 주세요}
echo "$name"      # 소문자로, 빈칸은 _ 로
`, sl1=R`#!/bin/bash
# 파일 이름을 다루기 쉽게 바꿔 보여 줘요
name=§{1:?이름을 알려 주세요}
name=§{name,,}
echo "§{name// /_}"
`;
const gz0=R`#!/bin/bash
dir=§{1:-/app/order/logs}
files=()            # 여기에 .gz 파일들을 담아요
echo "개수: ??"
echo "처음: ??"
echo "마지막: ??"
`, gz1=R`#!/bin/bash
dir=§{1:-/app/order/logs}
files=("$dir"/*.gz)
echo "개수: §{#files[@]}"
echo "처음: §{files[0]##*/}"
echo "마지막: §{files[-1]##*/}"
`;
const nb0=R`#!/bin/bash
# 파일의 줄에 번호를 붙여요
file=§{1:?파일을 알려 주세요}
# 1) 줄들을 배열 L 에 담아요
# 2) "총 3줄" 처럼 개수를 보여 줘요
# 3) "1) 내용" 처럼 한 줄씩 보여 줘요
`, nb1=R`#!/bin/bash
# 파일의 줄에 번호를 붙여요
file=§{1:?파일을 알려 주세요}
mapfile -t L < "$file"
echo "총 §{#L[@]}줄"
for i in "§{!L[@]}"; do
  echo "$((i+1))) §{L[$i]}"
done
`;
const st0=R`#!/bin/bash
# 상태 코드별 요청 수
declare -A cnt
while read -r -a F; do
  code=§{F[8]}
  # 여기서 cnt 의 code 칸을 1 늘려요
done < "§{1:-/var/log/nginx/access.log}"
for k in "§{!cnt[@]}"; do
  echo "$k §{cnt[$k]}"
done | sort
`, st1=st0.replace("# 여기서 cnt 의 code 칸을 1 늘려요",R`cnt[$code]=$(( §{cnt[$code]:-0} + 1 ))`);
const rp0=R`#!/bin/bash
# 날짜별 압축 로그의 줄 수
for f in "§{1:-/app/order/logs}"/*.gz; do
  d=??                      # 파일 이름에서 20270110 만 뽑아요
  n=$(zcat "$f" | wc -l)
  echo "$d §{n}줄"            # 2027-01-10 모양으로
done
`, rp1=R`#!/bin/bash
# 날짜별 압축 로그의 줄 수
for f in "§{1:-/app/order/logs}"/*.gz; do
  d=§{f##*-}
  d=§{d%.gz}
  n=$(zcat "$f" | wc -l)
  echo "§{d:0:4}-§{d:4:2}-§{d:6:2} §{n}줄"
done
`;

/* ───── 5. 함수 ───── */
const lg0=R`#!/bin/bash
# 여기에 log 함수를 만들어요

log INFO "시작해요"
log WARN "디스크 확인 필요"
`, lg1=lg0.replace("# 여기에 log 함수를 만들어요",R`log() {
  local level=$1
  shift
  echo "$(date '+%F %T') [$level] $*"
}`);
const up0=R`#!/bin/bash
is_up() {
  : # 여기를 채워요. 서비스 $1 이 켜져 있으면 성공(0)
}
for s in "$@"; do
  if is_up "$s"; then
    echo "$s: OK"
  else
    echo "$s: DOWN"
  fi
done
`, up1=up0.replace(": # 여기를 채워요. 서비스 $1 이 켜져 있으면 성공(0)",'systemctl is-active -q "$1"');
const lc0=R`#!/bin/bash
count() {
  total=0
  for f in "$1"/*; do
    total=$((total+1))
  done
  echo "  $1: §{total}개"
}
total=0
for d in "$@"; do
  count "$d"
  total=$((total+1))
done
echo "폴더 §{total}개를 봤어요"
`, lc1=lc0.replace("  total=0\n  for f","  local total=0 f\n  for f");
const us0=R`#!/bin/bash
# 원본과 대상, 두 개를 받아야 해요
echo "원본=$1 대상=$2"
`, us1=R`#!/bin/bash
# 원본과 대상, 두 개를 받아야 해요
usage() {
  echo "사용법: §{0##*/} 원본 대상"
}
if [[ §{1:-} == -h ]]; then
  usage
  exit 0
fi
if (( $# != 2 )); then
  usage >&2
  exit 2
fi
echo "원본=$1 대상=$2"
`;
const te0=R`#!/bin/bash
set -euo pipefail
usage() { echo "사용법: §{0##*/} [-n 줄수] [-p 낱말] 파일" >&2; exit 2; }
n=5
pat=ERROR
while getopts 'n:' opt; do
  case $opt in
    n) n=$OPTARG ;;
    *) usage ;;
  esac
done
shift $((OPTIND-1))
(( $# == 1 )) || usage
grep -- "$pat" "$1" | tail -n "$n"
`, te1=te0.replace("getopts 'n:' opt","getopts 'n:p:' opt").replace("    *) usage","    p) pat=$OPTARG ;;\n    *) usage");
const sz0=R`#!/bin/bash
main() {
  for f in "$1"; do
    echo "$f $(wc -l < "$f")줄"
  done
}
main "$@"
`, sz1=R`#!/bin/bash
main() {
  local f bad=0
  for f in "$@"; do
    if [[ ! -f $f ]]; then
      echo "없는 파일: $f" >&2
      bad=1
      continue
    fi
    echo "$f $(wc -l < "$f")줄"
  done
  return $bad
}
main "$@"
`;

/* ───── 6. trap ───── */
const tm0=R`#!/bin/bash
set -euo pipefail
tmp=/tmp/report.tmp
grep ERROR "$1" > "$tmp"
echo "ERROR $(wc -l < "$tmp")건"
rm "$tmp"
`, tm1=R`#!/bin/bash
set -euo pipefail
tmp=$(mktemp)
trap 'rm -f "$tmp"' EXIT
grep ERROR "$1" > "$tmp"
echo "ERROR $(wc -l < "$tmp")건"
`;
const tw0=R`#!/bin/bash
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
trap 'echo "끝났어요"' EXIT
echo "작업 폴더: $tmp"
exit "§{1:-0}"
`, tw1=R`#!/bin/bash
tmp=$(mktemp -d)
cleanup() {
  local rc=$?
  rm -rf "$tmp"
  echo "끝났어요 (종료 코드 $rc)"
}
trap cleanup EXIT
echo "작업 폴더: $tmp"
exit "§{1:-0}"
`;
const gt0=R`#!/bin/bash
LOG=§{LOG:-$HOME/work/gather.log}
log() {
  echo "$*"
}
log "모으기 시작"
grep -c ERROR "§{1:-/app/order/logs/app.log}"
log "모으기 끝"
`, gt1=gt0.replace('  echo "$*"\n',R`  printf '%s %s\n' "$(date '+%F %T')" "$*" | tee -a "$LOG" >&2
`);
const job=R`#!/bin/bash
echo "작업 시작"
sleep 2
echo "작업 완료"
`, rj0=R`#!/bin/bash
# job.sh 가 겹쳐 돌지 않게 해요
bash ~/bin/job.sh
`, rj1=R`#!/bin/bash
# job.sh 가 겹쳐 돌지 않게 해요
flock -n /tmp/job.lock bash ~/bin/job.sh || {
  echo "이미 돌고 있어요" >&2
  exit 1
}
`;
const sp0=R`#!/bin/bash
set -euo pipefail

echo "1) 설정 확인"
grep -q max /app/order/conf/order.conf
echo "2) 데이터 확인"
ls /app/order/data/orders-202701.csv > /dev/null
echo "3) 끝"
`, sp1=sp0.replace("set -euo pipefail\n",R`set -euo pipefail
trap 'echo "$LINENO 번째 줄에서 실패" >&2' ERR
`);
const lsLine=w=>w.txt(BIN+"step.sh").split("\n").findIndex(l=>/^\s*ls /.test(l))+1;
const wt0=R`#!/bin/bash
tmp=$(mktemp -d)
echo "작업 폴더: $tmp"
sleep 100
rm -rf "$tmp"
`, wt1=R`#!/bin/bash
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"; echo "정리했어요"' EXIT
echo "작업 폴더: $tmp"
sleep 100
`;

/* ───── 7. 여러 서버 ───── */
const ssh9=w=>{ G(w,"mkdir -p ~/.ssh; chmod 700 ~/.ssh; ssh-keygen -q -t ed25519 -N '' -f ~/.ssh/id_ed25519");
  const pub=w.txt("/home/dev/.ssh/id_ed25519.pub"); let kh="";
  for(const h of [w.web2,w.db]){ kh+=h.name+" ssh-ed25519 "+h.hostkey+"\n"; w.put("/home/dev/.ssh",null,{h,mode:0o700}); w.put("/home/dev/.ssh/authorized_keys",pub,{h,mode:0o600}); }
  w.put("/home/dev/.ssh/known_hosts",kh,{mode:0o600}); w.put("/home/dev/work/hosts.txt","web02\ndb01\n"); };
const al0=R`#!/bin/bash
for h in "$@"; do
  echo "== $h"
  # 여기서 $h 서버의 df -P / 를 실행해서 마지막 줄만 보여 줘요
done
`, al1=al0.replace("# 여기서 $h 서버의 df -P / 를 실행해서 마지막 줄만 보여 줘요",'ssh -n "$h" df -P / | tail -1');
const wr0=R`#!/bin/bash
while read -r h; do
  ssh "$h" hostname
done < "$1"
`, wr1=wr0.replace('ssh "$h"','ssh -n "$h"');
const fl0=R`#!/bin/bash
set -euo pipefail
while read -r h; do
  name=$(ssh -n "$h" hostname)
  echo "$h OK"
done < "$1"
`, fl1=R`#!/bin/bash
set -euo pipefail
fail=0
while read -r h; do
  if ssh -n -o BatchMode=yes -o ConnectTimeout=3 "$h" true; then
    echo "$h OK"
  else
    echo "$h 실패"
    fail=1
  fi
done < "$1"
exit $fail
`;
const pa0=R`#!/bin/bash
out=$(mktemp -d)
trap 'rm -rf "$out"' EXIT
pids=()
for h in "$@"; do
  ssh -n -o ConnectTimeout=3 "$h" uptime > "$out/$h" 2>&1   # 뒤에서 돌리고 번호를 적어 둬요
done
fail=0
# 하나씩 기다리면서 실패한 수를 세요
for h in "$@"; do
  echo "== $h"
  cat "$out/$h"
done
echo "실패 §{fail}대"
`, pa1=pa0.replace('2>&1   # 뒤에서 돌리고 번호를 적어 둬요','2>&1 &\n  pids+=($!)').replace("# 하나씩 기다리면서 실패한 수를 세요",R`for p in "§{pids[@]}"; do
  wait "$p" || fail=$((fail+1))
done`);
const ds0=R`#!/bin/bash
# 서버이름,사용률 모양으로 출력해요
while read -r h; do
  use=??
  echo "$h,$use"
done < "$1"
`, ds1=ds0.replace("use=??",R`use=$(ssh -n "$h" df -P / | awk 'NR==2{print $5}')`);
const csvOk=s=>/^web02,\d+%$/m.test(s)&&/^db01,\d+%$/m.test(s);

/* ───── 8. 버그 찾기 ───── */
const sy0=R`#!/bin/bash
for s in nginx orderapp; do
  if systemctl is-active -q "$s"; then
    echo "$s 정상
  else
    echo "$s 이상"
done
`, sy1=R`#!/bin/bash
for s in nginx orderapp; do
  if systemctl is-active -q "$s"; then
    echo "$s 정상"
  else
    echo "$s 이상"
  fi
done
`;
const xx0=R`#!/bin/bash
base=/app/order
sub=log
dir="$base/$sub"
n=$(ls "$dir"/*.gz 2>/dev/null | wc -l)
echo "압축 로그 §{n}개"
`, xx1=xx0.replace("sub=log","sub=logs");
const ty0=R`#!/bin/bash
total=0
for n in "$@"; do
  total=$((total+n))
done
echo "합계: $totl"
`, ty1=ty0.replace("#!/bin/bash\n","#!/bin/bash\nset -u\n").replace("$totl","$total");
const lt0=R`#!/bin/bash
latest() {
  echo "찾는 폴더: $1"
  ls "$1" | sort | tail -1
}
v=$(latest "§{1:-/app/order/releases}")
echo "최신: $v"
`, lt1=lt0.replace('echo "찾는 폴더: $1"','echo "찾는 폴더: $1" >&2');
const rg0=R`#!/bin/bash
# 지역별 주문 건수
file=/app/order/data/orders-202612.csv
for r in 서울 부산 대구; do
  n=$(grep -c ",$r " "$file" || true)
  echo "$r §{n}건"
done
`, rg1=R`#!/bin/bash
# 지역별 주문 건수
file=/app/order/data/orders-202612.csv
set -x
for r in 서울 부산 대구; do
  n=$(grep -c ",$r," "$file" || true)
  echo "$r §{n}건"
done
set +x
`;
const regionOk=(w,out)=>{ const L=w.txt("/app/order/data/orders-202612.csv").split("\n"); return ["서울","부산","대구"].every(r=>out.includes(r+" "+L.filter(l=>l.split(",")[2]===r).length+"건\n")); };
const bc0=R`#!/bin/bash
# 설정 파일(.conf)을 백업 폴더에 복사해요
set -euo pipefail
src=§{1:?원본 폴더}
dst=§{2:?백업 폴더}
mkdir $dst
count=0
for f in "$src/*.conf"; do
  cp "$f" "$dst/"
  ((count++))
done
echo "백업 §{count}개"
`, bc1=bc0.replace("mkdir $dst",'mkdir -p "$dst"').replace('in "$src/*.conf"','in "$src"/*.conf').replace("((count++))","count=$((count+1))");

/* ───── 9. 배포 스크립트 ───── */
const HEAD=R`#!/bin/bash
# 배포: deploy.sh 버전
set -euo pipefail
APP=§{APP:-/app/order}
BACKUP=§{BACKUP:-$HOME/backup}
RESTART=§{RESTART:-sudo systemctl restart orderapp}
CHECK=§{CHECK:-curl -fsS localhost:8080/health}
log() { echo "$(date '+%F %T') $*" >&2; }
`;
const S1=R`
ver=§{1:-}
[[ -n $ver ]] || { echo "사용법: §{0##*/} 버전" >&2; exit 2; }
[[ -d $APP/releases/$ver ]] || { echo "그런 버전이 없어요: $ver" >&2; exit 2; }
`, S2=R`
old=$(readlink "$APP/current")
mkdir -p "$BACKUP"
tar -czf "$BACKUP/conf-$(date +%Y%m%d-%H%M%S).tar.gz" -C "$APP" conf
log "설정을 백업했어요. 지금 버전은 $old"
`, S3=R`
ln -sfn "releases/$ver" "$APP/current"
log "current 를 $ver 로 바꿨어요"
`, HF=R`
healthy() {
  local i
  for i in 1 2 3 4 5; do
    $CHECK > /dev/null 2>&1 && return 0
    sleep 1
  done
  return 1
}
`, S4=HF+R`$RESTART
if healthy; then
  log "배포 성공: $ver"
else
  log "상태 확인 실패"
  exit 1
fi
`, S5=S4.replace(R`  log "상태 확인 실패"
`,R`  log "상태 확인 실패, $old 로 되돌려요"
  ln -sfn "$old" "$APP/current"
  $RESTART
`);
const todo=t=>"\n# 할 일: "+t+"\n";
const D0=HEAD+todo("버전을 안 주거나 없는 버전이면 2로 끝내요");
const D1=HEAD+S1+todo("지금 버전을 old 에 담고, conf 폴더를 BACKUP 에 묶어 둬요");
const D2=HEAD+S1+S2+todo("current 링크를 releases/버전 으로 바꿔요");
const D3=HEAD+S1+S2+S3+HF+"# 할 일: 재시작하고, healthy 가 성공이면 0, 실패면 1로 끝내요\n";
const D4=HEAD+S1+S2+S3+S4;
const DF=HEAD+S1+S2+S3+S5;
// 가짜 배포 폴더에서 돌려 봐요
const SB=(w,env,ver)=>G(w,"rm -rf /tmp/g9; mkdir -p /tmp/g9/app/releases/1.0.0 /tmp/g9/app/releases/1.0.1 /tmp/g9/app/conf; echo a=1 > /tmp/g9/app/conf/order.conf; ln -s releases/1.0.0 /tmp/g9/app/current; APP=/tmp/g9/app BACKUP=/tmp/g9/backup "+env+" bash ~/bin/deploy.sh "+ver);
const link=w=>G(w,"readlink /tmp/g9/app/current").out.trim();
const backed=w=>/conf\/order\.conf/.test(G(w,'for f in /tmp/g9/backup/*.tar.gz; do tar -tzf "$f"; done').out);
const OK="RESTART='echo 재시작함' CHECK=true", NG="RESTART='echo 재시작함' CHECK=false";
const cur=w=>w.to("/app/order/current");

// 일반 글자열에 적은 §{ 도 바꿔요
const fix=v=>typeof v==="string"?v.replace(/§\{/g,"$"+"{"):Array.isArray(v)?v.map(fix):v;
const les=o=>{ for(const s of o.steps){ for(const k of ["h","b","hint","r","sol"]) s[k]=fix(s[k]); s.t=s.t.map(([x,f])=>[fix(x),f]); } return SW.lesson(o); };

return [
les({ id:"bquote", title:"변수와 따옴표", sub:"스크립트 사고는 따옴표 하나에서 시작돼요. 빈칸 든 이름에도 안 깨지게 만들어요.",
  goals:[["빈칸 든 파일 이름을 안전하게 다뤄요",0],["작은따옴표와 큰따옴표를 구별해요",1],["\"$@\" 로 인자를 그대로 넘겨요",2],["기본값과 필수값을 정해요",4]], key:R`따옴표 quote $@ $* §{v:-} §{v:?} 빈칸 변수 for`,
  setup:w=>{ w.put("/home/dev/report",null); w.put("/home/dev/report/1월 매출.txt","a\nb\nc\n"); w.put("/home/dev/report/2월 매출.txt","a\nb\nc\nd\ne\n"); },
  steps:[
  { n:"빈칸 이름", h:"빈칸이 든 이름에서 깨지는 스크립트", pre:w=>put(w,"count.sh",count0),
    b:R`<p><code>~/bin/count.sh</code>는 파일의 줄 수를 알려 줘요. 그런데 거래처에서 온 파일은 이름에 빈칸이 있어요.</p>`+P(count0)+R`<p>{{bash ~/bin/count.sh "report/1월 매출.txt"}} 를 먼저 돌려 보세요. 따옴표 없이 쓴 <code>$f</code>는 빈칸에서 두 낱말로 쪼개져요. 그래서 <b>변수는 큰따옴표로 감싸요</b>. {{vi ~/bin/count.sh}} 로 고쳐요.</p>`,
    t:[["고치기 전이든 후든 빈칸 든 파일로 돌려 봐요",w=>w.ran(/count\.sh\s+.*매출/,{any:1})],["빈칸 든 파일의 줄 수가 제대로 나오게 고쳐요",w=>changed(w,"count.sh",count0)&&/1월 매출\.txt: 3줄/.test(G(w,'bash ~/bin/count.sh "report/1월 매출.txt"').out)]], hint:"$1 과 $f 가 나오는 곳을 \"$f\" 처럼 감싸요. < 뒤에도요.", sol:['bash ~/bin/count.sh "report/1월 매출.txt"',W("count.sh",count1),'bash ~/bin/count.sh "report/1월 매출.txt"'],
    r:"<code>ambiguous redirect</code>라는 말이 나오면 <code>&lt;</code>나 <code>&gt;</code> 뒤의 변수에 따옴표가 빠진 경우가 많아요." },
  { n:"두 따옴표", h:"작은따옴표와 큰따옴표", b:R`<p><code>'...'</code> 안은 적은 글자 그대로예요. <code>"..."</code> 안에서는 <code>$변수</code>와 <code>$(명령)</code>이 바뀌어요. 두 가지는 붙여 쓸 수 있어요.</p><p>{{msg="a    b"}} 를 치고 {{echo $msg}} 와 {{echo "$msg"}} 를 견줘 보세요. 따옴표가 없으면 빈칸에서 쪼갠 뒤 한 칸씩 붙여 보여 줘요. 변수를 만들 때 <code>=</code> 양옆에는 빈칸을 두지 않아요.</p>`,
    t:[["빈칸 네 개가 그대로 나오게 msg 를 출력해요",w=>w.saw(/^a    b$/m)],["work/q.txt 에 <code>$HOME 은 /home/dev</code> 한 줄을 만들어요. 앞의 $HOME 은 글자 그대로예요",w=>w.txt("/home/dev/work/q.txt")==="$HOME 은 /home/dev\n"]], hint:"'$HOME' 은 글자 그대로, \"$HOME\" 은 값이에요. 둘을 붙여 echo 해서 > work/q.txt", sol:['msg="a    b"','echo "$msg"',"echo '$HOME'\" 은 $HOME\" > work/q.txt"],
    r:"awk나 sed에 넘기는 프로그램은 작은따옴표로 감싸요. 셸이 <code>$1</code>을 먼저 바꿔 버리지 않게요." },
  { n:"인자 넘기기", h:"\"$@\" 는 받은 그대로", pre:w=>put(w,"args.sh",args0),
    b:R`<p><code>$#</code>는 인자 개수, <code>$1</code>은 첫 번째 인자예요. 전부를 뜻하는 것은 쓰는 모양에 따라 달라요.</p><ul><li><code>$*</code> 와 <code>$@</code> 따옴표가 없으면 둘 다 빈칸에서 쪼개져요</li><li><code>"$*"</code> 모두를 <b>한 덩어리</b>로 붙여요</li><li><code>"$@"</code> 인자를 <b>하나하나 그대로</b> 넘겨요</li></ul>`+P(args0),
    t:[["빈칸 든 인자를 넣어 args.sh 를 돌려요",w=>w.ran(/args\.sh\s+.*["'\\]/,{any:1})],["인자가 몇 개든 하나씩 그대로 보이게 고쳐요",w=>changed(w,"args.sh",args0)&&G(w,'bash ~/bin/args.sh "a b" "*" c').out==="개수: 3\n파일: a b\n파일: *\n파일: c\n"]], hint:"for 줄의 $* 를 큰따옴표로 감싼 $@ 로 바꿔요.", sol:['bash ~/bin/args.sh "a b" c',W("args.sh",args1),'bash ~/bin/args.sh "a b" c'],
    r:"다른 명령을 감싸는 스크립트를 만들 때는 거의 늘 <code>\"$@\"</code>를 써요." },
  { n:"기본값", h:"비어 있으면 기본값", pre:w=>put(w,"logsize.sh",size0),
    b:R`<p><code>§{v:-값}</code>은 v가 없거나 비었으면 <b>그 값을 대신 써요</b>. v 자체는 안 바뀌어요. <code>§{v:=값}</code>은 v에 넣어 두기까지 해요.</p>`+P(size0)+R`<p>지금은 인자를 안 주면 지금 있는 폴더를 재요. 인자가 없으면 <code>/app/order/logs</code>를 재게 바꿔요. 빈칸 든 폴더도 되어야 해요.</p>`,
    t:[["logsize.sh 를 고쳐요",w=>{ if(!changed(w,"logsize.sh",size0)) return false; if(!/\/app\/order\/logs/.test(G(w,"bash ~/bin/logsize.sh").out)) return false; const r=T(w,'mkdir "a b"; bash ~/bin/logsize.sh "a b"'); return r.code===0&&/a b/.test(r.out); }],["인자 없이 돌려서 로그 폴더 크기를 봐요",w=>w.ran(/logsize\.sh\s*$/,{out:/\/app\/order\/logs/})]], hint:"dir= 줄에 :- 를 넣고, du 에 넘길 때 따옴표로 감싸요.", sol:[W("logsize.sh",size1),"bash ~/bin/logsize.sh"],
    r:"<code>:</code>을 빼고 <code>§{v-값}</code>으로 쓰면 ‘아예 없을 때’만 기본값이에요. 빈 글자는 그대로 둬요." },
  { n:"필수값", h:"비어 있으면 멈추게", pre:w=>put(w,"clean.sh",clean0),
    b:R`<p>1장에서 본 사고예요. 아래 스크립트에서 <code>DIR</code>이 비어 있으면 <code>/*.tmp</code>를 지워요.</p>`+P(clean0)+R`<p><code>§{DIR:?할 말}</code>은 DIR이 없거나 비었으면 <b>할 말을 보여 주고 스크립트를 끝내요</b>. 지우는 명령에는 꼭 걸어 둬요.</p><p>값은 {{DIR=work bash ~/bin/clean.sh}} 처럼 명령 앞에 붙여 넘겨요. 그 명령에만 적용돼요.</p>`,
    t:[["DIR 없이는 멈추고, 있으면 그 안의 .tmp 만 지우게 고쳐요",w=>{ if(!changed(w,"clean.sh",clean0)) return false; if(G(w,"bash ~/bin/clean.sh").code===0) return false; const r=T(w,'mkdir "a b"; touch "a b/x y.tmp" "a b/keep.txt"; DIR="/tmp/g9/a b" bash ~/bin/clean.sh >/dev/null; ls "a b"'); return r.out==="keep.txt\n"; }],["DIR 없이 돌려서 멈추는 것을 확인해요",w=>w.ran(/clean\.sh/,{any:1,err:/DIR/})]], hint:"rm 줄을 \"§{DIR:?...}\"/*.tmp 모양으로. 별표는 따옴표 밖에 둬야 펼쳐져요.", sol:[W("clean.sh",clean1),"bash ~/bin/clean.sh"],
    r:"<code>rm</code>을 넣기 전에 <code>echo rm ...</code>으로 바꿔 한 번 돌려 보면 무엇이 지워지는지 미리 볼 수 있어요." },
  { n:"파일 돌기", h:"ls 말고 * 로 돌아요", pre:w=>{ put(w,"bak.sh",bak0); w.put("/home/dev/work/conf",null); w.put("/home/dev/work/conf/web server.conf","port=80\n"); w.put("/home/dev/work/conf/db.conf","port=5432\n"); w.put("/home/dev/work/conf/memo.txt","메모\n"); },
    b:R`<p><code>for f in $(ls 폴더)</code>는 빈칸에서 이름이 쪼개져요. <code>for f in "$dir"/*.conf</code>처럼 <b>와일드카드를 바로</b> 쓰면 이름이 통째로 와요. 따옴표는 <code>$dir</code>까지만 감싸요.</p>`+P(bak0)+R`<p>맞는 파일이 하나도 없으면 <code>*.conf</code>라는 글자가 그대로 와요. 그래서 안에서 <code>[[ -e $f ]] || continue</code>로 건너뛰어요. <code>.conf</code> 파일만 복사하게 고쳐 보세요. 시험해 볼 폴더는 <code>~/work/conf</code>예요.</p>`,
    t:[["빈칸 든 이름도, .conf 만, 빈 폴더에서도 잘 되게 고쳐요",w=>{ if(!changed(w,"bak.sh",bak0)) return false; const r=T(w,'mkdir d e; touch "d/a b.conf" d/c.conf d/m.txt; bash ~/bin/bak.sh d; ls d | wc -l; [[ -f "d/a b.conf.bak" && -f d/c.conf.bak ]] && echo yes'); const e=T(w,"mkdir e; bash ~/bin/bak.sh e"); return /^\s*5\nyes\n$/.test(r.out)&&e.out===""; }],["work/conf 에 돌려서 백업 파일을 만들어요",w=>w.has("/home/dev/work/conf/web server.conf.bak")&&w.has("/home/dev/work/conf/db.conf.bak")]], hint:"for f in \"$dir\"/*.conf; do [[ -e $f ]] || continue; cp \"$f\" \"$f.bak\"; done", sol:[W("bak.sh",bak1),"bash ~/bin/bak.sh work/conf"],
    r:"파일이 아주 많거나 하위 폴더까지 볼 때는 <code>find ... -print0</code>과 <code>xargs -0</code>을 써요. 5장에서 다뤄요." }] }),

les({ id:"bexit", title:"종료 코드와 set -euo pipefail", sub:"실패를 모르고 지나가는 스크립트가 제일 위험해요.",
  goals:[["$? 로 성공과 실패를 읽어요",0],["실패하면 0이 아닌 코드로 끝내요",1],["set -euo pipefail 을 써요",2],["set -e 가 안 먹는 곳을 알아요",5]], key:"exit status $? set -e -u pipefail 종료 코드 errexit",
  steps:[
  { n:"종료 코드", h:"모든 명령은 숫자를 남겨요", b:R`<p>명령이 끝나면 <b>종료 코드</b>가 남아요. 0은 성공, 그 밖은 실패예요. 바로 다음에 <code>echo $?</code>로 봐요.</p><p>{{grep -q ERROR /app/order/logs/app.log; echo $?}}</p><p><code>-q</code>는 아무것도 안 보여 주고 결과 코드만 남겨요. 없는 폴더를 <code>ls</code> 해 보고 코드도 확인해 보세요. 없는 명령을 치면 또 다른 숫자가 나와요.</p>`,
    t:[["grep -q 로 ERROR 가 있는지 보고 코드를 확인해요",w=>w.saw(/^0$/m,{line:/grep.*\$\?/})||w.recs.some((r,i,a)=>/^\s*echo\s+\$\?/.test(r.line)&&/^0$/m.test(r.out)&&/\bgrep\b/.test(a[i-1]?.line||""))],["없는 경로를 ls 하고 코드를 확인해요",w=>w.saw(/^2$/m,{line:/\$\?/})||w.recs.some((r,i,a)=>/^\s*echo\s+\$\?/.test(r.line)&&/^2$/m.test(r.out)&&/\bls\b/.test(a[i-1]?.line||""))],["없는 명령(예: abcd)의 종료 코드를 answer 로 답해요",w=>w.is("127")]], hint:"abcd 를 치고 바로 echo $? 를 쳐요.", sol:["grep -q ERROR /app/order/logs/app.log; echo $?","ls /no/such; echo $?","abcd; echo $?","answer 127"],
    r:"126은 실행 권한이 없을 때, 127은 명령을 못 찾을 때, 130은 Ctrl+C로 멈췄을 때예요." },
  { n:"성공과 실패", h:"내 스크립트도 코드를 남겨야 해요", pre:w=>put(w,"health.sh",hl0),
    b:R`<p>이 점검 스크립트는 앱이 죽어도 OK라고 해요.</p>`+P(hl0)+R`<p><code>if 명령; then ... else ... fi</code>는 명령의 종료 코드로 갈라져요. 성공하면 <code>OK</code>, 실패하면 <code>FAIL</code>을 출력하고 <code>exit 1</code>로 끝내게 고쳐요. 첫 번째 인자로 다른 주소를 줄 수 있게 둬요.</p><p><code>curl -f</code>는 응답이 400 이상이면 실패로 끝나요.</p>`,
    t:[["실패하면 FAIL 과 코드 1이 나오게 고쳐요",w=>{ if(!changed(w,"health.sh",hl0)) return false; const a=G(w,"bash ~/bin/health.sh"), b=G(w,"bash ~/bin/health.sh http://localhost:9999/health"); return a.code===0&&/^OK$/m.test(a.out)&&b.code===1&&/FAIL/.test(b.out)&&!/^OK$/m.test(b.out); }],["없는 포트 9999 로 돌려서 FAIL 을 확인해요",w=>w.ran(/health\.sh\s+\S*9999/,{any:1,out:/FAIL/})]], hint:"if curl -fsS \"$url\" > /dev/null; then echo OK; else echo FAIL; exit 1; fi", sol:[W("health.sh",hl1),"bash ~/bin/health.sh","bash ~/bin/health.sh http://localhost:9999/health"],
    r:"모니터링 도구와 cron은 화면 글자보다 종료 코드를 봐요." },
  { n:"set -e", h:"실패하면 거기서 멈춰요", pre:w=>{ put(w,"clean2.sh",cl0); w.put("/home/dev/work/try",null); w.put("/home/dev/work/try/a.tmp","x\n"); },
    b:R`<p>배시는 명령이 실패해도 <b>다음 줄을 계속 실행해요</b>. 아래에서 <code>cd</code>가 실패하면 엉뚱한 폴더의 파일을 지워요.</p>`+P(cl0)+R`<p>스크립트 첫머리에 이 한 줄을 적는 습관을 들여요.</p><ul><li><code>set -e</code> 실패하면 바로 끝내요</li><li><code>-u</code> 없는 변수를 쓰면 끝내요</li><li><code>-o pipefail</code> 파이프 중간의 실패도 실패로 봐요</li></ul><p>먼저 {{cd ~/work/try}} 로 가서 {{bash ~/bin/clean2.sh /no/such}} 를 돌려 보세요. 연습용 파일 <code>a.tmp</code>가 사라져요.</p>`,
    t:[["work/try 에서 없는 폴더를 주고 돌려 봐요",w=>w.ran(/clean2\.sh\s+\S+/,{any:1,err:/No such file/})],["cd 가 실패하면 아무것도 안 지우게 고쳐요",w=>{ if(!changed(w,"clean2.sh",cl0)) return false; const a=T(w,"mkdir here there; touch here/x.tmp there/y.tmp; cd here; bash ~/bin/clean2.sh /no/such; echo rc=$?; ls"); if(!/x\.tmp/.test(a.out)||/rc=0/.test(a.out)) return false; const b=T(w,"mkdir there; touch there/y.tmp; bash ~/bin/clean2.sh there >/dev/null; echo rc=$?; ls there"); return b.out==="rc=0\n"; }]], hint:"shebang 다음 줄에 set -euo pipefail 을 넣어요.", sol:["cd ~/work/try","bash ~/bin/clean2.sh /no/such",W("clean2.sh",cl1),"cd"],
    r:"<code>cd \"$dir\" || exit 1</code>처럼 중요한 줄에는 직접 적어 두는 것도 좋아요." },
  { n:"pipefail", h:"파이프는 맨 끝만 봐요", pre:w=>put(w,"lines.sh",ln0),
    b:R`<p>파이프의 종료 코드는 원래 <b>마지막 명령의 것</b>이에요. 그래서 앞에서 실패해도 성공으로 보여요.</p>`+P(ln0)+R`<p>{{bash ~/bin/lines.sh nofile.gz; echo $?}} 를 돌려 보세요. 파일이 없는데 ‘줄 수: 0’이 나와요. 보고서라면 큰일이에요.</p>`,
    t:[["없는 파일로 돌려서 잘못된 결과를 봐요",w=>w.ran(/lines\.sh\s+\S+/,{any:1,err:/No such file/})],["없는 파일이면 줄 수를 안 보여 주고 실패하게 고쳐요",w=>{ if(!changed(w,"lines.sh",ln0)) return false; const a=G(w,"bash ~/bin/lines.sh nofile.gz"), b=G(w,"bash ~/bin/lines.sh /app/order/logs/app.log-20270110.gz"); return a.code!==0&&!/줄 수:/.test(a.out)&&b.code===0&&/줄 수: \d{2,}/.test(b.out); }]], hint:"set -eu 에 pipefail 을 더해요. set -euo pipefail", sol:["bash ~/bin/lines.sh nofile.gz; echo $?",W("lines.sh",ln1)],
    r:"각 명령의 코드는 <code>§{PIPESTATUS[@]}</code> 배열에 남아요. 파이프 바로 다음 줄에서만 볼 수 있어요." },
  { n:"뜻밖의 종료", h:"실패가 아닌데 멈출 때", pre:w=>{ put(w,"errs.sh",er0); w.put("/home/dev/work/logs",null); w.put("/home/dev/work/logs/a.log","INFO ok\nERROR db\nERROR db\n"); w.put("/home/dev/work/logs/b.log","INFO ok\n"); },
    b:R`<p><code>set -e</code>를 걸면 ‘틀린 것은 없는데’ 멈추는 곳이 있어요.</p><ul><li><code>grep</code>은 찾은 줄이 0개면 코드가 1이에요</li><li><code>((n++))</code>는 계산 전 값이 0이면 코드가 1이에요</li></ul>`+P(er0)+R`<p>{{bash ~/bin/errs.sh work/logs/a.log work/logs/b.log}} 를 돌려 보면 중간에 끊겨요. ‘실패해도 괜찮다’는 곳에는 <code>|| true</code>를 붙이고, 더하기는 <code>n=$((n+1))</code>로 써요.</p>`,
    t:[["ERROR 가 없는 파일이 있어도 끝까지 세게 고쳐요",w=>{ if(!changed(w,"errs.sh",er0)) return false; const r=T(w,'printf "ERROR\\nERROR\\n" > a; echo ok > b; echo ERROR > "c d"; bash ~/bin/errs.sh a b "c d"'); return r.code===0&&r.out==="a: 2\nb: 0\nc d: 1\n파일 3개\n"; }],["두 로그 파일에 돌려서 마지막 줄까지 봐요",w=>w.ran(/errs\.sh\s.*a\.log/,{out:/파일 2개/})]], hint:"고칠 곳이 두 군데예요. grep 줄과 ((files++)) 줄.", sol:[W("errs.sh",er1),"bash ~/bin/errs.sh work/logs/a.log work/logs/b.log"],
    r:"<code>local x=$(명령)</code>이나 <code>export x=$(명령)</code>은 명령이 실패해도 성공으로 보여요. 선언과 대입을 두 줄로 나눠요." },
  { n:"if 속에서는", h:"조건으로 부르면 -e 가 꺼져요", pre:w=>{ put(w,"copy.sh",cp0); w.put("/home/dev/work/src.txt","data\n"); },
    b:R`<p>가장 많이 속는 곳이에요. <code>if</code>, <code>while</code>의 조건, <code>!</code> 뒤, <code>&amp;&amp;</code>나 <code>||</code>의 앞쪽에서는 <code>set -e</code>가 일하지 않아요. <b>거기서 부른 함수 안까지</b> 꺼져요.</p>`+P(cp0)+R`<p>{{bash ~/bin/copy.sh none.txt work/out.txt}} 를 돌려 보세요. 복사에 실패했는데 ‘성공’이 나와요. 함수 안의 중요한 명령에는 <code>|| return 1</code>을 직접 적어요.</p>`,
    t:[["없는 파일을 복사해서 거짓 성공을 봐요",w=>w.ran(/copy\.sh\s+\S+/,{any:1,err:/No such file/})],["복사가 실패하면 ‘실패’가 나오게 고쳐요",w=>{ if(!changed(w,"copy.sh",cp0)) return false; const a=T(w,"bash ~/bin/copy.sh none out"), b=T(w,"echo x > in; bash ~/bin/copy.sh in out"); return a.code!==0&&/실패/.test(a.out)&&!/성공|복사 완료/.test(a.out)&&b.code===0&&/성공/.test(b.out); }]], hint:"copy 함수 안의 cp 줄 끝에 || return 1", sol:["bash ~/bin/copy.sh none.txt work/out.txt",W("copy.sh",cp1)],
    r:"<code>함수 || echo 실패</code>처럼 불러도 진짜 배시에서는 똑같이 꺼져요." }] }),

les({ id:"bcond", title:"조건과 반복", sub:"if, [[ ]], case, for, while 을 현업 모양으로 써요.",
  goals:[["파일이 있는지 검사해요",0],["글자 비교와 숫자 비교를 구별해요",1],["case 로 명령을 나눠요",3],["파일을 한 줄씩 안전하게 읽어요",4]], key:"if test [[ ]] case for while read elif 조건 반복",
  steps:[
  { n:"파일 검사", h:"있나, 파일인가, 폴더인가", pre:w=>put(w,"what.sh",wh0),
    b:R`<p>배시에서는 조건을 <code>[[ ]]</code> 안에 적어요. 안쪽 앞뒤에 <b>빈칸이 꼭 있어야</b> 해요. 이 안에서는 변수를 따옴표로 안 감싸도 쪼개지지 않아요.</p><ul><li><code>-f</code> 보통 파일, <code>-d</code> 폴더, <code>-e</code> 뭐든 있음</li><li><code>-s</code> 크기가 0보다 큼, <code>-r -w -x</code> 권한</li><li><code>-z</code> 빈 글자, <code>-n</code> 안 빈 글자</li></ul>`+P(wh0),
    t:[["파일, 폴더, 없음을 가려서 출력하게 채워요",w=>{ if(!changed(w,"what.sh",wh0)) return false; const r=T(w,'echo > "a b"; mkdir "d d"; bash ~/bin/what.sh "a b"; bash ~/bin/what.sh "d d"; bash ~/bin/what.sh zz'); return r.out==="파일\n폴더\n없음\n"; }],["/app/order/current 를 넣어 돌려 봐요",w=>w.ran(/what\.sh\s+\S*current/,{out:/폴더/})]], hint:"if [[ -f $p ]]; then ... elif [[ -d $p ]]; then ... else ... fi", sol:[W("what.sh",wh1),"bash ~/bin/what.sh /app/order/current"],
    r:"<code>[ ]</code>는 옛 방식이라 따옴표를 빼먹으면 깨져요. 배시 스크립트라면 <code>[[ ]]</code>가 안전해요." },
  { n:"숫자 비교", h:"3이 10보다 크다고요?", pre:w=>put(w,"disk.sh",dk0),
    b:R`<p><code>[[ ]]</code> 안의 <code>&gt;</code>는 <b>글자 순서</b> 비교예요. 글자로는 "3"이 "10"보다 뒤예요. 숫자는 <code>(( a &gt;= b ))</code>나 <code>[[ a -ge b ]]</code>로 견줘요.</p>`+P(dk0)+R`<p><code>(( ))</code>에는 순수한 숫자만 넣을 수 있어요. <code>§{use%\%}</code>는 끝의 <code>%</code> 글자를 떼어 내요.</p>`,
    t:[["기준을 10 으로 주고 돌려 봐요",w=>w.ran(/disk\.sh\s+10/,{any:1})],["숫자로 견주게 고쳐요",w=>{ if(!changed(w,"disk.sh",dk0)) return false; return /^정상/.test(G(w,"bash ~/bin/disk.sh 10").out)&&/^경고/.test(G(w,"bash ~/bin/disk.sh 2").out)&&/^정상/.test(G(w,"bash ~/bin/disk.sh").out); }]], hint:"use 에서 % 를 먼저 떼고 (( use >= limit )) 로 비교해요.", sol:["bash ~/bin/disk.sh 10",W("disk.sh",dk1),"bash ~/bin/disk.sh 10"],
    r:"알림 스크립트가 90%에서도 조용했다면 글자 비교를 먼저 의심해요." },
  { n:"패턴", h:"*.gz 와 =~ 정규식", pre:w=>put(w,"kind.sh",kd0),
    b:R`<p><code>[[ $f == *.gz ]]</code>는 와일드카드 비교예요. 패턴에 따옴표를 씌우면 글자 그대로가 돼요. <code>=~</code>는 정규식이에요. 괄호로 잡은 부분은 <code>§{BASH_REMATCH[1]}</code>, <code>[2]</code>에 들어가요.</p>`+P(kd0)+R`<p><code>날짜 ??</code>는 <code>날짜 2027-01-10</code> 모양으로 바꿔요. 다른 <code>.gz</code>는 <code>압축: 이름</code>, <code>.log</code>는 <code>로그: 이름</code>이에요.</p>`,
    t:[["네 가지를 모두 맞게 가르게 완성해요",w=>{ if(!changed(w,"kind.sh",kd0)) return false; return G(w,'bash ~/bin/kind.sh app.log-20261231.gz "a b.gz" x.log y.txt').out==="날짜 2026-12-31\n압축: a b.gz\n로그: x.log\n기타: y.txt\n"; }],["/app/order/logs 안의 파일 이름들로 돌려 봐요",w=>w.ran(/kind\.sh/,{out:/날짜 2027-01-10/})]], hint:"cd /app/order/logs 한 뒤 bash ~/bin/kind.sh * 로 돌리면 돼요.", sol:[W("kind.sh",kd1),"cd /app/order/logs","bash ~/bin/kind.sh *","cd"],
    r:"정규식은 따옴표 없이 적어요. 따옴표를 씌우면 글자 그대로 찾아요." },
  { n:"case", h:"명령별로 갈라요", pre:w=>put(w,"svc.sh",sv0),
    b:R`<p>한 값을 여러 모양과 견줄 때는 <code>case</code>가 읽기 좋아요. <code>a|b)</code>는 둘 중 하나, <code>*)</code>는 나머지 전부예요. 가지마다 <code>;;</code>로 끝내요.</p>`+P(sv0)+R`<p>두 가지를 더해요. <code>start</code>나 <code>stop</code>은 안내 글을 보여 주고 <b>코드 3</b>으로 끝내요. 그 밖의 값이나 값이 없으면 <code>사용법</code> 안내를 에러 쪽(<code>&gt;&amp;2</code>)으로 보내고 <b>코드 2</b>로 끝내요. 서비스를 실제로 멈추지는 않아요.</p>`,
    t:[["start|stop 과 나머지 가지를 더해요",w=>{ if(!changed(w,"svc.sh",sv0)) return false; const a=G(w,"bash ~/bin/svc.sh status"), b=G(w,"bash ~/bin/svc.sh stop"), c=G(w,"bash ~/bin/svc.sh zz"), d=G(w,"bash ~/bin/svc.sh"); return a.code===0&&/^active/.test(a.out)&&b.code===3&&c.code===2&&/사용법/.test(c.out)&&d.code===2&&/사용법/.test(d.out); }],["status 로 돌려 봐요",w=>w.ran(/svc\.sh\s+status/,{out:/active/})]], hint:"start|stop) echo ... ; exit 3 ;; 와 *) echo 사용법 >&2 ; exit 2 ;;", sol:[W("svc.sh",sv1),"bash ~/bin/svc.sh status"],
    r:"사용법 안내를 <code>&gt;&amp;2</code>로 보내면 결과를 파일로 받는 사람에게 섞이지 않아요." },
  { n:"한 줄씩", h:"while read 로 목록 읽기", pre:w=>{ put(w,"list.sh",rd0); w.put("/home/dev/work/list.txt","# 운영 서버\nweb01\nweb02\n\n# DB\ndb01"); },
    b:R`<p>목록 파일은 <code>while read</code>로 읽어요. 그런데 이 파일에는 설명 줄과 빈 줄이 있고, <b>마지막 줄 끝에 줄바꿈이 없어요</b>. {{bash ~/bin/list.sh work/list.txt}} 를 돌려 보세요.</p>`+P(rd0)+R`<ul><li><code>IFS= read -r</code> 앞뒤 빈칸과 <code>\</code> 를 그대로 읽어요</li><li><code>|| [[ -n $h ]]</code> 줄바꿈 없는 마지막 줄도 처리해요</li><li><code>[[ -z $h || $h == \#* ]] &amp;&amp; continue</code> 빈 줄과 설명 줄을 건너뛰어요</li></ul>`,
    t:[["서버 이름 세 개만 나오게 고쳐요",w=>{ if(!changed(w,"list.sh",rd0)) return false; return T(w,'printf "# x\\nweb01\\nweb02\\n\\n# y\\ndb01" > l; bash ~/bin/list.sh l').out==="서버: web01\n서버: web02\n서버: db01\n"; }],["work/list.txt 로 돌려서 db01 까지 나오는지 봐요",w=>w.ran(/list\.sh\s.*list\.txt/,{out:/서버: db01/})]], hint:"while 조건과 반복문 첫 줄, 두 곳을 고쳐요.", sol:[W("list.sh",rd1),"bash ~/bin/list.sh work/list.txt"],
    r:"윈도우에서 만든 목록은 줄 끝에 <code>\\r</code>이 붙어 있을 수 있어요. 이름이 맞는데 접속이 안 되면 확인해요." },
  { n:"파이프의 함정", h:"세었는데 0건이에요", pre:w=>put(w,"5xx.sh",fx0),
    b:R`<p>파이프의 오른쪽은 <b>따로 생긴 셸</b>에서 돌아요. 거기서 바꾼 변수는 반복이 끝나면 사라져요.</p>`+P(fx0)+R`<p>{{bash ~/bin/5xx.sh /var/log/nginx/access.log}} 는 늘 0건이에요. 파이프 대신 <code>done &lt; "$1"</code>로 넘기면 같은 셸에서 돌아요. 명령의 출력을 넘길 때는 <code>done &lt; &lt;(명령)</code>을 써요.</p>`,
    t:[["0건으로 나오는 것을 확인해요",w=>w.ran(/5xx\.sh\s.*access\.log/,{out:/5xx: /})],["개수가 제대로 나오게 고쳐요",w=>{ if(!changed(w,"5xx.sh",fx0)) return false; return T(w,'printf "a - - [x y] \\"GET / H\\" %s 1\\n" 200 500 504 404 > l; bash ~/bin/5xx.sh l').out==="5xx: 2건\n"; }]], hint:"맨 앞의 cat \"$1\" | 을 지우고 done 뒤에 < \"$1\" 을 붙여요.", sol:["bash ~/bin/5xx.sh /var/log/nginx/access.log",W("5xx.sh",fx1),"bash ~/bin/5xx.sh /var/log/nginx/access.log"],
    r:"큰 로그를 배시 반복문으로 세면 느려요. 실제로는 awk 한 줄이 훨씬 빨라요." }] }),

les({ id:"bexpand", title:"배열과 매개변수 확장", sub:"외부 명령 없이 이름을 자르고 바꾸고, 여러 값을 배열에 담아요.",
  goals:[["확장으로 경로와 확장자를 잘라요",0],["배열에 파일 목록을 담아요",2],["mapfile 로 파일을 읽어 담아요",3],["연관 배열로 개수를 세요",4]], key:R`배열 array §{#} §{%} mapfile declare -A 연관 배열 치환 자르기`,
  steps:[
  { n:"자르기", h:"# 은 앞을, % 는 뒤를 잘라요", pre:w=>put(w,"ren.sh",rn0),
    b:R`<ul><li><code>§{f##*/}</code> 마지막 <code>/</code>까지 잘라 파일 이름만</li><li><code>§{f%/*}</code> 폴더 부분만</li><li><code>§{f%.*}</code> 마지막 확장자 하나 떼기, <code>%%</code>는 가장 길게</li><li><code>§{f##*.}</code> 확장자만</li></ul><p>{{f=/app/order/logs/app.log-20270110.gz}} 를 치고 {{echo §{f##*/} }} 처럼 바꿔 가며 보세요. 그다음 아래 스크립트가 <code>a.log</code>를 <code>a-20270111.log</code>로 바꾸게 해요.</p>`+P(rn0),
    t:[["f 에서 파일 이름만 뽑아 출력해요",w=>w.saw(/^app\.log-20270110\.gz$/m,{line:/\{f##/})],["§{f%%.*} 의 결과를 answer 로 답해요",w=>w.is("/app/order/logs/app")],["ren.sh 를 고쳐요",w=>{ if(!changed(w,"ren.sh",rn0)) return false; return T(w,'mkdir d; touch "d/a b.log" d/c.log; bash ~/bin/ren.sh d; [[ -f "d/a b-20270111.log" && -f d/c-20270111.log ]] && ls d | wc -l').out.trim()==="2"; }]], hint:"new=\"§{f%.log}-20270111.log\"", sol:["f=/app/order/logs/app.log-20270110.gz","echo §{f##*/}".replace("§","$"),"answer /app/order/logs/app",W("ren.sh",rn1)],
    r:"이름을 한꺼번에 바꾸기 전에는 <code>mv</code> 앞에 <code>echo</code>를 붙여 한 번 돌려 봐요." },
  { n:"바꾸기", h:"글자를 바꾸고 대소문자도", pre:w=>put(w,"slug.sh",sl0),
    b:R`<ul><li><code>§{v/a/b}</code> 처음 하나만 바꿔요</li><li><code>§{v//a/b}</code> 전부 바꿔요</li><li><code>§{v,,}</code> 모두 소문자, <code>§{v^^}</code> 모두 대문자</li><li><code>§{#v}</code> 글자 수, <code>§{v:0:4}</code> 앞 네 글자</li></ul><p><code>Sales Report.CSV</code>를 <code>sales_report.csv</code>로 바꿔 보여 주게 해요.</p>`+P(sl0),
    t:[["소문자로, 빈칸은 _ 로 바꾸게 고쳐요",w=>changed(w,"slug.sh",sl0)&&G(w,'bash ~/bin/slug.sh "Sales Report JAN.CSV"').out==="sales_report_jan.csv\n"],["빈칸 든 이름을 넣어 돌려 봐요",w=>w.ran(/slug\.sh\s+["']/,{out:/_/})]], hint:"name=§{name,,} 다음에 echo \"§{name// /_}\"", sol:[W("slug.sh",sl1),'bash ~/bin/slug.sh "Sales Report JAN.CSV"'],
    r:"<code>sed</code>나 <code>tr</code>을 부르지 않아서 반복문 안에서 훨씬 빨라요." },
  { n:"배열", h:"여러 값을 한 변수에", pre:w=>put(w,"gzlist.sh",gz0),
    b:R`<p>괄호로 만들면 <b>배열</b>이에요.</p><ul><li><code>a=(x "y z")</code> 두 칸짜리 배열</li><li><code>§{a[0]}</code> 첫 칸, <code>§{a[-1]}</code> 마지막 칸</li><li><code>§{#a[@]}</code> 칸 수</li><li><code>"§{a[@]}"</code> 모든 칸을 하나하나 그대로</li><li><code>a+=(w)</code> 끝에 더하기</li></ul><p>와일드카드도 그대로 담겨요. 압축 로그의 개수와 처음, 마지막 파일 이름(폴더 없이)을 보여 주게 해요.</p>`+P(gz0),
    t:[["배열로 개수, 처음, 마지막을 보여 주게 채워요",w=>{ if(!changed(w,"gzlist.sh",gz0)) return false; if(G(w,"bash ~/bin/gzlist.sh").out!=="개수: 6\n처음: app.log-20270105.gz\n마지막: app.log-20270110.gz\n") return false; return T(w,'mkdir d; touch "d/a b.gz"; bash ~/bin/gzlist.sh d').out==="개수: 1\n처음: a b.gz\n마지막: a b.gz\n"; }],["인자 없이 돌려 봐요",w=>w.ran(/gzlist\.sh\s*$/,{out:/개수: 6/})]], hint:"files=(\"$dir\"/*.gz) 로 담아요. 이름만 뽑는 것은 §{files[0]##*/}", sol:[W("gzlist.sh",gz1),"bash ~/bin/gzlist.sh"],
    r:"명령의 옵션도 배열에 담아 두면 좋아요. <code>opts=(-a --delete)</code> 다음에 <code>rsync \"§{opts[@]}\" ...</code>처럼 써요." },
  { n:"mapfile", h:"파일 전체를 배열로", pre:w=>{ put(w,"number.sh",nb0); w.put("/home/dev/work/todo9.txt","백업 확인\n디스크 확인\n인수인계 읽기\n"); },
    b:R`<p><code>mapfile -t 이름 &lt; 파일</code>은 줄 하나를 배열 한 칸에 담아요. <code>-t</code>는 줄 끝의 줄바꿈을 떼요. 명령의 출력을 담을 때는 <code>mapfile -t L &lt; &lt;(명령)</code>을 써요.</p><p><code>"§{!L[@]}"</code>는 칸 번호들(0부터)이에요.</p>`+P(nb0),
    t:[["번호를 붙여 보여 주게 만들어요",w=>{ if(!changed(w,"number.sh",nb0)) return false; return T(w,'printf "web  01\\n* \\n" > f; bash ~/bin/number.sh f').out==="총 2줄\n1) web  01\n2) * \n"; }],["work/todo9.txt 에 돌려 봐요",w=>w.ran(/number\.sh\s.*todo9/,{out:/총 3줄[\s\S]*3\) /})]], hint:"for i in \"§{!L[@]}\"; do echo \"$((i+1))) §{L[$i]}\"; done", sol:[W("number.sh",nb1),"bash ~/bin/number.sh work/todo9.txt"],
    r:"<code>mapfile</code>은 배시 4 이상에 있어요. 아주 오래된 서버나 <code>sh</code>에서는 안 돼요." },
  { n:"연관 배열", h:"이름으로 찾는 배열", pre:w=>put(w,"codes.sh",st0),
    b:R`<p><code>declare -A cnt</code>로 만들면 번호 대신 <b>글자를 열쇠</b>로 써요. <code>"§{!cnt[@]}"</code>는 열쇠들이에요. 순서는 정해져 있지 않아서 <code>sort</code>로 정렬해요.</p>`+P(st0)+R`<p>처음 보는 열쇠는 비어 있으니 <code>§{cnt[$code]:-0}</code>처럼 0을 기본값으로 둬요.</p>`,
    t:[["상태 코드별 개수가 나오게 채워요",w=>changed(w,"codes.sh",st0)&&T(w,'printf "a - - [x y] \\"GET / H\\" %s 1\\n" 200 500 200 404 > l; bash ~/bin/codes.sh l').out==="200 2\n404 1\n500 1\n"],["nginx 접속 기록으로 돌려 봐요",w=>w.ran(/codes\.sh/,{out:/^504 \d+/m})],["504 가 몇 건인지 answer 로 답해요",w=>w.is("4",/^4\s*(건)?$/)]], hint:"cnt[$code]=$(( §{cnt[$code]:-0} + 1 ))", sol:[W("codes.sh",st1),"bash ~/bin/codes.sh","answer 4"],
    r:"<code>declare -A</code>를 빼먹으면 열쇠가 모두 0번 칸이 돼서 숫자가 하나로 뭉쳐요." },
  { n:"섞어 쓰기", h:"날짜별 로그 줄 수 보고서", pre:w=>put(w,"daily.sh",rp0),
    b:R`<p>배운 확장을 섞어요. <code>/app/order/logs/app.log-20270110.gz</code>에서 <code>20270110</code>만 뽑고, <code>2027-01-10</code> 모양으로 끊어 보여 줘요.</p>`+P(rp0)+R`<p>자리에서 잘라 내는 것은 <code>§{d:시작:길이}</code>예요. 시작은 0부터 세요.</p>`,
    t:[["날짜와 줄 수가 나오게 완성해요",w=>{ if(!changed(w,"daily.sh",rp0)) return false; return T(w,'mkdir d; printf "a\\nb\\nc\\n" > d/app.log-20261231; gzip d/app.log-20261231; bash ~/bin/daily.sh d').out==="2026-12-31 3줄\n"; }],["실제 로그에 돌려 봐요",w=>w.ran(/daily\.sh/,{out:/2027-01-10 \d+줄/})]], hint:"d=§{f##*-} 로 앞을 자르고 d=§{d%.gz} 로 뒤를 떼요.", sol:[W("daily.sh",rp1),"bash ~/bin/daily.sh"],
    r:"이런 보고서는 cron에 걸어 두면 아침마다 파일로 받아 볼 수 있어요." }] }),

les({ id:"bfunc", title:"함수와 옵션 받기", sub:"함수, local, getopts 로 남이 써도 되는 스크립트를 만들어요.",
  goals:[["함수를 만들어 써요",0],["local 로 변수를 가둬요",2],["사용법과 종료 코드를 갖춰요",3],["getopts 로 옵션을 받아요",4]], key:"function 함수 local return getopts OPTARG OPTIND usage shift 사용법",
  steps:[
  { n:"log 함수", h:"되풀이되는 것은 함수로", pre:w=>put(w,"hello.sh",lg0),
    b:R`<p>함수는 <code>이름() { ... }</code>로 만들고, 명령처럼 <code>이름 인자</code>로 불러요. 안에서 <code>$1</code>, <code>$@</code>는 <b>함수가 받은 인자</b>예요. <code>shift</code>는 첫 인자를 버리고 당겨요.</p>`+P(lg0)+R`<p>출력이 <code>2027-01-11 09:05:00 [INFO] 시작해요</code> 모양이 되게 <code>log</code>를 만들어요. 시각은 <code>date '+%F %T'</code>로 구해요.</p>`,
    t:[["log 함수를 만들어요",w=>{ if(!changed(w,"hello.sh",lg0)) return false; const r=G(w,"bash ~/bin/hello.sh"); return r.code===0&&/^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d \[INFO\] 시작해요$/m.test(r.out)&&/^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d \[WARN\] 디스크 확인 필요$/m.test(r.out); }],["돌려서 두 줄을 확인해요",w=>w.ran(/hello\.sh/,{out:/\[WARN\]/})]], hint:"local level=$1; shift; echo \"$(date '+%F %T') [$level] $*\"", sol:[W("hello.sh",lg1),"bash ~/bin/hello.sh"],
    r:"함수는 부르기 <b>전에</b> 적어야 해요. 그래서 스크립트 위쪽에 모아 둬요." },
  { n:"return", h:"함수의 성공과 실패", pre:w=>put(w,"up.sh",up0),
    b:R`<p>함수의 종료 코드는 <b>마지막 명령의 코드</b>예요. <code>return 1</code>로 직접 정할 수도 있어요. 그래서 함수를 <code>if</code> 조건에 바로 쓸 수 있어요.</p><p><code>return</code>은 숫자(0~255)만 돌려줘요. 글자를 돌려주려면 <code>echo</code>하고 <code>$(함수)</code>로 받아요.</p>`+P(up0),
    t:[["is_up 함수를 채워요",w=>changed(w,"up.sh",up0)&&G(w,"bash ~/bin/up.sh nginx nosuch").out==="nginx: OK\nnosuch: DOWN\n"],["nginx 와 orderapp 을 넣어 돌려요",w=>w.ran(/up\.sh\s.*(nginx.*orderapp|orderapp.*nginx)/,{out:/orderapp: OK/})]], hint:"systemctl is-active -q \"$1\" 한 줄이면 돼요. 그 코드가 함수의 코드가 돼요.", sol:[W("up.sh",up1),"bash ~/bin/up.sh nginx orderapp"],
    r:"<code>exit</code>는 함수만이 아니라 스크립트 전체를 끝내요. 함수에서 나올 때는 <code>return</code>이에요." },
  { n:"local", h:"함수가 바깥 변수를 덮어써요", pre:w=>put(w,"dirs.sh",lc0),
    b:R`<p>배시 변수는 따로 말하지 않으면 <b>모두 함께 써요</b>. 함수 안에서 바꾸면 바깥 값도 바뀌어요. <code>local 이름</code>으로 만들면 그 함수 안에서만 살아요.</p>`+P(lc0)+R`<p>{{bash ~/bin/dirs.sh /app/order/conf /app/order/logs}} 를 돌려 보면 본 폴더 수가 이상해요.</p>`,
    t:[["두 폴더를 주고 이상한 숫자를 봐요",w=>w.ran(/dirs\.sh\s+\S+\s+\S+/,{out:/폴더 \d+개를/})],["함수 안 변수를 local 로 가둬요",w=>changed(w,"dirs.sh",lc0)&&/폴더 2개를/.test(T(w,"mkdir a b; touch a/1 a/2 a/3 b/1 b/2; bash ~/bin/dirs.sh a b").out)&&/\blocal\b[^\n]*total/.test(w.txt(BIN+"dirs.sh"))]], hint:"함수 첫 줄을 local total=0 f 로 바꿔요.", sol:["bash ~/bin/dirs.sh /app/order/conf /app/order/logs",W("dirs.sh",lc1)],
    r:"함수 안의 변수는 일단 모두 <code>local</code>이라고 생각하면 편해요. 반복 변수도 잊지 마세요." },
  { n:"사용법", h:"잘못 부르면 알려 줘요", pre:w=>put(w,"two.sh",us0),
    b:R`<p>남이 쓸 스크립트는 인자가 틀리면 <b>사용법을 보여 주고 끝나야</b> 해요. 흔한 약속은 이래요.</p><ul><li><code>-h</code>면 사용법을 보여 주고 코드 0</li><li>인자가 틀리면 사용법을 <code>&gt;&amp;2</code>로 보내고 코드 2</li></ul><p><code>§{0##*/}</code>는 스크립트 파일 이름이에요.</p>`+P(us0),
    t:[["usage 함수와 인자 검사를 더해요",w=>{ if(!changed(w,"two.sh",us0)) return false; const a=G(w,"bash ~/bin/two.sh"), b=G(w,"bash ~/bin/two.sh x"), h=G(w,"bash ~/bin/two.sh -h"), c=G(w,'bash ~/bin/two.sh "a b" c'); return a.code===2&&/사용법/.test(a.out)&&b.code===2&&h.code===0&&/사용법/.test(h.out)&&c.code===0&&c.out==="원본=a b 대상=c\n"; }],["인자 없이 돌려 봐요",w=>w.ran(/two\.sh\s*$/,{any:1,out:/^$/,err:/사용법/})]], hint:"if [[ §{1:-} == -h ]]; then usage; exit 0; fi 다음에 if (( $# != 2 )); then usage >&2; exit 2; fi", sol:[W("two.sh",us1),"bash ~/bin/two.sh"],
    r:"스크립트 첫 주석에 ‘무엇을 하는지, 어떻게 부르는지’를 적어 두면 석 달 뒤의 내가 고마워해요." },
  { n:"getopts", h:"-n 3 같은 옵션 받기", pre:w=>{ put(w,"errtail.sh",te0); w.put("/home/dev/work/app9.log","INFO a\nERROR b\nWARN c\nERROR d\nWARN e\n"); },
    b:R`<p><code>getopts 'n:v' opt</code>는 옵션을 하나씩 꺼내요. 글자 뒤의 <code>:</code>은 값이 있다는 뜻이고, 그 값은 <code>$OPTARG</code>에 들어가요. 다 읽은 뒤 <code>shift $((OPTIND-1))</code>을 하면 파일 이름 같은 나머지만 남아요.</p>`+P(te0)+R`<p>찾을 낱말을 바꾸는 <code>-p</code> 옵션을 더해요.</p>`,
    t:[["-p 낱말 옵션을 더해요",w=>{ if(!changed(w,"errtail.sh",te0)) return false; const a=T(w,'printf "ERROR 1\\nWARN 2\\nWARN 3\\nERROR 4\\n" > "a b"; bash ~/bin/errtail.sh -p WARN -n 1 "a b"; bash ~/bin/errtail.sh "a b"'); return a.out==="WARN 3\nERROR 1\nERROR 4\n"&&G(w,"bash ~/bin/errtail.sh -x work/app9.log").code===2; }],["work/app9.log 에서 WARN 한 줄만 뽑아요",w=>w.ran(/errtail\.sh\s.*app9/,{out:/^WARN e\n?$/})]], hint:"getopts 'n:p:' 로 바꾸고 case 에 p) pat=$OPTARG ;; 를 넣어요.", sol:[W("errtail.sh",te1),"bash ~/bin/errtail.sh -p WARN -n 1 work/app9.log"],
    r:"<code>getopts</code>는 <code>--lines</code> 같은 긴 옵션은 못 받아요. 긴 옵션은 <code>case</code>와 <code>shift</code>로 직접 처리해요." },
  { n:"전체 모양", h:"main \"$@\" 와 여러 파일", pre:w=>put(w,"sizes.sh",sz0),
    b:R`<p>긴 스크립트는 함수들을 먼저 적고 맨 끝에서 <code>main "$@"</code>를 부르는 모양이 읽기 좋아요.</p>`+P(sz0)+R`<p>지금은 첫 파일만 봐요. 이렇게 바꿔요.</p><ul><li>받은 파일을 <b>모두</b> 봐요</li><li>없는 파일은 에러 쪽에 알리고 <b>다음 파일로</b> 넘어가요</li><li>하나라도 없었으면 마지막에 코드 1</li></ul>`,
    t:[["여러 파일을 받게 고쳐요",w=>{ if(!changed(w,"sizes.sh",sz0)) return false; const pre='printf "1\\n2\\n" > "a b"; echo 1 > c; '; const o=T(w,pre+'bash ~/bin/sizes.sh "a b" zz c 2>/dev/null; echo rc=$?'), e=T(w,pre+'bash ~/bin/sizes.sh "a b" zz c >/dev/null'), k=T(w,pre+'bash ~/bin/sizes.sh "a b" c'); return o.out==="a b 2줄\nc 1줄\nrc=1\n"&&/zz/.test(e.out)&&k.code===0; }],["있는 파일과 없는 파일을 섞어 돌려요",w=>w.ran(/sizes\.sh\s+\S+\s+\S+/,{any:1,out:/줄/,err:/./})]], hint:"for f in \"$@\" 로 바꾸고, [[ ! -f $f ]] 면 echo >&2, bad=1, continue. 끝에 return $bad", sol:[W("sizes.sh",sz1),"bash ~/bin/sizes.sh /etc/hosts none /etc/os-release"],
    r:"중간 하나가 실패해도 나머지를 계속할지, 바로 멈출지는 일에 따라 정해요. 정한 것을 주석으로 남겨요." }] }),

les({ id:"btrap", title:"뒷정리와 겹침 막기", sub:"trap, mktemp, flock, 로그 함수로 밤에 혼자 돌아도 되는 스크립트를 만들어요.",
  goals:[["mktemp 와 trap 으로 임시 파일을 치워요",0],["trap 을 하나로 합쳐요",1],["로그를 남기고 결과와 섞지 않아요",2],["flock 으로 겹쳐 도는 것을 막아요",3]], key:"trap EXIT ERR INT mktemp flock 로그 tee stderr LINENO cron",
  steps:[
  { n:"임시 파일", h:"중간에 죽어도 치우게", pre:w=>{ put(w,"report.sh",tm0); w.put("/home/dev/work/quiet.log","INFO ok\n"); },
    b:R`<p>고정된 이름의 임시 파일은 두 사람이 함께 돌리면 섞여요. <code>mktemp</code>는 <b>겹치지 않는 이름</b>의 파일을 만들고 이름을 알려 줘요.</p><p><code>trap '명령' EXIT</code>은 스크립트가 <b>어떻게 끝나든</b> 그 명령을 실행해요.</p>`+P(tm0)+R`<p>{{bash ~/bin/report.sh work/quiet.log}} 는 ERROR가 없어서 <code>grep</code>에서 끝나요. 그래서 <code>rm</code>까지 못 가요.</p>`,
    t:[["ERROR 없는 로그로 돌려서 남은 파일을 봐요",w=>w.has("/tmp/report.tmp")],["mktemp 와 trap 으로 고쳐요",w=>{ const s=w.txt(BIN+"report.sh"); if(!changed(w,"report.sh",tm0)||!/mktemp/.test(s)||!/^\s*trap\b.*EXIT/m.test(s)) return false; const a=T(w,"mkdir t; echo ok > q; TMPDIR=/tmp/g9/t bash ~/bin/report.sh q; ls -A t"), b=T(w,'mkdir t; printf "ERROR\\nERROR\\n" > e; TMPDIR=/tmp/g9/t bash ~/bin/report.sh e; ls -A t'); return a.out===""&&b.out==="ERROR 2건\n"; }]], hint:"tmp=$(mktemp) 다음 줄에 trap 'rm -f \"$tmp\"' EXIT. 맨 끝 rm 은 지워도 돼요.", sol:["bash ~/bin/report.sh work/quiet.log",W("report.sh",tm1)],
    r:"<code>trap</code>은 임시 파일을 만든 <b>바로 다음 줄</b>에 적어요. 그 사이에 죽을 틈을 줄여요." },
  { n:"trap 하나", h:"두 번 적으면 뒤의 것만 남아요", pre:w=>put(w,"tidy.sh",tw0),
    b:R`<p>같은 신호에 <code>trap</code>을 다시 걸면 <b>앞의 것이 지워져요</b>. 할 일이 여러 개면 함수 하나에 모아요.</p>`+P(tw0)+R`<p>{{bash ~/bin/tidy.sh}} 를 돌리고 {{ls -d /tmp/tmp.*}} 로 보면 폴더가 남아 있어요.</p><p>함수 첫 줄에서 <code>rc=$?</code>로 받아 두면 <b>끝날 때의 종료 코드</b>를 알 수 있어요. 끝 글이 <code>끝났어요 (종료 코드 0)</code>처럼 나오게 고쳐요.</p>`,
    t:[["돌린 뒤 /tmp 에 남은 폴더를 확인해요",w=>w.ran(/\bls\b.*\/tmp/,{out:/tmp\./})],["치우고, 종료 코드까지 알려 주게 고쳐요",w=>{ if(!changed(w,"tidy.sh",tw0)) return false; const a=T(w,"mkdir t; TMPDIR=/tmp/g9/t bash ~/bin/tidy.sh; ls -A t"), b=T(w,"mkdir t; TMPDIR=/tmp/g9/t bash ~/bin/tidy.sh 3"); return /종료 코드 0\)\n$/.test(a.out)&&b.code===3&&/종료 코드 3/.test(b.out); }]], hint:"cleanup() { local rc=$?; rm -rf \"$tmp\"; echo \"끝났어요 (종료 코드 $rc)\"; } 그리고 trap cleanup EXIT", sol:["bash ~/bin/tidy.sh","ls -d /tmp/tmp.*",W("tidy.sh",tw1),"bash ~/bin/tidy.sh"],
    r:"<code>EXIT</code> 안에서 <code>rc=$?</code>는 꼭 <b>첫 줄</b>에 적어요. 다른 명령을 먼저 쓰면 값이 덮여요." },
  { n:"로그 함수", h:"기록은 결과와 다른 길로", pre:w=>put(w,"gather.sh",gt0),
    b:R`<p>스크립트의 <b>결과</b>는 표준 출력, <b>진행 기록</b>은 표준 에러(<code>&gt;&amp;2</code>)로 보내요. 그래야 <code>&gt; 파일</code>로 결과만 받을 수 있어요. <code>tee -a</code>는 파일에 이어 쓰면서 그대로 흘려보내요.</p>`+P(gt0)+R`<p><code>log</code>가 시각을 붙여 <code>$LOG</code> 파일에도 남기고, 화면 글은 에러 쪽으로 가게 고쳐요.</p>`,
    t:[["log 함수를 고쳐요",w=>{ if(!changed(w,"gather.sh",gt0)) return false; const a=T(w,'echo ERROR > f; LOG=/tmp/g9/l bash ~/bin/gather.sh f 2>/dev/null'), b=G(w,"cat /tmp/g9/l"); return a.out==="1\n"&&/^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d 모으기 시작$/m.test(b.out)&&/모으기 끝$/m.test(b.out); }],["결과만 work/count.txt 에 받아요",w=>/^\d+\n$/.test(w.txt("/home/dev/work/count.txt"))&&/모으기 끝/.test(w.txt("/home/dev/work/gather.log"))]], hint:"printf '%s %s\\n' \"$(date '+%F %T')\" \"$*\" | tee -a \"$LOG\" >&2. 받을 때는 > work/count.txt", sol:[W("gather.sh",gt1),"bash ~/bin/gather.sh > work/count.txt"],
    r:"cron으로 돌릴 때는 <code>&gt;&gt; 파일 2&gt;&amp;1</code>로 둘 다 남기는 일이 많아요." },
  { n:"flock", h:"같은 작업이 겹치지 않게", pre:w=>{ put(w,"job.sh",job); put(w,"run-job.sh",rj0); },
    b:R`<p>5분마다 도는 작업이 6분 걸리면 두 개가 겹쳐요. <code>flock -n 잠금파일 명령</code>은 잠금을 잡고 명령을 실행해요. 이미 잡혀 있으면 <code>-n</code> 때문에 기다리지 않고 바로 실패해요. 명령이 끝나면 잠금이 풀려요.</p><p>{{flock -n /tmp/order.lock sleep 600 &}} 로 잠금을 잡아 두고 {{flock -n /tmp/order.lock echo 실행; echo $?}} 를 쳐 보세요.</p><p>그다음 <code>~/bin/run-job.sh</code>를 이 모양(<code>flock -n 잠금파일 명령</code>)으로 고쳐요. 잠금파일은 <code>/tmp/job.lock</code>, 겹치면 ‘이미 돌고 있어요’를 알리고 코드 1이에요.</p>`+P(rj0),
    t:[["잠긴 상태에서 실패하는 것을 봐요",w=>w.ran(/flock.*order\.lock.*echo/,{any:1,out:/^1$/m})],["run-job.sh 에 잠금을 걸어요",w=>{ if(!changed(w,"run-job.sh",rj0)) return false; const a=G(w,"bash ~/bin/run-job.sh"), b=G(w,"flock -n /tmp/job.lock bash ~/bin/run-job.sh"); return a.code===0&&/작업 완료/.test(a.out)&&b.code!==0&&/이미/.test(b.out)&&!/작업 시작/.test(b.out); }]], hint:"flock -n /tmp/job.lock bash ~/bin/job.sh || { echo \"이미 돌고 있어요\" >&2; exit 1; }", sol:["flock -n /tmp/order.lock sleep 600 &","flock -n /tmp/order.lock echo 실행; echo $?",W("run-job.sh",rj1),"bash ~/bin/run-job.sh"],
    r:"스크립트 안에서 <code>exec 9&gt;/tmp/x.lock</code> 다음 <code>flock -n 9 || exit 1</code>로 쓰는 모양도 많이 봐요. 그 셸이 끝나면 잠금이 풀려요." },
  { n:"ERR trap", h:"어느 줄에서 죽었는지", pre:w=>put(w,"step.sh",sp0),
    b:R`<p><code>set -e</code>로 끝나면 어디서 멈췄는지 안 보일 때가 있어요. <code>trap '명령' ERR</code>은 <b>명령이 실패한 순간</b> 실행돼요. 그 안의 <code>$LINENO</code>는 실패한 줄 번호예요.</p>`+P(sp0)+R`<p>순서는 ERR가 먼저, EXIT이 나중이에요. 작은따옴표로 감싸야 <code>$LINENO</code>가 실패한 때에 바뀌어요. 줄 번호를 알리는 <code>trap</code>을 넣고, <code>nl -ba ~/bin/step.sh</code>로 번호를 견줘 보세요.</p>`,
    t:[["실패한 줄 번호를 알려 주게 고쳐요",w=>{ if(!changed(w,"step.sh",sp0)) return false; const r=G(w,"bash ~/bin/step.sh 2>&1"); return r.code!==0&&new RegExp("(^|\\D)"+lsLine(w)+"(\\D|$)","m").test(r.out.split("\n").filter(l=>!/^\d\)|No such/.test(l)).join("\n")); }],["실패한 줄 번호를 answer 로 답해요",w=>/trap.*ERR/.test(w.txt(BIN+"step.sh"))&&w.is(String(lsLine(w)),new RegExp("^"+lsLine(w)+"\\s*(번|번째|줄)?$"))]], hint:"set 줄 아래에 trap 'echo \"$LINENO 번째 줄에서 실패\" >&2' ERR", sol:[W("step.sh",sp1),"bash ~/bin/step.sh","answer 8"],
    r:"ERR trap을 함수 안까지 걸려면 <code>set -E</code>를 더해요. <code>if</code>나 <code>||</code> 앞에서 실패한 것은 ERR도 부르지 않아요." },
  { n:"Ctrl+C", h:"중간에 끊어도 깨끗하게", pre:w=>put(w,"wait.sh",wt0),
    b:R`<p>긴 작업은 누군가 <kbd>Ctrl+C</kbd>로 끊을 수 있어요. 배시에서는 <code>EXIT</code> trap 하나만 걸어 두면 이때도 실행돼요.</p>`+P(wt0)+R`<p>{{bash ~/bin/wait.sh}} 를 돌리고 <kbd>Ctrl+C</kbd>로 끊으면 폴더가 남아요. 고친 뒤 다시 끊어 보세요.</p>`,
    t:[["끊어도 임시 폴더가 지워지게 고치고 확인해요",w=>/trap/.test(w.txt(BIN+"wait.sh"))&&w.recs.some(r=>{ const m=r.out.match(/작업 폴더: (\S+)/); return /wait\.sh/.test(r.line)&&r.code===130&&!!m&&!w.has(m[1]); })]], hint:"mktemp 바로 다음에 trap 'rm -rf \"$tmp\"' EXIT 를 적고, 돌린 뒤 Ctrl+C 를 눌러요.", sol:[W("wait.sh",wt1),"bash ~/bin/wait.sh ⌨ ^C"],
    r:"<code>kill -9</code>로 죽이면 trap은 실행되지 않아요. 그래서 끝낼 때는 보통 <code>kill</code>(TERM)부터 써요." }] }),

les({ id:"bloop", title:"여러 서버에 한 번에", sub:"ssh 를 반복문에 넣을 때의 함정과 병렬 실행을 배워요.",
  goals:[["ssh 로 다른 서버의 명령을 실행해요",0],["while read 와 ssh 의 함정을 피해요",2],["실패한 서버를 가려내요",3],["동시에 돌리고 결과를 모아요",4]], key:"ssh -n while read 병렬 wait $! BatchMode ConnectTimeout 여러 서버",
  setup:ssh9,
  steps:[
  { n:"원격 명령", h:"ssh 뒤에 명령을 붙여요", b:R`<p><code>ssh 서버 '명령'</code>은 접속해서 명령 하나만 실행하고 돌아와요. 이 레슨에서는 web01에서 web02, db01로 열쇠 접속이 되게 해 두었어요.</p><p>따옴표가 중요해요. <code>"..."</code> 안의 <code>$( )</code>는 <b>보내기 전에 내 서버에서</b> 바뀌고, <code>'...'</code>는 <b>받은 서버에서</b> 바뀌어요.</p><p>{{ssh web02 "echo $(hostname)"}} 와 {{ssh web02 'echo $(hostname)'}} 를 견줘 보세요.</p>`,
    t:[["큰따옴표로 보내면 어느 서버 이름이 나오는지 봐요",w=>w.saw(/^web01$/m,{line:/ssh\s.*".*hostname/})],["작은따옴표로 보내 web02 가 나오게 해요",w=>w.saw(/^web02$/m,{line:/ssh\s.*'.*hostname/})]], hint:"설명의 두 명령을 차례로 눌러요.", sol:['ssh web02 "echo $(hostname)"',"ssh web02 'echo $(hostname)'"],
    r:"원격에서 지우거나 재시작하는 명령은 보내기 전에 <code>echo</code>로 무슨 글자가 가는지 확인해요." },
  { n:"for 로 돌기", h:"서버마다 같은 일을", pre:w=>put(w,"all.sh",al0),
    b:R`<p>서버 이름을 인자로 받아 하나씩 확인해요. 원격 명령의 결과는 내 화면으로 와서 <code>|</code>로 이어 쓸 수 있어요. <code>ssh</code>의 <code>-n</code>은 다음 단계에서 왜 필요한지 봐요.</p>`+P(al0),
    t:[["서버마다 / 디스크 한 줄이 나오게 채워요",w=>{ if(!changed(w,"all.sh",al0)) return false; const r=G(w,"bash ~/bin/all.sh web02 db01"); return /^== web02\n\/dev\S+\s.*\s\/\n== db01\n\/dev\S+\s.*\s\/\n$/.test(r.out); }],["web02 와 db01 에 돌려 봐요",w=>w.ran(/all\.sh\s.*web02.*db01/,{out:/== db01/})]], hint:"ssh -n \"$h\" df -P / | tail -1", sol:[W("all.sh",al1),"bash ~/bin/all.sh web02 db01"],
    r:"서버에 따라 마운트 구성이 달라요. 없는 경로를 물으면 그 서버만 에러가 나요." },
  { n:"ssh -n", h:"서버 하나만 돌고 끝나요", pre:w=>put(w,"each.sh",wr0),
    b:R`<p>목록 파일을 읽으며 ssh를 돌리면 <b>첫 서버만 하고 끝나요</b>. ssh가 표준 입력을 읽어서 <b>남은 목록을 삼키기</b> 때문이에요.</p>`+P(wr0)+R`<p>{{bash ~/bin/each.sh work/hosts.txt}} 로 확인하고 고쳐요. <code>ssh -n</code>은 입력을 읽지 않게 해요. <code>&lt; /dev/null</code>을 붙여도 같아요.</p>`,
    t:[["서버 하나만 나오는 것을 봐요",w=>w.ran(/each\.sh\s.*hosts/,{out:/web02/})],["목록의 모든 서버가 나오게 고쳐요",w=>changed(w,"each.sh",wr0)&&T(w,'printf "web02\\ndb01\\nweb02\\n" > h; bash ~/bin/each.sh h').out==="web02\ndb01\nweb02\n"]], hint:"ssh 뒤에 -n 을 넣어요.", sol:["bash ~/bin/each.sh work/hosts.txt",W("each.sh",wr1),"bash ~/bin/each.sh work/hosts.txt"],
    r:"에러가 하나도 안 나는 함정이라 더 위험해요. ‘10대에 돌렸다’고 믿었는데 1대만 했을 수 있어요. 처리한 대수를 세어 보여 주면 좋아요." },
  { n:"실패 처리", h:"안 되는 서버가 있어도 끝까지", pre:w=>{ put(w,"check.sh",fl0); w.put("/home/dev/work/hosts-all.txt","web02\nweb09\ndb01\n"); },
    b:R`<p>자동으로 도는 스크립트에서 ssh가 비밀번호를 묻고 서 있으면 곤란해요.</p><ul><li><code>-o BatchMode=yes</code> 묻지 않고 바로 실패</li><li><code>-o ConnectTimeout=3</code> 3초 안에 안 되면 포기</li><li>접속 실패는 종료 코드 255, 원격 명령 실패는 그 명령의 코드</li></ul>`+P(fl0)+R`<p>목록 <code>work/hosts-all.txt</code>에는 없는 서버 web09가 있어요. 서버마다 <code>web02 OK</code>나 <code>web09 실패</code>를 남기고, 하나라도 실패하면 코드 1로 끝나게 해요.</p>`,
    t:[["실패한 서버를 건너뛰고 끝까지 돌게 고쳐요",w=>{ if(!changed(w,"check.sh",fl0)) return false; const a=T(w,'printf "web02\\nweb09\\ndb01\\n" > h; bash ~/bin/check.sh h 2>/dev/null; echo rc=$?'), b=T(w,'printf "web02\\ndb01\\n" > h; bash ~/bin/check.sh h'); return a.out==="web02 OK\nweb09 실패\ndb01 OK\nrc=1\n"&&b.code===0; }],["hosts-all.txt 에 돌려 봐요",w=>w.ran(/check\.sh\s.*hosts-all/,{any:1,out:/db01 OK/})]], hint:"if ssh -n ... \"$h\" true; then echo \"$h OK\"; else echo \"$h 실패\"; fail=1; fi 그리고 마지막에 exit $fail", sol:[W("check.sh",fl1),"bash ~/bin/check.sh work/hosts-all.txt"],
    r:"처음 접속하는 서버는 BatchMode에서 바로 실패해요. 미리 한 번 접속해 지문을 확인해 두어요. 지문 확인을 끄는 설정은 쓰지 않는 게 좋아요." },
  { n:"병렬", h:"동시에 보내고 기다려요", pre:w=>put(w,"par.sh",pa0),
    b:R`<p>서버가 많으면 하나씩은 오래 걸려요. 명령 끝의 <code>&amp;</code>는 <b>뒤에서 돌리기</b>예요. 바로 뒤의 <code>$!</code>는 그 작업 번호고, <code>wait 번호</code>는 끝날 때까지 기다린 뒤 <b>그 작업의 종료 코드</b>를 돌려줘요.</p>`+P(pa0)+R`<p>화면에 섞이지 않게 서버마다 파일에 받고, 다 끝난 뒤 순서대로 보여 줘요.</p>`,
    t:[["뒤에서 돌리고 하나씩 wait 하게 고쳐요",w=>{ const s=w.txt(BIN+"par.sh").replace(/#.*$/gm,""); return /[^&>|]&[ \t]*(;|\n|pids)/.test(s)&&/\bwait\b/.test(s)&&/\$!/.test(s); }],["web02 web09 db01 에 돌려서 실패가 1대로 나와야 해요",w=>w.ran(/par\.sh\s.*web09/,{out:/== web02\n[\s\S]*load average[\s\S]*== db01\n[\s\S]*load average[\s\S]*실패 1대/})]], hint:"ssh 줄 끝에 & , 다음 줄에 pids+=($!) . 그 뒤 for p in \"§{pids[@]}\"; do wait \"$p\" || fail=$((fail+1)); done", sol:[W("par.sh",pa1),"bash ~/bin/par.sh web02 web09 db01"],
    r:"수백 대라면 한꺼번에 다 띄우지 말고 <code>xargs -P 10</code>처럼 개수를 정해요. 번호 없이 <code>wait</code>만 쓰면 종료 코드가 0이라 실패를 놓쳐요." },
  { n:"결과 모으기", h:"표 한 장으로 만들어요", pre:w=>put(w,"disk-all.sh",ds0),
    b:R`<p>서버마다 <code>/</code> 디스크 사용률만 뽑아 <code>web02,16%</code> 모양으로 모아요. <code>df -P</code> 둘째 줄의 다섯 번째 칸이에요.</p>`+P(ds0)+R`<p>목록을 읽으며 ssh를 쓰니 앞에서 배운 함정을 잊지 마세요. 결과는 <code>work/disk.csv</code>에 저장해요.</p>`,
    t:[["서버이름,사용률 을 만들게 채워요",w=>changed(w,"disk-all.sh",ds0)&&csvOk(T(w,'printf "web02\\ndb01\\n" > h; bash ~/bin/disk-all.sh h').out)],["work/hosts.txt 의 결과를 work/disk.csv 에 저장해요",w=>csvOk(w.txt("/home/dev/work/disk.csv"))]], hint:"use=$(ssh -n \"$h\" df -P / | awk 'NR==2{print $5}')", sol:[W("disk-all.sh",ds1),"bash ~/bin/disk-all.sh work/hosts.txt > work/disk.csv"],
    r:"작은따옴표 안의 <code>$5</code>는 awk의 다섯 번째 칸이에요. 큰따옴표로 감싸면 셸이 먼저 바꿔 버려요." }] }),

les({ id:"bdebug", title:"버그 찾기", sub:"bash -n, -x, set -u 로 어디가 틀렸는지 눈으로 봐요.",
  goals:[["bash -n 으로 문법을 검사해요",0],["bash -x 로 실행 과정을 봐요",1],["set -u 로 오타를 잡아요",2],["디버그 글을 결과와 나눠요",3]], key:"bash -n -x set -x PS4 디버깅 debug set -u stderr 추적",
  steps:[
  { n:"문법 검사", h:"돌리기 전에 bash -n", pre:w=>put(w,"syn.sh",sy0),
    b:R`<p><code>bash -n 파일</code>은 <b>실행하지 않고</b> 문법만 검사해요. 운영 서버에 올리기 전에 꼭 한 번 돌려요.</p>`+P(sy0)+R`<p>틀린 곳이 두 군데예요. 에러의 줄 번호는 <b>틀린 곳이 아니라 알아챈 곳</b>일 때가 많아요. 따옴표나 <code>fi</code>가 빠지면 파일 끝을 가리켜요.</p>`,
    t:[["bash -n 으로 검사해요",w=>w.ran(/bash\s+-n\s+\S*syn\.sh/,{any:1})],["두 군데를 고쳐 정상으로 돌게 해요",w=>changed(w,"syn.sh",sy0)&&G(w,"bash -n ~/bin/syn.sh").code===0&&G(w,"bash ~/bin/syn.sh").out==="nginx 정상\norderapp 정상\n"]], hint:"따옴표 짝이 맞는지, if 마다 fi 가 있는지 봐요.", sol:["bash -n ~/bin/syn.sh",W("syn.sh",sy1),"bash ~/bin/syn.sh"],
    r:"<code>bash -n</code>은 없는 명령이나 틀린 변수 이름은 못 잡아요. 문법만 봐요." },
  { n:"bash -x", h:"실행되는 줄을 그대로 봐요", pre:w=>put(w,"gzcount.sh",xx0),
    b:R`<p><code>bash -x 파일</code>은 명령을 실행하기 직전에 <b>변수가 바뀐 모습</b>으로 보여 줘요. 줄 앞에 <code>+</code>가 붙어요.</p>`+P(xx0)+R`<p>압축 로그가 분명히 있는데 0개래요. <code>-x</code>로 돌려서 <code>ls</code>가 어디를 보는지 확인해요.</p>`,
    t:[["-x 를 붙여 돌려요",w=>w.ran(/bash\s+-\w*x\w*\s+\S*gzcount\.sh/,{any:1,err:/\+ .*ls/})],["압축 로그 개수가 맞게 나오게 고쳐요",w=>changed(w,"gzcount.sh",xx0)&&G(w,"bash ~/bin/gzcount.sh").out==="압축 로그 6개\n"]], hint:"추적에서 ls 뒤의 경로를 실제 폴더 이름과 견줘요.", sol:["bash -x ~/bin/gzcount.sh",W("gzcount.sh",xx1),"bash ~/bin/gzcount.sh"],
    r:"<code>2&gt;/dev/null</code>로 에러를 버리면 이런 버그가 숨어요. 정말 버려도 되는지 생각해요." },
  { n:"set -u", h:"오타는 빈 글자가 돼요", pre:w=>put(w,"sum.sh",ty0),
    b:R`<p>배시는 없는 변수를 <b>빈 글자로</b> 여기고 그냥 넘어가요. 그래서 오타가 에러 없이 틀린 결과를 만들어요.</p>`+P(ty0)+R`<p>{{bash ~/bin/sum.sh 2 3}} 을 돌려 보고, {{bash -u ~/bin/sum.sh 2 3}} 으로 다시 돌려 봐요. 원인을 고치고 <code>set -u</code>도 넣어 둬요.</p>`,
    t:[["-u 로 돌려 어떤 이름이 없는지 봐요",w=>w.ran(/bash\s+-\w*u\w*\s+\S*sum\.sh/,{any:1,err:/unbound variable/})],["오타를 고치고 set -u 를 넣어요",w=>changed(w,"sum.sh",ty0)&&/^\s*set\s+-\w*u/m.test(w.txt(BIN+"sum.sh"))&&G(w,"bash ~/bin/sum.sh 2 3").out==="합계: 5\n"]], hint:"에러에 나온 이름과 위에서 만든 이름을 한 글자씩 견줘요.", sol:["bash -u ~/bin/sum.sh 2 3",W("sum.sh",ty1),"bash ~/bin/sum.sh 2 3"],
    r:"<code>set -u</code>에서 ‘없어도 되는’ 변수는 <code>§{이름:-}</code>로 적어요." },
  { n:"디버그 글", h:"echo 가 결과에 섞여요", pre:w=>put(w,"latest.sh",lt0),
    b:R`<p>중간값을 보려고 <code>echo</code>를 넣는 건 좋은 방법이에요. 하지만 <code>$(함수)</code>로 받는 곳에서는 <b>그 글까지 값이 돼요</b>.</p>`+P(lt0)+R`<p>{{bash ~/bin/latest.sh}} 의 ‘최신:’ 뒤가 이상해요. 디버그 글은 남기되 에러 쪽으로 보내요.</p>`,
    t:[["결과가 섞인 것을 확인해요",w=>w.ran(/latest\.sh/,{out:/최신: /})],["최신: 뒤에 버전만 나오게 고쳐요",w=>changed(w,"latest.sh",lt0)&&G(w,"bash ~/bin/latest.sh 2>/dev/null").out==="최신: 1.4.2\n"]], hint:"디버그 echo 끝에 >&2 를 붙여요. 지워도 돼요.", sol:["bash ~/bin/latest.sh",W("latest.sh",lt1),"bash ~/bin/latest.sh"],
    r:"<code>§{DEBUG:-}</code>가 있을 때만 찍는 <code>debug()</code> 함수를 만들어 두면 지우지 않아도 돼요." },
  { n:"구간 추적", h:"set -x 로 필요한 곳만", pre:w=>put(w,"region.sh",rg0),
    b:R`<p>긴 스크립트 전체를 <code>-x</code>로 보면 너무 길어요. <code>set -x</code>와 <code>set +x</code>로 <b>의심 가는 구간</b>만 감싸요.</p>`+P(rg0)+R`<p>모든 지역이 0건이에요. 추적에 나온 <code>grep</code>의 패턴을 CSV 한 줄({{head -3 /app/order/data/orders-202612.csv}})과 견줘요.</p><p>추적 줄 앞머리는 <code>PS4</code> 변수로 바꿔요. <code>export PS4='+ §{LINENO}: '</code>를 걸면 줄 번호가 함께 나와요.</p>`,
    t:[["set -x 와 set +x 를 넣고 돌려요",w=>/^\s*set -x\b/m.test(w.txt(BIN+"region.sh"))&&/^\s*set \+x\b/m.test(w.txt(BIN+"region.sh"))&&w.ran(/region\.sh/,{err:/\+ .*grep/})],["지역별 건수가 맞게 고쳐요",w=>changed(w,"region.sh",rg0)&&regionOk(w,G(w,"bash ~/bin/region.sh 2>/dev/null").out)]], hint:"CSV 는 칸 사이가 쉼표예요. grep 패턴의 지역 이름 뒤를 봐요.", sol:[W("region.sh",rg1),"bash ~/bin/region.sh"],
    r:"추적 글에는 비밀번호나 토큰도 그대로 찍히니 남에게 보낼 때 확인해요." },
  { n:"종합", h:"버그 세 개를 잡아요", pre:w=>put(w,"confbak.sh",bc0),
    b:R`<p>동료가 준 백업 스크립트예요. 빈칸 든 폴더 이름에서 깨지고, 두 번째 실행에서 죽고, 개수를 세다가도 멈춰요.</p>`+P(bc0)+R`<p>{{bash ~/bin/confbak.sh /app/order/conf work/confbak}} 로 시작해요. <code>bash -x</code>가 도움이 돼요.</p>`,
    t:[["몇 번을 돌려도, 빈칸 든 폴더에서도 되게 고쳐요",w=>{ if(!changed(w,"confbak.sh",bc0)) return false; const r=T(w,'mkdir "s s"; touch "s s/a b.conf" "s s/c.conf"; bash ~/bin/confbak.sh "s s" "d d"; bash ~/bin/confbak.sh "s s" "d d"; [[ -f "d d/a b.conf" && -f "d d/c.conf" ]] && echo yes'); return r.out==="백업 2개\n백업 2개\nyes\n"; }],["/app/order/conf 를 work/confbak 에 백업해요",w=>w.has("/home/dev/work/confbak/order.conf")&&w.ran(/confbak\.sh\s.*confbak/,{out:/백업 \d+개/})]], hint:"mkdir 옵션, 따옴표 위치(별표는 밖), ((count++)) 세 곳이에요.", sol:[W("confbak.sh",bc1),"bash ~/bin/confbak.sh /app/order/conf work/confbak"],
    r:"스크립트를 만들면 두 번 돌려 봐요. 두 번째에도 괜찮아야 cron에 걸 수 있어요." }] }),

les({ id:"bproject", title:"배포 스크립트 완성하기", sub:"배운 것을 모아 백업, 교체, 확인, 되돌리기를 하는 스크립트를 만들어요.",
  goals:[["인자를 검사해요",0],["바꾸기 전에 백업해요",1],["링크를 바꾸고 상태를 확인해요",3],["실패하면 되돌려요",4]], key:"배포 deploy 백업 tar 심볼릭 링크 ln 롤백 rollback 상태 확인",
  setup:w=>{ w.root("cp -a /app/order/releases/1.4.2 /app/order/releases/1.4.3; echo 1.4.3 > /app/order/releases/1.4.3/VERSION"); },
  steps:[
  { n:"인자 확인", h:"잘못 부르면 아무것도 안 해요", pre:w=>put(w,"deploy.sh",D0),
    b:R`<p>이제 <code>~/bin/deploy.sh 버전</code>을 만들어요. 한 단계에 한 조각씩이고, 앞 조각은 채워 둔 파일로 바꿔 놓아요.</p><p>위쪽 <code>§{APP:-/app/order}</code> 같은 줄은 <b>바깥에서 바꿔 끼울 수 있는 자리</b>예요. 그래서 진짜 서버를 건드리지 않고 연습 폴더에서 시험할 수 있어요.</p>`+P(D0)+R`<p>버전을 안 주면 사용법, 없는 버전(<code>$APP/releases/버전</code> 폴더가 없음)이면 알림을 에러 쪽에 내고 코드 2로 끝내요.</p>`,
    t:[["인자 검사를 넣어요",w=>{ if(!changed(w,"deploy.sh",D0)) return false; const a=SB(w,"",""); if(a.code!==2) return false; const b=SB(w,"","9.9.9"); if(b.code!==2) return false; return SB(w,OK,"1.0.1").code===0; }],["없는 버전 9.9.9 로 돌려 봐요",w=>w.ran(/deploy\.sh\s+9\.9\.9/,{any:1,err:/./})]], hint:"ver=§{1:-} 로 받고 [[ -n $ver ]] || { ...; exit 2; } 와 [[ -d $APP/releases/$ver ]] || { ...; exit 2; }", sol:[W("deploy.sh",HEAD+S1),"bash ~/bin/deploy.sh 9.9.9"],
    r:"배포 사고의 상당수는 버전 오타예요. 바꾸기 전에 있는지부터 확인해요." },
  { n:"백업", h:"바꾸기 전에 지금 것을 남겨요", pre:w=>put(w,"deploy.sh",D1),
    b:R`<p>되돌리려면 <b>지금 무엇인지</b> 알아야 해요. <code>readlink "$APP/current"</code>는 링크가 가리키는 곳(<code>releases/1.4.2</code>)을 알려 줘요. 이것을 <code>old</code>에 담아요.</p><p>설정 폴더는 시각을 붙여 묶어 둬요.</p><pre>tar -czf "$BACKUP/conf-$(date +%Y%m%d-%H%M%S).tar.gz" -C "$APP" conf</pre><p><code>-C</code>는 그 폴더로 가서 묶으라는 뜻이에요. <code>BACKUP</code> 폴더는 <code>mkdir -p</code>로 먼저 만들어요. 파일 끝의 ‘할 일’ 자리에 적어요.</p>`,
    t:[["old 를 담고 conf 를 백업하게 해요",w=>changed(w,"deploy.sh",D1)&&SB(w,OK,"1.0.1").code===0&&backed(w)&&/\bold=/.test(w.txt(BIN+"deploy.sh"))]], hint:"old=$(readlink \"$APP/current\") , mkdir -p \"$BACKUP\" , 그리고 설명의 tar 줄.", sol:[W("deploy.sh",HEAD+S1+S2)],
    r:"백업을 만들었다면 <code>tar -tzf</code>로 안에 뭐가 들었는지 한 번은 열어 봐요." },
  { n:"링크 바꾸기", h:"current 를 새 버전으로", pre:w=>put(w,"deploy.sh",D2),
    b:R`<p><code>ln -sfn 대상 링크</code>로 링크를 갈아 끼워요. <code>-n</code>이 없으면 링크가 가리키는 폴더 <b>안에</b> 새 링크가 생겨요.</p><pre>ln -sfn "releases/$ver" "$APP/current"</pre><p><code>log</code> 함수로 무엇을 바꿨는지 남겨요. <code>log</code>는 에러 쪽으로 쓰니까 결과와 섞이지 않아요.</p>`,
    t:[["current 를 새 버전으로 바꾸게 해요",w=>changed(w,"deploy.sh",D2)&&SB(w,OK,"1.0.1").code===0&&link(w)==="releases/1.0.1"&&backed(w)]], hint:"파일 끝 할 일 자리에 ln -sfn 줄과 log 줄을 적어요.", sol:[W("deploy.sh",HEAD+S1+S2+S3)],
    r:"링크를 바꾸는 방식은 되돌리기가 링크 한 번 더 바꾸기라서 빨라요." },
  { n:"재시작 확인", h:"켜졌는지 직접 물어봐요", pre:w=>put(w,"deploy.sh",D3),
    b:R`<p><code>healthy</code> 함수는 채워 두었어요. 1초 간격으로 다섯 번까지 <code>$CHECK</code>를 해 보고, 한 번이라도 되면 성공이에요. 앱은 켜지는 데 시간이 걸리거든요.</p>`+P(HF)+R`<p><code>$RESTART</code>를 실행한 뒤 <code>healthy</code>가 성공이면 ‘배포 성공’, 아니면 ‘상태 확인 실패’를 남기고 <code>exit 1</code> 해요. <code>$RESTART</code>와 <code>$CHECK</code>는 여러 낱말이 명령과 인자로 쪼개져야 해서 <b>일부러</b> 따옴표를 안 써요.</p>`,
    t:[["재시작하고 상태를 확인하게 해요",w=>{ if(!changed(w,"deploy.sh",D3)) return false; const a=SB(w,OK,"1.0.1"); if(a.code!==0||!/^재시작함$/m.test(a.out)) return false; const b=SB(w,NG,"1.0.1"); return b.code!==0&&/^재시작함$/m.test(b.out); }]], hint:"$RESTART 한 줄, 그다음 if healthy; then log ...; else log ...; exit 1; fi", sol:[W("deploy.sh",HEAD+S1+S2+S3+S4)],
    r:"<code>systemctl restart</code>가 성공해도 앱이 바로 죽을 수 있어요. 그래서 실제 주소를 불러 확인해요." },
  { n:"되돌리기", h:"실패하면 알아서 되돌려요", pre:w=>put(w,"deploy.sh",D4),
    b:R`<p>마지막 조각이에요. 상태 확인에 실패하면 <code>old</code>로 링크를 되돌리고 <b>한 번 더 재시작</b>해요. 그리고 실패했다는 코드 1로 끝내요. 되돌렸어도 배포는 실패한 거니까요.</p><p><code>else</code> 가지를 고쳐 주세요. {{vi ~/bin/deploy.sh}}</p>`,
    t:[["실패하면 이전 버전으로 돌아가게 해요",w=>{ if(!changed(w,"deploy.sh",D4)) return false; const a=SB(w,NG,"1.0.1"); if(a.code===0||link(w)!=="releases/1.0.0"||(a.out.match(/^재시작함$/mg)||[]).length<2) return false; const b=SB(w,OK,"1.0.1"); return b.code===0&&link(w)==="releases/1.0.1"; }]], hint:"else 안에 ln -sfn \"$old\" \"$APP/current\" 와 $RESTART 를 exit 1 앞에 넣어요.", sol:[W("deploy.sh",DF)],
    r:"되돌리기는 <b>실패하는 상황을 일부러 만들어</b> 시험해 둬야 해요. 진짜 장애 때 처음 돌려 보면 늦어요." },
  { n:"실전 배포", h:"진짜로 배포하고, 실패도 시켜 봐요", pre:w=>put(w,"deploy.sh",DF),
    b:R`<p>완성된 스크립트예요. 먼저 {{bash -n ~/bin/deploy.sh}} 로 문법을 보고, 지금 버전을 {{readlink /app/order/current}} 로 확인한 뒤 <b>1.4.3</b>을 배포해요.</p>`+P(DF)+R`<p>그다음 상태 확인이 실패하는 척하며 1.4.2를 배포해요. <code>CHECK=false</code>를 명령 앞에 붙이면 돼요. 1.4.3으로 다시 돌아와야 해요.</p>`,
    t:[["1.4.3 을 배포해요",w=>cur(w)==="releases/1.4.3"&&w.ran(/deploy\.sh\s+1\.4\.3/,{err:/배포 성공/})],["CHECK=false 로 1.4.2 를 배포해서 되돌아오는 것을 봐요",w=>cur(w)==="releases/1.4.3"&&w.ran(/CHECK=false.*deploy\.sh\s+1\.4\.2/,{any:1,err:/되돌려요/})],["앱이 살아 있는지 마지막으로 확인해요",w=>cur(w)==="releases/1.4.3"&&w.ran(/curl.*health/,{out:/UP/})]], hint:"CHECK=false bash ~/bin/deploy.sh 1.4.2 . 확인은 curl localhost:8080/health", sol:["bash -n ~/bin/deploy.sh","bash ~/bin/deploy.sh 1.4.3","CHECK=false bash ~/bin/deploy.sh 1.4.2","curl -s localhost:8080/health"],
    r:"실무에서는 여기에 <code>flock</code>을 더해 두 사람이 동시에 배포하지 못하게 하고, 누가 언제 무엇을 바꿨는지 로그 파일에 남겨요." }] }),
];
})();
if(typeof module!=="undefined") module.exports=CH9;
