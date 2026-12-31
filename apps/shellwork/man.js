"use strict";
/* 가상 리눅스 ⑥: 도움말 자료
   첫 줄=한 줄 설명, 둘째 줄=쓰는 법(여러 형태는 ' · '), 그다음 '옵션  설명', 마지막 '예: 명령 # 설명' */
if(typeof module!=="undefined") global.LX=require("./vi.js");
LX.sbin=new Set(["sysctl","dmidecode","lsof","fuser","useradd","adduser","usermod","userdel","groupadd","groupdel","groupmod","chpasswd","faillock","sudo","sudoedit","runuser","visudo","vipw","dmesg","reboot","shutdown","poweroff","service","chkconfig","logrotate","ip","ss","netstat","ifconfig","route","ping","traceroute","tracepath","tcpdump","sshd","nginx","createrepo_c","createrepo","iptables","nft","firewall-cmd","getenforce","setenforce","sestatus","getsebool","setsebool","restorecon","semanage","ausearch","lsblk","blkid","mkfs","mkfs.xfs","mkfs.ext4","mount","umount","findmnt","fdisk","parted","pvs","vgs","lvs","pvcreate","vgcreate","vgextend","lvcreate","lvextend","xfs_growfs","resize2fs","swapon","swapoff","mkswap","dnf","yum","rpm"]);
LX.man={

/* ───── 글 찾기·보기 ───── */
grep:`파일이나 입력에서 패턴이 들어 있는 줄을 찾아요
grep [옵션] 패턴 [파일]... · 명령 | grep [옵션] 패턴
-i  대소문자를 가리지 않아요
-v  패턴이 없는 줄만 골라요
-n  줄 번호를 붙여요
-c  맞는 줄 수만 세요
-l  맞는 줄이 있는 파일 이름만 보여줘요
-L  맞는 줄이 없는 파일 이름만 보여줘요
-r  폴더 안을 모두 뒤져요 (-R은 심볼릭 링크도 따라가요)
-w  낱말 전체가 맞을 때만 골라요
-x  줄 전체가 맞을 때만 골라요
-o  줄 전체 말고 맞은 부분만 보여줘요
-E  확장 정규식을 써요 (+ ? | ( ) 를 그대로 써요)
-F  정규식이 아닌 글자 그대로 찾아요
-e 패턴  패턴을 여러 개 줄 때 써요
-A 수, -B 수, -C 수  맞은 줄의 뒤, 앞, 앞뒤 줄도 함께 보여줘요
-m 수  파일마다 이 수만큼 찾으면 멈춰요
-q  아무것도 출력하지 않고 종료 코드만 남겨요 (찾으면 0, 없으면 1)
-s  읽을 수 없는 파일의 오류 메시지를 숨겨요
-h, -H  파일 이름을 빼거나 붙여요
--include=무늬, --exclude=무늬  -r에서 볼 파일 이름을 골라요
--exclude-dir=이름  -r에서 건너뛸 폴더예요
예: grep -rn "Listen" /etc/nginx # 설정 폴더에서 Listen이 있는 파일과 줄 번호를 찾아요
예: grep -Ei "error|fail" /var/log/messages # 대소문자 상관없이 둘 중 하나가 있는 줄
예: grep -v "^#" /etc/ssh/sshd_config # 주석 줄을 빼고 봐요
예: ps -ef | grep "[n]ginx" # grep 자신은 빼고 nginx 프로세스를 찾아요`,
egrep:`grep -E와 같아요 (확장 정규식)
egrep [옵션] 패턴 [파일]...
-i  대소문자를 가리지 않아요
-v  패턴이 없는 줄만 골라요
예: egrep "warn|error" app.log # 둘 중 하나가 있는 줄`,
fgrep:`grep -F와 같아요 (글자 그대로 찾기)
fgrep [옵션] 문자열 [파일]...
-i  대소문자를 가리지 않아요
-n  줄 번호를 붙여요
예: fgrep "a.b*c" data.txt # 점과 별표도 그냥 글자로 봐요`,
zgrep:`압축한(.gz) 파일 안에서 바로 찾아요
zgrep [옵션] 패턴 파일.gz...
-i  대소문자를 가리지 않아요
-c  맞는 줄 수만 세요
예: zgrep "ERROR" /var/log/app/app.log.1.gz # 압축을 풀지 않고 지난 로그를 뒤져요`,
cat:`파일 내용을 그대로 출력해요. 여러 파일은 이어 붙여요
cat [옵션] [파일]...
-n  모든 줄에 번호를 붙여요
-A  탭(^I), 줄 끝($), 윈도우 줄바꿈(^M)처럼 안 보이는 글자를 보여줘요
예: cat /etc/os-release # 리눅스 배포판과 버전 확인
예: cat -A run.sh # 윈도우 줄바꿈이 섞였는지 확인해요
예: cat part.* > full.tar # 나눠 둔 파일을 다시 합쳐요`,
tac:`파일을 마지막 줄부터 거꾸로 출력해요
tac [파일]...
파일  읽을 파일이에요. 없으면 앞에서 온 입력을 뒤집어요
예: tac app.log | grep -m1 ERROR # 가장 마지막 오류 한 줄`,
nl:`줄 번호를 붙여서 보여줘요
nl [옵션] [파일]
-b a  빈 줄에도 번호를 붙여요
-w 수  번호 칸 너비를 정해요
-s 글자  번호와 내용 사이에 넣을 글자를 정해요
예: nl -b a script.sh # 오류에 나온 줄 번호를 찾을 때`,
head:`파일의 앞부분을 보여줘요
head [옵션] [파일]...
-n 수  앞에서 이 수만큼 줄을 봐요 (기본 10, -수로도 써요)
-n -수  마지막 몇 줄만 빼고 모두 봐요
-c 수  앞에서 이 바이트만큼 봐요
-q  파일이 여러 개여도 파일 이름 머리글을 빼요
예: head -5 data.csv # 처음 5줄
예: du -sh /var/* | sort -rh | head # 큰 것 10개`,
tail:`파일의 뒷부분을 보여줘요. 로그를 지켜볼 때 많이 써요
tail [옵션] [파일]...
-n 수  뒤에서 이 수만큼 줄을 봐요 (기본 10, -수로도 써요)
-n +수  이 번호 줄부터 끝까지 봐요
-f  새로 붙는 줄을 계속 보여줘요 (Ctrl+C로 그만둬요)
-F  로그가 회전돼 파일이 바뀌어도 이름을 따라 계속 봐요
-c 수  뒤에서 이 바이트만큼 봐요
-q  파일 이름 머리글을 빼요
예: tail -f /var/log/nginx/access.log # 접속 로그를 실시간으로 봐요
예: tail -n +2 data.csv # 첫 줄(제목)만 빼고 봐요`,
less:`긴 글을 화면 단위로 넘기며 봐요
less [옵션] [파일]
-N  줄 번호를 보여줘요
-S  긴 줄을 접지 않고 잘라요
-i  검색할 때 대소문자를 가리지 않아요
-F  한 화면에 들어가면 바로 출력하고 끝나요
+G  끝에서부터 열어요 (+F는 tail -f처럼 따라가요)
/낱말  아래로 찾아요 (?낱말은 위로, n과 N은 다음과 이전)
&낱말  그 낱말이 있는 줄만 보여줘요
g, G  처음과 끝으로 가요
F  새 줄을 계속 따라가요 (Ctrl+C로 멈춰요)
q  나가요
예: less +G /var/log/messages # 최근 기록부터 봐요
예: dmesg | less # 긴 출력을 넘겨 봐요`,
more:`긴 글을 한 화면씩 넘기며 봐요
more [파일]
Space  다음 화면으로 가요
q  나가요
예: more /etc/services # 긴 파일을 넘겨 봐요`,
zless:`압축한(.gz) 파일을 풀지 않고 less로 봐요
zless 파일.gz
q  나가요
예: zless /var/log/app/app.log.1.gz # 지난 로그를 바로 열어요`,
zcat:`압축한(.gz) 파일 내용을 풀어서 출력해요. 원본은 그대로예요
zcat 파일.gz...
파일.gz  내용을 볼 압축 파일이에요
예: zcat access.log.1.gz | wc -l # 압축된 로그의 줄 수`,

/* ───── 글 다루기 ───── */
wc:`줄, 낱말, 바이트 수를 세요
wc [옵션] [파일]...
-l  줄 수
-w  낱말 수
-c  바이트 수
-m  글자 수 (한글 한 글자는 1)
-L  가장 긴 줄의 길이
예: ls /etc | wc -l # 항목이 몇 개인지 세요`,
cut:`줄에서 원하는 칸이나 글자 위치만 잘라내요
cut -d 구분자 -f 칸 [파일] · cut -c 위치 [파일]
-d 글자  칸을 나누는 글자를 정해요 (기본은 탭)
-f 목록  뽑을 칸 번호예요 (1,3 또는 2-4 또는 3-)
-c 목록  글자 위치로 뽑아요
-s  구분자가 없는 줄은 버려요
--complement  고른 칸만 빼고 나머지를 보여줘요
--output-delimiter=글자  출력할 때 칸 사이 글자를 바꿔요
예: cut -d: -f1,7 /etc/passwd # 계정 이름과 로그인 셸`,
tr:`입력의 글자를 바꾸거나 지우거나 줄여요 (파일 이름은 받지 않아요)
tr [옵션] 집합1 [집합2]
-d  집합1의 글자를 지워요
-s  이어서 반복되는 글자를 하나로 줄여요
-c  집합1이 아닌 글자를 대상으로 해요
예: tr 'a-z' 'A-Z' < name.txt # 대문자로 바꿔요
예: tr -d '\\r' < win.txt > unix.txt # 윈도우 줄바꿈을 없애요
예: echo "$PATH" | tr ':' '\\n' # PATH를 한 줄에 하나씩 봐요`,
sort:`줄을 정렬해요
sort [옵션] [파일]...
-n  숫자 크기로 정렬해요
-h  2K, 3M, 1G처럼 단위가 붙은 크기로 정렬해요
-r  거꾸로 정렬해요
-u  같은 줄은 하나만 남겨요
-k 칸  정렬 기준 칸이에요. -k2,2는 둘째 칸만, -k3n은 셋째 칸을 숫자로
-t 글자  칸 구분자를 정해요
-f  대소문자를 가리지 않아요
-V  버전 번호 순서로 정렬해요 (1.2 다음에 1.10)
-M  달 이름(JAN, FEB) 순서로 정렬해요
-s  기준이 같으면 원래 순서를 지켜요
-c  이미 정렬돼 있는지만 확인해요
-o 파일  결과를 파일에 써요 (입력과 같은 파일도 돼요)
예: sort -t: -k3,3n /etc/passwd # UID 순서로 정렬해요
예: du -sh /var/log/* | sort -rh # 큰 것부터 봐요
예: sort ips.txt | uniq -c | sort -rn | head # 가장 많이 나온 값 순위`,
uniq:`바로 이어지는 같은 줄을 하나로 합쳐요. 보통 sort 뒤에 써요
uniq [옵션] [입력 [출력]]
-c  몇 번 나왔는지 앞에 붙여요
-d  두 번 이상 나온 줄만 보여줘요
-u  한 번만 나온 줄만 보여줘요
-i  대소문자를 가리지 않아요
-f 수  앞의 몇 칸은 빼고 비교해요
-s 수  앞의 몇 글자는 빼고 비교해요
-w 수  앞의 몇 글자만 비교해요
예: sort access.txt | uniq -c # 값마다 몇 번인지 세요`,
paste:`여러 파일의 줄을 옆으로 나란히 붙여요
paste [옵션] 파일...
-d 글자  사이에 넣을 글자를 정해요 (기본은 탭)
-s  한 파일의 줄들을 한 줄로 이어요
예: paste -sd, ids.txt # 여러 줄을 쉼표로 이은 한 줄로 만들어요`,
tee:`입력을 화면에도 보여주고 파일에도 저장해요
명령 | tee [옵션] 파일...
-a  덮어쓰지 않고 뒤에 덧붙여요
예: ./deploy.sh 2>&1 | tee deploy.log # 화면을 보면서 기록도 남겨요
예: echo "10.0.0.5 db" | sudo tee -a /etc/hosts # 관리자 권한이 필요한 파일에 덧붙여요`,
comm:`정렬된 두 파일을 비교해 세 칸으로 보여줘요
comm [옵션] 파일1 파일2
-1  파일1에만 있는 줄을 숨겨요
-2  파일2에만 있는 줄을 숨겨요
-3  둘 다에 있는 줄을 숨겨요
예: comm -23 old.txt new.txt # old에만 있는 줄 (두 파일 모두 정렬해 둬야 해요)`,
join:`정렬된 두 파일을 같은 값이 있는 칸으로 합쳐요
join [옵션] 파일1 파일2
-t 글자  칸 구분자를 정해요
-1 수  파일1에서 기준이 되는 칸이에요
-2 수  파일2에서 기준이 되는 칸이에요
-a 1  짝이 없는 파일1의 줄도 보여줘요 (2면 파일2)
-v 1  짝이 없는 파일1의 줄만 보여줘요
-o 형식  출력할 칸을 골라요 (0,1.2,2.2)
예: join users.txt depts.txt # 첫 칸이 같은 줄끼리 합쳐요`,
column:`글을 칸을 맞춰 보기 좋게 정리해요
column [옵션] [파일]
-t  표처럼 칸을 맞춰요
-s 글자  칸을 나누는 글자를 정해요
-o 글자  출력할 때 칸 사이 글자를 정해요
-N 이름들  칸 제목을 붙여요 (쉼표로 구분)
-R 번호  그 칸은 오른쪽으로 맞춰요
예: column -t -s: /etc/passwd # 콜론 파일을 표로 봐요
예: mount | column -t # 마운트 목록을 정리해서 봐요`,
seq:`숫자를 차례로 만들어요
seq [옵션] [시작 [간격]] 끝
-w  자릿수를 0으로 채워 맞춰요
-s 글자  숫자 사이에 넣을 글자를 정해요
-f 형식  printf 형식으로 출력해요
예: for i in $(seq -w 1 10); do echo web$i; done # web01부터 web10까지`,
printf:`형식에 맞춰 글을 출력해요
printf 형식 [값]... · printf -v 변수 형식 [값]...
%s  문자열
%d  정수 (%05d는 0으로 채운 5자리)
%.2f  소수 둘째 자리까지
-10s  %-10s처럼 쓰면 10칸에 왼쪽 맞춤이에요
\\n  줄바꿈 (printf는 저절로 줄을 바꾸지 않아요)
-v 변수  화면 대신 변수에 담아요
예: printf "%-10s %5d\\n" web 80 # 칸을 맞춰 출력해요`,
echo:`글자를 출력해요
echo [옵션] [글]...
-n  끝에 줄바꿈을 붙이지 않아요
-e  \\n, \\t 같은 표시를 해석해요
-E  해석하지 않아요 (기본)
예: echo "$HOME" # 변수 값 확인
예: echo "line" >> notes.txt # 파일 끝에 한 줄 덧붙여요`,
test:`조건을 검사해 종료 코드로 알려줘요 (참 0, 거짓 1)
test 식 · [ 식 ] · [[ 식 ]]
-e 경로  있으면 참
-f 경로  일반 파일이면 참
-d 경로  폴더면 참
-L 경로  심볼릭 링크면 참
-s 경로  크기가 0보다 크면 참
-r, -w, -x  읽기, 쓰기, 실행할 수 있으면 참
-z 문자열  비어 있으면 참
-n 문자열  비어 있지 않으면 참
a = b, a != b  문자열이 같은지, 다른지 봐요
-eq, -ne  숫자가 같은지, 다른지 봐요
-lt, -le  숫자가 작은지, 작거나 같은지 봐요
-gt, -ge  숫자가 큰지, 크거나 같은지 봐요
-nt, -ot  파일이 더 새것인지, 더 오래됐는지 봐요
! 식  결과를 뒤집어요
식 -a 식, 식 -o 식  그리고, 또는 ([ ] 안에서만. 보통은 && 와 || 를 써요)
[[ 문자열 =~ 정규식 ]]  정규식에 맞는지 봐요. == 오른쪽은 * 무늬를 쓸 수 있어요
예: [ -f /etc/app.conf ] || echo "설정 파일이 없어요" # 파일 확인
예: [ "$1" -gt 0 ] && echo ok # 숫자 비교. 변수는 따옴표로 감싸요
예: [[ $name == web* ]] && echo 웹서버 # 무늬 비교`,
"[":`test와 같아요. 마지막에 ] 가 꼭 있어야 해요
[ 식 ]
-f 경로  일반 파일이면 참
-d 경로  폴더면 참
-z 문자열  비어 있으면 참
예: [ -d /data ] && cd /data # 폴더가 있을 때만 이동해요`,
expr:`간단한 계산과 문자열 길이를 구해요
expr 값 연산자 값
+ - / %  정수 계산을 해요 (곱하기는 \\* 로 써요)
= != < >  비교해서 1이나 0을 출력해요
문자열 : 정규식  앞에서부터 맞은 길이를 알려줘요
예: expr 7 \\* 6 # 셸에서는 보통 $((7*6))을 써요`,
basename:`경로에서 마지막 이름만 뽑아요
basename 경로 [꼬리]
-s 꼬리  끝의 확장자 같은 부분을 떼요
-a  여러 경로를 한 번에 처리해요
예: basename /var/log/messages.gz .gz # messages`,
dirname:`경로에서 폴더 부분만 뽑아요
dirname 경로...
경로  나눌 경로예요. 실제로 없어도 돼요
예: cd "$(dirname "$0")" # 스크립트가 있는 폴더로 이동해요`,
numfmt:`숫자를 K, M, G 같은 단위로 바꿔요
numfmt [옵션] [숫자]...
--to=iec  1024 단위로 바꿔요 (--to=si는 1000 단위)
--field=수  입력에서 그 칸만 바꿔요
예: numfmt --to=iec 1048576 # 1.0M`,
diff:`두 파일이나 폴더의 다른 점을 보여줘요
diff [옵션] 원본 새것
-u  앞뒤 줄과 함께 -, + 로 보여줘요 (가장 많이 써요)
-U 수  앞뒤 줄 수를 정해요
-r  폴더 안까지 모두 비교해요
-q  다른지 여부만 알려줘요
-y  두 파일을 나란히 보여줘요
-i  대소문자를 무시해요
-w  공백 차이를 모두 무시해요
-b  공백 개수 차이를 무시해요
--color  색으로 구분해요
예: diff -u nginx.conf.bak nginx.conf # 설정에서 바꾼 곳 확인
예: diff -rq /etc/app /backup/app # 달라진 파일 이름만 확인`,
cmp:`두 파일을 바이트 단위로 비교해요
cmp [옵션] 파일1 파일2
-s  출력 없이 종료 코드만 남겨요 (같으면 0)
예: cmp -s a.bin b.bin && echo 같음 # 내용이 같은지 확인`,
sed:`입력을 한 줄씩 고치는 편집기예요
sed [옵션] '명령' [파일]... · sed -f 스크립트파일 [파일]...
-n  저절로 출력하지 않아요. p 명령과 함께 써요
-i  파일을 직접 고쳐요. -i.bak이면 원본을 .bak으로 남겨요
-E  확장 정규식을 써요 (-r도 같아요)
-e 명령  명령을 여러 개 줄 때 써요
-f 파일  명령을 파일에서 읽어요
s/패턴/바꿀말/  줄마다 처음 맞은 곳을 바꿔요. & 는 맞은 글, \\1 은 첫 번째 괄호예요
s///g, s///2, s///I  모두 바꾸기, 둘째 것만, 대소문자 무시
/패턴/d  패턴이 있는 줄을 지워요
p  그 줄을 출력해요
3, 2,5, $, /시작/,/끝/  명령을 적용할 줄을 정해요 (번호, 범위, 마지막 줄, 패턴 구간)
!  주소를 뒤집어요 (/^#/!p)
i\\ 글, a\\ 글, c\\ 글  줄 앞에 넣기, 뒤에 넣기, 줄 바꾸기
q  거기서 끝내요
y/abc/xyz/  글자를 하나씩 바꿔요
=  줄 번호를 출력해요
예: sed -i.bak 's/^#Port 22/Port 2222/' sshd_config # 백업을 남기고 고쳐요
예: sed -n '10,20p' app.log # 10~20번째 줄만 봐요
예: sed '/^#/d;/^$/d' app.conf # 주석과 빈 줄을 뺀 설정
예: sed 's|/usr/local|/opt|g' env.sh # 경로를 바꿀 때는 구분자를 | 로 써요`,
awk:`칸으로 나뉜 글을 골라내고 계산해요
awk [옵션] '패턴 {동작}' [파일]... · awk -f 프로그램파일 [파일]...
-F 구분자  칸을 나누는 글자를 정해요 (기본은 공백과 탭)
-v 이름=값  프로그램에 변수를 넘겨요
-f 파일  프로그램을 파일에서 읽어요
$0, $1, $NF  줄 전체, 첫째 칸, 마지막 칸
NR  지금까지 읽은 줄 번호
FNR  지금 파일 안에서의 줄 번호
NF  이 줄의 칸 수
FS, OFS  입력 칸 구분자, 출력 칸 구분자 (print에 쉼표를 쓰면 OFS가 들어가요)
RS, ORS  입력 줄 구분자, 출력 줄 구분자
FILENAME  지금 읽는 파일 이름
BEGIN {…}, END {…}  읽기 전과 다 읽은 뒤에 한 번 실행해요
/정규식/, $3 ~ /re/, $3 > 100  동작을 실행할 줄을 고르는 조건이에요
print, printf  출력해요. printf는 %s %d %.1f 형식을 써요
s+=$2, c[$1]++  합계와 값별 개수를 모아요. for (k in c) 로 꺼내요
length substr index split  글자 다루는 함수예요
sub gsub match toupper tolower  바꾸기와 찾기, 대소문자 함수예요
if for while next exit  흐름을 바꿔요
예: awk -F: '$3>=1000 {print $1}' /etc/passwd # 일반 계정 이름
예: df -P | awk 'NR>1 && $5+0>80 {print $6, $5}' # 80%를 넘긴 파일 시스템
예: awk '{s+=$3} END {print s, s/NR}' sales.txt # 합계와 평균
예: awk '{c[$1]++} END {for(k in c) print c[k], k}' access.log | sort -rn # IP별 접속 수`,
xargs:`입력으로 받은 값을 다른 명령의 인자로 넘겨요
명령 | xargs [옵션] 실행할명령
-n 수  한 번에 인자를 이 수만큼 넘겨요
-I {}  값 한 줄씩을 {} 자리에 넣어 실행해요
-0  널 문자로 구분해 읽어요. find -print0과 함께 써요
-r  입력이 비어 있으면 실행하지 않아요
-t  실행할 명령을 먼저 보여줘요
-d 글자  구분 글자를 정해요
-L 수  입력 줄을 이 수만큼씩 묶어요
예: find . -name "*.tmp" -print0 | xargs -0 rm -f # 이름에 공백이 있어도 안전해요
예: cat hosts.txt | xargs -I {} ping -c1 {} # 서버마다 한 번씩 확인해요`,
base64:`바이너리를 글자로 바꾸거나 되돌려요 (암호화는 아니에요)
base64 [옵션] [파일]
-d  원래대로 되돌려요
-w 수  한 줄 길이를 정해요 (0이면 줄을 안 바꿔요)
예: echo -n "user:pass" | base64 # 인코딩해요
예: base64 -d key.b64 > key.bin # 디코딩해요`,
sha256sum:`SHA-256 값을 구해 파일이 온전한지 확인해요
sha256sum [파일]... · sha256sum -c 목록파일
-c  목록 파일의 값과 실제 파일을 비교해요
--quiet  -c에서 정상인 파일은 말하지 않아요
--status  출력 없이 종료 코드만 남겨요
예: sha256sum pkg.tar.gz > pkg.sha256 # 반입하기 전에 값을 남겨요
예: sha256sum -c pkg.sha256 # 옮긴 뒤 깨지지 않았는지 확인해요`,
md5sum:`MD5 값을 구해요 (파일 깨짐 확인용. 보안용으로는 약해요)
md5sum [파일]... · md5sum -c 목록파일
-c  목록 파일과 비교해요
--quiet  정상인 파일은 말하지 않아요
예: md5sum -c files.md5 # 받은 파일 확인`,
sha1sum:`SHA-1 값을 구해요 (보안용으로는 약해요)
sha1sum [파일]... · sha1sum -c 목록파일
-c  목록 파일과 비교해요
--status  출력 없이 종료 코드만 남겨요
예: sha1sum file.iso # 값 확인`,
sha512sum:`SHA-512 값을 구해요
sha512sum [파일]... · sha512sum -c 목록파일
-c  목록 파일과 비교해요
--status  출력 없이 종료 코드만 남겨요
예: sha512sum file.iso # 값 확인`,
cksum:`CRC 값과 크기를 구해요
cksum [파일]...
파일  값을 구할 파일이에요
예: cksum data.bin # 간단한 깨짐 확인`,
strings:`바이너리 안에서 읽을 수 있는 글자만 뽑아요
strings 파일...
파일  4글자 이상 이어지는 글자를 보여줘요
예: strings app.bin | grep -i version # 실행 파일 안의 버전 문구 찾기`,
xxd:`파일을 16진수로 보여줘요
xxd [파일]
파일  없으면 앞에서 온 입력을 보여줘요
예: xxd data.bin | head # 파일 앞부분의 바이트 확인`,
od:`파일 내용을 바이트 값으로 보여줘요
od [파일]
파일  없으면 입력을 읽어요
예: od data.bin | head # 바이트 확인`,
hexdump:`파일을 16진수로 덤프해요
hexdump [파일]
파일  없으면 입력을 읽어요
예: hexdump data.bin | head # 앞부분 확인`,
iconv:`글자 인코딩을 바꿔요 (EUC-KR/CP949와 UTF-8)
iconv -f 원래 -t 대상 [파일]
-f 인코딩  지금 파일의 인코딩이에요
-t 인코딩  바꿀 인코딩이에요
-o 파일  결과를 파일에 써요
-l  쓸 수 있는 인코딩 목록을 봐요
예: iconv -f cp949 -t utf-8 old.csv -o new.csv # 윈도우에서 만든 한글 파일을 바꿔요`,
jq:`JSON에서 원하는 값을 뽑아요
jq [옵션] '필터' [파일]
-r  문자열을 따옴표 없이 출력해요
-c  한 줄로 압축해 출력해요
.키, .a.b, .[0], .[]  값 고르기, 배열의 첫째, 모든 원소
select(.a=="x"), length, keys  조건 고르기, 길이, 키 목록
예: curl -s http://localhost:8080/health | jq . # 보기 좋게 정리해요
예: jq -r '.items[].name' data.json # 이름만 뽑아요`,
bc:`소수까지 되는 계산기예요
echo '식' | bc [-l]
-l  소수점 아래 20자리까지 계산해요
scale=수  소수점 아래 자릿수를 정해요
예: echo 'scale=2; 7/3' | bc # 2.33`,

/* ───── 파일·폴더 ───── */
ls:`폴더 안에 있는 파일과 폴더를 보여줘요
ls [옵션] [경로]...
-l  권한, 주인, 크기, 시간까지 길게 봐요
-a  점(.)으로 시작하는 숨은 파일도 봐요
-A  숨은 파일을 보되 . 과 .. 은 빼요
-h  -l과 함께 크기를 K, M, G로 보여줘요
-t  최근에 바뀐 것부터 정렬해요
-S  큰 것부터 정렬해요
-r  정렬을 거꾸로 해요
-R  아래 폴더까지 모두 봐요
-d  폴더 안이 아니라 폴더 자체를 봐요
-i  아이노드 번호를 보여줘요
-F  폴더에는 /, 실행 파일에는 * 를 붙여요
-n  주인과 그룹을 숫자(UID, GID)로 봐요
-1  한 줄에 하나씩 봐요
-Z  SELinux 컨텍스트를 봐요
-v  버전 번호 순서로 정렬해요
-X  확장자 순서로 정렬해요
예: ls -lt /var/log # 최근에 바뀐 것부터 봐요
예: ls -ld /data # 폴더의 권한을 확인해요
예: ls -lhS | head # 큰 파일부터 봐요`,
cd:`작업 폴더를 옮겨요
cd [폴더]
-  바로 전 폴더로 돌아가요
..  한 단계 위로 가요
~  내 홈으로 가요 (그냥 cd도 같아요)
예: cd /var/log && cd - # 갔다가 돌아와요`,
pwd:`지금 있는 폴더 경로를 보여줘요
pwd [-P]
-P  심볼릭 링크를 풀어 실제 경로를 보여줘요
예: pwd -P # 링크를 타고 들어온 곳의 진짜 위치`,
cp:`파일이나 폴더를 복사해요
cp [옵션] 원본 대상 · cp [옵션] 원본... 폴더
-r  폴더를 통째로 복사해요 (-R도 같아요)
-a  권한, 주인, 시간, 링크까지 그대로 복사해요
-p  권한, 주인, 시간을 지켜요
-i  덮어쓰기 전에 물어봐요
-f  물어보지 않고 덮어써요
-n  이미 있으면 덮어쓰지 않아요
-u  원본이 더 새것일 때만 복사해요
-v  무엇을 복사했는지 보여줘요
-t 폴더  대상 폴더를 앞에 지정해요
--backup  덮어쓸 파일을 백업해 둬요
-s, -l  복사 대신 심볼릭 링크, 하드 링크를 만들어요
예: cp -a /etc/nginx /root/nginx.bak # 고치기 전에 설정 폴더를 백업해요
예: cp nginx.conf{,.bak} # nginx.conf.bak을 만들어요`,
mv:`파일이나 폴더를 옮기거나 이름을 바꿔요
mv [옵션] 원본 대상 · mv [옵션] 원본... 폴더
-i  덮어쓰기 전에 물어봐요
-f  물어보지 않아요
-n  이미 있으면 옮기지 않아요
-u  원본이 더 새것일 때만 옮겨요
-v  한 일을 보여줘요
-t 폴더  대상 폴더를 앞에 지정해요
--backup  덮어쓸 파일을 백업해 둬요
예: mv app.log app.log.old # 이름을 바꿔요`,
rm:`파일이나 폴더를 지워요. 휴지통이 없어서 되돌릴 수 없어요
rm [옵션] 경로...
-r  폴더와 그 안을 모두 지워요
-f  없어도 조용히 넘어가고 묻지 않아요
-i  하나하나 물어봐요
-I  여러 개를 지우기 전에 한 번만 물어봐요
-d  빈 폴더를 지워요
-v  지운 것을 보여줘요
예: ls /tmp/build*; rm -rf /tmp/build* # 지우기 전에 같은 무늬로 먼저 확인해요`,
mkdir:`폴더를 만들어요
mkdir [옵션] 폴더...
-p  중간 폴더까지 만들고, 이미 있어도 넘어가요
-m 권한  만들면서 권한을 정해요
-v  만든 것을 보여줘요
예: mkdir -p /data/app/{bin,conf,log} # 여러 폴더를 한 번에 만들어요`,
rmdir:`빈 폴더를 지워요
rmdir [옵션] 폴더...
-p  비게 된 윗 폴더도 함께 지워요
예: rmdir -p a/b/c # 빈 폴더들을 차례로 지워요`,
unlink:`파일 이름 하나를 지워요
unlink 파일
파일  지울 파일이나 링크 하나예요
예: unlink current # 심볼릭 링크만 지워요 (원본은 그대로)`,
touch:`빈 파일을 만들거나 파일의 시간을 바꿔요
touch [옵션] 파일...
-c  없는 파일은 만들지 않아요
-d 날짜  시간을 그 날짜로 정해요
-t 시각  [[CC]YY]MMDDhhmm[.ss] 형식으로 정해요
-r 파일  다른 파일의 시간을 그대로 써요
예: touch -d "2026-01-01" old.txt # 오래된 파일을 만들어 find를 시험해요`,
ln:`링크를 만들어요
ln [옵션] 원본 링크이름
-s  심볼릭 링크(바로 가기)를 만들어요. 없으면 하드 링크예요
-f  같은 이름이 있으면 바꿔요
-n  링크 이름이 폴더 링크면 그 링크 자체를 바꿔요
-r  상대 경로 링크를 만들어요
-v  한 일을 보여줘요
예: ln -sfn /opt/app-2.0 /opt/app # 버전 폴더를 바꿔 끼워요`,
readlink:`심볼릭 링크가 가리키는 곳을 보여줘요
readlink [옵션] 링크
-f  끝까지 따라간 실제 절대 경로를 보여줘요
예: readlink -f /etc/localtime # 실제 파일 위치`,
realpath:`상대 경로나 링크를 절대 경로로 바꿔요
realpath 경로...
경로  바꿀 경로예요
예: realpath ../conf/app.yml # 진짜 경로 확인`,
chmod:`파일 권한을 바꿔요
chmod [옵션] 모드 경로...
-R  폴더 안까지 모두 바꿔요
-v  바꾼 내용을 보여줘요
-f  오류 메시지를 줄여요
--reference=파일  다른 파일과 같은 권한으로 바꿔요
755, 644, 600  숫자 방식. 읽기 4, 쓰기 2, 실행 1을 주인/그룹/나머지 순서로 더해요
u+x, go-w, a=r  글자 방식. u 주인, g 그룹, o 나머지, a 모두
4000, 2000, 1000  SetUID, SetGID, 스티키 비트예요
예: chmod +x run.sh # 실행할 수 있게 해요
예: chmod 600 ~/.ssh/id_ed25519 # 개인 키는 나만 읽게 해요
예: chmod -R u=rwX,go=rX /var/www # 폴더에만 실행 권한을 주려면 대문자 X`,
chown:`파일의 주인과 그룹을 바꿔요 (보통 sudo가 필요해요)
chown [옵션] 주인[:그룹] 경로...
-R  폴더 안까지 모두 바꿔요
-v  바꾼 내용을 보여줘요
-h  링크가 가리키는 파일이 아니라 링크 자체를 바꿔요
--reference=파일  다른 파일과 같은 주인으로 바꿔요
예: sudo chown -R nginx:nginx /usr/share/nginx/html # 웹 서비스 계정에 넘겨요`,
chgrp:`파일의 그룹만 바꿔요
chgrp [옵션] 그룹 경로...
-R  폴더 안까지 바꿔요
-v  바꾼 내용을 보여줘요
예: chgrp -R devops /srv/share # 팀 그룹으로 바꿔요`,
umask:`새로 만드는 파일에서 뺄 권한을 정해요
umask [-S] [값]
-S  u=rwx,g=rx 처럼 글자로 보여줘요
022  파일 644, 폴더 755가 돼요 (일반적인 기본값)
077  나만 읽고 쓸 수 있게 해요
예: umask 077 # 이 셸에서 만드는 파일을 비공개로`,
namei:`경로를 처음부터 끝까지 한 칸씩 따라가며 보여줘요
namei [옵션] 경로...
-l  칸마다 권한, 주인, 그룹을 함께 보여줘요. 어디서 막히는지 찾을 때 좋아요
-m  권한만 보여줘요
-o  주인과 그룹만 보여줘요
예: namei -l /app/order/conf/order.conf # 어느 폴더에서 막히는지 찾기
예: namei /app/order/current # 링크가 어디로 이어지는지 보기`,
stat:`파일의 크기, 권한, 시간, 아이노드를 자세히 보여줘요
stat [옵션] 경로...
-c 형식  원하는 항목만 출력해요 (%a 권한, %U 주인, %G 그룹, %s 크기, %n 이름, %y 수정 시간)
-f  파일이 있는 파일 시스템 정보를 봐요
-L  링크를 따라가요
예: stat -c "%a %U:%G %n" /etc/shadow # 권한을 숫자로 확인해요`,
file:`파일 내용이 어떤 종류인지 알려줘요
file [옵션] 경로...
-b  파일 이름 없이 종류만 보여줘요
-i  MIME 형식으로 보여줘요
-L  링크를 따라가요
예: file run.sh # 인코딩이나 윈도우 줄바꿈(CRLF)인지 알 수 있어요`,
mktemp:`겹치지 않는 임시 파일을 만들어요
mktemp [옵션] [이름.XXXXXX]
-d  폴더를 만들어요
-p 폴더  만들 위치를 정해요
-u  만들지 않고 이름만 알려줘요
예: tmp=$(mktemp) # 스크립트에서 안전한 임시 파일`,
truncate:`파일 크기를 정해요. 로그를 비울 때 써요
truncate -s 크기 파일...
-s 크기  바꿀 크기예요 (0, 10M)
-c  없는 파일은 만들지 않아요
예: sudo truncate -s 0 /var/log/app/app.log # 열려 있는 로그를 지우지 않고 비워요`,
fallocate:`정한 크기의 파일을 빠르게 만들어요
fallocate -l 크기 파일
-l 크기  파일 크기예요 (100M, 2G)
예: fallocate -l 1G /tmp/test.img # 시험용 큰 파일`,
dd:`블록 단위로 데이터를 복사해요. 대상을 틀리면 디스크가 지워져요
dd if=입력 of=출력 [bs=크기] [count=수]
if=파일  읽을 곳이에요
of=파일  쓸 곳이에요
bs=크기  한 번에 다루는 크기예요 (기본 512)
count=수  블록 수예요
skip=수  입력 앞부분을 이 블록만큼 건너뛰어요
conv=notrunc  대상 파일을 잘라내지 않고 덮어써요
예: dd if=/dev/zero of=test.img bs=1M count=100 # 100MB 시험 파일`,
split:`큰 파일을 여러 조각으로 나눠요
split [옵션] 파일 [접두어]
-b 크기  조각의 바이트 크기예요 (700M)
-l 수  조각의 줄 수예요 (기본 1000)
-n 수  조각 개수를 정해요
-d  조각 이름을 숫자로 붙여요
-a 수  접미어 자릿수예요
--verbose  만드는 파일 이름을 보여줘요
예: split -b 700M -d backup.tar part. # 옮긴 뒤 cat part.* > backup.tar 로 합쳐요`,
chattr:`파일에 특수 속성을 걸어요 (root)
chattr +속성 파일 · chattr -속성 파일
+i  바꾸기, 지우기, 이름 바꾸기를 막아요
-i  그 잠금을 풀어요
예: sudo chattr +i /etc/resolv.conf # root도 실수로 못 바꾸게 해요`,
lsattr:`파일의 특수 속성을 보여줘요
lsattr 파일...
i  변경 불가 속성이에요
예: lsattr /etc/resolv.conf # 지워지지 않는 파일의 원인 확인`,
find:`조건에 맞는 파일을 폴더 아래에서 찾아요
find [경로]... [조건]... [동작]
-name 무늬  이름으로 찾아요. 무늬는 따옴표로 감싸요
-iname 무늬  대소문자를 가리지 않아요
-path 무늬  전체 경로로 찾아요 (-regex는 정규식)
-type f  종류. f 파일, d 폴더, l 링크
-size +100M  크기. +는 초과, -는 미만. 단위 c 바이트, k, M, G
-mtime -7  내용이 바뀐 지 며칠. -7은 7일 안, +30은 30일보다 오래, 7은 딱 7일
-mmin -10  같은 뜻을 분으로 써요
-newer 파일  그 파일보다 나중에 바뀐 것 (-newermt "날짜"도 돼요)
-user 이름, -group 이름  주인이나 그룹으로 찾아요 (-nouser는 주인 없는 파일)
-perm 644  권한이 정확히 같은 것. -644는 모두 포함, /222는 하나라도
-empty  빈 파일이나 빈 폴더
-maxdepth 수, -mindepth 수  찾을 깊이를 정해요
! 조건, 조건 -o 조건, \\( … \\)  아님, 또는, 묶기 (나란히 쓰면 그리고)
-prune  그 폴더 아래는 들어가지 않아요
-exec 명령 {} \\;  찾은 것마다 명령을 실행해요. 끝을 + 로 하면 모아서 한 번에
-ok 명령 {} \\;  실행 전에 물어봐요
-delete  찾은 것을 지워요. 먼저 -print로 확인하고 맨 뒤에 둬요
-print0  널 문자로 구분해요 (xargs -0과 함께)
-ls, -printf 형식  자세히 또는 원하는 형식으로 출력해요 (%p 경로, %s 크기, %TY 연도)
예: find /var/log -name "*.log" -mtime +30 # 30일 넘게 안 바뀐 로그
예: find / -xdev -type f -size +500M -exec ls -lh {} + # 디스크를 차지하는 큰 파일
예: find /data -type f -newermt "2026-12-30" # 그 뒤에 바뀐 파일`,
du:`폴더나 파일이 차지하는 크기를 보여줘요
du [옵션] [경로]...
-s  합계만 보여줘요
-h  K, M, G 단위로 보여줘요
-a  파일도 하나씩 보여줘요
-c  전체 합계를 마지막에 붙여요
-d 수  이 깊이까지만 보여줘요 (--max-depth=1)
-x  다른 파일 시스템은 건너뛰어요
-b  실제 바이트 크기로 봐요
--exclude=무늬  빼고 계산해요
예: sudo du -xh --max-depth=1 / | sort -rh | head # 어느 폴더가 큰지 찾아요`,
df:`파일 시스템별 디스크 사용량을 보여줘요
df [옵션] [경로]
-h  K, M, G 단위로 보여줘요
-T  파일 시스템 종류도 보여줘요
-i  아이노드 사용량을 봐요
-t 종류, -x 종류  그 종류만 보거나 빼요
예: df -h /var # /var가 있는 곳의 남은 공간
예: df -i # 공간은 남는데 파일을 못 만들 때 확인해요`,
tar:`여러 파일을 하나로 묶거나 풀어요
tar -czf 묶음.tar.gz 경로... · tar -xzf 묶음.tar.gz [-C 폴더] · tar -tzf 묶음.tar.gz
-c  새로 묶어요
-x  풀어요
-t  안에 든 목록만 봐요
-f 파일  묶음 파일 이름이에요 (- 는 표준 입출력)
-v  다루는 파일 이름을 보여줘요
-z  gzip 압축 (.tar.gz)
-J  xz 압축 (.tar.xz)
-j  bzip2 압축 (.tar.bz2)
-a  확장자를 보고 압축 방식을 골라요 (묶을 때)
-C 폴더  그 폴더로 옮겨서 묶거나 풀어요
--exclude=무늬  빼고 묶어요
--strip-components=수  풀 때 앞의 폴더 단계를 떼요
-r, -u  압축 안 한 묶음에 파일을 덧붙여요
-p  풀 때 권한을 그대로 살려요
-k  이미 있는 파일은 덮어쓰지 않아요
-O  파일로 풀지 않고 화면에 출력해요
-T 파일  묶을 목록을 파일에서 읽어요
-P  맨 앞의 / 를 지우지 않아요 (조심해요)
-h  링크 대신 가리키는 파일을 담아요
예: tar -czf conf-$(date +%F).tar.gz -C /etc nginx # 설정을 날짜 붙여 백업해요
예: tar -tzf pkg.tar.gz | head # 풀기 전에 안을 먼저 봐요
예: mkdir -p /opt/app && tar -xzf pkg.tar.gz -C /opt/app --strip-components=1 # 맨 위 폴더 없이 풀어요`,
gzip:`파일을 gzip으로 압축해요. 원본은 .gz로 바뀌어요
gzip [옵션] 파일...
-d  압축을 풀어요
-k  원본을 남겨요
-c  파일 대신 화면(표준 출력)으로 내보내요
-f  덮어써요
-l  압축 정보를 봐요
-t  깨졌는지 검사해요
-v  압축률을 보여줘요
-9, -1  가장 작게, 가장 빠르게
예: gzip -k access.log # 원본을 두고 access.log.gz를 만들어요`,
gunzip:`gzip 압축을 풀어요
gunzip [옵션] 파일.gz...
-k  .gz 파일을 남겨요
-c  화면으로 내보내요
-f  덮어써요
예: gunzip -k dump.sql.gz # 압축 파일을 두고 풀어요`,
xz:`xz로 압축해요. 느리지만 작게 줄어요
xz [옵션] 파일...
-d  압축을 풀어요
-k  원본을 남겨요
-9  가장 작게 줄여요
-t  깨졌는지 검사해요
예: xz -k big.tar # big.tar.xz를 만들어요`,
bzip2:`bzip2로 압축해요
bzip2 [옵션] 파일...
-d  압축을 풀어요
-k  원본을 남겨요
-f  덮어써요
예: bzip2 -dk data.bz2 # 원본을 두고 풀어요`,
tree:`폴더 구조를 나무 모양으로 보여줘요
tree [옵션] [폴더]
-L 수  이 깊이까지만 봐요
-a  숨은 파일도 봐요
-d  폴더만 봐요
-I 무늬  이 이름은 빼요
예: tree -L 2 /opt/app # 두 단계까지 구조 확인`,

/* ───── 시간·시스템 정보 ───── */
date:`날짜와 시각을 보여주거나 바꿔요
date [옵션] [+형식]
-d 문자열  그 시각을 계산해요 ("yesterday", "3 days ago", "2026-12-31 09:00", "@초")
-u  UTC로 보여줘요
-r 파일  파일이 바뀐 시각을 봐요
-I  2026-12-31 형식
-R  메일에서 쓰는 RFC 5322 형식
-s 문자열  시스템 시각을 바꿔요 (root)
%Y %m %d  연(4자리), 월, 일
%H %M %S  시(24시간), 분, 초
%F  %Y-%m-%d와 같아요
%T  %H:%M:%S와 같아요
%a %A  요일 줄임말, 전체 이름
%b %B  월 이름 줄임말, 전체 이름
%j  그해의 몇 번째 날
%s  1970년부터 지난 초
%z %Z  시간대 (+0900, KST)
예: date "+%F %T" # 2026-12-31 09:00:00 모양
예: cp app.log app.log.$(date +%Y%m%d) # 날짜를 붙여 백업해요
예: date -d "7 days ago" +%F # 일주일 전 날짜`,
cal:`달력을 보여줘요
cal [옵션] [[월] 연도]
-3  지난달, 이번 달, 다음 달을 함께 봐요
-y  올해 전체를 봐요
예: cal 3 2027 # 2027년 3월`,
uptime:`켜진 지 얼마나 됐는지와 부하를 보여줘요
uptime [옵션]
-p  켜진 시간만 읽기 쉽게
-s  부팅한 시각
예: uptime # load average가 CPU 수보다 크면 밀리고 있는 거예요`,
timedatectl:`시간대와 시각 동기화 상태를 보여줘요
timedatectl [status] · timedatectl list-timezones
status  현재 시각, 시간대, 동기화 여부를 봐요
list-timezones  시간대 목록을 봐요
예: timedatectl # NTP가 맞춰졌는지 확인해요`,
chronyc:`chrony 시간 동기화 상태를 확인해요
chronyc sources · chronyc tracking
sources  시간 서버 목록. ^* 는 지금 맞추는 서버예요
tracking  지금 시각 차이를 봐요
예: chronyc sources # 폐쇄망 시간 서버에 붙었는지 확인`,
id:`계정의 UID, GID, 그룹을 보여줘요
id [옵션] [계정]
-u  UID만
-g  기본 GID만
-G  모든 그룹 ID
-n  -u, -g, -G와 함께 이름으로
예: id -nG kim # kim이 속한 그룹 이름`,
whoami:`지금 사용 중인 계정 이름을 보여줘요
whoami
whoami  인자 없이 실행해요
예: sudo whoami # root가 나오면 sudo가 되는 거예요`,
groups:`계정이 속한 그룹을 보여줘요
groups [계정]
계정  없으면 나를 봐요
예: groups kim # wheel이 있으면 sudo를 쓸 수 있어요`,
who:`지금 로그인한 사용자를 보여줘요
who
who  인자 없이 실행해요
예: who # 누가 접속해 있는지`,
w:`로그인한 사용자와 하는 일을 보여줘요
w
w  인자 없이 실행해요
예: w # 재부팅 전에 접속자를 확인해요`,
last:`로그인 기록을 보여줘요
last [옵션] [계정]
-n 수  최근 몇 건만 (-수도 돼요)
계정  그 계정의 기록만 봐요
예: last -n 10 # 최근 접속 10건`,
lastb:`실패한 로그인 기록을 보여줘요 (root)
lastb
lastb  인자 없이 실행해요
예: sudo lastb # 무차별 대입 시도 확인`,
lastlog:`계정마다 마지막 로그인 시각을 보여줘요
lastlog
lastlog  인자 없이 실행해요
예: lastlog # 안 쓰는 계정 찾기`,
uname:`커널과 시스템 정보를 보여줘요
uname [옵션]
-a  모두
-r  커널 버전
-s  커널 이름
-n  호스트 이름
-m  CPU 구조
예: uname -r # 드라이버를 설치할 때 커널 버전 확인`,
nproc:`쓸 수 있는 CPU 수를 보여줘요
nproc
nproc  인자 없이 실행해요
예: nproc # 부하 값과 비교해요`,
hostname:`서버 이름과 주소를 보여줘요
hostname [옵션]
-I  이 서버의 IP 주소들
-i  호스트 이름의 주소
-f  도메인까지 붙은 전체 이름
예: hostname -I # 내 IP 확인`,
hostnamectl:`호스트 이름과 OS 정보를 보거나 바꿔요
hostnamectl · hostnamectl set-hostname 이름
status  OS, 커널, 가상화 정보를 봐요
set-hostname 이름  이름을 영구히 바꿔요 (root)
예: sudo hostnamectl set-hostname web01 # 서버 이름 정하기`,
free:`메모리와 스왑 사용량을 보여줘요
free [옵션]
-h  읽기 쉬운 단위
-m, -g  MiB, GiB 단위
-s 초  그 간격으로 반복해요
-c 수  -s와 함께 반복 횟수
-t  합계 줄을 더해요
예: free -h # 여유는 free가 아니라 available을 봐요`,
vmstat:`CPU, 메모리, 스왑, I/O 상태를 간격마다 보여줘요
vmstat [간격 [횟수]]
r, b  실행을 기다리는 수, I/O에 막힌 수
si, so  스왑에서 읽고 쓴 양. 계속 크면 메모리가 모자라요
wa  디스크를 기다리는 CPU 비율
예: vmstat 2 5 # 2초 간격으로 5번`,
lscpu:`CPU 정보를 보여줘요
lscpu
lscpu  인자 없이 실행해요
예: lscpu # 코어 수와 구조 확인`,
lsmod:`올라와 있는 커널 모듈을 보여줘요
lsmod
lsmod  인자 없이 실행해요
예: lsmod | grep bond # 모듈이 올라왔는지 확인`,
lspci:`PCI 장치 목록을 보여줘요
lspci
lspci  인자 없이 실행해요
예: lspci | grep -i ethernet # 네트워크 카드 확인`,
dmidecode:`서버 하드웨어 정보를 보여줘요 (root)
dmidecode
dmidecode  제조사, 모델, 일련번호를 봐요
예: sudo dmidecode # 자산 정보를 확인해요`,
getconf:`시스템 설정 값을 알려줘요
getconf 이름
LONG_BIT  32인지 64인지
예: getconf LONG_BIT # 64비트 확인`,
locale:`언어와 문자셋 설정을 보여줘요
locale [-a]
-a  설치된 로케일 목록
예: locale # 한글이 깨지면 LANG이 UTF-8인지 확인해요`,
dmesg:`커널 메시지를 보여줘요
dmesg [옵션]
-T  사람이 읽는 시각으로 보여줘요
-l 수준  그 수준만 봐요 (err,warn)
-w  새 메시지를 기다려요
예: sudo dmesg -T | grep -i "killed process" # 메모리 부족으로 죽은 프로세스 확인`,
sysctl:`커널 설정 값을 보거나 바꿔요
sysctl 이름 · sysctl -w 이름=값 · sysctl --system
-a  모든 값을 봐요
-n  값만 보여줘요
-w  값을 바꿔요 (재부팅하면 돌아가요)
-p 파일  파일의 설정을 적용해요 (기본 /etc/sysctl.conf)
--system  /etc/sysctl.d 의 파일들을 모두 적용해요
예: sysctl net.ipv4.ip_forward # 값 확인
예: echo "vm.swappiness = 10" | sudo tee /etc/sysctl.d/99-app.conf # 영구 설정은 파일로 두고 sysctl --system`,
sync:`메모리에 있는 쓰기 내용을 디스크에 밀어내요
sync
sync  인자 없이 실행해요
예: sync # USB를 빼기 전에 실행해요`,

/* ───── 프로세스 ───── */
ps:`실행 중인 프로세스를 보여줘요
ps [옵션]
-e  모든 프로세스 (-A도 같아요)
-f  UID, PPID, 시작 시각, 전체 명령까지
aux  모든 프로세스를 CPU, 메모리 비율과 함께 (BSD 방식이라 - 없이 써요)
-l  긴 형식. 상태와 우선순위를 봐요
-p 번호  그 PID만
-u 계정  그 계정의 프로세스만
-C 이름  그 명령 이름만
-t 터미널  그 터미널의 것만
--ppid 번호  그 부모의 자식만
-o 항목  원하는 칸만 (pid,ppid,user,%cpu,%mem,rss,vsz,stat,etime,lstart,comm,args)
--sort=항목  정렬해요. 앞에 - 를 붙이면 큰 것부터 (--sort=-%mem)
--forest  부모와 자식을 나무 모양으로
--no-headers  제목 줄을 빼요
-w  긴 줄을 자르지 않아요
STAT R, S  실행 중, 잠든 상태
STAT D  I/O를 기다려 끊을 수 없는 상태
STAT Z, T  좀비, 멈춤
예: ps -ef | grep "[j]ava" # 자바 프로세스 찾기
예: ps aux --sort=-%mem | head # 메모리를 많이 쓰는 것
예: ps -o pid,etime,lstart,args -p 1234 # 언제 켜졌는지 확인`,
top:`프로세스 상태를 실시간으로 보여줘요
top [옵션]
-b  화면을 갱신하지 않고 글로 출력해요
-n 수  이 횟수만 갱신해요
-d 초  갱신 간격
-p 번호  그 PID만
-u 계정  그 계정만
-c  전체 명령줄을 보여줘요
-o 항목  정렬 기준 (%CPU, %MEM)
P, M, T  CPU, 메모리, 누적 시간 순 정렬
1  CPU별로 보기
u  계정으로 거르기
k  프로세스에 신호 보내기
q  나가요
예: top -b -n 1 | head -20 # 지금 상태를 글로 남겨요`,
pgrep:`이름으로 프로세스 번호를 찾아요
pgrep [옵션] 패턴
-l  이름도 보여줘요
-a  전체 명령줄도 보여줘요
-f  명령줄 전체에서 패턴을 찾아요
-x  이름이 정확히 같은 것만
-u 계정  그 계정만
-c  개수만
-n, -o  가장 최근, 가장 오래된 하나
-P 번호  그 부모의 자식만
예: pgrep -af nginx # PID와 명령줄 확인`,
kill:`프로세스에 신호를 보내요
kill [-신호] PID... · kill %작업번호 · kill -l
-15  정상 종료를 요청해요 (TERM, 기본)
-9  강제로 끝내요 (KILL). 정리할 틈이 없어서 마지막에 써요
-1  설정 다시 읽기에 많이 써요 (HUP)
-l  신호 목록
-s 신호  신호를 이름으로 줘요
-0  보내지 않고 살아 있는지만 확인해요
예: kill 1234; sleep 5; kill -0 1234 && kill -9 1234 # 먼저 TERM, 안 되면 KILL`,
pkill:`이름으로 프로세스에 신호를 보내요
pkill [-신호] [옵션] 패턴
-f  명령줄 전체에서 찾아요
-x  정확히 같은 이름만
-u 계정  그 계정만
-e  끝낸 대상을 보여줘요
-s 신호  보낼 신호를 정해요
-P 번호  그 부모의 자식만
예: pgrep -af worker && pkill -f worker # 대상을 먼저 확인하고 보내요`,
killall:`이름이 같은 프로세스를 모두 끝내요
killall [-신호] 이름...
-9  강제로 끝내요
-s 신호  신호를 정해요
예: killall -HUP nginx # 신호를 모두에게 보내요`,
pidof:`프로그램 이름으로 PID를 알려줘요
pidof 이름
이름  정확한 프로그램 이름이에요
예: pidof sshd # PID 확인`,
pstree:`프로세스를 나무 모양으로 보여줘요
pstree [옵션] [PID]
-p  PID도 보여줘요
예: pstree -p 1 # 누가 누구를 띄웠는지`,
lsof:`열린 파일과 포트를 누가 쓰는지 보여줘요
lsof [옵션] [파일]
-i :포트  그 포트를 연 프로세스
-p 번호  그 프로세스가 연 파일
-u 계정  그 계정만
+D 폴더  폴더 아래에서 열린 파일
+L1  지웠지만 아직 열려 있는 파일
-t  PID만 출력해요
-n, -P  이름 변환을 하지 않아요
예: sudo lsof -i :8080 # 포트를 누가 쓰는지
예: sudo lsof +L1 # du와 df가 안 맞을 때 원인 찾기`,
fuser:`파일, 폴더, 포트를 쓰는 프로세스를 알려줘요
fuser [옵션] 파일 또는 포트/tcp
-m  그 파일 시스템을 쓰는 프로세스
-k  해당 프로세스를 끝내요 (조심해요)
예: sudo fuser -m /data # umount가 busy일 때 확인`,
sleep:`정한 시간만큼 기다려요
sleep 시간
s, m, h, d  단위. 없으면 초예요
예: sleep 5; systemctl status app # 잠깐 뒤에 확인`,
nice:`우선순위를 낮춰서 명령을 실행해요
nice [-n 값] 명령
-n 값  -20(높음)부터 19(낮음)까지. 음수는 root만
예: nice -n 10 tar -czf big.tar.gz /data # 서비스에 영향을 덜 줘요`,
renice:`실행 중인 프로세스의 우선순위를 바꿔요
renice -n 값 -p PID
-n 값  새 nice 값
-p 번호  대상 PID
예: renice -n 10 -p 1234 # 우선순위를 낮춰요`,
ionice:`디스크 I/O 우선순위를 낮춰 명령을 실행해요
ionice [-c 등급] 명령
-c 3  디스크가 한가할 때만 I/O를 해요
예: ionice -c 3 cp big.img /backup # 다른 작업을 덜 방해해요`,
nohup:`터미널이 끊겨도 계속 실행해요
nohup 명령 [인자]... &
&  뒤에서 실행해요
nohup.out  출력을 안 정하면 이 파일에 쌓여요
예: nohup ./batch.sh > batch.log 2>&1 & # 접속을 끊어도 계속 돌아요`,
setsid:`새 세션에서 명령을 실행해요
setsid 명령
명령  터미널과 분리해 실행할 명령이에요
예: setsid ./agent.sh # 터미널 신호를 받지 않아요`,
timeout:`정한 시간이 지나면 명령을 멈춰요. 멈추면 종료 코드 124
timeout [옵션] 시간 명령
-s 신호  보낼 신호
-k 시간  그래도 안 끝나면 강제 종료할 시간
예: timeout 5 curl -s http://db:5432 # 무한정 기다리지 않아요`,
watch:`명령을 주기적으로 다시 실행해 보여줘요
watch [옵션] 명령
-n 초  간격 (기본 2초)
-d  바뀐 곳을 강조해요
q  나가요
예: watch -n 5 'df -h /var' # 공간 변화를 지켜봐요`,
time:`명령이 걸린 시간을 재요
time 명령
real, user, sys  전체 시간, 프로그램 시간, 커널 시간
예: time gzip -k big.log # 걸린 시간 확인`,
stdbuf:`출력 버퍼 방식을 바꿔 실행해요
stdbuf -oL 명령
-oL  한 줄씩 바로 내보내요
예: stdbuf -oL tail -f app.log | grep ERROR # 파이프에서 늦게 나오는 걸 줄여요`,
flock:`잠금 파일로 같은 작업이 겹치지 않게 해요
flock [옵션] 잠금파일 명령 · flock [옵션] 잠금파일 -c '명령'
-n  이미 잠겨 있으면 바로 실패해요
-w 초  이만큼만 기다려요
-c 명령  셸 명령 문자열을 실행해요
-u  잠금을 풀어요
예: flock -n /tmp/backup.lock /opt/backup.sh # cron 작업이 겹치지 않게
예: exec 9>/tmp/a.lock; flock -n 9 || exit 1 # 스크립트 첫머리에서. 스크립트가 끝나면 풀려요`,

/* ───── 셸 ───── */
bash:`리눅스의 기본 셸이에요. 스크립트를 실행해요
bash [옵션] [스크립트 [인자]...] · bash -c '명령'
-c 문자열  그 명령을 실행해요
-n  실행하지 않고 문법만 검사해요
-x  실행하는 명령을 하나씩 보여줘요
-e  명령이 실패하면 바로 끝내요
-u  없는 변수를 쓰면 오류로 봐요
-o pipefail  파이프 중간 실패도 실패로 봐요
$0, $1, $#  스크립트 이름, 첫 인자, 인자 개수
"$@"  모든 인자를 각각 그대로
$?, $$, $!  직전 종료 코드, 셸 PID, 뒤에서 돌린 마지막 PID
$변수, "\${변수}"  값을 꺼내요. 따옴표로 감싸면 공백이 있어도 안전해요
\${변수:-기본값}  비어 있으면 기본값
$(명령), $((식))  명령 결과, 정수 계산
>, >>, 2>, 2>&1  출력 저장, 덧붙이기, 오류 저장, 오류를 출력과 합치기
<, |  입력으로 읽기, 다음 명령에 넘기기
<<EOF … EOF  여러 줄을 입력으로 줘요
&&, ||  앞이 성공하면, 실패하면
if …; then …; fi  조건 실행
for x in …; do …; done  반복
while read -r line; do …; done < 파일  한 줄씩 처리
case "$1" in start) … ;; esac  값에 따라 나눠요
이름() { …; }  함수를 만들어요
예: bash -n deploy.sh # 문법 검사
예: bash -x deploy.sh # 어디서 잘못되는지 따라가요
예: set -euo pipefail # 스크립트 첫머리에 두면 안전해요`,
sh:`bash를 sh 이름으로 실행해요
sh [스크립트] [인자]...
-c 문자열  그 명령을 실행해요
-n  문법만 검사해요
-x  실행 과정을 보여줘요
예: sh install.sh # 스크립트 실행`,
export:`변수를 자식 프로세스에도 넘겨요
export 이름=값
-p  넘기는 변수 목록
-n  넘기지 않게 해요
예: export PATH="$PATH:/opt/app/bin" # 계속 쓰려면 ~/.bashrc에 적어요`,
unset:`변수나 함수를 지워요
unset [옵션] 이름...
-v  변수
-f  함수
예: unset http_proxy https_proxy # 프록시 설정 해제`,
set:`셸 옵션을 켜고 끄거나 위치 인자를 정해요
set [옵션] [-- 인자...]
-e  명령이 실패하면 멈춰요
-u  없는 변수를 쓰면 오류
-x  실행하는 명령을 보여줘요
-o pipefail  파이프 중간 실패를 알려줘요
+x  끌 때는 + 를 써요
--  뒤의 값을 $1, $2로 넣어요
예: set -euo pipefail # 스크립트 안전 설정`,
shopt:`bash의 추가 옵션을 켜고 꺼요
shopt -s 이름 · shopt -u 이름
-s  켜요
-u  꺼요
nullglob  맞는 파일이 없으면 무늬를 지워요
예: shopt -s nullglob # for f in *.log 를 안전하게`,
env:`환경 변수를 보거나 바꿔서 실행해요
env [옵션] [이름=값]... [명령]
-i  빈 환경에서 실행해요
-u 이름  그 변수를 빼요
예: env | grep -i proxy # 프록시 설정 확인
예: env LANG=C date # 한 번만 언어를 바꿔요`,
printenv:`환경 변수 값을 출력해요
printenv [이름]
이름  없으면 모두 보여줘요
예: printenv PATH # PATH 확인`,
envsubst:`글 안의 $변수를 환경 변수 값으로 바꿔요
envsubst < 템플릿 > 결과
입력  export한 변수만 바뀌어요
예: envsubst < app.conf.tpl > app.conf # 설정 파일 만들기`,
alias:`긴 명령에 짧은 별명을 붙여요
alias [이름='명령']
-p  별명 목록을 봐요
예: alias ll='ls -alF' # 계속 쓰려면 ~/.bashrc에 적어요`,
unalias:`별명을 없애요
unalias 이름
-a  모두 없애요
예: unalias ll # 별명 해제`,
source:`파일의 명령을 지금 셸에서 실행해요
source 파일 [인자]... · . 파일
파일  실행 권한이 없어도 돼요
예: source ~/.bashrc # 바꾼 설정 바로 적용`,
".":`source와 같아요. 파일을 지금 셸에서 실행해요
. 파일 [인자]...
파일  읽어서 실행할 파일이에요
예: . /etc/profile # 전역 설정 다시 읽기`,
exec:`셸을 다른 명령으로 갈아끼우거나 출력을 영구히 돌려요
exec 명령 · exec >파일
명령  지금 셸 대신 실행해요. 끝나면 셸도 끝나요
>파일  이 뒤의 모든 출력을 파일로 보내요
예: exec >>/var/log/job.log 2>&1 # 스크립트 전체 출력 기록`,
command:`함수나 별명을 건너뛰고 명령을 실행하거나 있는지 확인해요
command [-v] 이름
-v  명령 위치나 종류를 알려줘요
예: command -v jq >/dev/null || echo "jq가 없어요" # 설치 확인`,
type:`이름이 별명, 함수, 내장, 파일 중 무엇인지 알려줘요
type [옵션] 이름...
-t  종류만 한 낱말로
-a  찾을 수 있는 것을 모두
예: type -a python3 # 어떤 것이 실행되는지`,
which:`명령 실행 파일의 위치를 알려줘요
which 이름...
이름  PATH에서 찾을 명령
예: which java # 어느 경로의 자바인지`,
whereis:`실행 파일과 설명서 위치를 알려줘요
whereis 이름
이름  찾을 명령
예: whereis nginx # 위치 확인`,
history:`지금까지 입력한 명령을 보여줘요
history [수]
-c  기록을 비워요
-d 번호  그 기록만 지워요
-w, -a  기록을 파일에 저장해요
!!, !번호  바로 전 명령, 그 번호의 명령을 다시 실행해요
Ctrl+R  지난 명령을 검색해요
예: history | grep systemctl # 전에 쓴 명령 찾기`,
ulimit:`셸이 쓸 수 있는 자원 한도를 보거나 바꿔요
ulimit [옵션] [값]
-a  모든 한도
-n  열 수 있는 파일 수
-u  사용자 프로세스 수
-H, -S  하드, 소프트 한도
예: ulimit -n # "Too many open files"일 때 확인`,
read:`한 줄을 읽어 변수에 담아요
read [옵션] 이름...
-r  역슬래시를 그대로 읽어요 (거의 항상 써요)
-p 문구  묻는 말을 보여줘요
-s  입력을 숨겨요
-a 이름  배열로 나눠 담아요
-d 글자  줄 끝 글자를 바꿔요
-n 수  이 글자 수만 읽어요
예: read -r -p "계속할까요? [y/N] " a # 확인받기
예: while read -r ip name; do echo "$name $ip"; done < hosts.txt # 파일 한 줄씩`,
mapfile:`입력의 줄들을 배열에 담아요
mapfile -t 배열
-t  줄 끝의 줄바꿈을 빼요
예: mapfile -t hosts < hosts.txt # 파일을 배열로`,
readarray:`mapfile과 같아요
readarray -t 배열
-t  줄바꿈을 빼요
예: readarray -t list < list.txt # 배열로 읽기`,
trap:`신호를 받거나 셸이 끝날 때 실행할 명령을 정해요
trap '명령' 신호...
EXIT  스크립트가 끝날 때
INT, TERM  Ctrl+C, 종료 요청
-  trap - 신호 로 해제해요
-l  신호 목록
예: trap 'rm -f "$tmp"' EXIT # 임시 파일을 꼭 지워요`,
jobs:`이 셸에서 뒤로 돌린 작업 목록을 봐요
jobs [옵션]
-l  PID도 보여줘요
-p  PID만
예: jobs -l # 작업 번호 확인`,
bg:`멈춘 작업을 뒤에서 다시 실행해요
bg [%번호]
%번호  작업 번호. 없으면 최근 것
예: bg %1 # Ctrl+Z로 멈춘 것을 뒤에서 계속`,
fg:`뒤의 작업을 앞으로 가져와요
fg [%번호]
%번호  작업 번호. 없으면 최근 것
예: fg %1 # 다시 화면에서 보기`,
disown:`작업을 셸에서 떼어 접속이 끊겨도 남게 해요
disown [옵션] [%번호]
-a  모든 작업
-h  목록에는 두고 끊김 신호만 막아요
예: ./long.sh & disown # 이미 돌린 작업 살리기`,
wait:`뒤에서 도는 작업이 끝나기를 기다려요
wait [PID 또는 %번호]
번호  없으면 모두 기다려요
예: ./a.sh & ./b.sh & wait # 둘 다 끝날 때까지`,
pushd:`지금 폴더를 쌓아 두고 이동해요
pushd 폴더
폴더  이동할 곳. popd로 돌아와요
예: pushd /var/log; ls; popd # 잠깐 다녀와요`,
popd:`pushd로 쌓아 둔 폴더로 돌아가요
popd
popd  인자 없이 실행해요
예: popd # 이전 위치로`,
dirs:`쌓아 둔 폴더 목록을 봐요
dirs
dirs  인자 없이 실행해요
예: dirs # 스택 확인`,
help:`bash 내장 명령의 도움말을 봐요
help [이름]
이름  없으면 내장 명령 목록
예: help cd # cd 설명`,
exit:`셸이나 스크립트를 끝내요
exit [코드]
0  성공
1~255  실패. 호출한 쪽에서 $? 로 확인해요
예: exit 1 # 실패로 끝내기`,
logout:`로그인 셸을 끝내요
logout [코드]
코드  종료 코드
예: logout # 접속 종료`,
return:`함수를 끝내고 값을 돌려줘요
return [코드]
코드  0은 성공
예: return 1 # 함수 실패`,
shift:`위치 인자를 앞에서부터 밀어요
shift [수]
수  밀 개수 (기본 1)
예: while [ $# -gt 0 ]; do echo "$1"; shift; done # 인자 하나씩`,
getopts:`스크립트의 -a 같은 옵션을 해석해요
getopts 옵션문자열 변수
a:  콜론이 붙으면 값을 받는 옵션
OPTARG, OPTIND  옵션 값, 다음 위치
예: while getopts "f:v" o; do case $o in f) f=$OPTARG;; v) v=1;; esac; done # 옵션 처리`,
local:`함수 안에서만 쓰는 변수를 만들어요
local 이름=값
이름  함수가 끝나면 사라져요
예: local dir=$1 # 함수 지역 변수`,
declare:`변수와 함수를 정의하거나 확인해요
declare [옵션] [이름]
-p  변수 내용을 보여줘요
-f  함수 내용
-F  함수 이름만
-a, -A  배열, 연관 배열
예: declare -p PATH # 값과 속성 확인`,
readonly:`바꿀 수 없는 변수를 만들어요
readonly 이름=값
이름  이후에 고치거나 지울 수 없어요
예: readonly APP_DIR=/opt/app # 상수`,
eval:`문자열을 다시 한 번 명령으로 해석해 실행해요
eval 문자열
문자열  믿을 수 없는 입력에는 쓰지 마세요
예: cmd='echo $HOME'; eval "$cmd" # 두 번 해석`,
let:`정수 계산을 해요
let 식
식  보통은 $(( ))를 써요
예: let n+=1 # 1 더하기`,

/* ───── 설명서·편집기 ───── */
man:`명령 설명서를 보여줘요
man 이름 · man -k 낱말 · man -f 이름
-k  설명에서 낱말을 찾아요
-f  한 줄 설명만 봐요
/낱말  설명서 안에서 찾아요
q  나가요
예: man tar # tar 설명 보기
예: man -k 압축 # 압축 관련 명령 찾기`,
whatis:`명령의 한 줄 설명을 보여줘요
whatis 이름...
이름  알아볼 명령
예: whatis ss # 무엇을 하는 명령인지`,
apropos:`설명에 낱말이 들어간 명령을 찾아요
apropos 낱말
낱말  이름이나 설명에서 찾아요
예: apropos 디스크 # 디스크 관련 명령`,
vi:`터미널 편집기 vim이에요. 일반 모드와 입력 모드가 있어요
vi [옵션] 파일
+수  그 줄에서 열어요 (+ 만 쓰면 끝, +/낱말은 검색 위치)
-R  읽기 전용으로 열어요
i, a, o  커서 앞에 입력, 뒤에 입력, 아랫줄에 입력 (I, A, O는 줄 처음, 줄 끝, 윗줄)
Esc  일반 모드로 돌아가요
h j k l  왼쪽, 아래, 위, 오른쪽
w, b, 0, $  다음 낱말, 이전 낱말, 줄 처음, 줄 끝
gg, G, 5G  파일 처음, 끝, 5번째 줄
x, dd, D, cw  글자 지우기, 줄 지우기, 줄 끝까지 지우기, 낱말 바꾸기
yy, p, P  줄 복사, 뒤에 붙이기, 앞에 붙이기
u, Ctrl+R, .  되돌리기, 다시 하기, 직전 작업 반복
v, V, Ctrl+V  글자, 줄, 블록 선택
/낱말, n, N  찾기, 다음, 이전
:w, :q, :wq, :q!  저장, 나가기, 저장하고 나가기, 버리고 나가기
:%s/옛/새/g  파일 전체 바꾸기 (gc는 하나씩 확인)
:set nu, :set paste  줄 번호 보기, 붙여넣기 모드
:e 파일, :r 파일, :!명령  다른 파일 열기, 내용 끼워 넣기, 셸 명령
:w !sudo tee %  권한 없이 연 파일을 관리자 권한으로 저장해요
예: vi +/Listen /etc/nginx/nginx.conf # Listen 위치에서 열어요
예: vi -R /var/log/messages # 실수로 안 바꾸게`,
view:`vi를 읽기 전용으로 열어요
view 파일
:q  나가요
예: view /etc/passwd # 보기만 할 때`,
ex:`vi 편집기를 열어요
ex 파일
:wq  저장하고 나가요
예: ex notes.txt # 파일 편집`,
clear:`화면을 지워요
clear
Ctrl+L  같은 일을 하는 단축키예요
예: clear # 화면 정리`,
reset:`깨진 터미널 화면을 되돌려요
reset
reset  인자 없이 실행해요
예: reset # 바이너리를 cat해서 글자가 깨졌을 때`,
stty:`터미널 설정을 보여줘요
stty [size]
size  화면의 줄 수와 칸 수
예: stty size # 화면 크기`,
tput:`터미널 색과 크기를 다뤄요
tput 이름
cols, lines  칸 수, 줄 수
bold, setaf 1, sgr0  굵게, 빨간색, 원래대로
예: echo "$(tput setaf 1)실패$(tput sgr0)" # 색 넣기`,

/* ───── 계정·권한 ───── */
useradd:`새 계정을 만들어요 (root)
useradd [옵션] 계정
-m  홈 폴더를 만들어요 (일반 계정은 기본)
-M  홈 폴더를 만들지 않아요
-d 경로  홈 위치를 정해요
-s 셸  로그인 셸 (서비스 계정은 /sbin/nologin)
-g 그룹  기본 그룹
-G 그룹들  보조 그룹 (쉼표)
-u 번호  UID 지정
-c 설명  설명(이름 등)
-r  시스템 계정
-e 날짜  계정 만료일
예: sudo useradd -m -G wheel kim # sudo를 쓸 수 있는 계정
예: sudo useradd -r -s /sbin/nologin appsvc # 로그인하지 않는 서비스 계정`,
adduser:`useradd와 같아요
adduser [옵션] 계정
-m  홈 폴더를 만들어요
-G 그룹들  보조 그룹
예: sudo adduser lee # 계정 만들기`,
usermod:`계정 설정을 바꿔요 (root)
usermod [옵션] 계정
-aG 그룹  보조 그룹을 추가해요. -a를 빼면 기존 그룹이 지워져요
-G 그룹들  보조 그룹을 통째로 바꿔요
-g 그룹  기본 그룹
-s 셸  로그인 셸
-d 경로  홈 경로 (-m은 내용도 옮겨요)
-l 새이름  계정 이름 바꾸기
-L, -U  잠그기, 풀기
-e 날짜  만료일
-c 설명  설명 바꾸기
예: sudo usermod -aG wheel kim # 다시 로그인해야 적용돼요`,
userdel:`계정을 지워요 (root)
userdel [옵션] 계정
-r  홈 폴더와 메일도 지워요
-f  로그인 중이어도 지워요
예: sudo userdel -r temp # 임시 계정 정리`,
groupadd:`그룹을 만들어요 (root)
groupadd [옵션] 그룹
-g 번호  GID 지정
-r  시스템 그룹
예: sudo groupadd devops # 팀 그룹`,
groupdel:`그룹을 지워요 (root)
groupdel 그룹
그룹  어떤 계정의 기본 그룹이면 지울 수 없어요
예: sudo groupdel oldteam # 그룹 정리`,
groupmod:`그룹 이름을 바꿔요 (root)
groupmod -n 새이름 그룹
-n 이름  새 그룹 이름
예: sudo groupmod -n platform devops # 이름 변경`,
gpasswd:`그룹에 계정을 넣거나 빼요 (root)
gpasswd -a 계정 그룹 · gpasswd -d 계정 그룹
-a 계정  넣어요
-d 계정  빼요
예: sudo gpasswd -d kim wheel # sudo 권한 회수`,
passwd:`비밀번호를 바꾸거나 계정을 잠가요
passwd [옵션] [계정]
-l  비밀번호를 잠가요 (root)
-u  잠금을 풀어요
-S  상태를 봐요
-e  다음 로그인 때 바꾸게 해요
-d  비밀번호를 지워요 (조심해요)
-n 일, -x 일, -w 일  최소 사용, 최대 사용, 경고 일수
--stdin  입력에서 새 비밀번호를 읽어요
예: passwd # 내 비밀번호 바꾸기
예: sudo passwd -e kim # 초기 비밀번호를 첫 접속에서 바꾸게 해요`,
chpasswd:`여러 계정의 비밀번호를 한 번에 바꿔요 (root)
echo '계정:비밀번호' | chpasswd
입력  한 줄에 계정:비밀번호
예: sudo chpasswd < users.txt # 다 쓴 파일은 바로 지워요`,
chage:`비밀번호 만료 정책을 보거나 바꿔요
chage [옵션] 계정
-l  현재 정책 보기
-M 일  최대 사용 일수
-m 일  최소 사용 일수
-W 일  만료 전 경고 일수
-I 일  만료 뒤 잠기기까지 일수
-E 날짜  계정 만료일 (-1은 없음)
-d 날짜  마지막 변경일 (0이면 다음 로그인 때 변경)
예: chage -l kim # 비밀번호가 만료됐는지 확인`,
faillock:`로그인 실패로 잠긴 계정을 확인하고 풀어요 (root)
faillock --user 계정 [--reset]
--user 계정  대상 계정
--reset  실패 기록을 지워 잠금을 풀어요
예: sudo faillock --user kim --reset # 잠금 해제`,
getent:`계정, 그룹, 호스트 정보를 조회해요
getent 종류 [이름]
passwd, group  계정, 그룹 (LDAP 같은 외부 계정도 포함)
shadow  비밀번호 정보 (root)
hosts  이름 해석 결과
services  서비스 포트 번호
예: getent hosts db01 # 이름이 어떤 IP로 풀리는지`,
chsh:`로그인 셸을 바꿔요
chsh -s 셸 [계정] · chsh -l
-s 셸  새 셸
-l  쓸 수 있는 셸 목록
예: chsh -l # 목록 보기`,
sudo:`다른 계정(보통 root) 권한으로 명령을 실행해요
sudo [옵션] 명령
-u 계정  그 계정으로 실행해요
-i  root의 로그인 셸을 열어요
-s  셸을 열어요
-l  내가 쓸 수 있는 명령 확인
-v  인증 시간을 갱신해요
-k  저장된 인증을 지워요
-n  비밀번호를 묻지 않고, 필요하면 실패해요
-E  지금 환경 변수를 유지해요
-b  뒤에서 실행해요
-e  파일을 편집기로 고쳐요
-S  비밀번호를 입력(파이프)에서 읽어요
예: sudo -l # 내 권한 확인
예: sudo -u postgres whoami # 서비스 계정으로 실행
예: echo x | sudo tee /etc/file # 리다이렉션에는 sudo가 안 먹어서 tee를 써요`,
sudoedit:`관리자 파일을 편집기로 고쳐요 (sudo -e)
sudoedit 파일
파일  고칠 파일
예: sudoedit /etc/hosts # 안전하게 편집`,
su:`다른 계정으로 바꿔요
su [-] [계정] · su - 계정 -c '명령'
-  그 계정의 로그인 환경까지 새로 읽어요
-c 명령  명령 하나만 실행해요
-s 셸  사용할 셸
예: su - postgres # 서비스 계정 환경으로 전환`,
runuser:`root가 비밀번호 없이 다른 계정으로 실행해요
runuser -u 계정 -- 명령
-u 계정  실행할 계정
--  뒤는 명령이에요
예: sudo runuser -u nginx -- ls /var/www # 그 계정 권한으로 확인`,
visudo:`sudoers 파일을 문법 검사하며 고쳐요 (root)
visudo [-f 파일] · visudo -c
-c  문법만 검사해요
-f 파일  그 파일을 고치거나 검사해요 (/etc/sudoers.d/ 아래)
계정 호스트=(대상) 명령  규칙 형식이에요
%그룹  그룹에 주는 규칙
NOPASSWD:  비밀번호를 묻지 않아요. 꼭 필요한 명령에만 써요
명령  전체 경로로 적어요. 여러 개는 쉼표, ALL은 전부
예: sudo visudo -f /etc/sudoers.d/deploy # deploy ALL=(root) NOPASSWD: /usr/bin/systemctl restart app
예: sudo visudo -c # 문법이 깨지면 sudo가 안 돼요`,
vipw:`/etc/passwd를 편집해요 (root)
vipw
vipw  보통은 usermod를 써요
예: sudo vipw # 직접 편집`,

/* ───── 서비스·로그·예약 ───── */
systemctl:`systemd 서비스를 관리해요
systemctl [옵션] 명령 [유닛]...
status 유닛  상태와 최근 로그를 봐요
start, stop, restart  시작, 중지, 다시 시작
reload 유닛  끊지 않고 설정을 다시 읽어요
enable, disable  부팅 때 자동 시작 켜기, 끄기 (--now는 지금도 함께)
is-active, is-enabled, is-failed  상태만 확인해요
list-units  올라온 유닛 목록
list-unit-files  설치된 유닛 파일과 자동 시작 여부
list-timers  타이머의 다음 실행 시각
--failed  실패한 유닛만
-t service, --state=running  종류나 상태로 걸러요
-a  꺼진 것도 봐요
daemon-reload  유닛 파일을 고친 뒤 꼭 실행해요
cat 유닛  유닛 파일 내용
edit 유닛  덮어쓰기 설정을 만들어요 (--full은 전체 복사본)
show 유닛 -p 이름  속성 값을 봐요 (--value는 값만)
mask, unmask  아예 시작하지 못하게 막기, 풀기
reset-failed  실패 표시를 지워요
kill -s 신호 유닛  유닛의 프로세스에 신호를 보내요
--no-pager  한 번에 출력해요
예: sudo systemctl enable --now nginx # 지금 켜고 부팅 때도 켜요
예: systemctl --failed # 문제 있는 서비스 찾기
예: sudo systemctl daemon-reload && sudo systemctl restart app # 유닛 수정 뒤`,
journalctl:`systemd 로그(journal)를 봐요
journalctl [옵션]
-u 유닛  그 서비스의 로그만
-f  새 로그를 계속 봐요
-n 수  마지막 몇 줄
-e  끝에서부터 열어요
-r  최신 것부터
-b  이번 부팅 이후만
-S 시각, --since  그 뒤 ("today", "1 hour ago", "2026-12-31 09:00")
-U 시각, --until  그 전
-p 수준  err면 err 이상만 (warning, crit, warning..err)
-x  설명을 덧붙여요
-k  커널 메시지만
-t 이름  그 식별자만
-g 패턴  메시지에서 찾아요
-o 형식  cat(메시지만), json, short-iso
--no-pager  한 번에 출력해요
--disk-usage  로그가 차지하는 크기
--vacuum-size=500M, --vacuum-time=2weeks  오래된 로그를 정리해요
--list-boots  부팅 목록
예: journalctl -u nginx -n 50 --no-pager # 최근 50줄
예: journalctl -xeu app # 시작에 실패한 이유
예: journalctl -p err --since today # 오늘 오류만`,
service:`옛 방식 서비스 명령이에요. systemctl로 넘겨줘요
service 이름 start|stop|restart|status
status  상태를 봐요
restart  다시 시작해요
예: sudo service sshd status # systemctl status sshd와 같아요`,
chkconfig:`옛 서비스 자동 시작 도구예요. 지금은 systemctl을 써요
chkconfig --list
--list  옛 방식 목록
예: systemctl list-unit-files # 지금은 이렇게 확인해요`,
loginctl:`로그인 세션을 보여줘요
loginctl
list-sessions  세션 목록 (기본)
예: loginctl # 접속 세션 확인`,
"systemd-analyze":`부팅 시간과 유닛, 타이머 식을 점검해요
systemd-analyze [blame | verify 파일 | calendar 식]
blame  오래 걸린 유닛 순서
verify 파일  유닛 파일 문법 검사
calendar 식  OnCalendar 식의 다음 실행 시각
예: systemd-analyze calendar "*-*-* 02:00:00" # 타이머 식 확인
예: systemd-analyze verify /etc/systemd/system/app.service # 유닛 검사`,
crontab:`정해진 시각에 명령을 실행하는 cron 표를 관리해요
crontab -e · crontab -l · crontab -r · crontab 파일
-e  편집해요
-l  내용을 봐요
-r  전부 지워요. -e 와 키가 가까우니 조심해요
-i  -r 때 물어봐요
-u 계정  그 계정의 표 (root)
분 시 일 월 요일 명령  한 줄 형식. 분 0-59, 시 0-23, 일 1-31, 월 1-12, 요일 0-6(0=일요일)
*, */5, 1-5, 1,15  모두, 5마다, 범위, 여러 값
@reboot, @daily, @hourly  부팅 때, 매일 0시, 매시 정각
MAILTO=, PATH=  cron은 PATH가 짧아요. 명령은 전체 경로로 적어요
%  crontab에서는 줄바꿈이라 \\% 로 써요
/etc/crontab, /etc/cron.d/  여기는 요일 다음에 계정 칸이 하나 더 있어요
예: crontab -l # 먼저 확인해요
예: echo "0 2 * * * /opt/backup.sh >> /var/log/backup.log 2>&1" # 매일 2시, 출력을 남기는 cron 줄
예: echo "*/10 9-18 * * 1-5 /opt/check.sh" # 평일 근무 시간에 10분마다`,
logger:`시스템 로그에 메시지를 남겨요
logger [옵션] 메시지
-t 태그  식별 이름
-p 수준  user.err 처럼 중요도 지정
예: logger -t backup "백업 완료" # journalctl -t backup 으로 확인`,
logrotate:`로그를 돌려 쌓이지 않게 해요
logrotate [옵션] 설정파일
-d  바꾸지 않고 무엇을 할지 보여줘요
-f  지금 강제로 돌려요
-v  자세히 보여줘요
daily, weekly, rotate 7  주기와 보관 개수 (설정 파일 안)
compress, missingok, notifempty  압축, 없어도 통과, 비면 건너뛰기
copytruncate  파일을 복사한 뒤 비워요
postrotate … endscript  돌린 뒤 실행할 명령
예: sudo logrotate -d /etc/logrotate.d/app # 먼저 시험해요`,
reboot:`서버를 다시 켜요 (root)
reboot
reboot  접속이 끊겨요. 서버 이름과 접속자를 먼저 확인해요
예: hostname; w; sudo reboot # 확인하고 재부팅`,
shutdown:`서버를 끄거나 다시 켜요 (root)
shutdown [옵션] [시각]
-h  꺼요
-r  다시 켜요
-c  예약을 취소해요
예: sudo shutdown -r now # 바로 재부팅`,
poweroff:`서버를 꺼요 (root)
poweroff
poweroff  원격 서버는 다시 켤 방법이 있는지 먼저 확인해요
예: sudo poweroff # 전원 끄기`,

/* ───── 네트워크 ───── */
curl:`URL로 요청을 보내고 응답을 받아요
curl [옵션] URL...
-s  진행 표시를 숨겨요
-S  -s여도 오류는 보여줘요
-I  응답 머리글만 (HEAD)
-i  머리글과 본문
-v  주고받는 과정을 자세히
-L  리다이렉트를 따라가요
-o 파일  저장할 이름
-O  URL의 파일 이름으로 저장
-X 방식  GET, POST, PUT, DELETE
-d 데이터  본문을 보내요 (@파일도 돼요)
-H 머리글  "Content-Type: application/json"
-u 계정:암호  기본 인증
-f  400 이상이면 실패 코드 22
-k  인증서 검사를 건너뛰어요. 시험할 때만
--cacert 파일  사내 CA 인증서 지정
-m 초  전체 시간 제한
--connect-timeout 초  연결 시간 제한
-w 형식  "%{http_code} %{time_total}" 같은 결과 출력
--resolve 호스트:포트:IP  그 이름을 정한 IP로 접속
--retry 수  실패하면 다시 시도
-A 문자열  User-Agent
예: curl -s -o /dev/null -w "%{http_code}\\n" http://localhost:8080/health # 상태 코드만
예: curl -fsSLO http://repo.local/pkg.tar.gz # 실패를 숨기지 않고 받기
예: curl -v https://web.local # 연결이 어디서 막히는지`,
ip:`네트워크 인터페이스, 주소, 경로를 봐요
ip [-br] addr|route|link|neigh [명령]
a, addr  IP 주소 목록
r, route  라우팅 표
link  인터페이스 상태
neigh  이웃(ARP) 표
-br  한 줄씩 짧게
route get IP  그 주소로 갈 때 쓰는 경로
addr add IP/길이 dev 이름  임시 주소 추가 (root, 재부팅하면 사라져요)
route add 망 via 게이트웨이  임시 경로 추가 (root)
link set 이름 up|down  켜고 끄기. 접속 중인 걸 내리면 끊겨요
예: ip -br a # 내 IP를 짧게
예: ip route get 10.0.0.20 # 어느 길로 나가는지`,
ss:`열린 포트와 연결을 보여줘요
ss [옵션] [조건]
-l  대기 중(LISTEN)인 것
-t, -u  TCP, UDP
-n  이름 대신 숫자
-p  쓰는 프로세스 (남의 것은 root)
-a  모두
-s  요약
-H  제목 줄 없이
sport = :80  내 포트가 80인 것 (dport는 상대)
state established  그 상태만
예: sudo ss -ltnp # 어떤 프로그램이 어느 포트를 여는지
예: ss -tn state established # 지금 연결`,
netstat:`포트와 연결을 보는 옛 도구예요 (지금은 ss)
netstat [옵션]
-l  대기 중
-n  숫자로
-t, -u  TCP, UDP
-p  프로세스
-a  모두
-r  라우팅 표
예: sudo netstat -lntp # ss -lntp와 비슷해요`,
ifconfig:`네트워크 인터페이스를 보는 옛 도구예요 (지금은 ip)
ifconfig
ifconfig  주소와 MAC을 봐요
예: ip a # 지금은 이렇게 써요`,
route:`라우팅 표를 보는 옛 도구예요 (지금은 ip route)
route -n
-n  숫자로 보여줘요
예: ip r # 지금은 이렇게 써요`,
ping:`상대 서버까지 연결되는지 확인해요
ping [옵션] 호스트
-c 수  이 횟수만 보내요
-i 초  보내는 간격
-W 초  응답을 기다리는 시간
예: ping -c 3 db01 # 세 번만. 방화벽이 ICMP를 막으면 안 와도 살아 있을 수 있어요`,
traceroute:`목적지까지 거치는 경로를 보여줘요
traceroute 호스트
호스트  * * * 는 응답이 없는 구간이에요
예: traceroute 10.20.0.5 # 어디서 끊기는지`,
tracepath:`경로를 확인해요 (root 없이 써요)
tracepath 호스트
호스트  목적지
예: tracepath web01 # 경로 확인`,
nslookup:`이름의 IP를 조회해요
nslookup 이름 [DNS서버]
이름  조회할 호스트
예: nslookup web.corp.local # DNS 확인`,
host:`이름과 IP를 간단히 조회해요
host 이름
이름  호스트나 IP
예: host db01.corp.local # 주소 확인`,
dig:`DNS 조회를 자세히 해요
dig [@서버] 이름 [종류]
+short  답만 보여줘요
@서버  물어볼 DNS 서버
-x IP  IP로 이름을 거꾸로 찾아요
예: dig +short web.corp.local # IP만
예: dig @10.0.0.5 web.corp.local # 특정 DNS에 묻기`,
nmcli:`NetworkManager 설정을 보고 바꿔요
nmcli [device|connection] [명령]
device status  장치 상태
device show  주소, 게이트웨이, DNS
connection show  연결 목록 (이름을 붙이면 상세)
connection modify 이름 ipv4.dns 주소  DNS 설정 (root)
connection up|down 이름  적용, 끊기 (root). 접속 중이면 조심해요
예: nmcli device show # 현재 설정
예: sudo nmcli con mod ens192 ipv4.dns 10.0.0.5 # 고친 뒤 con up으로 적용`,
tcpdump:`네트워크 패킷을 잡아 봐요 (root)
tcpdump [옵션] [조건]
-c 수  이 개수만 잡아요
port 번호  그 포트만
예: sudo tcpdump -c 10 port 80 # 요청이 서버까지 오는지 확인`,
nc:`포트 연결을 시험하거나 잠깐 열어요
nc [옵션] 호스트 포트 · nc -l 포트
-z  데이터 없이 연결만 확인
-v  결과를 자세히
-w 초  시간 제한
-l  그 포트에서 기다려요
예: nc -zv db01 5432 # 방화벽이 열렸는지
예: nc -l 9000 # 임시로 열어 상대에서 접속 시험`,
ncat:`nc와 같아요
ncat [옵션] 호스트 포트
-z  연결만 확인
-v  자세히
예: ncat -zv web01 443 # 포트 확인`,
telnet:`포트에 TCP 연결이 되는지 볼 때 써요
telnet 호스트 포트
호스트 포트  Connected가 나오면 열린 거예요. 암호화가 없어요
예: telnet mail01 25 # 연결 확인`,
ssh:`다른 서버에 안전하게 접속해요
ssh [옵션] [계정@]호스트 [명령]
-p 포트  접속 포트
-i 키파일  개인 키 지정
-l 계정  접속 계정
-J 중계서버  점프 서버를 거쳐 접속
-L 로컬포트:대상:포트  내 포트를 원격 너머로 연결(터널)
-N  명령 없이 터널만
-f  뒤에서 실행
-o 이름=값  설정 지정 (BatchMode=yes, ConnectTimeout=5)
-t  터미널을 강제로 할당 (원격 sudo에 필요)
-n  표준 입력을 읽지 않아요
-V  버전
~/.ssh/config  Host, HostName, User, Port, IdentityFile, ProxyJump를 적어 두면 짧게 접속해요
~/.ssh/authorized_keys  서버에 등록된 공개 키 (권한 600, 폴더 700)
~/.ssh/known_hosts  접속한 서버의 지문
exit  접속을 끝내요
예: ssh ops@web01 'df -h /' # 원격에서 한 번 실행
예: ssh -J bastion ops@10.0.1.5 # 점프 서버 거치기
예: ssh -L 5432:db01:5432 ops@bastion -N # DB 터널
예: ssh -p 2222 ops@web01 # 다른 포트로 접속`,
"ssh-keygen":`SSH 키를 만들고 다뤄요
ssh-keygen [옵션]
-t 종류  ed25519, rsa, ecdsa
-f 파일  키 파일 이름
-N 암호  키 암호
-C 설명  주석
-R 호스트  known_hosts에서 그 서버를 지워요
-F 호스트  known_hosts에서 찾아요
-l  키 지문을 봐요
-y  개인 키에서 공개 키를 뽑아요
-q  조용히
예: ssh-keygen -t ed25519 -C "kim@work" # 새 키
예: ssh-keygen -R web01 # 서버를 재설치해 지문이 바뀌었을 때 (이유를 먼저 확인해요)`,
"ssh-copy-id":`내 공개 키를 서버에 등록해요
ssh-copy-id [옵션] [계정@]호스트
-i 파일  등록할 키
-p 포트  접속 포트
예: ssh-copy-id -i ~/.ssh/id_ed25519.pub ops@web01 # 이후 키로 접속`,
scp:`SSH로 파일을 복사해요
scp [옵션] 원본 대상 (원격은 계정@호스트:경로)
-r  폴더 통째로
-p  시간과 권한 유지
-P 포트  포트 (대문자 P)
-i 키  개인 키
-J 중계서버  점프 서버
-q  진행 표시 없이
예: scp pkg.tar.gz ops@web01:/tmp/ # 올리기
예: scp -r ops@web01:/var/log/app ./logs # 받기`,
rsync:`바뀐 것만 골라 파일을 맞춰요
rsync [옵션] 원본 대상
-a  권한, 시간, 링크를 지키며 폴더째 (rlptgoD)
-v  옮기는 파일을 보여줘요
-n  실제로 바꾸지 않고 시험해요 (--dry-run)
-z  압축해 전송
-r  폴더째
--delete  원본에 없는 대상 파일을 지워요. -n으로 먼저 확인해요
--exclude=무늬  빼고 복사 (--exclude-from=파일)
-u  대상이 더 새것이면 건너뛰어요
-c  시간 대신 내용으로 비교
-e 명령  원격 셸 ("ssh -p 2222")
-i  무엇이 바뀌는지 항목별 표시
-P  진행률을 보여줘요
--ignore-existing  이미 있는 파일은 건너뛰어요
-q  조용히
원본/  끝의 / 가 있으면 폴더 안의 내용만, 없으면 폴더째 복사해요
예: rsync -avn --delete src/ ops@web01:/srv/app/ # 먼저 시험
예: rsync -av --exclude='*.log' app/ /backup/app/ # 로그 빼고 백업
예: rsync -avz -e "ssh -p 2222" data/ ops@db01:/data/ # 포트 지정`,
"firewall-cmd":`firewalld 방화벽을 관리해요 (root)
firewall-cmd [옵션]
--state  켜져 있는지
--list-all  지금 영역의 규칙
--list-ports, --list-services  열린 포트, 서비스
--add-port=8080/tcp  포트 열기 (--remove-port로 닫기)
--add-service=http  서비스 열기 (--remove-service)
--add-rich-rule=규칙  출발지 제한 같은 세부 규칙
--query-port=8080/tcp  열렸는지 확인
--permanent  저장해요. 바로 적용되진 않아요
--reload  저장한 규칙을 적용해요
--runtime-to-permanent  지금 규칙을 저장해요
--get-services  정의된 서비스 이름
예: sudo firewall-cmd --permanent --add-port=8080/tcp && sudo firewall-cmd --reload # 저장하고 적용
예: sudo firewall-cmd --list-all # 확인`,
iptables:`커널 방화벽 규칙을 봐요 (root)
iptables -L
-L  규칙 목록. Rocky 9은 firewalld를 주로 써요
예: sudo iptables -L # 규칙 확인`,
nft:`nftables 규칙을 봐요 (root)
nft list ruleset
list ruleset  전체 규칙
예: sudo nft list ruleset # firewalld가 만든 규칙 확인`,
openssl:`인증서와 암호 관련 작업을 해요
openssl 명령 [옵션]
x509 -in 파일 -noout -dates  인증서 유효 기간
-subject, -issuer, -enddate  대상, 발급자, 만료일
-text  인증서 전체 내용
-checkend 초  그 안에 만료되면 실패
s_client -connect 호스트:포트  서버 인증서 확인
req -x509 -keyout 키 -out 인증서 -days 일 -subj /CN=이름  자체 서명 인증서
rand -hex 16  임의 값
passwd 암호  비밀번호 해시
dgst 파일  SHA-256
enc  base64 변환 (-d는 되돌리기)
version  버전
예: openssl x509 -in server.crt -noout -subject -enddate # 만료 확인
예: echo | openssl s_client -connect web01:443 2>/dev/null | openssl x509 -noout -dates # 서버에 걸린 인증서`,
sshd:`SSH 서버 프로그램이에요. 설정 검사에 써요 (root)
sshd -t
-t  설정 문법 검사
-T  적용되는 설정 보기
Port, PermitRootLogin, PasswordAuthentication  /etc/ssh/sshd_config 주요 항목
예: sudo sshd -t && sudo systemctl reload sshd # 검사 뒤 적용. 지금 접속은 유지하고 새 창으로 시험해요`,
nginx:`웹 서버 nginx예요. 설정 검사에 써요
nginx [옵션]
-t  설정 문법 검사
-T  검사하고 전체 설정을 출력
-v  버전
-s reload  설정 다시 읽기
예: sudo nginx -t && sudo systemctl reload nginx # 검사 통과 뒤 적용`,
python3:`파이썬 3 실행기예요
python3 -V · python3 -m json.tool 파일
-V  버전
-m json.tool  JSON 검사와 정리
-c 코드  짧은 코드 실행
예: python3 -m json.tool config.json # JSON 문법 확인`,

/* ───── 패키지 ───── */
rpm:`RPM 패키지를 조회하고 설치해요
rpm -q[옵션] 이름 · rpm -ivh 파일.rpm · rpm -e 이름
-q  설치됐는지 확인
-qa  설치된 전체 목록
-qi  패키지 정보
-ql  설치한 파일 목록
-qf 파일  그 파일이 어느 패키지 것인지
-qc  설정 파일 목록
-qp  설치 전 .rpm 파일을 조회 (-qpl, -qpi)
--requires  필요한 것 (-q와 함께)
--last  최근 설치 순 (-qa와 함께)
--qf 형식  "%{NAME} %{VERSION}\\n"
-V  설치 뒤 바뀐 파일 검사
-ivh  설치 (진행 표시)
-Uvh  올리거나 새로 설치
-e  지우기
--nodeps  의존성 무시. 되도록 쓰지 않아요
--test  실제로 하지 않고 검사
--force  덮어써 설치
-K  서명 확인
--import 키  GPG 키 등록
예: rpm -qf /usr/sbin/nginx # 어느 패키지인지
예: rpm -qa --last | head # 최근에 깔린 것
예: rpm -qpl pkg.rpm # 설치 전에 내용 확인`,
dnf:`저장소에서 패키지를 설치하고 관리해요
dnf [옵션] 명령 [패키지]...
install  설치 (.rpm 파일 경로도 돼요)
remove  삭제. 함께 지워지는 목록을 꼭 읽어요
upgrade, update  올리기
list [installed|available]  목록
search 낱말  이름과 설명에서 찾기
info 이름  정보
provides 파일  그 파일이 든 패키지
repolist  저장소 목록 (--all은 꺼진 것도)
check-update  올릴 것 확인 (있으면 종료 코드 100)
history  설치, 삭제 기록
clean all, makecache  캐시 비우기, 다시 만들기
-y  묻지 않고 yes
-q  조용히
--downloadonly  받기만 (--downloaddir=폴더)
--repo=이름  그 저장소만
--enablerepo=이름, --disablerepo=이름  저장소 켜고 끄기
--nogpgcheck  서명 검사 생략. 되도록 쓰지 않아요
--showduplicates  여러 버전 보기
/etc/yum.repos.d/*.repo  저장소 설정. [이름], name, baseurl=file:///..., enabled, gpgcheck
예: sudo dnf install --downloadonly --downloaddir=/tmp/pkgs nginx # 폐쇄망에 가져갈 파일 받기
예: dnf provides '*/bin/dig' # 명령이 든 패키지 찾기
예: sudo dnf --disablerepo='*' --enablerepo=local install jq # 내부 저장소만 사용`,
yum:`dnf와 같아요
yum 명령 [패키지]
install  설치
remove  삭제
예: sudo yum install tree # dnf install과 같아요`,
createrepo_c:`RPM 폴더를 저장소로 만들어요
createrepo_c 폴더
폴더  repodata를 만들 RPM 폴더
예: sudo createrepo_c /srv/repo # 폐쇄망 로컬 저장소 만들기`,
createrepo:`createrepo_c와 같아요
createrepo 폴더
폴더  RPM이 든 폴더
예: createrepo /srv/repo # 메타데이터 생성`,

/* ───── SELinux ───── */
getenforce:`SELinux 모드를 보여줘요
getenforce
Enforcing, Permissive, Disabled  막기, 기록만, 끔
예: getenforce # 현재 모드`,
setenforce:`SELinux 모드를 잠깐 바꿔요 (root)
setenforce 0|1
0  Permissive. 막지 않고 기록해요
1  Enforcing
예: sudo setenforce 0 # 원인 확인용. 끝나면 1로 되돌려요`,
sestatus:`SELinux 상태를 자세히 보여줘요
sestatus
sestatus  지금 모드와 설정 파일의 모드
예: sestatus # 재부팅 뒤 모드 확인`,
getsebool:`SELinux 불리언 값을 봐요
getsebool -a · getsebool 이름
-a  모두
예: getsebool -a | grep httpd # 웹 서버 관련 스위치`,
setsebool:`SELinux 불리언을 바꿔요 (root)
setsebool [-P] 이름 on|off
-P  재부팅 뒤에도 유지
예: sudo setsebool -P httpd_can_network_connect on # 웹 서버의 외부 연결 허용`,
restorecon:`파일의 SELinux 컨텍스트를 기본값으로 되돌려요
restorecon [옵션] 경로...
-R  폴더 안까지
-v  바뀐 것을 보여줘요
-n  바꾸지 않고 확인만
예: sudo restorecon -Rv /var/www # 옮겨 온 파일이 403일 때`,
chcon:`SELinux 컨텍스트를 직접 바꿔요 (임시)
chcon [옵션] 경로...
-t 타입  타입 지정
-R  폴더 안까지
--reference=파일  다른 파일과 같게
예: sudo chcon -t httpd_sys_content_t index.html # 영구 적용은 semanage fcontext`,
semanage:`SELinux 정책을 영구히 바꿔요 (root)
semanage fcontext|port|boolean [옵션]
fcontext -a -t 타입 '경로(/.*)?'  경로의 기본 타입 등록 (뒤에 restorecon)
fcontext -l  등록 목록
port -a -t 타입 -p tcp 번호  포트 허용
port -l  포트 타입 목록
-d  등록 삭제
boolean -l  불리언 목록
예: sudo semanage port -a -t http_port_t -p tcp 8090 # 웹 서버가 8090을 열게 해요
예: sudo semanage fcontext -a -t httpd_sys_content_t '/data/web(/.*)?' # 그다음 restorecon -Rv /data/web`,
ausearch:`감사 로그에서 기록을 찾아요 (root)
ausearch [옵션]
-m avc  SELinux 거부 기록
-c 이름  그 명령의 기록
예: sudo ausearch -m avc -c nginx # SELinux가 막았는지 확인`,

/* ───── 디스크 ───── */
lsblk:`디스크와 파티션을 나무 모양으로 보여줘요
lsblk [옵션]
-f  파일 시스템, UUID, 남은 공간
-p  /dev/ 까지 전체 경로
예: lsblk -f # 어느 장치가 어디에 붙었는지`,
blkid:`장치의 UUID와 파일 시스템 종류를 보여줘요
blkid [장치]
장치  없으면 모두
예: sudo blkid /dev/sdb1 # fstab에 쓸 UUID`,
fdisk:`디스크 파티션 목록을 봐요 (root). 이 연습 서버에서는 -l만 돼요
fdisk -l [장치]
-l  목록 보기
예: sudo fdisk -l # 새 디스크 확인`,
parted:`파티션 목록을 봐요 (root). 이 연습 서버에서는 보기만 돼요
parted -l
-l  목록 보기
예: sudo parted -l # 파티션 확인`,
mkfs:`파일 시스템을 만들어요. 그 장치의 데이터가 지워져요 (root)
mkfs -t 종류 장치
-t 종류  xfs, ext4
-f  기존 파일 시스템이 있어도 덮어써요
예: lsblk -f # 만들기 전에 장치를 꼭 확인해요`,
"mkfs.xfs":`XFS 파일 시스템을 만들어요. 데이터가 지워져요 (root)
mkfs.xfs [옵션] 장치
-f  기존 내용이 있어도 강제로
-L 이름  라벨
예: sudo mkfs.xfs /dev/data_vg/data_lv # 새 LV에 만들기`,
"mkfs.ext4":`ext4 파일 시스템을 만들어요. 데이터가 지워져요 (root)
mkfs.ext4 [옵션] 장치
-F  강제로
-L 이름  라벨
예: sudo mkfs.ext4 -L backup /dev/sdb1 # 라벨을 붙여 만들기`,
mount:`파일 시스템을 폴더에 연결해요
mount 장치 폴더 · mount -a
-a  /etc/fstab의 항목을 모두 연결
-t 종류  파일 시스템 종류
-o 옵션  ro, rw, remount 등
-r  읽기 전용
/etc/fstab  장치(UUID) 마운트위치 종류 옵션 dump fsck 순서로 적어요
예: mount # 지금 연결 목록
예: sudo mount -a # fstab을 고친 뒤 재부팅 전에 꼭 확인
예: sudo mount -o ro rocky.iso /mnt # ISO 연결`,
umount:`연결을 풀어요 (root)
umount 폴더|장치
-l  사용 중이면 나중에 풀어요
예: sudo umount /mnt # busy면 fuser -m /mnt 로 확인`,
findmnt:`마운트 상태를 보여줘요
findmnt [옵션] [경로]
-t 종류  그 종류만
--verify  fstab이 맞는지 검사
예: sudo findmnt --verify # 재부팅 전에 fstab 확인`,
pvs:`LVM 물리 볼륨(PV) 목록을 봐요 (root)
pvs
pvs  크기와 남은 공간
예: sudo pvs # PV 확인`,
vgs:`LVM 볼륨 그룹(VG) 목록을 봐요 (root)
vgs
VFree  VG에 남은 공간
예: sudo vgs # 늘릴 여유가 있는지`,
lvs:`LVM 논리 볼륨(LV) 목록을 봐요 (root)
lvs
LSize  LV 크기
예: sudo lvs # LV 확인`,
pvdisplay:`PV 정보를 봐요 (root)
pvdisplay
pvdisplay  pvs보다 자세한 출력이에요
예: sudo pvdisplay # PV 정보`,
vgdisplay:`VG 정보를 봐요 (root)
vgdisplay
vgdisplay  VG 크기와 여유
예: sudo vgdisplay # VG 정보`,
lvdisplay:`LV 정보를 봐요 (root)
lvdisplay
lvdisplay  LV 경로와 크기
예: sudo lvdisplay # LV 정보`,
pvcreate:`디스크를 LVM 물리 볼륨으로 만들어요 (root)
pvcreate 장치...
장치  비어 있는 디스크나 파티션
예: sudo pvcreate /dev/sdb # PV 만들기`,
vgcreate:`볼륨 그룹을 만들어요 (root)
vgcreate 이름 장치...
이름  VG 이름
예: sudo vgcreate data_vg /dev/sdb # VG 만들기`,
vgextend:`VG에 디스크를 더해요 (root)
vgextend VG 장치...
VG  늘릴 볼륨 그룹
예: sudo vgextend rl /dev/sdc # 공간 추가`,
lvcreate:`논리 볼륨을 만들어요 (root)
lvcreate -L 크기 -n 이름 VG
-L 크기  크기 (10G)
-l 100%FREE  남은 공간 전부
-n 이름  LV 이름
예: sudo lvcreate -l 100%FREE -n data_lv data_vg # 남은 공간 모두`,
lvextend:`논리 볼륨을 늘려요 (root)
lvextend [옵션] LV경로
-L +크기  그만큼 늘려요 (+ 가 없으면 그 크기로)
-l +100%FREE  남은 공간 전부 더하기
-r  파일 시스템도 함께 늘려요
예: sudo lvextend -r -L +5G /dev/rl/var # /var를 5GB 늘려요`,
xfs_growfs:`XFS 파일 시스템을 늘려요 (root)
xfs_growfs 마운트폴더
폴더  마운트돼 있어야 해요. XFS는 줄일 수 없어요
예: sudo xfs_growfs /data # LV를 늘린 뒤`,
resize2fs:`ext4 파일 시스템 크기를 LV에 맞춰요 (root)
resize2fs 장치
장치  ext4 장치
예: sudo resize2fs /dev/data_vg/logs # LV를 늘린 뒤`,
swapon:`스왑을 켜거나 상태를 봐요
swapon [--show] · swapon 장치
--show  켜진 스왑 목록
예: swapon --show # 스왑 확인`,
swapoff:`스왑을 꺼요 (root)
swapoff 장치|-a
-a  모든 스왑
예: sudo swapoff -a # 메모리에 여유가 있을 때만`,
mkswap:`스왑 영역을 만들어요 (root)
mkswap 장치|파일
장치  기존 내용은 쓸 수 없게 돼요
예: sudo mkswap /swapfile # 그다음 swapon`
};
if(typeof module!=="undefined") module.exports=LX;
