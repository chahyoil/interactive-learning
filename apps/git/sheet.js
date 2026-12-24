"use strict";
const SHEET=()=>{
  const go=(id,t)=>`<a data-go="${id}:1" role="link" tabindex="0">${t}</a>`;
  const card=(title,rows,note,wide=false)=>`<section class="card${wide?" wide":""}"><h3>${title}</h3>${table(["하고 싶은 일","명령 또는 방법"],rows.map(([id,t,v])=>[go(id,t),v]))}<p>${note}</p></section>`;
  return `<h1>요약표</h1><p class="lead">메뉴판을 고쳐 팀에 보내기까지, 할 일을 누르면 해당 레슨 첫 단계로 가요.</p>
  <div class="sheet">
  ${card("세 자리와 커밋",[
    ["commit","작업 폴더에서 고치기","menu.txt를 편집하고 저장해요."],
    ["commit","담는 곳에 복사하기","git add menu.txt"],
    ["message","저장소에 찍기",'git commit -m "무료 메뉴 표시"']
  ],"add 뒤에 또 고쳤다면 다시 담아야 새 고침도 찍혀요. "+go("ignore","빼 둘 파일"))}
  ${card("바뀐 것 보기",[
    ["diff","담은 것과 남은 것","git status"],
    ["diff","아직 안 담은 줄","git diff"],
    ["diff","이번에 찍을 줄","git diff --staged"],
    ["log","지난 기록 한 줄씩","git log --oneline"]
  ],"diff의 +는 더한 줄, -는 뺀 줄이에요. 새 파일은 status에서도 확인해요.")}
  ${card("갈래와 합치기·충돌",[
    ["branch","새 갈래로 이동","git switch -c menu"],
    ["branch","main에서 합치기","git switch main 후 git merge menu"],
    ["conflict","충돌 풀기","표시를 지우고 고친 뒤 add와 commit"]
  ],"합치기 전에는 하던 일을 찍거나 치워 둬요. 합치는 중에 그만두려면 git merge --abort를 써요.")}
  ${card("잠깐 치우기와 골라 가져오기",[
    ["stash","새 파일까지 치우기","git stash push -u"],
    ["stash","목록에서 찾기","git stash list"],
    ["stash","꺼내고 서랍에도 남기기","git stash apply"],
    ["cherrypick","다른 갈래의 고침 하나","git cherry-pick 커밋번호"]
  ],"골라 가져오면 현재 갈래에 새 커밋을 만들어요. 충돌이 나면 먼저 풀어요.")}
  ${card("되돌리기 고르기",[
    ["undo","담기만 취소하고 파일은 유지","git restore --staged menu.txt"],
    ["undo","담지 않은 수정 버리기","git diff로 확인한 뒤 git restore menu.txt"],
    ["reset","혼자 쓰는 갈래의 마지막 커밋만 취소","git reset --soft HEAD~1"],
    ["rewrite","공유한 고침을 반대로 찍기","git revert 커밋번호"],
    ["undo","놓친 커밋 찾기","git reflog에서 번호를 찾아 git branch rescue 번호"]
  ],"restore로 버린 미저장 수정은 복구하기 어려워요. reflog는 이 컴퓨터에서 이름표가 옮겨 간 기록이에요.",true)}
  ${card("주고받기",[
    ["clone","처음 복제","git clone 주소"],
    ["remote","원격 소식만 받기","git fetch origin"],
    ["remote","받고 합치기","git pull --no-rebase"],
    ["remote","내 갈래 올리기","git push -u origin menu"]
  ],"거절되면 먼저 받아서 서로 다른 커밋을 살펴요. 함께 쓰는 갈래를 강제로 덮지 않아요.")}
  ${card("함께 일하는 습관",[
    ["teamflow","작게 나누기","한 갈래에 한 가지 일만 해요."],
    ["pr","합치기 부탁","무엇을 왜 바꿨고 어떻게 확인했는지 적어요."],
    ["hooks","검사와 승인","새 커밋의 시험 결과와 동료 의견을 봐요."],
    ["tag","출시판 표시","git tag v1.0.0 후 git push origin v1.0.0"]
  ],"공유한 태그는 옮기지 않아요. 큰 원본을 담기 전에는 "+go("bigrepo","저장소 크기")+"도 살펴요.")}
  </div>`;
};
