"use strict";
const [SUNPATH,SHADOWLEN,EAVECALC,DAYFACTOR,SOLARGAIN,GLARELUX]=(()=>{
  const rad=Math.PI/180, sin=a=>Math.sin(a*rad), cos=a=>Math.cos(a*rad), tan=a=>Math.tan(a*rad);
  const clip=(v,max=1)=>Math.max(0,Math.min(max,v)), f=v=>String(+v.toFixed(1)), deg=v=>f(v)+"°";
  const gold="#ec9918", ink="#243955", ice="#9ce3f4";
  function sun(x,y,z){
    const [a,b]=P(x,y,z);
    return `<g transform="translate(${a} ${b})"><circle class="n" r="29" style="fill:#ffca4138"/>${seq(12,i=>`<path transform="rotate(${30*i})" d="M0 20v6" style="stroke:${gold};stroke-width:3"/>`).join("")}<circle r="15" style="fill:#ffce46;stroke:#c67812;stroke-width:2"/></g>`;
  }
  // 동쪽을 +x, 남쪽을 +y로 놓은 천구. 시간각은 태양시 한 시간에 15도씩 변해요.
  const rise=(lat,dec)=>Math.acos(-tan(lat)*tan(dec))/rad;
  function vector(lat,dec,t){
    const a=(t-12)*15;
    return [-cos(dec)*sin(a),sin(lat)*cos(dec)*cos(a)-cos(lat)*sin(dec),
      sin(lat)*sin(dec)+cos(lat)*cos(dec)*cos(a)];
  }
  const altitude=(t,dec=0,lat=37.5)=>Math.asin(vector(lat,dec,t)[2])/rad;
  SIZE.archenv1Sky=[400,400,210];
  ART.archenv1Sky=(w,d,h,{lat,dec,time,mode})=>{
    const pos=t=>posFor(t,dec);
    const half=rise(lat,dec)/15, end=pos(time), base=[200,200,12];
    let s=cyl(200,200,0,191,12,MAT.steel)+disc(...base,185,"#f7fbff");
    for(let i=0;i<4;i++){
      const pt=r=>[200+r*sin(i*90),200-r*cos(i*90),13];
      s+=line([base,pt(147)],"#92a7bf",2)+word("북동남서"[i],"S",...pt(170),20,ink);
    }
    if(mode===6){
      const tip=(t,k=86)=>{const [x,y,z]=vector(lat,0,t);return [200-k*x/z,200-k*y/z,14]};
      for(let t=9;t<=15;t++) s+=line([base,tip(t)],"#a1b6cc",2)+word(t,"S",...tip(t,100),16,ink);
      return s+line([base,tip(time)],"#dd7633",6)+cyl(200,200,13,5,86,MAT.navy);
    }
    const arc=delta=>{
      const span=rise(lat,delta)/15;
      return seq(61,i=>posFor(12-span+i*span/30,delta));
    };
    function posFor(t,delta){return vector(lat,delta,t).map((v,i)=>i===2?12+165*v:200+165*v)}
    if(mode===2) for(const v of [-23.5,0,23.5]) s+=line(arc(v),"#97adc6",2,'stroke-dasharray="5 6"');
    s+=line(arc(dec),gold,4)+line([base,end,[end[0],end[1],12],base],ink,2);
    if(mode===5) s+=line([base,pos(12-half)],"#e06837",5);
    else s+=man(200,200,13,34,"teal");
    return s+sun(...end);
  };
  SIZE.archenv1Street=[440,160,225];
  ART.archenv1Street=(w,d,h,{height,len,gap,mode,trace})=>{
    const scale=Math.min(14,330/Math.max(len,gap,1)), H=height*scale, edge=78, X=edge+len*scale;
    let s=cube(0,0,0,w,d,9,MAT.pad)+onT(0,119,w,32,9,"#9eaec0");
    for(let i=0;i<12;i++) s+=onT(i*36,134,20,3,10,"#fff");
    function block(x,b,m){
      let a=cube(x,32,9,54,70,b,m);
      for(let j=12;j<b-6;j+=23){
        for(let i=0;i<3;i++) a+=onF(x+6+15*i,j,11,12,102,ice);
        for(let i=0;i<4;i++) a+=onR(37+i*16,j,11,12,x+54,ice);
      }
      return a+cube(x-2,30,b+9,58,74,4,MAT.white);
    }
    const stop=gap?Math.min(X,edge+gap*scale):X;
    if(mode!==6||trace===2) s+=onT(edge,32,stop-edge,70,10,"#687893");
    s+=block(24,H,MAT.teal);
    if(mode!==6||trace) for(const y of [32,102]) s+=line([[edge,y,H+13],[stop,y,10+(H+3)*(X-stop)/(X-edge)]],gold,3);
    if(gap){
      s+=block(edge+gap*scale,6*scale,MAT.card);
      s+=onF(edge+gap*scale,10,54,clip(H*(X-stop)/(X-edge),6*scale),102,"#263957aa");
    } else if(mode!==6) s+=line([[edge,114,11],[X,114,11]],gold,4);
    return s+man(13,129,10,26,"green");
  };
  // 남향 창을 옆에서 잘라 본 방. 처마와 창은 1 m당 55칸으로 맞춰요.
  SIZE.archenv1Room=[456,160,300];
  ART.archenv1Room=(w,d,h,o)=>{
    const {angle,reach=0,win=1.6,offset=0,shade=0,area=3,light=300,
      reflect=65,desk=2,lamp=0,lift=1,blind=0,heat,look}=o;
    const a=172, bottom=38, top=bottom+win*55, roof=top+offset*55, width=o.fixedWidth||32+area*16, y=(d-width)/2;
    let s=cube(a,0,0,270,d,10,MAT.steel)+onT(a,0,270,d,10,"#e2d7bf");
    for(let i=1;i<9;i++) s+=line([[a+i*30,0,11],[a+i*30,d,11]],"#bfaf95",1);
    s+=cube(a,0,10,270,6,168,MAT.white)+onF(a,10,270,168,6,`hsl(207,28%,${40+reflect*.6}%)`);
    s+=cube(a-8,0,10,8,d,168,MAT.white)+onR(y-5,bottom-5,width+10,win*55+10,a,ink)
      +onR(y,bottom,width,win*55,a,angle?"#ffe496":o.skyLight===undefined?ice:`hsl(202,65%,${18+65*clip(o.skyLight)}%)`)
      +onR(y,top-shade*55,width,shade*55,a,"#617993")
      +onR(79,bottom,3,win*55,a,ink)+cube(a-5,y-6,bottom-6,15,width+12,5,MAT.white);
    if(angle){
      const r=135, start=[a-reach*55,80,roof], dx=Math.min(245,(roof-10)/tan(angle));
      if(reach) s+=cube(a-reach*55,0,roof,reach*55+5,d,7,MAT.teal);
      const sx=a-reach*55-r*cos(angle), sz=roof+r*sin(angle);
      s+=line([[sx,80,sz],start,[a-reach*55+dx,80,roof-dx*tan(angle)]],gold,3)+sun(sx,80,sz);
      const left=(bottom-10)/tan(angle), right=Math.min(270,(top-shade*55-10)/tan(angle));
      if(right>left) s+=onT(a+left,y,right-left,width,11,"#ffcb49");
    } else {
      const daylight=o.natural??light, depth=Math.min(255,40+daylight*.22);
      if(daylight) s+=onT(a,16,depth,128,11,`rgba(255,223,100,${.16+clip(daylight/1000)*.6})`);
      if(heat!==undefined) for(let i=0;i<Math.ceil(heat/140);i++)
        s+=line([[a,80,top-4-i*5],[a+25+heat/18,80,top-4-i*5]],"#e56f38",3);
      if(blind===2) s+=cube(a-32,0,top,32,d,6,MAT.teal);
      if(blind) for(let i=0;i<8;i++) s+=cube(blind===1?a+8:a-24,y,bottom+i*11,10,width,blind===1?4:8,MAT.navy);
    }
    const x=a+24+desk*40;
    for(const u of [x-31,x+26]) for(const v of [52,104]) s+=cube(u,v,10,5,5,36,MAT.navy);
    s+=cube(x-36,47,46,72,68,6,MAT.card)+onT(x-20,62,40,34,53,"#fff")
      +line([[x,62,54],[x,96,54]],"#90a1b4",2);
    if(lamp){
      const z=53+lift*50;
      s+=pg([[x,80,z],[x-34,80,53],[x+34,80,53]],`rgba(255,199,47,${.15+.55*clip(lamp/600)})`,NOL)
        +line([[x,80,190],[x,80,z+12]],ink,3)+cyl(x,80,z,18,12,MAT.teal)+disc(x,80,z,15,"#ffe57b");
    }
    if(o.direction) s+=word(o.direction,"F",a+182,6,135,19,ink);
    if(look!==undefined) s+=man(x+50,82,11,76,"teal")+line([[x+50,82,74],look?[x+50,150,74]:[a,82,82]],"#d55942",3,'stroke-dasharray="5 4"');
    return s;
  };

  const slider=(label,key,min,max,step,unit="",format=v=>v+unit)=>S=>range(label,key,S[key],min,max,step,format(S[key]),format(min),format(max));
  const choose=(label,key,...opts)=>S=>picks(label,key,opts,S[key]);
  const season=slider("계절","season",0,20,1,"",v=>v===0?"동지":v===10?"춘추분":v===20?"하지":deg((v-10)*2.35));
  const time=slider("태양시","time",9,15,1,"시");
  const room=o=>({B:[part("archenv1Room","room",0,0,o)]});
  function plot(values,labels,i,unit){
    const B=chart(values,{sp:112,w:68,d:78,unit:180/Math.max(...values,1),tone:j=>j===i?"sun":"teal"});
    return {B,L:[...B.map((b,j)=>under(b,labels[j])),above(B[i],f(values[i])+unit)]};
  }
  function lesson(id,title,sub,key,init,model,rows,legend=SIM){
    const read=S=>model(S,S.step);
    return {id,title,sub,key,legend,init:()=>({step:0,...init}),enter:()=>{},acts:{},
      goals:rows.map(([n],i)=>[n,i]),hud:S=>read(S).hud,
      steps:rows.map(([n,h,b,controls,answer,r])=>({n,h,b:"<p>"+b+"</p>",k:controls.length?"직접 해보기":"개념",r,
        c:S=>(controls.length?ctl(controls.map(g=>g(S)).join(GAP)):"")+"<p>"+answer(read(S),S)+"</p>",
        scene:S=>read(S).scene}))};
  }
  const cities=["서울","부산","제주"], latitudes=[37.5,35.2,33.5];
  const path=lesson("sun-path","해는 어떻게 지나갈까","남쪽 하늘에 해가 그리는 길을 따라가요.","태양 고도 위도 방위각 일출 해시계",
    {season:10,time:12,city:0,lat:37.5},(S,i)=>{
      const lat=i===1?S.lat:i===4?latitudes[S.city]:37.5;
      const dec=[2,3,5].includes(i)?(S.season-10)*2.35:0;
      const t=i===5?12-rise(lat,dec)/15:[3,6].includes(i)?S.time:12;
      const alt=altitude(t,dec,lat), az=Math.acos(sin(dec)/cos(lat))/rad;
      return {lat,dec,alt,az,t,scene:{B:[part("archenv1Sky","sky",0,0,{lat,dec,time:t,mode:i})]},
        hud:i===5?[["일출 방위각",deg(az),1]]:i===6?[["태양시",t+"시",1]]:[["북위",deg(lat)],["고도",deg(alt),1]]};
    },[
      ["올려다보기","고개를 얼마나 들까요?","운동장에서 공을 따라 고개를 들듯 해의 높이를 각도로 재요. 지평선에서 해까지 올려 잰 각이 <b>태양 고도</b>예요.",[],m=>"지평선은 0°, 머리 바로 위는 90°예요. 서울의 춘분 한낮은 "+deg(m.alt)+"예요.","build 앱의 ‘햇빛과 창’에서 본 햇살이 어느 각도로 오는지 계산해 봐요."],
      ["위도 빼기","북쪽으로 가면 낮아져요","적도에서 북쪽으로 떨어진 각을 <b>북위</b>로 나타내요. 춘분 한낮에는 90°에서 위도를 빼요.",[slider("북위","lat",30,50,.5,"°")],m=>"90° − "+deg(m.lat)+" = <b>"+deg(m.alt)+"</b>예요."],
      ["계절의 길","겨울부터 여름까지 옮겨요","지구의 자전축이 기울어 해의 길도 달라져요. 서울 한낮 고도에 동지는 23.5°를 빼고 하지는 더해요.",[season],m=>"90° − 37.5° + ("+deg(m.dec)+") = <b>"+deg(m.alt)+"</b>예요.","가운데는 춘분과 추분이에요. 눈금은 날짜 대신 태양이 적도 위아래로 벗어난 각을 고르게 나눴어요."],
      ["한낮 찾기","가장 높은 때를 찾아요","해가 남쪽을 지날 때를 <b>태양시</b> 12시로 잡아요. 같은 날 10시와 14시도 견줘 보세요.",[time,season],m=>m.t===12?"해가 가장 높아요.":"한낮까지 고도 차이는 "+deg(52.5+m.dec-m.alt)+"예요.","시계의 낮 12시와 해가 가장 높은 시각은 지역과 날짜에 따라 달라요."],
      ["세 도시","어느 도시에서 더 높을까요?","같은 춘분 한낮이에요. 세 도시의 대략적인 위도를 골라 서울과 비교해 보세요.",[choose("도시와 북위","city","서울 37.5°","부산 35.2°","제주 33.5°")],m=>"고도는 "+deg(m.alt)+"예요. "+(m.lat===37.5?"서울을 기준으로 삼아요.":"서울보다 "+deg(m.alt-52.5)+" 높아요.")],
      ["해 뜨는 곳","동쪽 눈금에서 얼마나 멀까요?","북쪽을 0°로 두고 시계 방향으로 잰 각이 <b>방위각</b>이에요. 동쪽은 90°, 남쪽은 180°예요.",[season],m=>deg(m.az)+"에서 떠요. "+(!m.dec?"정동쪽이에요.":m.dec>0?"동쪽보다 북쪽이에요.":"동쪽보다 남쪽이에요."),"산과 건물, 공기 때문에 빛이 휘는 효과를 뺀 평평한 지평선이에요."],
      ["해시계","그림자 끝의 숫자를 읽어요","춘분에 세운 수직 막대예요. 해의 반대편으로 뻗은 주황색 그림자가 가리키는 눈금을 읽어 보세요.",[time],m=>m.t+"시예요. 그림자는 "+(m.t===12?"북쪽":m.t<12?"북서쪽":"북동쪽")+"으로 뻗어요.","수직 막대의 그림자 끝은 다른 계절에 이 눈금에서 벗어나요."]
    ]);
  const height=slider("건물 높이","height",3,15,1,"m"), gap=slider("건물 사이","gap",5,30,1,"m");
  const shadow=lesson("shadow-length","그림자 길이 계산","앞 건물 너머로 우리 집에 해가 들까요?","그림자 탄젠트 일조권 건물 간격",
    {height:9,angle:45,gap:14,time:12,trace:0},(S,i)=>{
      const angle=i===2?altitude(S.time):i===1?S.angle:i>=4?29:45;
      const height=i>=4?10:S.height, len=height/tan(angle), gap=[3,4,5].includes(i)?S.gap:0;
      return {height,len,angle,gap,scene:{B:[part("archenv1Street","street",0,0,{height,len,gap,mode:i,trace:S.trace})]},
        hud:[["고도",deg(angle)],["그림자",f(len)+"m",1]]};
    },[
      ["직각삼각형","그림자를 자처럼 써요","건물과 바닥은 직각을 이뤄요. 빛이 지붕 끝에서 땅까지 그은 빗금 아래에 <b>직각삼각형</b>이 생겨요.",[height],m=>"고도 45°에서는 높이와 그림자가 똑같이 "+m.height+"m예요."],
      ["길이 구하기","높이를 기울기로 나눠요","높이 ÷ 그림자 길이가 <b>탄젠트(tan)</b>예요. 거꾸로 높이를 이 값으로 나누면 길이가 나와요.",[slider("고도","angle",20,75,5,"°"),height],m=>m.height+" ÷ tan("+deg(m.angle)+") ≈ <b>"+f(m.len)+"m</b>예요."],
      ["아침과 오후","언제 가장 짧을까요?","서울 춘분이에요. 그림자 방향을 따라 옆에서 본다고 생각하고 시각을 옮겨 보세요.",[time],m=>m.angle>52?"한낮이라 가장 짧아요.":"한낮보다 "+f(m.len-m.height/tan(52.5))+"m 더 길어요."],
      ["사이 띄우기","뒷집 발밑에 빛을 보내요","고도 45°에 햇빛이 두 건물을 나란히 이어요. 그림자보다 틈이 넓어야 뒷집 바로 앞 땅에 해가 들어요.",[height,gap],m=>"1m 단위로는 "+(m.height+1)+"m부터예요. "+(m.gap>m.height?"틈이 충분해요.":"간격을 늘려 보세요.")],
      ["겨울 판정","동지에도 땅이 밝을까요?","서울 동지 한낮 고도는 약 29°예요. 남쪽에 높이 10m 건물이 있으면 북쪽 집까지 그늘이 닿을까요?",[gap],m=>m.gap>m.len?"그늘 끝에서 집까지 "+f(m.gap-m.len)+"m 남아요.":10-m.gap*tan(29)>=6?"높이 6m인 벽을 다 가려요.":"벽 아래 약 "+f((10-m.gap*tan(29))*100)+"cm까지 가려요."],
      ["일조권","높이 지으면 누가 그늘질까요?","이웃도 햇빛을 누릴 수 있도록 보호하는 권리를 <b>일조권</b>이라고 해요. 낮은 층부터 그늘에 들어가요.",[],m=>"두 집 사이가 "+m.gap+"m인 동지 한낮 한 장면이에요.","실제로는 하루 중 해가 드는 시간과 주변 상황도 살펴요. 한 번 잰 그림자만으로 침해 여부를 정할 수 없어요."],
      ["윤곽 그리기","모서리 두 곳을 이어요","평평한 마당이에요. 햇빛이 벽에 정면으로 올 때 지붕 양 끝에서 나란한 빛줄기를 긋고 바닥의 두 점을 이어요.",[choose("그리기","trace","건물만","빛줄기 긋기","그늘 칠하기")],(m,S)=>["지붕 오른쪽 두 모서리를 찾아요.","바닥에 닿는 두 점이 그림자의 끝이에요.","폭은 건물과 같고 길이는 "+f(m.len)+"m예요."][S.trace]]
    ]);

  const reach=slider("처마 길이","reach",0,120,5,"cm");
  const eave=lesson("eave-design","처마와 차양 길이 정하기","여름 볕은 가리고 겨울 볕은 들여요.","남향 처마 차양 동향 서향",
    {season:20,reach:35,win:160,offset:20,face:0},(S,i)=>{
      const angle=i===5?(S.face?20:76):[0,2,6].includes(i)?52.5+2.35*(S.season-10):76;
      const reach=([0,6].includes(i)?50:i===3?45:S.reach)/100;
      const win=i===3?S.win/100:1.6, offset=i===3?S.offset/100:0;
      const cover=a=>clip(reach*tan(a)-offset,win), shade=cover(angle);
      return {reach,angle,shade,win,offset,summer:cover(76),winter:cover(29),
        hud:[["고도",deg(angle)],["가린 높이",f(shade*100)+"cm",1]],
        scene:room({angle,reach,win,offset,shade,direction:i===5?["남향","동향","서향"][S.face]:"",desk:i===6?3:2})};
    },[
      ["챙의 역할","창에도 모자를 씌워요","모자 챙처럼 지붕이 벽 밖으로 뻗은 부분이 <b>처마</b>예요. 서울 남향 창에서 한낮의 해를 움직여 보세요.",[season],m=>"50cm 처마 아래에서 창의 "+num(m.shade/m.win*100)+"%가 그늘이에요.","노란 유리는 직사광을 받고 회색 유리는 그늘이에요. 옆으로도 충분히 긴 처마로 봐요."],
      ["그늘 높이","끝에서 빛줄기를 내려요","창 바로 위에 단 처마 길이에 tan(고도)를 곱하면 벽에 드리운 그늘 높이가 나와요.",[reach],m=>f(m.reach*100)+" × tan(76°) ≈ "+f(m.reach*100*tan(76))+"cm예요. 창은 최대 160cm까지 가려져요."],
      ["길이 조절","그늘이 창턱에 닿게 해요","계절을 고른 뒤 창 전체를 가릴 가장 짧은 처마를 찾아보세요. 필요한 길이는 창 높이 ÷ tan(고도)예요.",[season,reach],m=>"약 "+f(160/tan(m.angle))+"cm가 필요해요. "+(m.shade===m.win?"창 전체가 그늘이에요.":160/tan(m.angle)>120?"조절 범위를 넘어요.":"조금 더 늘려 보세요.")],
      ["창과 틈","처마와 창 사이를 띄워요","하지 한낮, 처마 길이는 45cm예요. 벽에 생긴 그늘에서 창 위쪽 틈을 빼야 창에 걸친 몫이 나와요.",[slider("창 높이","win",100,180,10,"cm"),slider("창 위 틈","offset",0,60,10,"cm")],m=>"창 아래 "+f((m.win-m.shade)*100)+"cm가 햇빛을 받아요."],
      ["두 계절 목표","겨울 볕도 남겨 두세요","160cm 창을 하지 한낮에 다 가리고 동지 한낮에는 30cm 이하만 가려 보세요. 그림은 하지예요.",[reach],m=>"동지 그늘은 "+f(m.winter*100)+"cm예요. <b>"+(m.summer<1.6?"더 늘려요.":m.winter>.3?"조금 줄여요.":"두 목표를 이뤘어요!")+"</b>"],
      ["옆에서 온 볕","낮은 햇살도 막을까요?","남쪽 한낮과 동쪽 아침, 서쪽 오후를 견줘요. 빛이 각 창 정면에서 오는 예로 창 절반을 가릴 수 있을까요?",[choose("빛이 오는 쪽","face","남 76°","동 20°","서 20°"),reach],m=>m.shade>=.8?"절반 이상 가려요.":m.angle===20?"120cm로도 모자라요. 바깥 블라인드도 살펴봐요.":"처마를 더 늘려 보세요."],
      ["옛집 마루","마루에 볕이 얼마나 들까요?","oldbuild 앱에서 본 옛집 처마처럼 마루 앞에 긴 지붕을 내밀어 봐요. 낮은 볕일수록 창턱을 지나 멀리 닿아요.",[season],m=>m.shade===m.win?"직사광이 창을 통과하지 않아요.":"창 아래를 지난 빛은 벽에서 약 "+f(28/tan(m.angle))+"cm 떨어진 바닥부터 비춰요."]
    ]);
  const note="필요 조도는 예시, 기준마다 달라요. 나라와 작업 종류에 따라 확인해요.";
  const area=slider("창 면적","area",1,6,1,"㎡"), use=choose("용도","use","복도","독서","세밀한 그림");
  const daylight=lesson("daylight-factor","방 안은 얼마나 밝을까","흐린 날 책상에 닿은 빛을 바깥과 견줘요.","주광률 조도 반사율 채광",
    {inside:300,outside:10000,area:3,desk:2,win:160,reflect:60,use:1},(S,i)=>{
      const area=[2,6].includes(i)?S.area:3, desk=[3,4].includes(i)?S.desk:2;
      const win=i===4?S.win/100:1.6, reflect=i===5?S.reflect:60;
      const outside=i===1?S.outside:10000;
      const at=d=>Math.round(area*100*(1+2/1.6)/(1+d/win)*(.4+reflect/100));
      const light=i<2?S.inside:at(desk), factor=100*light/outside;
      return {light,outside,factor,goal:[100,300,500][S.use],scene:i===3?plot([1,2,3,4].map(at),["1m","2m","3m","4m"],desk-1," lx"):room({area,light,desk,win,reflect,skyLight:outside/20000,fixedWidth:i===4?128/win:0}),
        hud:[["책상",light+" lx"],["주광률",f(factor)+"%",1]]};
    },[
      ["빛의 몫","바깥빛을 백 조각으로 나눠요","흐린 날 바깥에서 받은 빛을 백 조각으로 보면 방 안에는 몇 조각이 올까요? 두 곳의 조도 비율을 <b>주광률</b>이라고 해요.",[slider("실내 조도","inside",100,800,50," lx")],m=>m.light+" ÷ 10,000 × 100 = "+f(m.factor)+"%예요.","직사광을 제외하고 조명을 꺼요. 바깥은 하늘이 가리지 않는 곳에서 같은 시각에 수평으로 재요."],
      ["분모 바꾸기","똑같은 실내 값도 달라 보여요","실내 조도는 그대로 두고 서로 다른 두 방의 바깥 측정값을 넣어 보세요. 분모가 커지면 비율이 작아져요.",[slider("바깥 조도","outside",5000,20000,1000," lx")],m=>m.light+" ÷ "+num(m.outside)+" × 100 ≈ "+f(m.factor)+"%예요."],
      ["창 넓히기","빛이 지날 자리를 늘려요","바깥은 10,000 lx예요. 이 모형에서는 창에서 2m 떨어진 책상에 창 1㎡마다 100 lx씩 더해요.",[area],m=>"책상은 "+m.light+" lx, 주광률은 "+f(m.factor)+"%예요.","이제부터 창과 방의 영향을 하나씩 살피는 예시예요. 실제로는 창밖 건물과 유리도 빛을 바꿔요."],
      ["거리 그래프","안쪽 자리는 왜 어두울까요?","창에서 멀어지면 자리에서 보이는 하늘이 작아져요. 막대 높이는 창에서 1m씩 떨어진 자리의 조도예요.",[slider("거리","desk",1,4,1,"m")],m=>"선택한 자리에서 "+m.light+" lx를 받아요. 가장 밝은 자리를 찾아보세요."],
      ["높은 창","깊은 곳까지 하늘을 보여요","창턱은 고정하고 창 위쪽을 올려 봐요. 면적을 유지하려고 폭은 줄인다고 가정해요.",[slider("창 높이","win",100,220,20,"cm"),slider("거리","desk",1,4,1,"m")],m=>"이 자리의 주광률은 "+f(m.factor)+"%예요.","거리 효과를 1 ÷ (1 + 거리 ÷ 창 높이)로 단순화한 예시예요."],
      ["되튄 빛","벽도 빛을 나눠 줘요","표면이 받은 빛 중 되돌리는 몫이 <b>반사율</b>이에요. 벽과 천장을 함께 밝게 칠해 보세요.",[slider("반사율","reflect",20,90,10,"%")],m=>"직접 온 120 lx에 되튄 "+(m.light-120)+" lx를 더해요."],
      ["용도 정하기","이 방에서 책을 읽을까요?","같은 방도 무슨 일을 하느냐에 따라 필요한 빛이 달라져요. 용도를 고르고 창 크기를 맞춰요.",[use,area],m=>"목표 "+m.goal+" lx에 "+(m.light>=m.goal?"도달했어요.":(m.goal-m.light)+" lx 모자라요."),note]
    ],EX);

  const faces=["남","동","서","북"], face=choose("창 방향","face",...faces);
  const glass=choose("유리","glass","가","나","다");
  const gain=lesson("window-orient","방향별 창과 들어오는 열","같은 크기의 창도 오후에 받는 열이 달라요.","일사량 투과율 SHGC 블라인드 일사열",
    {area:3,flux:500,pass:60,face:2,time:16,glass:1,blind:0},(S,i)=>{
      const hour=i===3?S.time:16, rates=[150+250*clip(1-Math.abs(hour-12)/5),100+500*clip(1-Math.abs(hour-8)/5),100+500*clip(1-Math.abs(hour-16)/5),100];
      const flux=i<2?S.flux:i<4?rates[S.face]:500;
      const area=i===0||i===6?S.area:3, blind=i===5?S.blind:0;
      const k=i===1?S.pass/100:i===4?[.7,.5,.3][S.glass]:.6;
      const heat=Math.round(area*flux*k*[1,.75,.35][blind]);
      return {heat,area,flux,k,hour,scene:i===2||i===3?plot(rates.map(v=>v*area*k),faces.map(v=>v+"향"),S.face," W"):room({area,heat,blind,light:area*100}),
        hud:[["창에 닿는 빛",flux+" W/㎡"],[i<4?"직접 통과":"들어온 열",heat+" W",1]]};
    },[
      ["창에 닿는 힘","창 넓이만큼 햇빛을 받아요","빗물을 받는 쟁반처럼 창도 넓을수록 많은 햇빛을 받아요. 창 1㎡에 오는 일사의 세기에 면적을 곱해요.",[area,slider("일사의 세기","flux",100,700,100," W/㎡")],m=>m.area+" × "+m.flux+" = "+num(m.area*m.flux)+" W 중 60%가 바로 통과해요.","일사량은 예시, 기준마다 달라요. 여기서는 쌓인 에너지 대신 순간의 세기(W/㎡)를 써요."],
      ["통과한 몫","유리에서 얼마나 걸러질까요?","유리를 바로 지나는 일사의 비율이 <b>일사 투과율</b>이에요. 면적 3㎡에 이 비율을 적용해요.",[slider("투과율","pass",10,80,10,"%")],m=>"3 × "+m.flux+" × "+m.k+" = "+m.heat+" W예요."],
      ["네 방향","오후 네 시 창을 골라요","여름 오후 4시, 같은 유리와 면적을 쓴 네 창이에요. 막대는 바로 통과한 일사의 세기를 보여 줘요.",[face],(m,S)=>faces[S.face]+"향은 "+m.heat+" W예요. 이때는 서쪽 창이 가장 많이 받아요."],
      ["오후의 서쪽","가장 큰 막대를 따라가요","해가 옮겨 가면 빛을 정면으로 받는 창도 바뀌어요. 아침과 오후에 가장 많이 받는 창을 골라요.",[slider("여름 시각","time",8,18,1,"시"),face],(m,S)=>m.hour+"시 "+faces[S.face]+"향 창에 1㎡당 "+m.flux+" W가 닿아요.","맑은 여름날을 가정한 예시예요. 구름과 주변 그늘에 따라 순서가 달라져요."],
      ["계수 읽기","유리가 머금은 열도 봐요","<b>일사열 취득 계수(SHGC)</b>는 직접 통과한 몫에 유리가 흡수했다가 안으로 보낸 몫도 더해요.",[()=>table(["유리","가","나","다"],[["SHGC","0.7","0.5","0.3"]]),glass],m=>"1,500 W × "+m.k+" = "+m.heat+" W가 들어와요."],
      ["블라인드","유리 앞에서 먼저 막아요","안쪽 블라인드가 빛을 흡수하면 방 안에서 열을 내요. 바깥에 달면 그 열을 밖에서 내보내기 쉬워요.",[choose("위치","blind","없음","실내","실외")],m=>"차양이 없을 때 900 W에서 "+(900-m.heat)+" W 줄었어요.","이 예에서는 실내 차양이 25%, 실외 차양이 65%를 줄인다고 봤어요."],
      ["창 고르기","빛과 열을 함께 맞춰요","창 1㎡마다 책상은 100 lx씩 밝아지고 열은 300 W씩 들어와요. 300 lx 이상, 1,000 W 이하로 맞춰요.",[area],m=>m.area*100+" lx와 "+num(m.heat)+" W예요. "+(m.area<3?"빛이 부족해요.":m.heat>1000?"열이 너무 많아요.":"두 조건에 맞아요."),note]
    ],EX);
  const lux=slider("책상 조도","lux",50,700,50," lx"), dim=slider("조명으로 더하기","dim",0,500,50," lx");
  const glare=lesson("glare-light","눈부심과 조명","책상은 밝게, 눈앞의 창은 편안하게 맞춰요.","럭스 lux 조도 눈부심 거리 제곱 대비",
    {place:1,lux:200,lift:1,blind:0,look:0,day:0,dim:100,seat:0},(S,i)=>{
      const lift=i===2?S.lift:1, blind=i===3||i===4?S.blind:0;
      const near=[2000,700,300][blind], far=[200,140,100][blind];
      const natural=i===5?[400,150,0][S.day]:i===6?[150,50][S.seat]:i===4?far:i===0?[50,300,1000][S.place]:0;
      const lamp=i===1?S.lux:i===2?600/lift**2:i>=5?S.dim:0, light=Math.round(natural+lamp);
      return {near,far,light,natural,lift,scene:i===3?plot([near,far],["창가","안쪽"],0," lx"):
        room({natural,skyLight:clip(natural/400),area:i===0?[1,3,6][S.place]:3,desk:i===6?1+S.seat*3:i===4?2:1,blind,light,lamp,lift,look:i===4?S.look:undefined}),
        hud:i===3?[["안쪽",far+" lx"],["조도 비",f(near/far)+"배",1]]:[["자연광",natural+" lx"],["책상",light+" lx",1]]};
    },[
      ["단위 읽기","바닥에 닿은 빛을 세요","빗방울이 바닥에 내리듯 빛이 면에 닿아요. 그 양을 면적으로 나눈 <b>조도</b>의 단위가 럭스(lx)예요.",[choose("장소 예시","place","어두운 복도","책상","창가")],m=>m.light+" lx는 1㎡당 "+m.light+"루멘의 빛을 받는다는 뜻이에요."],
      ["독서 준비","책을 놓을 곳에서 재요","책상 위에서 책을 펼칠 자리에 조도계를 눕혀요. 독서 목표를 300 lx로 정해 볼게요.",[lux],m=>m.light>=300?"목표에 도달했어요. 종이에 반짝임이 있는지도 봐요.":(300-m.light)+" lx 더 필요해요.",note],
      ["램프 높이","거리가 두 배가 되면요?","작은 점처럼 빛나는 램프 바로 아래예요. 1m에서 600 lx라면 거리의 <b>제곱</b>으로 나눠요.",[slider("책상에서 램프까지","lift",1,2.5,.25,"m")],m=>"600 ÷ ("+m.lift+" × "+m.lift+") ≈ "+m.light+" lx예요.","빛이 수직으로 닿고 다른 빛이나 반사가 없다고 봐요. 넓은 조명 가까이에서는 달라져요."],
      ["자리 차이","창가와 안쪽을 견줘요","창가만 환하면 두 자리를 번갈아 볼 때 눈이 피곤할 수 있어요. 창을 가리면서 조도의 비를 살펴봐요.",[choose("가리는 정도","blind","열기","반쯤","많이")],m=>m.near+" ÷ "+m.far+" = "+f(m.near/m.far)+"배예요. 안쪽에 남은 빛도 확인해요."],
      ["시선 바꾸기","밝은 창이 눈앞에 있나요?","밝은 빛이 눈에 바로 들어와 보기 불편한 현상이 <b>눈부심</b>이에요. 붉은 점선은 바라보는 쪽이에요.",[choose("시선","look","창 쪽","옆으로"),choose("창 가리기","blind","열기","블라인드")],(m,S)=>S.look?"창이 시선 한가운데서 벗어났어요.":S.blind?"블라인드가 창에서 오는 빛을 줄여요.":"밝은 창을 정면으로 보고 있어요.","조도만으로 눈부심을 판정하기 어려워요. 눈에 보이는 밝기와 광원의 크기, 위치도 중요해요."],
      ["낮과 밤","부족한 만큼만 켜요","같은 책상에서 자연광과 조명의 조도는 더할 수 있어요. 시간대를 바꿔 300 lx에 모자란 만큼 채워요.",[choose("시간대","day","낮","해 질 무렵","밤"),dim],(m,S)=>m.natural+" + "+S.dim+" = "+m.light+" lx예요. 필요한 조명은 "+Math.max(0,300-m.natural)+" lx예요."],
      ["조명 줄이기","목표를 지키며 가장 적게 켜요","해 질 무렵 자리를 옮기면 필요한 빛도 달라져요. 자리마다 300 lx를 채우는 가장 낮은 조명 눈금을 찾아요.",[choose("자리","seat","창가","안쪽"),dim],m=>m.light<300?"아직 "+(300-m.light)+" lx 모자라요.":m.light===300?"딱 맞아요. 여기서 한 칸 줄이면 부족해요.":"조명을 "+(m.light-300)+" lx 줄여도 돼요.",note]
    ],EX);
  return [path,shadow,eave,daylight,gain,glare];
})();
