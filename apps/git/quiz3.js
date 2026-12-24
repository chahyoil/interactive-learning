"use strict";
Object.assign(QUIZ,{
  rewrite:[
    {q:"rebase하면 커밋 번호가 바뀌는 까닭은?",a:["부모가 바뀌어서","메시지가 지워져서","브랜치 이름이 바뀌어서"],s:2,why:"번호는 내용과 부모 등을 섞어 만들어요. 부모가 다르면 새 커밋이에요."},
    {q:"커밋만 취소하고 담은 건 남기는 reset은?",a:["--soft","--mixed","--hard"],s:3,why:"--soft는 이름표만 옮겨요. --mixed는 담기도 풀고, --hard는 폴더까지 되돌려요."},
    {q:"남이 받아 간 실수 커밋을 되돌리려면?",a:["revert로 새 커밋을 더해요","reset으로 지워요","rebase로 빼내요"],s:6,why:"지난 커밋을 바꾸면 다른 사람의 줄과 어긋나요. revert는 지난 커밋을 그대로 둬요."},
    {q:"rebase 중 충돌을 풀고 담은 다음 할 일은?",a:["git rebase --continue","git rebase main 다시","git reset --hard"],s:7,why:"고치고 담은 뒤 --continue를 치면 남은 커밋을 이어서 옮겨 붙여요."}
  ],
  undo:[
    {q:"담기 전에 망친 파일 하나를 버리려면?",a:["git restore 파일","git reset --hard","git revert HEAD"],s:1,why:"restore는 그 파일만 담긴 모습으로 돌려요. 다른 파일은 건드리지 않아요."},
    {q:"파일 하나만 옛 커밋 모습으로 꺼내려면?",a:["restore --source 커밋 파일","reset --hard 커밋","rebase -i 커밋"],s:2,why:"--source로 어느 커밋에서 꺼낼지 정해요. 나머지 파일과 기록은 그대로예요."},
    {q:"커밋한 파일을 rm으로 지웠을 때 되살리는 법은?",a:["git restore 파일","git commit --amend","git stash drop"],s:3,why:"저장소에 그 파일이 남아 있어서 restore로 작업 폴더에 다시 꺼내요."},
    {q:"올리지 않은 마지막 커밋을 없애려면?",a:["git reset HEAD~1","git revert -m 1 HEAD","git push --force"],s:4,why:"혼자 쓰는 갈래의 안 올린 커밋은 이름표를 뒤로 옮겨도 남에게 영향이 없어요."}
  ],
  reset:[
    {q:"reset 세 가지가 차례로 옮기는 것은?",a:["이름표, 담는 곳, 폴더","폴더, 담는 곳, 이름표","이름표, 태그, 원격"],s:1,why:"soft는 이름표, mixed는 담는 곳까지, hard는 폴더까지 되돌려요."},
    {q:"reset --soft HEAD~1 뒤 담는 곳은 어떤가요?",a:["그대로 남아 있어요","비워져요","옛 모습이 돼요"],s:2,why:"soft는 이름표만 움직여서 담은 내용과 폴더가 그대로예요."},
    {q:"reset --hard가 위험한 까닭은?",a:["안 찍은 고침이 사라져요","원격이 지워져요","이름표가 사라져요"],s:4,why:"hard는 작업 폴더까지 덮어써서 커밋 안 한 고침은 되찾기 어려워요."},
    {q:"방금 한 reset을 물리려면 어디로 돌아가나요?",a:["ORIG_HEAD","FETCH_HEAD","HEAD~5"],s:7,why:"reset은 하기 전 자리를 ORIG_HEAD에 적어 둬요. reflog로도 찾을 수 있어요."}
  ],
  squash:[
    {q:"커밋 줄을 다듬는 목록을 여는 명령은?",a:["git rebase -i","git log --graph","git stash list"],s:1,why:"rebase -i는 줄마다 pick, squash 같은 동작을 적은 목록을 열어 줘요."},
    {q:"squash와 fixup의 다른 점은?",a:["fixup은 메시지를 버려요","fixup은 앞 커밋을 지워요","둘은 완전히 같아요"],s:3,why:"squash는 두 메시지를 합쳐 쓰게 하고, fixup은 앞 커밋 메시지만 남겨요."},
    {q:"커밋 메시지만 고치고 싶을 때 쓰는 동작은?",a:["reword","drop","fixup"],s:4,why:"reword는 내용은 두고 메시지만 다시 쓰게 해요."},
    {q:"fixup! 커밋을 저절로 앞 커밋 밑으로 모으는 옵션은?",a:["--autosquash","--abort","--onto"],s:7,why:"미리 fixup!으로 표시해 두면 --autosquash가 알아서 자리를 맞춰요."}
  ],
  bisect:[
    {q:"좋은 커밋과 나쁜 커밋 사이를 찾는 방법은?",a:["가운데부터 반씩 검사","처음부터 하나씩","마지막 것만 검사"],s:2,why:"가운데를 검사하면 한 번에 후보가 절반으로 줄어요."},
    {q:"커밋이 1000개일 때 bisect는 많아야 몇 번?",a:["10번","100번","500번"],s:2,why:"2의 10제곱이 1024라서 올림한 log2로 10번이면 충분해요."},
    {q:"가운데 커밋이 잘 됐다면 무엇이라고 알리나요?",a:["git bisect good","git bisect bad","git bisect reset"],s:3,why:"good이면 범인은 그 뒤쪽에 있어서 앞쪽 후보가 모두 빠져요."},
    {q:"작은 커밋이 bisect에 좋은 까닭은?",a:["범인이 작은 변경으로 좁혀져요","검사 횟수가 늘어나요","커밋 수가 줄어요"],s:7,why:"찾은 커밋이 작을수록 읽을 줄이 적어서 원인을 빨리 알아요."}
  ]
});
CASES.push(
  {l:"rewrite",s:7,q:"rebase 중 CONFLICT가 났어요. 파일을 고치고 담았어요. 다음은?",a:["git rebase --continue","git commit --amend","git merge main"],why:"충돌을 푼 뒤 --continue로 rebase를 이어 가요."},
  {l:"rewrite",s:8,q:"revert로 뺀 행사를 다시 넣어야 해요. 어떻게 할까요?",a:["되돌림 커밋을 revert해요","같은 갈래를 다시 merge해요","reset --hard로 지워요"],why:"이미 합친 커밋은 다시 merge해도 안 들어와서 되돌림을 되돌려요."},
  {l:"undo",s:1,q:"메뉴 파일을 망쳤는데 아직 add 전이에요. 시간 파일은 살려야 해요.",a:["git restore 메뉴.txt","git reset --hard","git revert HEAD"],why:"restore에 파일 이름을 주면 그 파일만 돌아와요."},
  {l:"undo",s:5,q:"실수 커밋을 이미 원격에 올렸고 팀원도 받았어요. 어떻게 할까요?",a:["git revert로 새 커밋을 더해요","reset으로 지우고 --force해요","그냥 파일만 지워요"],why:"올린 기록은 바꾸지 말고 되돌림 커밋을 더해야 남과 어긋나지 않아요."},
  {l:"reset",s:4,q:"reset --hard를 치려는데 아직 커밋 안 한 고침이 있어요. 먼저 할 일은?",a:["git status로 확인해요","그냥 실행해요","원격에 --force해요"],why:"hard는 안 찍은 고침을 지워요. 상태를 보고 필요하면 먼저 커밋하거나 치워 둬요."},
  {l:"reset",s:5,q:"작은 커밋 셋을 하나로 다시 찍고 싶어요. 어떻게 할까요?",a:["reset --soft HEAD~3 후 커밋","reset --hard HEAD~3","revert HEAD~3"],why:"soft는 고침을 담은 채로 이름표만 옮겨서 한 번에 다시 찍을 수 있어요."},
  {l:"squash",s:5,q:"rebase -i 목록에서 실수로 올린 커밋 하나를 통째로 없애려 해요.",a:["그 줄을 drop으로 바꿔요","그 줄을 fixup으로 바꿔요","그 줄을 reword로 바꿔요"],why:"drop은 그 커밋을 빼요. 그 고침이 사라지니 미리 확인해요."},
  {l:"squash",s:3,q:"‘오타 수정’ 커밋을 앞 커밋에 넣고 메시지는 앞 것만 쓰고 싶어요.",a:["fixup","squash","reword"],why:"fixup은 앞 커밋에 합치되 메시지는 앞 것만 남겨요."},
  {l:"bisect",s:2,q:"커밋 64개 중 범인을 찾아요. 최대 몇 번 검사하면 될까요?",a:["6번","32번","64번"],why:"64는 2의 6제곱이라서 반씩 6번이면 하나가 남아요."},
  {l:"bisect",s:6,q:"bisect로 범인을 찾았어요. 팀이 이미 받은 커밋이에요. 다음은?",a:["bisect reset 후 revert해요","reset --hard로 지워요","그 커밋을 rebase로 빼요"],why:"먼저 bisect reset으로 돌아온 뒤, 받은 기록은 revert로 되돌려요."}
);
