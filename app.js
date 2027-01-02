
const $=(t,p={},...c)=>{const e=document.createElement(t);for(const[k,v]of Object.entries(p)){k in e&&k!=="list"?e[k]=v:e.setAttribute(k,v)}e.append(...c);return e};
/* 大会の形式。config.format: 16(会場1つ) / 32(会場2つ) / 321(32チーム、会場1つ4面) / 243・244(24チーム、合計3コート・4コート)。無ければ16 */
const fmt=()=>[12,32,321,243,244,82,62,100].includes(config.format)?config.format:16;
/* 8チーム×2カテゴリ: グループA・Bが1つ目のカテゴリー、C・Dが2つ目。トーナメントだけで1日で終了 */
const is8=()=>fmt()===82;
/* 6チーム×2カテゴリ: グループA・Bが1つ目のカテゴリー、C・Dが2つ目（画面ではどちらもAブロック・Bブロック）。予選リーグと順位決定戦を1日で */
const is6=()=>fmt()===62;
const two=()=>is8()||is6();
const LEAGUE6=()=>[games("A01 C01 A12 C12 A02 C02"),games("B01 D01 B12 D12 B02 D02")];
const FIRST6={7:["A2","B2"],8:["C2","D2"],9:["A1","B1"],31:["A3","B3"],32:["C3","D3"],33:["C1","D1"]};
const cat6=n=>n===8||n===32||n===33?1:0;
const kind6=n=>n===9||n===33?"決勝":n===7||n===8?"3位決定戦":"5位決定戦";
/* カテゴリーごとの、決勝・3位決定戦・5位決定戦の試合番号 */
const FINAL6=[[9,7,31],[33,8,32]];
const blockLetter=g=>"AB"[(g.charCodeAt(0)-65)%2];
const groupName=g=>is6()?catName(g<"C"?0:1)+" "+blockLetter(g)+"ブロック":"グループ"+g;
const catOf=n=>is6()?cat6(n):cat8(n);
/* 1位～6位のチーム名。決まっていない順位は空欄 */
const finalRanks=i=>FINAL6[i].flatMap(n=>{const m=match(n);return m.win==null?["",""]:[m.teams[m.win].name,m.teams[1-m.win].name]});
const oneDay=()=>is12()||is8()||is6()||isTM();
const isTM=()=>fmt()===100;
/* トレーニングマッチでカテゴリーを2つに分けるとき（各4チームまで。A=1つ目、B=2つ目） */
const tmTwo=()=>isTM()&&info("tmCats")==="2";
const catName=i=>info(i?"cat2":"cat");
const catText=()=>two()||tmTwo()?catName(0)+" / "+catName(1):info("cat");
/* 試合番号ごとのカテゴリー（0か1）。コートごとに2試合ずつ交互（2つ目のカテゴリーから） */
const cat8=n=>(n-1)%12%4<2?1:0;
const FIRST8={1:["C1","C2"],13:["C3","C4"],2:["D1","D2"],14:["D3","D4"],3:["A1","A2"],15:["A3","A4"],4:["B1","B2"],16:["B3","B4"]};
const is32=()=>fmt()===32||fmt()===321;
/* 32チームの1会場版（4面） */
const is1=()=>fmt()===321;
const is24=()=>fmt()===243||fmt()===244;
const multi=()=>fmt()===32||is24();
/* 12チーム: 3チーム×4組、1日で終了。試合番号は Aコート①～⑫、Bコート⑬～㉔ */
const is12=()=>fmt()===12;
const size=()=>isTM()?(tmTwo()?4:8):is12()||is6()?3:4; /* 1組のチーム数 */
const ranksList=()=>Array.from({length:size()},(_,i)=>i+1);
const G=()=>isTM()?(tmTwo()?"AB":"A"):is32()?"ABCDEFGH":is24()?"ABCDEF":"ABCD";
/* 画面や紙を2コートずつに分ける数（32チーム1会場は A・B と C・D） */
const venueCount=()=>multi()||is1()?2:1;
/* コート番号 q: 0=会場1A 1=会場1B 2=会場2A 3=会場2B */
const courts=()=>is32()||fmt()===244?[0,1,2,3]:fmt()===243?[0,1,2]:[0,1];
const courtsOf=v=>courts().filter(q=>q>>1===v);
const courtName=q=>is1()?"ABCD"[q]:(multi()?(q>>1)+1:"")+"AB"[q%2];
const DEF_TEAMS={A:["F桜井","Pasion","LIF","柏原市"],B:["リオグランデ","葛城當麻","山田荘","グラシオン"],C:["D高田","ユナイテッド奈良","梶","六条"],D:["富雄","平群","クリアティーバ尼崎","ENC"]};
/* [グループ, 時刻, チーム番号, チーム番号] */
const LEAGUE={
A:[["A","9:30",0,1],["B","10:00",0,1],["A","10:30",0,2],["B","11:00",0,2],["A","11:30",1,2],["B","12:00",1,2],["C","12:30",0,1],["D","13:00",0,1],["C","13:30",0,2],["D","14:00",0,2],["C","14:30",1,2],["D","15:00",1,2]],
B:[["A","9:30",2,3],["B","10:00",2,3],["A","10:30",1,3],["B","11:00",1,3],["A","11:30",0,3],["B","12:00",0,3],["C","12:30",2,3],["D","13:00",2,3],["C","13:30",1,3],["D","14:00",1,3],["C","14:30",0,3],["D","15:00",0,3]]};
/* 丸数字。試合番号は会場ごとに①～㉔ */
/* 12チームは 予選①～⑫のあと、順位戦が A面⑬～⑱・B面⑲～㉔ */
/* 32チーム1会場は、試合番号がトーナメントごとに①～⑫ */
const shownNo=n=>{if(is1())return (n-1)%12+1;n=(n-1)%24+1;return is12()&&n>=7&&n<=12?n+6:n};
const c=n=>{n=shownNo(n);return n<=20?String.fromCharCode(9311+n):String.fromCharCode(12860+n)};
/* 24チームの会場2（E・F組）。"-" は休憩 */
const games=s=>s.split(" ").map(x=>x==="-"?null:[x[0],"",+x[1],+x[2]]);
const LEAGUE12=[games("A01 B01 A02 B02 A12 B12"),games("C01 D01 C02 D02 C12 D12")];
const LEAGUE243=games("E01 E23 F01 F23 E02 E13 F02 F13 E03 E12 F03 F12");
const LEAGUE244=[games("E01 E23 - E02 E13 - E03 E12"),games("F01 F23 - F02 F13 - F03 F12")];
/* 32チーム1会場: 予選のコートA～Dと、2日目の各コートの順（試合の番号はトーナメント k×12＋①～⑫。k=0決勝 1=2位 2=3位 3=4位） */
const LEAGUE32S=["A01 B01 A23 B23 A02 A13 B02 B13 C03 C12 D03 D12","E01 F01 E23 F23 E02 E13 F02 F13 G03 G12 H03 H12","C01 D01 C23 D23 C02 C13 D02 D13 A03 A12 B03 B12","G01 H01 G23 H23 G02 G13 H02 H13 E03 E12 F03 F12"].map(games);
const run=(a,len)=>Array.from({length:len},(_,i)=>a+i);
const DAY32S=[[...run(25,4),...run(5,8)],[...run(37,4),...run(17,8)],[...run(1,4),...run(29,8)],[...run(13,4),...run(41,8)]];
const kindOf=n=>Math.floor((n-1)/12); /* 32チーム1会場: 何位のトーナメントか（0から） */
const shortName=k=>tourName(k+1).replace("トーナメント","");
/* 予選リーグのコート q の試合（時間の枠ごと。null は休憩）。32チームの会場2は会場1と同じ順番で E～H組 */
const courtMatches=q=>{
  if(is12())return LEAGUE12[q];
  if(is6())return LEAGUE6()[q];
  if(is1())return LEAGUE32S[q];
  if(is24()&&q>1)return fmt()===243?LEAGUE243:LEAGUE244[q-2];
  return LEAGUE["AB"[q%2]].map(m=>q<2?m:[String.fromCharCode(m[0].charCodeAt(0)+4),...m.slice(1)]);
};
/* 枠 k までの休憩を除いた試合の番号 */
const gameNo=(list,k)=>list.slice(0,k+1).filter(x=>x!=null).length;
/* 画面や紙に出す予選の試合番号 */
const matchNo=(list,q,k)=>(is12()?q*6:0)+gameNo(list,k);
/* 2日目のコート q の試合番号（時間の枠ごと。null は休憩） */
const daySlots=q=>{
  if(is8())return Array.from({length:12},(_,k)=>q*12+k+1);
  if(is6())return q?[31,32,33]:[7,8,9];
  if(is12())return Array.from({length:6},(_,k)=>q*12+7+k);
  if(is1())return DAY32S[q];
  if(fmt()===243&&q===2)return Array.from({length:12},(_,k)=>25+k);
  if(fmt()===244&&q>1)return [25,27,29,31,null,33,35].map(n=>n&&n+q-2);
  return Array.from({length:12},(_,k)=>q*12+k+1);
};
const leagueId=(q,k)=>"L"+"ABCD"[q]+(k+1);
/* 15分1本・20分1本の審判の割り当て（審判割り当て.xlsx）。試合番号順に、左右どちらのチームが担当するか。
   形式ごとに [予選, 順位戦・トーナメント, 会場2の予選, 会場2のトーナメント] */
const UMP_A="右右左左右右左左右右左左",UMP_B="右右右右左左左左右右右右",UMP_C="右右右右左左左左右右右右右右右右左左左左右右右右";
const UMP={12:["右右左左右右右右左左右右","右右右左左左右右右左左左"],16:[UMP_A,UMP_C],243:[UMP_A,UMP_C,UMP_B,UMP_B],244:[UMP_A,UMP_C,"右右左左右右",UMP_B],
  62:["右右右右左左","右左右"],82:["",UMP_C],32:[UMP_A,UMP_C],321:[UMP_B,UMP_B]};
const single=v=>/1本\s*$/.test(String(v||"").normalize("NFKC"));
/* その試合の時間の項目名。day は 1=予選リーグ、2=順位戦・トーナメント */
const timeKey=(day,q,k)=>two()?"time"+(1+(is8()?cat8(daySlots(q)[k]):day===1?k%2:cat6(daySlots(q)[k]))):"time"+day;
/* 担当する側（"右"か"左"）。割り当てを書かない試合は "" */
function umpire(day,q,k){
  const m=day===1?courtMatches(q)[k]:daySlots(q)[k];
  if(!m||!single(info(timeKey(day,q,k))))return "";
  const second=fmt()===243&&q===2||fmt()===244&&q>1,no=day===1?matchNo(courtMatches(q),q,k):shownNo(m);
  const first=day===2&&is12()?13:day===2&&is6()?7:1;
  return UMP[fmt()][(second?2:0)+day-1][no-first]||"";
}
const slotsOf=(day,q)=>(day===1?courtMatches(q):daySlots(q)).map((m,k)=>m?k:null).filter(k=>k!=null);
const hasUmp=(day,qs)=>qs.some(q=>slotsOf(day,q).some(k=>umpire(day,q,k)));
let results={},config={},db=null,tab="league",updaters=[];

const val=v=>v===""||v==null?null:Number(v);
function score(id){const r=results[id]||{};const h=val(r.h),a=val(r.a);return h==null||a==null?null:[h,a]}
const DEF_TITLE="サッカー大会 結果表";
function showTitle(){const t=cupName()||DEF_TITLE;document.getElementById("title").textContent=t;document.title=t}
/* 枠に入らないチーム名は文字を小さくする */
function fit(root){for(const e of root.querySelectorAll(".fit")){e.style.fontSize="";const w=e.clientWidth,n=e.scrollWidth;if(w&&n>w){let f=13*w/n;e.style.fontSize=f+"px";while(e.scrollWidth>e.clientWidth&&f>3){f-=.25;e.style.fontSize=f+"px"}}}}
const nameCell=t=>$("th",{title:t},$("span",{className:"fit",textContent:t}));
const DEF_TEAMS32={A:["葛城當麻","グラシオン","山田荘","玉手"],B:["Ｐａｓｉｏｎ","北中道","勢和","TAS"],C:["梶","大原","正覚寺B","尾西"],D:["サンゴウ","グラデーション","正覚寺A","エルニーニョ美和"],E:["エルセレ","山室山","C-GROSSO知多","平群"],F:["フォルツァ長池","フォルテ","加茂","LIF"],G:["D高田","ペレニアルB","那賀川","泉佐野"],H:["真弓","塚原サンクラブ","松ヶ崎","ペレニアルA"]};
const DEF_TEAMS32S={A:["フォルツァ長池","ヒートA","フォルテ","加茂"],B:["五條","泉佐野","梶","山田荘"],C:["パルティーダ生駒","玉川学園","山室山","エルニーニョ美和"],D:["斑鳩","大阪市ジュネッス","ジェンティーレ","ヒートB"],E:["リオグランデ","正覚寺","エルセレ","ディアマンテ大阪"],F:["Ｐａｓｉｏｎ","アイリスFC住吉","塚原サンクラブ","LIF"],G:["エストレア","TAS","松ヶ崎","兵庫"],H:["D高田","アルバ","C-GROSSO知多","藍住ユナイテッド"]};
const DEF_TEAMS24={A:["センチュリー","正覚寺","エルセレ","奈良FC"],B:["奈良東和","朱雀","岩出","アイリスFC住吉"],C:["D高田","奈良伏見","デサフィア西宮","和泉"],D:["六条","YUASA","塚原サンクラブ","大宝"],E:["Ｐａｓｉｏｎ","山田荘","郡山","ENC"],F:["羽曳野","八木","フォルテ","梶"]};
const DEF_TEAMS8={A:["五條","大木","奈良YMCA","正覚寺"],B:["富雄","箕面豊北","エストレア","TAS"],C:["Ｐａｓｉｏｎ Ａ","パスドゥーロ","泉佐野B","五條"],D:["D高田","泉佐野A","Ｐａｓｉｏｎ Ｂ","斑鳩"]};
const DEF_TEAMS_TM={A:["ディヴェルタ","Gradation","クリアティーバ尼崎","Pasion"]};
const DEF_TEAMS6={A:["Ｐａｓｉｏｎ Ａ","吉野","クリアティーバ尼崎"],B:["Ｐａｓｉｏｎ Ｂ","葛城當麻","正覚寺"],C:["Ｐａｓｉｏｎ","クリアティーバ尼崎","フォルツァ長池"],D:["ENC","山田荘","葛城當麻"]};
const DEF_TEAMS12={A:["Ｐａｓｉｏｎ","泉佐野","山田荘"],B:["サンゴウ","フォルツァ長池","Gradation"],C:["明治","梶","柏原市"],D:["葛城當麻","正覚寺","LIF"]};
const defTeams=()=>isTM()?DEF_TEAMS_TM:is6()?DEF_TEAMS6:is8()?DEF_TEAMS8:is12()?DEF_TEAMS12:is1()?DEF_TEAMS32S:is32()?DEF_TEAMS32:is24()?DEF_TEAMS24:DEF_TEAMS;
/* 参加チーム。「試合結果をすべて消す」のあと(blankTeams)は、入力するまで空欄 */
const teams=g=>{const src=(config.teams&&config.teams[g])||(!config.blankTeams&&defTeams()[g])||[];return Array.from({length:size()},(_,i)=>src[i]??"")};

function standings(g){
  const names=teams(g),rows=names.map((name,i)=>({i,name,p:0,gf:0,ga:0,n:0,vs:{}}));
  for(const q of courts())courtMatches(q).forEach((m,k)=>{
    if(!m||m[0]!==g)return;const s=score(leagueId(q,k));if(!s)return;
    [[m[2],m[3],s[0],s[1]],[m[3],m[2],s[1],s[0]]].forEach(([x,y,f,a])=>{const r=rows[x];r.n++;r.gf+=f;r.ga+=a;const pt=f>a?3:f===a?1:0;r.p+=pt;r.vs[y]={f,a,pt}})
  });
  const key=r=>[r.p,r.gf-r.ga,r.gf];
  const cmp=(x,y)=>{const a=key(x),b=key(y);for(let i=0;i<3;i++)if(a[i]!==b[i])return b[i]-a[i];return 0};
  const manual=(config.order||{})[g]||[];
  const h2h=(x,y)=>!x.vs[y.i]?0:x.vs[y.i].pt===3?-1:x.vs[y.i].pt===0?1:0;
  const sorted=[...rows].sort((x,y)=>cmp(x,y)||((manual[x.i]||9)-(manual[y.i]||9))||h2h(x,y)||x.i-y.i);
  sorted.forEach((r,k)=>r.rank=k+1);
  rows.forEach(r=>r.tied=r.n>0&&rows.some(o=>o!==r&&cmp(o,r)===0));
  return {rows,sorted,done:rows.every(r=>r.n===size()-1)};
}

/* 決勝点の組み合わせ。W=勝者 L=敗者 */
const seed=(g,r)=>({g,r});
const FIRST={1:[seed("A",3),seed("D",4)],2:[seed("B",3),seed("C",4)],3:[seed("A",1),seed("D",2)],4:[seed("B",1),seed("C",2)],13:[seed("C",3),seed("B",4)],14:[seed("D",3),seed("A",4)],15:[seed("C",1),seed("B",2)],16:[seed("D",1),seed("A",2)]};
/* 32チーム: [表の左右, 組の番号, 組の番号]。並びは左から A E C G B F D H */
const FIRST32={3:[0,0,4],15:[0,2,6],4:[0,1,5],16:[0,3,7],1:[1,0,4],13:[1,2,6],2:[1,1,5],14:[1,3,7]};
const DEF_RANKS=[1,4,2,3];
/* 24チーム: 3つのトーナメント（決勝・2位・3位）の初戦。"23" は「予選2位の中で3位」 */
const KIND24=[[["11","22"],["14","16"],["15","13"],["21","12"]],[["23","34"],["26","32"],["31","25"],["33","24"]],[["35","46"],["42","44"],["43","41"],["45","36"]]];
/* 置き場所 1・2（会場1）と 3（会場2）の初戦の試合番号 */
const POS24=[[3,15,4,16],[1,13,2,14],[25,26,27,28]];
/* 置き場所 p に入るトーナメント。1=決勝 2=2位 3=3位 */
function kindAt(p){
  const perm=a=>[1,2,3].every(k=>a.includes(k)),set=[1,2,3].map(i=>+info("slot"+i));
  if(perm(set))return set[p-1];
  /* 以前の版で名前の欄を入れ替えていた場合は、その名前に合わせる */
  const old=[1,2,3].map(i=>DEF_TOUR.indexOf(info("tour"+i)||DEF_TOUR[i-1])+1);
  return perm(old)?old[p-1]:p;
}
function first24(n){
  const p=POS24.findIndex(a=>a.includes(n));
  return p<0?null:KIND24[kindAt(p+1)-1][POS24[p].indexOf(n)].map(x=>seed(x[0],+x[1]));
}
/* 3位トーナメント（㉕～㊱にあたる番号）の勝ち上がり。3コートと4コートで試合順が違う */
const THIRD={243:{29:"L25 L26",30:"W25 W26",31:"L27 L28",32:"W27 W28",33:"L29 L31",34:"W29 W31",35:"L30 L32",36:"W30 W32"},
  244:{29:"W25 W26",30:"L25 L26",31:"W27 W28",32:"L27 L28",33:"W30 W32",34:"L30 L32",35:"W29 W31",36:"L29 L31"}};
/* 予選の順位が p のチーム6つを、組をまたいで並べる。同点は config.order["x"+p] で手動 */
function crossRank(p){
  const all=[...G()].map(g=>({g,s:standings(g)}));
  const rows=all.map(({g,s})=>{const r=s.sorted[p-1];return {g,name:r.name,n:r.n,p:r.p,gf:r.gf,ga:r.ga}});
  const key=r=>[r.p,r.gf-r.ga,r.gf];
  const cmp=(x,y)=>{const a=key(x),b=key(y);for(let i=0;i<3;i++)if(a[i]!==b[i])return b[i]-a[i];return 0};
  const manual=(config.order||{})["x"+p]||{};
  const sorted=[...rows].sort((x,y)=>cmp(x,y)||((manual[x.g]||9)-(manual[y.g]||9))||x.g.localeCompare(y.g));
  sorted.forEach((r,k)=>r.rank=k+1);
  rows.forEach(r=>r.tied=rows.some(o=>o!==r&&cmp(o,r)===0));
  return {sorted,done:all.every(x=>x.s.done)};
}
const seedLabel=code=>is6()?blockLetter(code[0])+code[1]+"位":is8()?code:is24()?code[0]+"位-"+code[1]+"位":code[0]+"組"+code[1]+"位";
const rankOf=i=>+info("rank"+(i+1))||DEF_RANKS[i];
/* その会場の中の番号(1～24)と、会場ごとのずれ */
const localNo=n=>(n-1)%24+1;
/* 12チーム: 初戦と、その後の勝者(W)・敗者(L) */
const FIRST12={7:["A1","C1"],8:["B1","D1"],9:["A2","C2"],21:["B2","D2"],19:["A3","C3"],20:["B3","D3"]};
const NEXT12={10:"L7 L8",12:"W7 W8",11:"L9 L21",24:"W9 W21",22:"L19 L20",23:"W19 W20"};
function firstOf(n){
  if(is6())return FIRST6[n]&&FIRST6[n].map(x=>seed(x[0],+x[1]));
  if(is8())return FIRST8[n]&&FIRST8[n].map(x=>seed(x[0],+x[1]));
  if(is12())return FIRST12[n]&&FIRST12[n].map(x=>seed(x[0],+x[1]));
  if(is24())return first24(n);
  if(is1()){const m=shownNo(n);if(m>4)return null;const g=["AE","CG","BF","DH"][m-1];return [seed(g[0],kindOf(n)+1),seed(g[1],kindOf(n)+1)]}
  if(!is32())return FIRST[n];
  const f=FIRST32[localNo(n)];if(!f)return null;
  const r=rankOf((n>24?2:0)+f[0]);
  return [seed("ABCDEFGH"[f[1]],r),seed("ABCDEFGH"[f[2]],r)];
}
const drawMatches=()=>is6()?FINAL6.flat():is8()?[3,15,4,16,1,13,2,14]:is12()?[7,8,9,21,19,20]:is24()?[1,2,3,4,13,14,15,16,25,26,27,28]:is1()?[0,12,24,36].flatMap(o=>[1,2,3,4].map(n=>n+o)):(is32()?[0,24]:[0]).flatMap(o=>[1,2,3,4,13,14,15,16].map(n=>n+o));
function sources(n){
  const first=firstOf(n);
  if(first){const d=(config.draw||{})[n];return d?d.map(x=>seed(x[0],+x[1])):first}
  if(is12())return NEXT12[n].split(" ").map(x=>({[x[0]==="W"?"w":"l"]:+x.slice(1)}));
  if(is24()&&n>24)return THIRD[fmt()][n].split(" ").map(x=>({[x[0]==="W"?"w":"l"]:+x.slice(1)}));
  const off=n-(is1()?shownNo(n):localNo(n)),W=x=>({w:x+off}),L=x=>({l:x+off});
  if(is1())return {5:[L(1),L(2)],6:[W(1),W(2)],7:[L(3),L(4)],8:[W(3),W(4)],9:[L(5),L(7)],10:[W(5),W(7)],11:[L(6),L(8)],12:[W(6),W(8)]}[shownNo(n)];
  const t={5:[W(1),W(13)],6:[W(2),W(14)],7:[W(3),W(15)],8:[W(4),W(16)],17:[L(1),L(13)],18:[L(2),L(14)],19:[L(3),L(15)],20:[L(4),L(16)],
  9:[W(17),W(18)],10:[W(5),W(6)],11:[W(19),W(20)],12:[W(7),W(8)],21:[L(17),L(18)],22:[L(5),L(6)],23:[L(19),L(20)],24:[L(7),L(8)]};
  return t[localNo(n)];
}
function slot(src){
  if(src.g&&is8()){const t=teams(src.g)[src.r-1];return {name:t||src.g+src.r,ok:!!t}}
  if(src.g&&is24()){const s=crossRank(+src.g);return s.done?{name:s.sorted[src.r-1].name,ok:true}:{name:seedLabel(src.g+src.r),ok:false}}
  if(src.g){const s=standings(src.g);return s.done?{name:s.sorted[src.r-1].name,ok:true}:{name:is6()?blockLetter(src.g)+"ブロック"+src.r+"位":src.g+"組"+src.r+"位",ok:false}}
  const m=match(src.w||src.l),side=src.w?m.win:m.win==null?null:1-m.win;
  return side==null?{name:c(src.w||src.l)+(src.w?"の勝者":"の敗者"),ok:false}:m.teams[side];
}
function match(n){
  const t=sources(n).map(slot),r=results["T"+n]||{},s=score("T"+n);let win=null;
  if(s&&t[0].ok&&t[1].ok){if(s[0]!==s[1])win=s[0]>s[1]?0:1;else{const x=val(r.ph),y=val(r.pa);if(x!=null&&y!=null&&x!==y)win=x>y?0:1}}
  return {teams:t,score:s,win};
}

/* 保存 */
const timers={},chains={};
function status(t){document.getElementById("status").textContent=t}
function persist(path,data){
  if(!db){try{if(path==="private/teamdb")localStorage.setItem("taikai_teamdb",JSON.stringify(teamdb));else if(path==="private/lists")localStorage.setItem("taikai_lists",JSON.stringify(lists));else localStorage.setItem("taikai",JSON.stringify({results,config}))}catch(e){}return}
  clearTimeout(timers[path]);
  timers[path]=setTimeout(()=>{delete timers[path];
    chains[path]=(chains[path]||Promise.resolve()).then(()=>db.doc(path).set(data())).then(()=>status("保存しました"),()=>status("保存できませんでした。編集権限と通信状態を確認して、もう一度入力してください。"));
  },500);
}
function setResult(id,patch){
  const r=results[id]={...results[id],...patch};
  if(["h1","h2","a1","a2"].some(k=>k in patch)){
    for(const s of["h","a"]){const x=val(r[s+"1"]),y=val(r[s+"2"]);if(x!=null&&y!=null)r[s]=String(x+y)}
  }
  persist("results/"+id,()=>results[id]);refresh();
}
function setConfig(patch){config={...config,...patch};persist("settings/main",()=>config);refresh()}

function num(id,k,label){
  const i=$("input",{type:"number",min:"0",inputMode:"numeric",id:id+k});i.setAttribute("aria-label",label);i.disabled=!!window.VIEWER&&!window.SCORER;
  i.oninput=()=>setResult(id,{[k]:i.value});
  updaters.push(()=>{if(document.activeElement!==i)i.value=(results[id]||{})[k]??""});
  return i;
}
const umpLabel=(day,q,k)=>{const u=umpire(day,q,k);return u?"　審判："+u:""};
function card(id,head,names,pk){
  const title=$("div",{className:"meta"});
  const a=$("span",{className:"t"}),b=$("span",{className:"t"});
  const row=(l,x,y,r)=>$("div",{className:"row"},l,x,$("span",{className:"dash",textContent:"－"}),y,r);
  const el=$("div",{className:"match"},title,row(a,num(id,"h","左の得点"),num(id,"a","右の得点"),b));
  let pkEl;
  if(pk){pkEl=$("div",{className:"pk"},row($("span",{className:"t",textContent:"PK"}),num(id,"ph","PK 左"),num(id,"pa","PK 右"),$("span")));el.append(pkEl)}
  updaters.push(()=>{
    const hd=head();if(Array.isArray(hd))title.replaceChildren($("span",{className:"gno",textContent:hd[0]}),hd[1]);else title.textContent=hd;const [x,y]=names(),s=score(id),r=results[id]||{};a.textContent=x;b.textContent=y;
    let w=s&&s[0]!==s[1]?(s[0]>s[1]?0:1):null;
    if(pk){const draw=s&&s[0]===s[1];pkEl.hidden=!draw&&!r.ph&&!r.pa;if(draw){const p=val(r.ph),q=val(r.pa);if(p!=null&&q!=null&&p!==q)w=p>q?0:1}}
    a.classList.toggle("won",w===0);b.classList.toggle("won",w===1);
  });
  return el;
}

function groupTable(g){
  const box=$("div");
  updaters.push(()=>{
    if(box.contains(document.activeElement))return;
    const {rows,done}=standings(g);
    const head=$("tr",{},$("th",{textContent:is6()?blockLetter(g)+"ブロック":"グループ"+g}),...rows.map(r=>nameCell(r.name)),...["勝点","得点","失点","得失点","順位"].map(t=>$("th",{textContent:t})));
    const body=rows.map(r=>{
      let rank=$("td",{textContent:r.n?r.rank:""});
      if(done&&r.tied&&!window.VIEWER){
        const s=$("select",{},...ranksList().map(n=>$("option",{value:n,textContent:n})));s.value=r.rank;s.setAttribute("aria-label",r.name+"の順位");
        s.onchange=()=>{const o=rows.map(x=>x.rank),old=r.rank,nv=Number(s.value);const j=o.indexOf(nv);o[r.i]=nv;if(j>=0)o[j]=old;s.blur();setConfig({order:{...config.order,[g]:o}})};
        rank=$("td",{},s);
      }
      return $("tr",{},nameCell(r.name),...rows.map(o=>{
        if(o===r){const b=baseOf(r.name);return $("td",{className:"diag",title:b},$("span",{className:"fit",textContent:b}))}const v=r.vs[o.i];
        return $("td",{textContent:v?(v.pt===3?"○ ":v.pt===1?"△ ":"● ")+v.f+"－"+v.a:""})}),
        ...[r.p,r.gf,r.ga,r.gf-r.ga].map(v=>$("td",{textContent:r.n?v:""})),rank);
    });
    box.replaceChildren($("div",{className:"scroll"},$("table",{className:"standings"},$("colgroup",{},...[136,...rows.map(()=>95),44,44,44,54,58].map(w=>$("col",{style:`width:${w}px`}))),$("tbody",{},head,...body))));
    fit(box);
    if(done&&!window.VIEWER&&rows.some(r=>r.tied))box.append($("div",{className:"note",textContent:"勝点・得失点・得点が同じチームがあります。直接対決を反映した順です。違う場合は順位を選び直してください。"}));
  });
  return box;
}

const NS="http://www.w3.org/2000/svg";
function S(t,a,text){const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(text!=null)e.textContent=text;return e}
/* 図の文字の幅。枠より長い名前だけを縮める（短い名前を引き伸ばすと、半角が全角のように見える） */
let measure;
function wider(t,max,px=13,b){
  measure=measure||document.createElement("canvas").getContext("2d");
  measure.font=`${b?"bold ":""}${px}px "Hiragino Sans","Noto Sans JP",Meiryo,sans-serif`;
  return measure.measureText(t).width>max;
}
/* 勝ち上がり図（PDFと同じ配置。上が勝者、下が敗者） */
const BRACKETS=[
  {title:"決勝トーナメント",r1:[3,15,4,16],r2:[7,8],fin:12,third:24,low:[19,20],lfin:11,lthird:23,seeds:["A1","D2","C1","B2","B1","C2","D1","A2"]},
  {title:"チャレンジトーナメント",r1:[1,13,2,14],r2:[5,6],fin:10,third:22,low:[17,18],lfin:9,lthird:21,seeds:["A3","D4","C3","B4","B3","C4","D3","A4"]}];
const DEF_TOUR=["決勝トーナメント","２位トーナメント","３位トーナメント","４位トーナメント"];
/* 24チームで、別のトーナメントの初期名が入っているときは使わない */
const tourName=r=>{const v=info("tour"+r);return v&&!(is24()&&v!==DEF_TOUR[r-1]&&DEF_TOUR.slice(0,3).includes(v))?v:DEF_TOUR[r-1]};
/* 会場ごとの勝ち上がり図（左・右の2つ） */
function bracketsOf(v){
  if(is6())return [];
  if(is8())return BRACKETS.map((b,i)=>({...b,title:catName(i)+" トーナメント",eight:true}));
  if(is12())return [[[7,8],12,10],[[9,21],24,11],[[19,20],23,22]].map(([r1,fin,third],i)=>({small:true,title:tourName(i+1),r1,fin,third,prize:i?"敢闘賞":"優勝"}));
  if(is24()){
    if(!v)return BRACKETS.map((b,i)=>({...b,title:tourName(kindAt(i+1))}));
    const four=fmt()===244;
    return [{title:tourName(kindAt(3)),r1:[25,26,27,28],r2:four?[29,31]:[30,32],fin:four?35:36,third:four?36:35,low:four?[30,32]:[29,31],lfin:four?33:34,lthird:four?34:33}];
  }
  if(is1())return [v*2,v*2+1].map(k=>{const a=(...x)=>x.map(m=>k*12+m);return {title:tourName(k+1),r1:a(1,2,3,4),r2:a(6,8),fin:k*12+12,third:k*12+11,low:a(5,7),lfin:k*12+10,lthird:k*12+9}});
  if(!is32())return BRACKETS;
  const off=v*24,add=a=>a.map(n=>n+off);
  return BRACKETS.map((b,side)=>({title:tourName(rankOf(v*2+side)),r1:add(b.r1),r2:add(b.r2),fin:b.fin+off,third:b.third+off,low:add(b.low),lfin:b.lfin+off,lthird:b.lthird+off}));
}
function diagram(b){
  const box=$("div",{className:"scroll bracket"});
  updaters.push(()=>{
    const svg=S("svg",{viewBox:b.small?"0 0 760 312":b.eight?"0 0 760 620":"0 0 760 595",role:"img","aria-label":b.title+"の勝ち上がり図"});
    const black=S("g",{}),red=S("g",{}),txt=S("g",{});svg.append(black,red,txt);
    const line=(on,...p)=>(on?red:black).append(S("path",{d:"M"+p.map(q=>q.join(" ")).join("L"),class:on?"on":""}));
    const text=(x,y,t,cls,len)=>{const a={x,y,"text-anchor":"middle"};if(cls)a.class=cls;if(len&&wider(t,len,cls==="n"?12:13)){a.textLength=len;a.lengthAdjust="spacingAndGlyphs"}txt.append(S("text",a,t))};
    const X=i=>50+93*i;
    const codesOf=n=>codes(n);
    /* 試合番号。丸数字の文字は端末で大きさが違うので、丸と数字を描く */
    const ring=(x,y,n)=>{txt.append(S("circle",{cx:x,cy:y,r:11,class:"ring"}));text(x,y+5,shownNo(n),"no")};
    /* 1試合分。legs=両側の縦線の出発点、y=横線の高さ、dir=-1は上向き */
    const game=(n,legs,y,dir,arrived,stub)=>{
      const m=match(n),mid=(legs[0].x+legs[1].x)/2,r=results["T"+n]||{},s=m.score;
      legs.forEach((p,i)=>{
        const win=m.win===i,came=arrived?arrived[i]:win;
        line(came,[p.x,p.y],[p.x,y]);line(win,[p.x,y],[mid,y]);
        if(s)text(p.x+(i?9:-9),y+(dir<0?-6:18),s[i],"sc");
        const pk=i?r.pa:r.ph;
        if(s&&s[0]===s[1]&&pk!=null&&pk!==""){const x=mid+(i?13:-13);text(x,y+(dir<0?-20:15),i?"K":"P","pk");text(x,y+(dir<0?-5:30),pk,"pk")}
      });
      if(stub)line(m.win!=null,[mid,y],[mid,y+dir*stub]);
      ring(mid,y+(dir<0?13:-13),n);
      return {x:mid,y,m};
    };
    const decided=g=>g.m.win!=null;
    if(b.small){
      /* 4チームの勝ち上がり。上が勝者、下が3位決定戦 */
      const x4=i=>95+190*i,teamText=(n,k)=>match(n).teams.forEach((t,i)=>{const x=x4(2*k+i),sd=codes(n)[i];text(x,173,seedLabel(sd),"n");if(t.ok)text(x,192,t.name,"",176)});
      const up=b.r1.map((n,k)=>game(n,[{x:x4(2*k),y:156},{x:x4(2*k+1),y:156}],130,-1));
      const fin=game(b.fin,up,84,-1,up.map(decided),30);
      const drop=b.r1.map((n,k)=>{const m=match(n),xs=[x4(2*k),x4(2*k+1)],mid=(xs[0]+xs[1])/2;
        xs.forEach((x,i)=>{const lost=m.win!=null&&m.win!==i;line(lost,[x,201],[x,226],[mid,226])});return {x:mid,y:226,m}});
      game(b.third,drop,266,1,drop.map(decided),22);
      b.r1.forEach(teamText);
      const nm=(m,i)=>m.win==null?"":m.teams[i?1-m.win:m.win].name,champ=nm(fin.m,0);
      txt.append(S("rect",{x:fin.x-80,y:4,width:160,height:50,class:"champ"}));
      text(fin.x,20,b.prize,"n");
      txt.append(S("text",{x:fin.x,y:48,"text-anchor":"middle",class:"big",...(wider(champ,148,28,true)?{textLength:148,lengthAdjust:"spacingAndGlyphs"}:{})},champ));
      if(b.prize==="優勝")[["2位",nm(fin.m,1)],["3位",nm(match(b.third),0)]].forEach(([k,v],i)=>{
        const y=8+22*i;txt.append(S("rect",{x:590,y,width:160,height:22,class:"champ"}));
        text(612,y+15,k,"n");text(690,y+15,v,"",110);
      });
      box.replaceChildren(svg);return;
    }
    /* 上の山 */
    const up=b.r1.map((n,k)=>game(n,[{x:X(2*k),y:330},{x:X(2*k+1),y:330}],276,-1));
    const semi=b.r2.map((n,k)=>game(n,[up[2*k],up[2*k+1]],222,-1,[decided(up[2*k]),decided(up[2*k+1])]));
    const fin=game(b.fin,semi,118,-1,semi.map(decided),40);
    /* 下の山（敗者） */
    const drop=b.r1.map((n,k)=>{
      const m=match(n),xs=[X(2*k),X(2*k+1)],mid=(xs[0]+xs[1])/2;
      xs.forEach((x,i)=>{const lost=m.win!=null&&m.win!==i;line(lost,[x,377],[x,404],[mid,404])});
      return {x:mid,y:404,m};
    });
    const low=b.low.map((n,k)=>game(n,[drop[2*k],drop[2*k+1]],450,1,[decided(drop[2*k]),decided(drop[2*k+1])]));
    game(b.lfin,low,556,1,low.map(decided),30);
    /* 敗者同士の順位決定戦 */
    const side=(n,pair,parents,y,dir)=>{
      const m=match(n),s=m.score,r=results["T"+n]||{},ends=[],mid=(parents[0].x+parents[1].x)/2;
      parents.forEach((p,i)=>{
        const lost=p.m.win==null?null:1-p.m.win,kid=pair[2*i+(lost||0)],tx=(kid.x+p.x)/2;
        const end=i?(pair[2*i+1].x+p.x)/2:(pair[0].x+p.x)/2;ends.push(end);
        if(lost!=null)line(true,[kid.x,p.y],[tx,p.y],[tx,y]);
        const from=lost!=null?tx:end;
        line(m.win===i,[from,y],[mid,y]);
        if(from!==end)line(false,[end,y],[from,y]);
        if(s)text(end+(i?9:-9),y+(dir<0?-5:18),s[i],"sc");
        const pk=i?r.pa:r.ph;
        if(s&&s[0]===s[1]&&pk!=null&&pk!==""){const x=mid+(i?13:-13);text(x,y+(dir<0?-20:15),i?"K":"P","pk");text(x,y+(dir<0?-5:30),pk,"pk")}
      });
      line(m.win!=null,[mid,y],[mid,y+dir*23]);
      ring(mid,y+(dir<0?13:-13),n);
    };
    side(b.third,up,semi,168,-1);
    side(b.lthird,drop,low,500,1);
    /* チーム名・優勝・順位 */
    up.forEach((g,k)=>g.m.teams.forEach((t,i)=>{
      const x=X(2*k+i);const sd=codesOf(b.r1[k])[i];if(b.eight){text(x,358,t.name,t.ok?"":"n",88);return}text(x,346,seedLabel(sd),"n");if(t.ok)text(x,366,t.name,"",88);
    }));
    const f=fin.m,t=match(b.third),nm=(m,i)=>m.win==null?"":m.teams[i?1-m.win:m.win].name;
    txt.append(S("rect",{x:fin.x-70,y:6,width:140,height:72,class:"champ"}));
    text(fin.x,24,"優勝","n");
    const champ=nm(f,0);txt.append(S("text",{x:fin.x,y:60,"text-anchor":"middle",class:"big",...(wider(champ,128,28,true)?{textLength:128,lengthAdjust:"spacingAndGlyphs"}:{})},champ));
    if(b.eight){txt.append(S("rect",{x:fin.x-50,y:590,width:100,height:24,class:"champ"}));text(fin.x,607,"敢闘賞","n")}
    (b.eight?[["準優勝",nm(f,1)],["敢闘賞",nm(match(b.lfin),0)]]:[["2位",nm(f,1)],["3位",nm(t,0)]]).forEach(([k,v],i)=>{
      const y=12+22*i;txt.append(S("rect",{x:590,y,width:160,height:22,class:"champ"}));
      text(612,y+15,k,"n");text(690,y+15,v,"",110);
    });
    box.replaceChildren(svg);
  });
  return box;
}
/* ===== 入力シートと大会要項 ===== */
const CATS={"U-7":"１","U-8":"２","U-9":"３","U-10":"４","U-11":"５","U-12":"６"};
const FORMATS={"15分1本":[20,"１５分 １本"],"20分1本":[25,"２０分 １本"],"12分-3分-12分":[30,"前半１２分―ハーフタイム３分―後半１２分"],"15分-3分-15分":[35,"前半１５分―ハーフタイム３分―後半１５分"],"20分-5分-20分":[50,"前半２０分―ハーフタイム５分―後半２０分"]};
const GENERAL_PARK="駐車スペース等の注意事項は別紙案内図をご確認ください。\n★周辺道路への駐車はご遠慮ください。【厳守の事】";
const limit=n=>(n?`台数制限は、各チーム${n}台でお願いします。`:"台数制限はありません。")+"\n";
const VENUES=[
 ["上牧第三小学校","〒639-0214 奈良県北葛城郡上牧町上牧３１００","上牧第三小学校の"+limit("４")+GENERAL_PARK],
 ["大淀平畑公園グラウンド","〒638-0812 奈良県吉野郡大淀町桧垣本２４４５−１９",limit("５")+GENERAL_PARK],
 ["宇陀市総合公園グラウンド","〒633-0253 奈良県宇陀市榛原萩原１００６",limit()+"駐車スペース等の注意事項は別紙案内図をご確認ください。\n★開門は7時30分となっております。\n★消防署の迷惑となりますので、門の前や周辺道路での駐停車は厳禁です。\n★早く到着した際は、迷惑にならない場所で時間まで待機してからお越しください。"],
 ["三郷健民グラウンド","〒636-0821 奈良県生駒郡三郷町立野北２丁目３１−２",limit("５")+GENERAL_PARK],
 ["河合第三小学校","〒636-0071 奈良県北葛城郡河合町高塚台３丁目４−２","河合第三小学校は駐車スペースの関係から、各チーム３台でお願いします。\n３台以上になる場合は、近隣駐車場へお願いします。\n"+GENERAL_PARK],
 ["榛原東小学校","〒633-0207 奈良県宇陀市榛原赤瀬１９０","榛原東小学校の"+limit("６")+GENERAL_PARK],
 ["ベストラインフィールド(上野公園)","〒637-0073 奈良県五條市上野町",limit()+"別紙の通り 奥の駐車場へお願いします。\n★閉門は17時となりますので、それまでに必ずお帰り下さい。"],
 ["トリスミパークあだみね","〒637-0002 奈良県五條市三在町１６８０",limit()+GENERAL_PARK],
 ["御所市民運動公園","〒639-2255 奈良県御所市朝町１３３７",limit()+GENERAL_PARK],
 ["吉野運動公園グラウンド","〒639-3101 奈良県吉野郡吉野町山口９１０",limit()+GENERAL_PARK]];
const ORGS=["牧の葉","Ｆ．Ｃ．Ｐａｓｉｏｎ","奈良東和フットボールクラブ","サンゴウフットボールクラブ","五條フットボールクラブ","河合フットボールクラブ","吉野フットボールクラブ","フォルツァ長池フットボールクラブ"];
const SHOP="サッカーショップ　Atletico";
const DEF={name:"第１２回 西和サマーカップ",cat:"U-10",host1:"牧の葉",host2:"",sponsor:"",coop1:"奈良東和フットボールクラブ",coop2:"Ｆ．Ｃ．Ｐａｓｉｏｎ",date1:"2026-08-22",date2:"2026-08-23",venue:"大淀平畑公園グラウンド",address:"",fee:"10000",feeOrg:"Ｆ．Ｃ．Ｐａｓｉｏｎ",contactOrg:"牧の葉",contactName:"",contactPhone:"",contact2Org:"",day1a:"",day1b:"",day2a:"",day2b:"",start1:"09:30",time1:"12分-3分-12分",start2:"09:00",time2:"12分-3分-12分",
 shop:"サッカーショップ・アトレティコさんがお店を開かれます。　販売会場：三郷健民グラウンド\nシューズ特売コーナー等のお値打ち商品満載です。",
 purpose:"地域の皆さまの交流を促進しながら、スポーツとしての楽しさと競技性を両立することを目的とし、\n誰もが熱くプレーし、応援し合える場を提供します。\n真剣勝負の中にも笑顔と声援があふれる、心をつなぐ大会を目指します。",
 eligibility:"大会趣旨に賛同いただける少年サッカーチーム。\n選手は健康で保護者の同意を得ており、スポーツ安全協会傷害保険に加入している事。\nチームの構成は引率者１名以上、小学{学年}年生以下とする。",
 system:"（１） 予選リーグ（１日目）\n１６チームを４チームずつA～Ｄの４つのグループに分けて総当り戦を行い、\n勝ち点方式にて順位を決定する。\n勝ち点は、勝ちに３点、引き分けに１点のポイントを与える。\n予選リーグの順位は、勝ち点、得失点差、総得点、当該チームの対戦結果の順で決定する。\n上記にても順位が決まらない場合はコイントスにより順位を決定する。\n（２） 順位トーナメント（２日目）\n予選リーグで決定された各順位にて\n決勝トーナメント、　チャレンジトーナメントを実施する。\nトーナメント戦の同点時はＰＫ戦（サドンデス）にて決定する。",
 method:"８人制、小ゴールとし、{試合時間}、ロスタイムは無し。\n時間厳守のために、試合開始５分前にはベンチ後ろ側に準備してください。\n試合は、日本サッカー協会競技規則に準じて行う。選手交代は自由な交代とする。",
 referee:"各試合、相互審でお願いします。\n審判服は不要です。\n前半の審判をされる指導者は、試合前に大会本部まで記録カードを取りに来て下さい。\n※ご協力のほどよろしくお願い致します。",
 award:"各トーナメントの優勝・準優勝・３位に盾を授与する。",
 operation:"閉会式は表彰チームのみで行います。\n雨天等で中止する場合は、午前７時に各チーム代表に連絡いたします。",
 notice:"グランド内の喫煙は禁止です。適切な喫煙場所にてお願い致します。灰皿は持参の事。\nグランド外にボールが出ないように指導者が直接指導ください。\nアスファルトでのボール使用は禁止です。\n大会競技中におきた事故、及び傷病については、主催者は応急措置のみを行い\n他の一切の責任を負いません（自動車等の事故を含む）。\n発生したごみは各チームが責任を持って持ち帰ってくださるようお願いします。"};
let orgList=ORGS.map(name=>({name,rep:"",phone:""})),dl=null;
/* 32チームのときの初期値 */
const tourList=()=>[1,2,3,4].map(tourName);
const DEF32={name:"第１６回やんちゃカップ",host1:"サンゴウフットボールクラブ",host2:"牧の葉",sponsor:SHOP,coop1:"フォルツァ長池フットボールクラブ",coop2:"Ｆ．Ｃ．Ｐａｓｉｏｎ",date1:"2026-07-11",date2:"2026-07-12",venue:"三郷健民グラウンド",start1:"09:30",start2:"09:30",
 system:()=>{const t=tourList();return "（１） 予選リーグ（１日目）\n３２チームを４チームずつA～Ｈの８つのブロックに分けて総当り戦を行い、\n勝ち点方式にて順位を決定する。\n勝ち点は、勝ちに３点、引き分けに１点のポイントを与える。\n予選リーグの順位は、勝ち点、得失点差、総得点、当該チームの対戦結果の順で決定する。\n上記にても順位が決まらない場合はコイントスにより順位を決定する。\n（２） 順位トーナメント（２日目）\n予選リーグで決定された各順位にて\n"+t[0]+"、"+t[1]+"\n"+t[2]+"、"+t[3]+"を実施する。\nトーナメント戦の同点時はＰＫ戦（サドンデス）にて決定する。"},
 award:()=>{const t=tourList();return t[0]+"、"+t[1]+"の優勝・準優勝・３位にトロフィーを授与\n"+t[2]+"、"+t[3]+"の優勝・準優勝・３位に盾を授与\n各チームの最優秀選手１名に優秀選手賞を授与する。"}};
/* 32チーム1会場の初期値（ほかは32チーム2会場と同じ） */
const DEF32S={name:"第１６回西和ウィンターカップ",cat:"U-11",host1:"牧の葉",host2:"",sponsor:"",coop1:"五條フットボールクラブ",coop2:"Ｆ．Ｃ．Ｐａｓｉｏｎ",date1:"2026-02-21",date2:"2026-02-22",venue:"ベストラインフィールド(上野公園)",fee:"10000",contactOrg:"牧の葉",start1:"09:00",time1:"12分-3分-12分",start2:"09:00",time2:"12分-3分-12分",
  purpose:"日頃、お世話になっている各クラブに感謝の意を表すと共に、子供たちがサッカーを通じて交流し、\nお互いの技術を磨き友情を育む。"};
/* 24チームのときの初期値 */
const DEF24={name:"第１４回 ＴＰカップ",cat:"U-11",host1:"奈良東和フットボールクラブ",host2:"牧の葉",sponsor:"",coop1:"Ｆ．Ｃ．Ｐａｓｉｏｎ",coop2:"",date1:"2026-05-23",date2:"2026-05-24",venue:"大淀平畑公園グラウンド",venue2:"宇陀市総合公園グラウンド",fee:"4000",contactOrg:"奈良東和フットボールクラブ",contact2Org:"牧の葉",start1:"09:00",time1:"15分-3分-15分",start2:"09:00",time2:"15分-3分-15分",
  system:()=>{const t=tourList();return "（１） 予選リーグ（１日目）\n２４チームを４チームずつA～Ｆの６つのグループに分けて総当り戦を行い、\n勝ち点方式にて順位を決定し、さらに各順位の中で勝ち点方式にて１位～６位を決める。\n勝ち点は、勝ちに３点、引き分けに１点のポイントを与える。\n予選リーグの順位は、勝ち点、得失点差、総得点、当該チームの対戦結果の順で決定する。\n上記にても順位が決まらない場合はコイントスにより順位を決定する。\n（２） 順位トーナメント（２日目）\n"+t[0]+"：予選リーグ１位の６チームと２位の上位２チーム\n"+t[1]+"：予選リーグ２位の下位４チームと３位の上位４チーム\n"+t[2]+"：予選リーグ３位の下位２チームと４位の６チーム\n※ 同点時はＰＫ戦（サドンデス）にて決定する。"},
  award:()=>{const t=tourList();return t[0]+"、"+t[1]+"の優勝・準優勝・３位にトロフィーを授与\n"+t[2]+"の優勝・準優勝・３位に盾を授与する。\n各チームの優秀選手１名に優秀選手賞を授与する。"}};
/* 12チームのときの初期値 */
const DEF12={name:"第１回 信貴グリーンカップ",cat:"U-11",host1:"サンゴウフットボールクラブ",host2:"牧の葉",sponsor:SHOP,coop1:"Ｆ．Ｃ．Ｐａｓｉｏｎ",coop2:"",date1:"2026-04-25",venue:"三郷健民グラウンド",fee:"5000",contactOrg:"牧の葉",start1:"09:00",time1:"15分-3分-15分",time2:"15分-3分-15分",
  purpose:"日頃、お世話になっている各クラブに感謝の意を表すと共に、子供たちがサッカーを通じて交流し、\nお互いの技術を磨き友情を育む。",
  system:()=>{const t=tourList();return "（１） 予選リーグ\n１２チームを３チームずつA～Ｄの４つのグループに分けて総当り戦を行い、\n１位～３位を決定する。\n勝ち点は、勝ちに３点、引き分けに１点のポイントを与える。\n予選リーグの順位は、勝ち点、得失点差、総得点、当該チームの対戦結果の順で決定する。\n上記にても順位が決まらない場合はコイントスにより順位を決定する。\n（２） 順位トーナメント\n予選リーグで決定した順位同士のトーナメント（"+t[0]+"、"+t[1]+"、"+t[2]+"）を行う。\nトーナメント戦の同点時はＰＫ戦（サドンデス）にて決定する。"},
  award:()=>{const t=tourList();return t[0]+"の優勝、準優勝および、\n"+t[1]+"、"+t[2]+"の優勝に盾を授与する。"},
  operation:"閉会式は表彰チームのみで行います。\n雨天等で中止する場合は、午前６時に各チーム代表に連絡いたします。"};
/* 6チーム×2カテゴリの初期値 */
const DEF6={name:"ＹＰカップ",cat:"U-11",cat2:"U-9",host1:"牧の葉",host2:"吉野フットボールクラブ",sponsor:"",coop1:"Ｆ．Ｃ．Ｐａｓｉｏｎ",coop2:"",date1:"2026-04-12",venue:"吉野運動公園グラウンド",fee:"5000",contactOrg:"牧の葉",start1:"09:30",time1:"15分-3分-15分",time2:"12分-3分-12分",
  purpose:"日頃、お世話になっている各クラブに感謝の意を表すと共に、子供たちがサッカーを通じて交流し、\nお互いの技術を磨き友情を育む。",
  eligibility:"大会趣旨に賛同いただける少年サッカーチーム。\n選手は健康で保護者の同意を得ており、スポーツ安全協会傷害保険に加入している事。",
  system:"（１） 予選リーグ\n各カテゴリの６チームを３チームずつの２つのブロックに分けて総当り戦を行い、\n１位～３位を決定する。\n勝ち点は、勝ちに３点、引き分けに１点のポイントを与える。\n予選リーグの順位は、勝ち点、得失点差、総得点、当該チームの対戦結果の順で決定する。\n上記にても順位が決まらない場合はコイントスにより順位を決定する。\n（２） 順位決定戦\n予選リーグで決定した順位同士の対戦を行う。\n同点時はＰＫ戦（サドンデス）にて順位を決定する。",
  method:()=>"８人制、小ゴールとし、ロスタイムは無し。\n"+[0,1].map(i=>catName(i)+"は"+fmtOf(info(i?"time2":"time1"))[1]).join("\n")+"\n時間厳守のために、試合開始５分前にはベンチ後ろ側に準備してください。\nまた、ハーフタイムの時間も厳守でお願いいたします。\n試合は、日本サッカー協会競技規則に準じて行う。選手交代は自由な交代とする。",
  referee:"各試合、相互審でお願いします。\n審判服は不要です。\n前半の審判をされる指導者は、試合前に大会本部まで記録カードを取りに来て下さい。\n※ご協力のほどよろしくお願い致します。",
  award:"各カテゴリの優勝、準優勝チームに盾を授与する。",
  operation:"雨天等で中止する場合は、午前７時に各チーム代表に連絡いたします。",
  notice:"周辺道路への駐車はご遠慮ください。【厳守の事】\nグランド内の喫煙は禁止です。適切な喫煙場所にてお願い致します。灰皿は持参の事。\nグランド外にボールが出ないように指導者が直接指導ください。\nアスファルトでのボール使用は禁止です。\n競技中におきた事故、及び傷病については、主催者は応急措置のみを行い\n他の一切の責任を負いません（自動車等の事故を含む）。\n発生したごみは各チームが責任を持って持ち帰ってくださるようお願いします。"};
/* トレーニングマッチの初期値 */
const DEFTM={tmCats:"1",name:"Pasion 交流戦",cat:"U-9",cat2:"U-8",host1:"牧の葉",host2:"",sponsor:"",coop1:"Ｆ．Ｃ．Ｐａｓｉｏｎ",coop2:"",date1:"2025-05-25",venue:"上牧第三小学校グラウンド",fee:"2000",contactOrg:"牧の葉",start1:"09:00",time1:"12分-3分-12分",
  referee:"相互審判制　(前半：左側チーム、後半：右側チームでお願いします）\n審判中のコーチングはＯＫとします。",
  notice:"グラウンド周辺道路への駐停車はご遠慮ください。【厳守の事】\n指定場所以外での喫煙禁止。　ゴミは必ず持ち帰って下さい。\n★車の台数制限は各チーム5台でお願い致します。"};
/* 8チーム×2カテゴリの初期値 */
const DEF8={name:"ＧＰウィンターカップ",cat:"U-12",cat2:"U-10",host1:"五條フットボールクラブ",host2:"牧の葉",sponsor:"",coop1:"Ｆ．Ｃ．Ｐａｓｉｏｎ",coop2:"",date1:"2026-02-23",venue:"ベストラインフィールド(上野公園)",fee:"5000",contactOrg:"牧の葉",start1:"09:00",time1:"15分-3分-15分",time2:"12分-3分-12分",
  eligibility:"大会趣旨に賛同いただける少年サッカーチーム。\n選手は健康で保護者の同意を得ており、スポーツ安全協会傷害保険に加入している事。",
  system:"各カテゴリーにてトーナメント戦を行う。\n同点時はＰＫ戦（サドンデス）にて決定する。",
  method:()=>"日本サッカー協会競技規則に準じて行う。選手交代は自由な交代とする。\n"+[0,1].map(i=>catName(i)+" : "+fmtOf(info(i?"time2":"time1"))[1]+"　ロスタイムは無し。").join("\n")+"\n※時間厳守のために、試合開始５分前にはベンチ後ろ側に準備してください。",
  referee:"各試合、相互審でお願いします。( 前半：左側、後半：右側）\n審判服は不要です。\n前半の審判をされる指導者は、試合前に大会本部まで記録カードを取りに来て下さい。\n※ご協力のほどよろしくお願い致します。",
  award:"各カテゴリーの優勝・準優勝・敢闘賞(５位)に盾を授与する。",
  notice:"周辺道路への駐車はご遠慮ください。【厳守の事】\nグランド内の喫煙は禁止です。適切な喫煙場所にてお願い致します。灰皿は持参の事。\nテントはスタンドもしくはスタンド裏に設置（スタンド前はアップに使用）\nアスファルトでのボール使用は禁止です。\n大会競技中におきた事故、及び傷病については、主催者は応急措置のみを行い\n他の一切の責任を負いません（自動車等の事故を含む）。\n発生したごみは各チームが責任を持って持ち帰ってくださるようお願いします。"};
function info(k){const i=config.info||{};
  /* 以前に全角で保存したカテゴリーも半角にする */
  if((k==="cat"||k==="cat2")&&i[k]!=null)return i[k].normalize("NFKC");
  if(oneDay()&&k==="date2")return "";if(i[k]!=null)return i[k];if(k==="name"&&config.title)return config.title;
  const who={contactName:"contactOrg",contactPhone:"contactOrg",contact2Name:"contact2Org",contact2Phone:"contact2Org"}[k];
  if(who){const o=findOrg(info(who));return o?(k.endsWith("Name")?o.rep:o.phone):""}
  if(isTM()&&k in DEFTM)return DEFTM[k];
  if(is6()&&k in DEF6){const d=DEF6[k];return typeof d==="function"?d():d}
  if(is8()&&k in DEF8){const d=DEF8[k];return typeof d==="function"?d():d}
  if(is12()&&k in DEF12){const d=DEF12[k];return typeof d==="function"?d():d}
  if(is24()&&k in DEF24){const d=DEF24[k];return typeof d==="function"?d():d}
  if(is1()&&k in DEF32S)return DEF32S[k];
  if(is32()&&k in DEF32){const d=DEF32[k];return typeof d==="function"?d():d}
  return DEF[k]}
function setInfo(patch){const keep={};for(const k of["contactName","contactPhone","contact2Name","contact2Phone"])if(info(k))keep[k]=info(k);setConfig({info:{...config.info,...keep,...patch}})}
/* 会場は suf="" が会場1、"2" "3" が会場2・3 */
/* 一覧から追加した会場は、選んだときに住所と駐車場を大会の設定へ写す（閲覧ページでも表示できるように） */
const venueRow=(suf="")=>{const n=info("venue"+suf),c=info("venueData"+suf);return c&&c.name===n?[c.name,c.address,c.parking]:VENUES.find(v=>v[0]===n)};
const address=(suf="")=>info("address"+suf)||(venueRow(suf)||[])[1]||"";
const venueSufs=()=>is1()?[""]:is32()?["","2","3"]:is24()?["","2"]:[""];
function defaultParking(){
  const differs=venueDiffers();
  if(!multi()&&!differs)return (venueRow()||[])[2]??GENERAL_PARK;
  /* 2日で会場が違うときは、両日の会場を並べる（同じ会場は1回） */
  const sufs=differs?[...dayVenues(1),...dayVenues(2)].filter((x,i,a)=>a.findIndex(y=>info("venue"+y)===info("venue"+x))===i):venueSufs();
  const lines=sufs.map(suf=>{const row=venueRow(suf);if(!row)return "";
    const t=row[2].replace(GENERAL_PARK,"").trim();return !t?"":t.includes(row[0].slice(0,4))?t:row[0]+"："+t}).filter(Boolean);
  return [...lines,GENERAL_PARK].join("\n");
}
const parkingText=()=>info("parkingText")??defaultParking();
/* 会場 suf の、その日に使う欄と名前。2日目の欄("D"+suf)が空なら1日目と同じ、"-" は使わない */
const daySuf=(day,suf)=>day===2&&!oneDay()&&info("venueD"+suf)?"D"+suf:suf;
const venueDiffers=()=>!oneDay()&&venueSufs().some(suf=>{const d=info("venueD"+suf),a=info("venue"+suf)||"";return d&&(d==="-"?a!=="":d!==a)});
const dayVenues=day=>venueSufs().map(suf=>daySuf(day,suf)).filter(x=>info("venue"+x)&&info("venue"+x)!=="-");
const venueName=(v,day)=>{const n=info("venue"+daySuf(day,v?"2":""));return n&&n!=="-"?n:(multi()?"会場"+(v+1):"")};
/* 32チーム1会場は、A・Bが人工芝、C・Dがクレー */
const surface=q=>is1()?(q<2?"(人工芝)":"(クレー)"):"";
const ground=(day,q)=>info("day"+(oneDay()?1:day)+"abcd"[q])||(venueName(is1()?0:q>>1,day)+" "+(is1()?"ABCD"[q]+(day===2&&venueDiffers()?"":surface(q)):"AB"[q%2]));
/* 開始時間。手入力(config.times)があればそれを使い、後の試合はその時刻から続ける。g は会場(0=A,1=B) */
const matchId=(day,q,k)=>{if(day===1)return leagueId(q,k);const n=daySlots(q)[k];return n?"T"+n:"R"+q+"-"+k};
const minutes=v=>{const [h,m]=v.split(":").map(Number);return h*60+m};
function timeOf(day,g,k){
  if(is6()){
    /* 予選6試合のあとに順位決定戦3試合。前の試合のカテゴリーの長さだけ進める */
    const list=[...courtMatches(g).map((m,i)=>[leagueId(g,i),i%2]),...daySlots(g).map(n=>["T"+n,cat6(n)])],at=day===1?k:6+k;
    let t=minutes(info("start1")||DEF.start1);
    for(let i=0;i<=at;i++){const v=(config.times||{})[list[i][0]];if(v)t=minutes(v);else if(i)t+=fmtOf(info(list[i-1][1]?"time2":"time1"))[0]}
    return Math.floor(t/60)%24+":"+String(t%60).padStart(2,"0");
  }
  if(is8()){
    /* 前の試合のカテゴリーの長さだけ進める */
    let t=minutes(info("start1")||DEF.start1);const slots=daySlots(g);
    for(let i=0;i<=k;i++){const v=(config.times||{})["T"+slots[i]];if(v)t=minutes(v);else if(i)t+=fmtOf(info(cat8(slots[i-1])?"time2":"time1"))[0]}
    return Math.floor(t/60)%24+":"+String(t%60).padStart(2,"0");
  }
  const step=fmtOf(info("time"+day))[0];
  let t=is12()&&day===2?minutes(timeOf(1,g,5))+fmtOf(info("time1"))[0]+(parseInt(info("lunch"))||0):minutes(info("start"+day)||DEF["start"+day]);
  for(let i=0;i<=k;i++){const v=(config.times||{})[matchId(day,g,i)];if(v)t=minutes(v);else if(i)t+=step}
  return Math.floor(t/60)%24+":"+String(t%60).padStart(2,"0");
}
const cupName=()=>[info("name"),info("name")?catText():""].filter(Boolean).join(" ");

function field(k,label,opt={}){
  const id="f_"+k;let el;
  if(opt.options){el=$("select",{id},...opt.options.map(o=>$("option",{value:o,textContent:o||"（なし）"})))}
  else if(opt.area){el=$("textarea",{id,rows:opt.area})}
  else{el=$("input",{id,type:opt.type||"text"});if(opt.list)el.setAttribute("list",opt.list)}
  el.addEventListener(opt.options?"change":"input",()=>{const p={[k]:el.value};
    if(k==="contactOrg"){const o=findOrg(el.value);p.contactName=o?o.rep:"";p.contactPhone=o?o.phone:""}
    if(k==="contact2Org"){const o=findOrg(el.value);p.contact2Name=o?o.rep:"";p.contact2Phone=o?o.phone:""}
    if(k==="sponsor"){const x=lists.sponsors.find(x=>x.name===el.value);p.shop=x?x.text:null}
    if(is24()&&k.startsWith("tour"))for(const i of[1,2,3])p["slot"+i]=String(kindAt(i));
    setInfo(p)});
  updaters.push(()=>{if(document.activeElement!==el){const x=(opt.value?opt.value():info(k))??"";
    if(opt.options&&x&&![...el.options].some(o=>o.value===String(x)))el.append($("option",{value:x,textContent:x}));el.value=x}if(opt.ph)el.placeholder=opt.ph()});
  return [$("label",{htmlFor:id,textContent:label}),el];
}
/* 会場は一覧から選ぶ。一覧に無いときは手入力 */
function venueFields(suf="",title="会場"){
  const OTHER="__other",vk="venue"+suf,second=suf[0]==="D";
  const sel=$("select",{id:"f_venueSel"+suf},...(suf?[$("option",{value:"",textContent:second?"1日目と同じ":"（なし）"})]:[]),...(suf==="D3"?[$("option",{value:"-",textContent:"使わない"})]:[]),...venueNames().map(n=>$("option",{value:n,textContent:n})),$("option",{value:OTHER,textContent:"その他（手入力）"}));
  const inp=$("input",{id:"f_venue"+suf,type:"text"}),label=$("label",{htmlFor:"f_venue"+suf,textContent:title+"の名前（手入力）"});
  let manual=false;
  sel.onchange=()=>{manual=sel.value===OTHER;const x=lists.venues.find(x=>x.name===sel.value);setInfo({[vk]:manual?"":sel.value,["address"+suf]:"",["venueData"+suf]:x?{...x}:null,parkingText:null})};
  inp.oninput=()=>setInfo({[vk]:inp.value});
  updaters.push(()=>{const listed=!!venueRow(suf),none=suf&&!info(vk)&&!manual;
    if(listed&&![...sel.options].some(o=>o.value===info(vk)))sel.append($("option",{value:info(vk),textContent:info(vk)}));
    const unused=info(vk)==="-";sel.value=unused?"-":listed?info(vk):none?"":OTHER;inp.hidden=label.hidden=listed||none||unused;if(document.activeElement!==inp)inp.value=info(vk)||""});
  return [$("label",{htmlFor:"f_venueSel"+suf,textContent:title}),sel,label,inp];
}
const block=(title,...rows)=>$("section",{},$("h2",{textContent:title}),$("div",{className:"form"},...rows.flat(Infinity)));
const needChoice=()=>!window.VIEWER&&loaded&&config.format==null&&!config.teams&&!config.blankTeams&&!hasScores()&&!Object.keys(config.info||{}).some(k=>!k.startsWith("contact"));
const modeKey=()=>needChoice()?"choose":String(fmt());
const FORMAT_LIST=[[12,"12チーム用","4つの組（3チームずつ）・1日で終了・順位ごとに3つのトーナメント"],[16,"16チーム用","4つの組・会場1か所・2日目は2つのトーナメント"],[243,"24チーム用（3コート）","6つの組・会場2か所（2面と1面）・2日目は3つのトーナメント"],[244,"24チーム用（4コート）","6つの組・会場2か所（2面ずつ）・2日目は3つのトーナメント"],[62,"6チーム×2カテゴリ用","2つのカテゴリー（6チームずつ）・会場1か所（2面）・1日で予選リーグと順位決定戦"],[82,"8チーム×2カテゴリ用","2つのカテゴリー（8チームずつ）・会場1か所（2面）・1日のトーナメント・敢闘賞は5位"],[32,"32チーム用（2会場）","8つの組・会場2か所（2面ずつ）・2日目は4つのトーナメント"],[321,"32チーム用（1会場）","8つの組・会場1か所（4面）・2日目は4つのトーナメント"],[100,"トレーニングマッチ用","8チームまで・1日・要項とスケジュールをA4 1枚（結果の入力なし）"]];
function setFormat(n){
  /* 問い合わせ先を選んでいないときは、前の形式の担当者名を残さない（団体の初期値が形式で違うため） */
  const i={...config.info};if(i.contactOrg==null){delete i.contactName;delete i.contactPhone}
  setConfig({format:n,draw:null,times:null,order:{},...(config.info?{info:i}:{})});views()}
function formatButtons(current){
  const note=$("div",{className:"note"});
  const list=FORMAT_LIST.map(([n,name,sub])=>{
    const b=$("button",{className:"format"},$("b",{textContent:name}),$("span",{textContent:sub}));
    if(current)b.setAttribute("aria-pressed",current===n);
    b.onclick=()=>{
      if(current===n)return;
      if(current&&hasScores()){note.textContent="点数が入力されているため切り替えられません。このページの下の「試合結果をすべて消す」で消してから選んでください。";return}
      setFormat(n);
    };
    return b;
  });
  return [$("div",{className:"formats"},...list),note];
}
/* あとから追加した団体・協賛・会場（全大会で共通。管理者だけが読み書き） */
let lists={orgs:[],sponsors:[],venues:[],times:[],cats:[],hidden:{},deletedAt:{},order:{}},listsReady=false;
function setLists(d){lists={orgs:d?.orgs||[],sponsors:d?.sponsors||[],venues:d?.venues||[],times:d?.times||[],cats:d?.cats||[],hidden:d?.hidden||{},deletedAt:d?.deletedAt||{},order:d?.order||{}};listsReady=true}
const findOrg=n=>lists.orgs.find(x=>x.name===n)||orgList.find(x=>x.name===n);
/* 最初からある項目は、削除すると選択欄に出さないだけにする（元に戻せる。使っている大会の表示は変わらない） */
const kept=(key,builtin)=>builtin.filter(n=>!(lists.hidden[key]||[]).includes(n));
/* データベースで並べ替えた順。並べ替えた後に追加した項目は後ろに付く */
const ordered=(key,names)=>{const o=lists.order?.[key]||[];return [...o.filter(n=>names.includes(n)),...names.filter(n=>!o.includes(n))]};
const orgNames=()=>ordered("orgs",[...new Set([...kept("orgs",ORGS),...lists.orgs.map(x=>x.name)])]);
const sponsorNames=()=>ordered("sponsors",[...new Set([...kept("sponsors",[SHOP]),...lists.sponsors.map(x=>x.name)])]);
const timeNames=()=>ordered("times",[...new Set([...kept("times",Object.keys(FORMATS)),...lists.times.map(x=>x.name)])]);
const catNames=()=>ordered("cats",[...new Set([...kept("cats",Object.keys(CATS)),...lists.cats.map(x=>x.name)])]);
/* 試合時間は [1試合の枠の分数, 要項に書く文章]。閲覧ページはリストを読めないので、大会の設定に写した値を使う */
function fmtOf(name){const x=lists.times.find(x=>x.name===name);if(x)return [+x.minutes||30,x.text||x.name];return config.formats?.[name]||FORMATS[name]||[30,name]}
function gradeOf(name){const x=lists.cats.find(x=>x.name===name);return x?x.grade:config.grades?.[name]??CATS[name]??""}
function syncMaster(){
  if(window.VIEWER||!loaded||!listsReady||needChoice())return;
  const formats=Object.fromEntries([info("time1"),info("time2")].filter(n=>n&&JSON.stringify(fmtOf(n))!==JSON.stringify(FORMATS[n])).map(n=>[n,fmtOf(n)]));
  const grades=Object.fromEntries((two()?[info("cat"),info("cat2")]:[info("cat")]).filter(n=>n&&gradeOf(n)!==CATS[n]).map(n=>[n,gradeOf(n)]));
  const same=(a,b)=>Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(k=>JSON.stringify(a[k])===JSON.stringify(b[k]));
  if(same(formats,config.formats||{})&&same(grades,config.grades||{}))return;
  config={...config,formats,grades};persist("settings/main",()=>config);
}
const venueNames=()=>ordered("venues",[...new Set([...kept("venues",VENUES.map(x=>x[0])),...lists.venues.map(x=>x.name)])]);
function sheetView(v){
  if(isTM())return tmSheet(v);
  const orgs=["",...orgNames()],times=timeNames(),wide=multi();
  const ranks=[0,1,2,3].map(i=>{
    const id="f_rank"+(i+1),label="会場"+((i>>1)+1)+"AB"[i%2];
    const sel=$("select",{id},...[1,2,3,4].map(r=>$("option",{value:r})));
    sel.onchange=()=>{const all=[0,1,2,3].map(rankOf),nv=+sel.value,j=all.indexOf(nv);if(j>=0)all[j]=all[i];all[i]=nv;
      setConfig({draw:null});setInfo(Object.fromEntries(all.map((r,k)=>["rank"+(k+1),String(r)])))};
    updaters.push(()=>{for(const o of sel.options)o.textContent=o.value+"位（"+tourName(+o.value)+"）";sel.value=rankOf(i)});
    return [$("label",{htmlFor:id,textContent:label}),sel];
  });
  const slots=[1,2,3].map(p=>{
    const id="f_slot"+p,sel=$("select",{id},...[1,2,3].map(r=>$("option",{value:r})));
    sel.onchange=()=>{const all=[1,2,3].map(kindAt),nv=+sel.value,j=all.indexOf(nv);if(j>=0)all[j]=all[p-1];all[p-1]=nv;
      setConfig({draw:null});setInfo(Object.fromEntries(all.map((r,k)=>["slot"+(k+1),String(r)])))};
    updaters.push(()=>{for(const o of sel.options)o.textContent=tourName(+o.value);sel.value=kindAt(p)});
    return [$("label",{htmlFor:id,textContent:"トーナメント "+p+(p<3?"（会場1）":"（会場2）")}),sel];
  });
  const courtFields=day=>courts().map(q=>field("day"+day+"abcd"[q],(is12()?"":day+"日目")+"会場 "+(wide?courtName(q):courtName(q)+"面"),{ph:()=>ground(day,q)}));
  const one=oneDay();
  v.append($("h2",{textContent:"大会の形式"}),...formatButtons(fmt()),$("div",{className:"meta",textContent:"ここに入力した内容が、大会要項・予選リーグ・トーナメントの各ページに反映されます。"}),
    block("大会",field("name","大会名"),field("cat",two()?"カテゴリー 1":"カテゴリー",{options:catNames()}),two()?field("cat2","カテゴリー 2",{options:catNames()}):[],field("host1","主催 1",{options:orgs}),field("host2","主催 2",{options:orgs}),field("sponsor","協賛",{options:["",...sponsorNames()]}),field("coop1","協力 1",{options:orgs}),field("coop2","協力 2",{options:orgs}),
      [$("span"),$("div",{className:"meta",textContent:"団体・協賛・会場・試合時間・カテゴリーの追加や修正は、「データベース」でできます。"})]),
    block("日時と会場",field("date1",one?"開催日":"1日目",{type:"date"}),one?[]:field("date2","2日目",{type:"date"}),
      ...venueSufs().flatMap((suf,i)=>{const t=(one?"":"1日目の")+"会場"+(wide?i+1:"");return [...venueFields(suf,t),field("address"+suf,t+"の住所（空欄は自動）",{ph:()=>address(suf)})]}),
      ...(one?[]:venueSufs().flatMap((suf,i)=>{const t="2日目の会場"+(wide?i+1:""),[a,sel,b,inp]=venueFields("D"+suf,t),address2=field("addressD"+suf,t+"の住所（空欄は自動）",{ph:()=>address("D"+suf)});
        /* 1日目と同じときは、住所の欄を出さない */
        updaters.push(()=>{for(const e of address2)e.hidden=sel.value===""||sel.value==="-"});return [a,sel,b,inp,...address2]})),
      field("parkingText","駐車場の案内文",{area:6,value:parkingText}),$("span"),$("div",{className:"meta",textContent:"会場を選ぶと自動で入ります。行の先頭に ★ を付けると、要項で太字と下線になります。"}),
      courtFields(1),one?[]:courtFields(2)),
    ...(is24()?[block("2日目のトーナメント",slots,[1,2,3].map(r=>field("tour"+r,DEF_TOUR[r-1].replace("トーナメント","")+"の名前",{value:()=>tourName(r)})),
      [$("span"),$("div",{className:"meta",textContent:"1と2は会場1、3は会場2で行います。選び直すと組み合わせも一緒に入れ替わります。点数を入力する前に決めてください。"})])]:[]),
    ...(is1()?[block("2日目のトーナメント名",[1,2,3,4].map(r=>field("tour"+r,r+"位のトーナメント名",{value:()=>tourName(r)})))]:[]),
    ...(is32()&&!is1()?[block("2日目の順位と会場",ranks,[1,2,3,4].map(r=>field("tour"+r,r+"位のトーナメント名",{value:()=>tourName(r)})),
      [$("span"),$("div",{className:"meta",textContent:"会場1には会場1A・1Bで選んだ2つの表、会場2には会場2A・2Bで選んだ2つの表が入ります。試合はA面・B面に分かれます。順位は点数を入れる前に決めてください。"})])]:[]),
    ...(is12()?[block("順位トーナメント名",[1,2,3].map(r=>field("tour"+r,r+"位のトーナメント名",{value:()=>tourName(r)})))]:[]),
    two()?block("時間",field("start1","開始時間",{type:"time"}),...[0,1].map(i=>{const r=field(i?"time2":"time1","カテゴリー "+(i+1)+" の試合時間",{options:times});updaters.push(()=>{r[0].textContent=catName(i)+" の試合時間"});return r})):
    one?block("時間",field("start1","開始時間",{type:"time"}),field("time1","予選リーグ 試合時間",{options:times}),field("time2","順位戦 試合時間",{options:times}),field("lunch","昼休憩（予選のあと）",{options:["","30分","45分"]})):
    block("時間",field("start1","1日目 開始時間",{type:"time"}),field("time1","1日目 試合時間",{options:times}),field("start2","2日目 開始時間",{type:"time"}),field("time2","2日目 試合時間",{options:times})),
    block("参加費と問い合わせ先",field("fee","参加費（円）",{type:"number"}),field("contactOrg","問い合わせ先",{options:orgs}),field("contactName","担当者"),field("contactPhone","電話番号",{type:"tel"}),
      ...(is24()?[field("contact2Org","問い合わせ先 2",{options:orgs}),field("contact2Name","担当者 2"),field("contact2Phone","電話番号 2",{type:"tel"})]:[])));
  const teamRows=[...G()].flatMap(g=>{
    /* カテゴリーを選び直したら、その場で見出しも変える */
    const rowName=()=>is6()?groupName(g):(is8()?catName(g<"C"?0:1)+" ":"")+"グループ"+g;
    const inputs=ranksList().map(n=>n-1).map(i=>{const inp=$("input",{type:"text",id:"team"+g+i,maxLength:20});inp.setAttribute("list","dl-short");
      inp.onchange=()=>{const t={...config.teams};for(const x of G())t[x]=[...teams(x)];t[g][i]=inp.value.trim()||(config.blankTeams?"":defTeams()[g][i]);setConfig({teams:t})};
      updaters.push(()=>{inp.setAttribute("aria-label",rowName()+" "+(i+1));if(document.activeElement!==inp)inp.value=teams(g)?.[i]??""});return inp});
    const four=$("div",{className:"four"},...inputs);if(size()===3)four.style.gridTemplateColumns="repeat(3,minmax(0,1fr))";
    const head=$("label");updaters.push(()=>{head.textContent=rowName()});return [head,four]});
  v.append(block("参加チーム",teamRows),teamOptions("dl-short"));
  const d=$("details",{className:"more"},$("summary",{textContent:"要項の文章を編集"}),$("div",{className:"form"},...[["purpose","大会趣旨",4],["eligibility","参加資格",4],["system","試合方式",10],["method","競技方法",5],["referee","審判",5],["award","表彰",2],["operation","大会運営",3],["notice","お願いと注意事項",8],["shop","協賛の案内",3]].flatMap(([k,l,n])=>field(k,l,{area:n}))),
    $("div",{className:"meta",textContent:two()?"競技方法は、編集していなければ2つのカテゴリーの試合時間が自動で入ります。":"{学年} はカテゴリー、{試合時間} は"+(is12()?"予選リーグ":"1日目")+"の試合時間に置き換わります。"}));
  v.append(d);
}
function dateText(){
  const f=s=>{if(!s)return null;const d=new Date(s+"T00:00:00");return {y:d.getFullYear(),m:d.getMonth()+1,d:d.getDate(),w:"日月火水木金土"[d.getDay()]}};
  const a=f(info("date1")),b=f(info("date2"));if(!a)return "";
  return `${a.y}年${a.m}月${a.d}日(${a.w})`+(b?`、${b.m!==a.m?b.m+"月":""}${b.d}日(${b.w})`:"");
}
/* 15分1本・20分1本のときは、審判の欄に「スケジュール表の割り当ての通り」を入れる */
function refereeText(){
  const text=String(info("referee")||""),one=(isTM()?["time1"]:["time1","time2"]).map(k=>single(info(k)));
  if(!one.some(Boolean)||text.includes("割り当ての通り"))return text;
  const all=one.every(Boolean),lines=text.split("\n");
  if(all)lines[0]=lines[0].replace(/\s*[（(]\s*前半[：:][^）)]*[）)]/,"");
  /* 一部の試合だけが1本のときは、実際に使っている時間だけを書く */
  const used=[...new Set(["time1","time2"].filter((k,i)=>one[i]).map(k=>String(info(k)).normalize("NFKC")))];
  lines.splice(1,0,(all?"審判は":used.join("・")+"の試合の審判は、")+"スケジュール表の割り当ての通り");
  /* トレーニングマッチで1本のときは「相互審判制」を載せない */
  const out=isTM()&&all?lines.filter(l=>!/^\s*相互審判制\s*$/.test(l)):lines;
  return all?out.join("\n").replace("前半の審判をされる","審判をされる"):out.join("\n");
}
function outline(){
  /* 2日で会場が違うときだけ、日ごとに分けて書く */
  const venueLines=day=>dayVenues(day).map(x=>info("venue"+x)+(address(x)?"　("+address(x)+")":""));
  const venueText=()=>venueDiffers()?[1,2].flatMap(day=>["【"+day+"日目】",...venueLines(day)]).join("\n"):venueLines(1).join("\n");
  /* 12チームは、予選リーグと順位戦で試合時間が違うときは両方を書く */
  const gameTimes=()=>{const [a,b]=["time1","time2"].map(k=>fmtOf(info(k))[1]);return is12()&&a!==b?"予選リーグは"+a+"、\n順位戦は"+b:a};
  const fill=s=>s.replaceAll("{学年}",gradeOf(info("cat"))).replaceAll("{試合時間}",gameTimes());
  const join=(a,b)=>[info(a),info(b)].filter(Boolean).join(" ／ ");
  const row=(label,...c)=>$("div",{className:"yrow"},$("h3",{textContent:label}),$("div",{},...c));
  const text=s=>{const p=fill(s).split(/(\s+[／\/]\s+)/);return $("div",{className:"pre"},...(p.length>1?p.map((t,i)=>i%2?t:$("span",{className:"nw",textContent:t})):p))};
  const tbl=$("table",{},...[...G()].map(g=>$("tr",{},$("th",{textContent:two()?catName(g<"C"?0:1):"グループ"+g}),...teams(g).map(t=>$("td",{textContent:t})))));
  const contactText=()=>{
    const line=k=>[info(k+"Org"),info(k+"Name"),info(k+"Phone")].filter(Boolean).join("  /  ");
    const box=text(line("contact"));
    if(is24()&&info("contact2Org")&&info("contact2Org")!==info("contactOrg"))box.append("\n",...text(line("contact2")).childNodes);
    return box;
  };
  const park=$("div",{className:"pre"},...parkingText().split("\n").flatMap((l,i)=>[i?"\n":"",$("span",{className:l.startsWith("★")?"em":"",textContent:l.replace(/^★/,"")})]));
  const fee=info("fee")===""?"":`各チーム ${Number(info("fee")).toLocaleString("ja-JP")}円　(大会運営上、ご協力お願いします。)`;
  return $("article",{className:"youkou"},$("h2",{},cupName(),$("br"),"大 会 要 項"),
    row("大会趣旨",text(info("purpose"))),row("主催",text(join("host1","host2"))),
    ...(join("coop1","coop2")?[row("協力",text(join("coop1","coop2")))]:[]),
    ...(info("sponsor")?[row("協賛",text(info("sponsor")+"\n"+info("shop")))]:[]),
    row("日時",text(dateText())),row("会場",text(venueText())),row("参加費",text(fee)),
    row("参加チーム",$("div",{className:"wide"},tbl)),row("参加資格",text(info("eligibility"))),row("試合方式",text(info("system"))),row("競技方法",text(info("method"))),
    row("審判",text(refereeText())),row("表彰",text(info("award"))),row("大会運営",text(info("operation"))),row("駐車場",park),row("お願いと注意事項",text(info("notice"))),
    row("問合せ先",contactText()),
    ...(window.VIEW_URL?[row("結果速報",$("div",{className:"pre",textContent:window.VIEW_URL}),qrCanvas(window.VIEW_URL))]:[]));
}
function qrCanvas(text){
  const q=qrcode(0,"M");q.addData(text);q.make();
  const n=q.getModuleCount(),c=$("canvas",{className:"qr"}),S=6;c.width=c.height=(n+8)*S;
  const g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);g.fillStyle="#000";
  for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))g.fillRect((x+4)*S,(y+4)*S,S,S);
  return c;
}
const YCSS=`.youkou{--fg:#000;background:#fff;color:#000;max-width:760px;padding:24px 20px;border:1px solid #bbb;font-size:13px;line-height:1.6}
.youkou h2{text-align:center;font-size:19px;margin:0 0 16px}.youkou h3{font-size:13px;margin:0;white-space:nowrap;width:8em;text-align:justify;text-align-last:justify}
.yrow{display:grid;grid-template-columns:9em minmax(0,1fr);gap:8px;margin-bottom:8px}
.pre{white-space:pre-wrap;overflow-wrap:anywhere}.pre .em{font-weight:700;text-decoration:underline}.wide{overflow-x:auto}
.youkou table{border-collapse:collapse;width:100%;font-size:12px}.youkou th,.youkou td{border:1px solid #888;padding:3px 6px;text-align:center;white-space:normal;color:#000}`;
/* 大会要項をA4のPDFにする。紙面をcanvasに描き、画像としてPDFに収める */
function drawPdf(root){
  const W=794,PH=1123,M=38,CW=W-M*2,H=PH-M*2,LH=fmt()===16||two()?18.2:16.6,LW=104,TX=M+LW+10,TW=W-M-TX;
  const font=(px,b)=>`${b?"bold ":""}${px}px "Hiragino Sans","Noto Sans JP",Meiryo,sans-serif`;
  const probe=document.createElement("canvas").getContext("2d");probe.font=font(13);
  const wrap=(s,w)=>s.split("\n").flatMap(line=>{const out=[];let cur="";for(const ch of line){if(cur&&probe.measureText(cur+ch).width>w&&!"、。）)」】．，".includes(ch)){out.push(cur);cur=ch}else cur+=ch}out.push(cur);return out});
  const title=root.querySelector("h2"),head=[title.firstChild.textContent,title.lastChild.textContent];
  const blocks=[{h:()=>60,draw(g,y){g.font=font(18,true);g.textAlign="center";head.forEach((t,i)=>g.fillText(t,W/2,y+18+i*25,CW));g.textAlign="left"}}];
  for(const row of root.querySelectorAll(".yrow")){
    const label=[...row.querySelector("h3").textContent],tbl=row.querySelector("table");
    const trs=tbl?[...tbl.rows].map(r=>[...r.cells].map(c=>c.textContent)):null;
    const lines=trs?[]:wrap(row.querySelector(".pre").textContent,TW),qr=row.querySelector("canvas.qr");
    const em=new Set([...row.querySelectorAll(".em")].flatMap(e=>wrap(e.textContent,TW)));
    const write=(g,t,y)=>{const b=em.has(t);g.font=font(13,b);g.fillText(t,TX,y,TW);if(b)g.fillRect(TX,y+2,Math.min(g.measureText(t).width,TW),1)};
    blocks.push({h:(lh,pad)=>(trs?trs.length*21:Math.max(1,lines.length)*lh+(qr?84:0))+pad,draw(g,y,lh){
      g.font=font(13,true);
      const gap=(LW-label.reduce((n,c)=>n+g.measureText(c).width,0))/(label.length-1||1);
      let x=M;for(const c of label){g.fillText(c,x,y+13);x+=g.measureText(c).width+gap}
      if(!trs){lines.forEach((t,i)=>write(g,t,y+13+i*lh));if(qr)g.drawImage(qr,TX,y+lines.length*lh,84,84);return}
      const first=88,cw=(TW-first)/(trs[0].length-1);g.textAlign="center";g.lineWidth=.8;g.strokeStyle="#555";
      trs.forEach((cells,r)=>cells.forEach((t,i)=>{const cx=TX+(i?first+cw*(i-1):0),w=i?cw:first;g.strokeRect(cx,y+r*21,w,21);g.font=font(12,!i);g.fillText(t,cx+w/2,y+r*21+15,w-6)}));
      g.textAlign="left";
    }});
  }
  const height=(list,lh,pad)=>list.reduce((n,b)=>n+b.h(lh,pad),0);
  /* 12チームはできるだけ1ページにする */
  const limit=H/(is12()||is6()?.72:multi()||is1()?.8:.9);
  let pages=[{list:blocks,lh:LH,pad:6}];
  if(height(blocks,LH,6)>limit){
    /* 入りきらないときは、まず行間を詰めて1ページに収める */
    let one=null;
    for(let lh=LH,pad=6;lh>=14.2&&!one;lh-=.2,pad=Math.max(3,pad-.3))if(height(blocks,lh,pad)<=limit)one={list:blocks,lh,pad};
    if(one)pages=[one];
    else{
      /* それでも2ページになるときは、2ページの高さが近くなる所で分け、行間を広げて余白を減らす */
      let cut=1,best=Infinity;
      for(let i=1;i<blocks.length;i++){const m=Math.max(height(blocks.slice(0,i),LH,6),height(blocks.slice(i),LH,6));if(m<best){best=m;cut=i}}
      pages=[blocks.slice(0,cut),blocks.slice(cut)].map(list=>{
        let lh=LH,pad=6;
        while(lh<23&&height(list,lh+.2,pad+.4)<=H){lh+=.2;pad+=.4}
        /* 行の少ないページは、残りを項目の間に分ける */
        pad+=Math.max(0,Math.min(18,(H-height(list,lh,pad))/list.length));
        return {list,lh,pad}});
    }
  }
  return pages.map(({list,lh,pad})=>{
    const S=2.5,cv=document.createElement("canvas");cv.width=W*S;cv.height=Math.round(PH*S);
    const g=cv.getContext("2d");g.scale(S,S);g.fillStyle="#fff";g.fillRect(0,0,W,PH);g.fillStyle="#000";
    const k=Math.min(1,H/height(list,lh,pad));
    g.translate(W*(1-k)/2,M);g.scale(k,k);let y=0;
    for(const b of list){b.draw(g,y,lh);y+=b.h(lh,pad)}
    return {w:cv.width,h:cv.height,jpg:atob(cv.toDataURL("image/jpeg",.92).split(",")[1])};
  });
}
function makePdf(images){
  const objs=["<</Type/Catalog/Pages 2 0 R>>",""],kids=[];
  const add=o=>objs.push(o);
  for(const im of images){
    const img=add(`<</Type/XObject/Subtype/Image/Width ${im.w}/Height ${im.h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${im.jpg.length}>>\nstream\n${im.jpg}\nendstream`);
    const [pw,ph]=im.wide?[1190.55,841.89]:im.a3?[841.89,1190.55]:im.land?[841.89,595.28]:[595.28,841.89],draw=`q ${pw} 0 0 ${ph} 0 0 cm /I Do Q`,cont=add(`<</Length ${draw.length}>>\nstream\n${draw}\nendstream`);
    kids.push(add(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${pw} ${ph}]/Resources<</XObject<</I ${img} 0 R>>>>/Contents ${cont} 0 R>>`)+" 0 R");
  }
  objs[1]=`<</Type/Pages/Count ${kids.length}/Kids[${kids.join(" ")}]>>`;
  let out="%PDF-1.4\n";const at=objs.map((o,i)=>{const p=out.length;out+=`${i+1} 0 obj\n${o}\nendobj\n`;return p});
  const xref=out.length;
  out+=`xref\n0 ${objs.length+1}\n0000000000 65535 f \n${at.map(p=>String(p).padStart(10,"0")+" 00000 n \n").join("")}trailer\n<</Size ${objs.length+1}/Root 1 0 R>>\nstartxref\n${xref}\n%%EOF`;
  return new Blob([Uint8Array.from(out,c=>c.charCodeAt(0))],{type:"application/pdf"});
}
/* 端末に保存する。iPhoneでホーム画面から開いたときは、ダウンロードの代わりに共有の画面を出す */
async function saveFile(data,name,msg){
  if(navigator.standalone===true&&navigator.canShare){
    const files=[new File([data],name,{type:"application/pdf"})];
    if(navigator.canShare({files})){
      const share=async()=>{try{await navigator.share({files});msg.textContent=""}catch(e){
        if(e.name==="AbortError")return;
        /* PDF作りに時間がかかると共有を開けないので、もう一度押してもらう */
        const b=$("button",{type:"button",textContent:"PDFができました。ここを押して保存"});b.onclick=share;msg.replaceChildren(b)}};
      return share();
    }
  }
  $("a",{href:URL.createObjectURL(data),download:name}).click();
}
function outlineView(v){
  if(isTM()){v.append(newsBox(1));return tmView(v)}
  const box=$("div"),msg=$("div",{className:"meta"});
  const save=$("button",{textContent:"このページをPDFで保存",hidden:!dl&&!!window.claude});
  save.onclick=async()=>{
    try{
      const data=makePdf(drawPdf(box));
      if(!dl){await saveFile(data,"大会要項.pdf",msg);return}
      await dl.save({filename:"大会要項.pdf",data});msg.textContent="PDFを保存しました。";
    }catch(e){msg.textContent=e.code==="declined"?"":"PDFを保存できませんでした。もう一度お試しください。"}
  };
  updaters.push(()=>box.replaceChildren(outline()));
  v.append($("div",{style:"margin-bottom:10px"},save,msg),box);
}
/* ===== 予選リーグ・トーナメントのPDF（A4横、左右2面） ===== */
function sheet(a3,wide){
  /* wide は A3横（A4横と同じ形なので、同じ座標で描いて紙だけ大きくする） */
  /* a3 は A3縦（幅はA4横と同じで、高さが2倍） */
  const H=a3?1587:794,S=2.5,cv=document.createElement("canvas");cv.width=1123*S;cv.height=H*S;
  const g=cv.getContext("2d");g.scale(S,S);g.fillStyle="#fff";g.fillRect(0,0,1123,H);g.fillStyle="#000";g.strokeStyle="#000";g.lineWidth=.8;
  const T=(t,x,y,o={})=>{g.font=`${o.b?"bold ":""}${o.s||12}px "Hiragino Sans","Noto Sans JP",Meiryo,sans-serif`;g.textAlign=o.a||"center";g.textBaseline="middle";g.fillText(t,x,y,o.w)};
  const box=(x,y,w,h,fill)=>{if(fill){g.fillStyle=fill;g.fillRect(x,y,w,h);g.fillStyle="#000"}g.strokeRect(x,y,w,h)};
  const line=(x1,y1,x2,y2,dash)=>{g.setLineDash(dash?[3,2]:[]);g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();g.setLineDash([])};
  return {g,T,box,line,image:()=>({w:cv.width,h:cv.height,land:!a3,a3:!!a3,wide:!!wide,jpg:atob(cv.toDataURL("image/jpeg",.92).split(",")[1])})};
}
/* 表の枠。列幅の配列から左端の位置を返す */
function frame(p,x,y,widths,h){let cx=x;return widths.map(w=>{p.box(cx,y,w,h);const at=cx;cx+=w;return at})}
function leaguePdf(){
  if(is6())return [page6()];
  return [...[...Array(venueCount()).keys()].map(leaguePage),...(is24()?[rankPage()]:[])];
}
/* 審判の担当は、表の上に書く */
const REF="審判：前半-左チーム｜後半-右チーム";
function refText(days,qs){
  const all=days.flatMap(d=>qs.flatMap(q=>slotsOf(d,q).map(k=>!!umpire(d,q,k))));
  return !all.some(Boolean)?REF:all.every(Boolean)?"審判：割り当ての通り":"審判：割り当ての通り（空欄は前半-左｜後半-右）";
}
/* 対戦カード: チーム名の間に得点。names は左右のチーム名が収まる幅と中心も返す */
function vsCard(p,x,y,w,h,mid,pad=0){
  const {g,line}=p,mx=x+w/2,sw=46,l=mx-14-sw,r=mx+14,nw=w/2-14-sw-pad;
  g.fillStyle="#c9dcf2";g.fillRect(l,y+.5,sw,h-1);g.fillRect(r,y+.5,sw,h-1);g.fillStyle="#000";
  line(mx-13,mid,mx+13,mid);
  return {l:l+sw/2,r:r+sw/2,from:l,to:r+sw,mx,left:x+pad+nw/2,right:x+w-pad-nw/2,nw:nw-6};
}
function leaguePage(v){
  const p=sheet(),{T,box,line}=p;
  const cols=courtsOf(v);
  cols.forEach((q,side)=>{
    const ump=hasUmp(1,[q]),W=ump?[34,48,58,330,46]:[34,48,58,376];
    const X=cols.length===1?303:30+side*547,list=courtMatches(q),rh=is12()?44:32,mid0=98+list.length*rh/2,base=is12()?410:506;
    T(is12()?"予選リーグ":"予選リーグ（1日目）",X,26,{a:"left",b:true,s:14});
    T(`（${q+1}）${ground(1,q)}`,X+8,46,{a:"left",b:true,s:14,w:270});T(refText([1],[q]),X+516,46,{a:"right",s:ump?10:12,w:240});
    T("①スケジュール",X+16,66,{a:"left"});T(info("time1"),X+516,66,{a:"right"});
    let y=76;
    frame(p,X,y,W,22).forEach((x,i)=>T(["","グループ","開始時間","対 戦 カ ー ド","審 判"][i],x+W[i]/2,y+11,{w:W[i]-4}));
    y+=22;
    list.forEach((m,k)=>{
      const [n,gx,tx,cx]=frame(p,X,y,W,rh),mid=y+rh/2;
      if(!m){T(timeOf(1,q,k),tx+29,mid);T("休憩",cx+188,mid,{s:13});y+=rh;return}
      const r=results[leagueId(q,k)]||{};
      T(matchNo(list,q,k),n+17,mid,{s:16});T(m[0],gx+24,mid,{s:16});T(timeOf(1,q,k),tx+29,mid);
      const v=vsCard(p,cx,y,W[3],rh,mid);
      if(ump)T(umpire(1,q,k),cx+W[3]+W[4]/2,mid,{s:14});
      T(teams(m[0])[m[2]],v.left,mid,{w:v.nw,s:13});T(teams(m[0])[m[3]],v.right,mid,{w:v.nw,s:13});
      T(r.h??"",v.l,mid,{s:16,b:true});T(r.a??"",v.r,mid,{s:16,b:true});
      y+=rh;
    });
    T("②対戦表",X,base,{a:"left",s:13});
    (is24()&&v?(cols.length===1?["E","F"]:[["E","F"][side]]):(side?["B","D"]:["A","C"]).map(x=>String.fromCharCode(x.charCodeAt(0)+4*v))).forEach((grp,gi)=>{
      const {rows}=standings(grp),nt=rows.length,cw=nt===3?88:66,WW=[18,80,...rows.map(()=>cw),31,31,31,31,30];let ty=base+12+gi*132;
      const hx=frame(p,X,ty,[98,...WW.slice(2)],24);
      ["グループ"+grp,...rows.map(r=>r.name),"勝点","得点","失点","得失点","順位"].forEach((t,i)=>{const w=i?WW[i+1]:98;T(t,hx[i]+w/2,ty+12,{w:w-4,s:11})});
      ty+=24;
      rows.forEach((r,i)=>{
        const xs=frame(p,X,ty,WW,24),mid=ty+12;
        T(i+1,xs[0]+9,mid,{s:11});T(r.name,xs[1]+40,mid,{w:76,s:11});
        rows.forEach((o,j)=>{const x=xs[2+j],v=r.vs[o.i];if(o===r){const b=baseOf(r.name);if(b){box(x,ty,cw,24,"#d4d4d4");T(b,x+cw/2,mid,{w:cw-4,s:11})}else line(x,ty,x+cw,ty+24)}else if(v)T(`${v.pt===3?"○":v.pt===1?"△":"●"} ${v.f} － ${v.a}`,x+cw/2,mid,{w:cw-4,s:11})});
        [r.p,r.gf,r.ga,r.gf-r.ga,r.rank].forEach((t,j)=>T(r.n?t:"",xs[2+nt+j]+WW[2+nt+j]/2,mid,{s:11}));
        ty+=24;
      });
    });
  });
  return p.image();
}
/* 24チーム: 1日目の順位ごとの順位（2日目の組み合わせのもと） */
function rankPage(){
  const p=sheet(),{T}=p;
  T("1日目最終順位",561,40,{b:true,s:18});T(cupName(),561,66,{s:14,w:900});
  [1,2,3,4].forEach((place,i)=>{
    const X=40+(i%2)*537,W=[44,44,190,50,46,46,46],{sorted,done}=crossRank(place);let y=110+Math.floor(i/2)*320;
    T("予選リーグ "+place+"位のチーム",X,y,{a:"left",b:true,s:14});y+=16;
    frame(p,X,y,W,28).forEach((x,j)=>T(["順位","組","チーム名","勝点","得点","失点","得失点"][j],x+W[j]/2,y+14,{w:W[j]-4}));y+=28;
    sorted.forEach((r,k)=>{
      const cells=done?[k+1,r.g,r.name,r.p,r.gf,r.ga,r.gf-r.ga]:[k+1,"","","","","",""];
      frame(p,X,y,W,36).forEach((x,j)=>T(cells[j],x+W[j]/2,y+18,{w:W[j]-6,s:j===2?14:13}));y+=36;
    });
  });
  return p.image();
}
/* 画面と同じ勝ち上がり図を、印刷用の色で画像にする */
function bracketImage(b){
  const height=b.small?624:b.eight?1240:1190;
  const from=updaters.length,holder=diagram(b);updaters.splice(from).forEach(f=>f());
  const svg=holder.firstChild;svg.setAttribute("width",1520);svg.setAttribute("height",height);
  svg.prepend(S("style",{},`text{font:13px "Hiragino Sans","Noto Sans JP",Meiryo,sans-serif;fill:#000}.n{font-size:12px}.sc{font-size:18px;font-weight:700}.no{font-size:14px;font-weight:700}.ring{fill:none;stroke:#000;stroke-width:1.3}.pk{font-size:15px;font-weight:700}.big{font-size:28px;font-weight:700}path{fill:none;stroke:#000;stroke-width:1}path.on{stroke:#e00000;stroke-width:3.5;stroke-linecap:square}.champ{fill:none;stroke:#000;stroke-width:1.5}`));
  return new Promise((ok,ng)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=ng;im.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(new XMLSerializer().serializeToString(svg))});
}
async function tournamentPdf(){
  if(is6())return [page6()];
  const pages=[];
  /* 32チーム1会場はA3縦で4枚。勝ち上がり図2枚のあとに日程表2枚 */
  for(const part of is1()?["fig","sch"]:[""])for(let v=0;v<venueCount();v++)pages.push(await tournamentPage(v,part));
  return pages;
}
/* 6チーム×2カテゴリ: A3横1枚に、2面の対戦表（予選6試合＋順位決定戦3試合）と、ブロックごとの星取表 */
function page6(){
  const p=sheet(false,true),{g,T,box,line}=p,color=["#dbe8c4","#fcd9b6"];
  const fill=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);g.fillStyle="#000"};
  const [y0,m0,d0]=(info("date1")||"").split("-");
  fill(30,8,1063,26,"#00b0f0");T((d0?`${y0}/${+m0}/${+d0}　`:"")+info("name")+" "+catName(0)+" & "+catName(1),561,21,{b:true,s:16,w:1040});
  courts().forEach((q,side)=>{
    const ump=hasUmp(1,[q])||hasUmp(2,[q]),X=30+side*547,W=ump?[34,46,40,352,44]:[34,46,40,396];
    T("会場："+ground(1,q),X,56,{a:"left",b:true,w:270});T(refText([1,2],[q]),X+516,46,{a:"right",s:10,w:250});
    T([0,1].map(i=>catName(i)+" : "+info(i?"time2":"time1")).join(" / "),X+516,60,{a:"right",s:10});
    let y=68;
    frame(p,X,y,W,20).forEach((x,i)=>T(["","開始時間","カテゴリ","対 戦 カ ー ド","審 判"][i],x+W[i]/2,y+10,{s:10,w:W[i]-2}));
    y+=20;
    const top=y,list=[...courtMatches(q).map((m,k)=>({day:1,k,m,cat:k%2,id:leagueId(q,k),no:k+1})),...daySlots(q).map((n,k)=>({day:2,k,n,cat:cat6(n),id:"T"+n,no:shownNo(n)}))];
    list.forEach(it=>{
      const pk=it.day===2,rh=pk?48:36,mid=y+18,r=results[it.id]||{};
      fill(X,y,516,rh,color[it.cat]);
      const [nx,tx,gx,cx]=frame(p,X,y,W,rh);
      T(it.no,nx+17,y+rh/2,{s:17,b:true});T(timeOf(it.day,q,it.k),tx+23,y+rh/2);T(catName(it.cat),gx+20,y+rh/2,{s:10,w:36});
      const v=vsCard(p,cx,y,W[3],36,mid,pk?26:0);
      if(ump)T(umpire(it.day,q,it.k),cx+W[3]+W[4]/2,y+rh/2,{s:14});
      if(!pk){T(teams(it.m[0])[it.m[2]],v.left,mid,{w:v.nw,s:13});T(teams(it.m[0])[it.m[3]],v.right,mid,{w:v.nw,s:13})}
      else{
        const m=match(it.n),src=sources(it.n);
        src.forEach((s,i)=>T(seedLabel(s.g+s.r),cx+(i?W[3]-16:16),mid,{s:9}));
        m.teams.forEach((t,i)=>{if(t.ok)T(t.name,i?v.right:v.left,mid,{w:v.nw,s:13})});
        T(kind6(it.n),v.left,y+41,{s:10});
        line(v.from,y+36,v.to,y+36);T(r.ph??"",v.l,y+42.5,{s:10});T("PK",v.mx,y+42.5,{s:10});T(r.pa??"",v.r,y+42.5,{s:10});
      }
      T(r.h??"",v.l,mid,{s:16,b:true});T(r.a??"",v.r,mid,{s:16,b:true});
      y+=rh;
    });
  });
  T("対戦表",30,464,{a:"left",b:true,s:13});
  [0,1].forEach(cat=>["A","B","C","D"].slice(cat*2,cat*2+2).forEach((grp,side)=>{
    const X=30+side*547,WW=[16,80,72,72,72,32,32,32,36,32],ranks=finalRanks(cat);let y=476+cat*134;
    fill(X,y,516,18,color[cat]);T(catName(cat),X+6,y+9,{a:"left",b:true,s:12});y+=18;
    const {rows}=standings(grp),hx=frame(p,X,y,[96,...WW.slice(2)],24);
    [blockLetter(grp)+"ブロック",...rows.map(r=>r.name),"勝点","得点","失点","得失点","順位"].forEach((t,i)=>{const w=i?WW[i+1]:96;T(t,hx[i]+w/2,y+12,{w:w-4,s:11})});
    box(X+480,y,36,24);T("最終順位",X+498,y+12,{s:9,w:34});y+=24;
    rows.forEach((r,i)=>{
      const xs=frame(p,X,y,WW,26),mid=y+13;
      T(i+1,xs[0]+8,mid,{s:11});T(r.name,xs[1]+40,mid,{w:76,s:11});
      rows.forEach((o,j)=>{const x=xs[2+j],v=r.vs[o.i];if(o===r)line(x,y,x+72,y+26);else if(v)T(`${v.f} ${v.pt===3?"○":v.pt===1?"△":"●"} ${v.a}`,x+36,mid,{w:68,s:12})});
      [r.p,r.gf,r.ga,r.gf-r.ga,r.rank].forEach((t,j)=>T(r.n?t:"",xs[5+j]+WW[5+j]/2,mid,{s:11}));
      const last=r.name?ranks.indexOf(r.name)+1:0;
      box(X+480,y,36,26);T(last||"",X+498,mid,{s:13,b:true});
      y+=26;
    });
  }));
  return p.image();
}
/* 8チーム×2カテゴリ: A3横の左右に、カテゴリーごとの勝ち上がり図と、コートごとの日程 */
async function page8(){
  const list=bracketsOf(0),p=sheet(false,true),{g,T,box,line}=p,images=await Promise.all(list.map(bracketImage));
  const no=(n,x,y,r,f)=>{g.lineWidth=.85;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.stroke();g.lineWidth=.8;T(shownNo(n),x,y+.5,{s:f,b:true})};
  courts().forEach((q,side)=>{
    const ump=hasUmp(2,[q]),X=30+side*547,slots=daySlots(q),W=ump?[34,40,48,350,44]:[34,40,48,394],rh=29,top=424;
    T(info("name")+" "+catName(side),X,18,{a:"left",b:true,s:16,w:516});
    g.drawImage(images[side],X+33,28,450,450*620/760);
    T("会場："+ground(2,q),X,top-12,{a:"left",b:true,w:250});T(refText([2],[q]),X+516,top-26,{a:"right",s:10});
    T([0,1].map(i=>catName(i)+" : "+info(i?"time2":"time1")).join(" / "),X+516,top-12,{a:"right",s:10});
    let y=top;
    frame(p,X,y,W,20).forEach((x,i)=>T(["","カテゴリ","開始時間","対 戦 カ ー ド","審 判"][i],x+W[i]/2,y+10,{s:i===1?9:11,w:W[i]-2}));
    y+=20;
    slots.forEach((n,k)=>{
      const [nx,gx,tx,cx]=frame(p,X,y,W,rh),mid=y+rh/2,m=match(n),r=results["T"+n]||{};
      const v=vsCard(p,cx,y,W[3],rh,mid-6,22);
      if(ump)T(umpire(2,q,k),cx+W[3]+W[4]/2,mid,{s:14});
      no(n,nx+17,mid,9.5,11);T(catName(cat8(n)),gx+20,mid,{s:11});T(timeOf(2,q,k),tx+24,mid);
      sources(n).forEach((s,i)=>{if(s.g)return;const x=cx+(i?W[3]-11:11);no(s.w||s.l,x,mid-6,6,7.5);T(s.w?"勝":"負",x,mid+7.5,{s:9})});
      m.teams.forEach((t,i)=>{if(t.ok)T(t.name,i?v.right:v.left,mid,{w:v.nw,s:13})});
      line(v.from,mid,v.to,mid,true);
      T(r.h??"",v.l,mid-7,{b:true,s:13});T(r.a??"",v.r,mid-7,{b:true,s:13});
      T(r.ph??"",v.l,mid+7.5,{s:11});T("PK",v.mx,mid+7.5,{s:10});T(r.pa??"",v.r,mid+7.5,{s:11});
      y+=rh;
    });
  });
  return p.image();
}
async function tournamentPage(v,part){
  if(is8())return page8();
  const list=bracketsOf(v),p=sheet(is1()),{g,T,box,line}=p,images=await Promise.all(list.map(bracketImage));
  const cols=courtsOf(v),at=(i,count)=>count===1?303:30+i*547;
  if(is12()){
    /* 左に勝ち上がり図を3つ、右に2面の日程 */
    T("試合時間　"+info("time2"),546,22,{a:"right",s:12});
    list.forEach((b,i)=>{const y=22+i*250;T(b.title,30,y,{a:"left",b:true,s:14});g.drawImage(images[i],40,y+12,516,212)});
  }else if(is1()){
    /* A3縦の1枚に、勝ち上がり図を上下に2つ */
    if(part==="fig")list.forEach((b,i)=>{const y=40+i*776;T(b.title+"（2日目）",92,y,{a:"left",b:true,s:20});g.drawImage(images[i],92,y+14,940,736)});
  }else list.forEach((b,side)=>{
    const X=at(side,list.length);
    T(b.title+"（2日目）",X,22,{a:"left",b:true,s:14});
    g.drawImage(images[side],X+12,30,492,385);
  });
  /* 32チーム1会場の日程表は1.9倍に拡大して描くので、丸数字はそのぶん小さく指定する */
  const K=1.9,u=is12()?516/760:is1()?940/760/K:492/760;
  const no=(n,x,y,r,f)=>{g.lineWidth=.85;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.stroke();g.lineWidth=.8;T(shownNo(n),x,y+.5,{s:f,b:true})};
  const schedule=(q,X,top,rh)=>{
    const ump=hasUmp(2,[q]),W=ump?[34,54,382,46]:[34,54,428],slots=daySlots(q);
    T("会場："+ground(2,q),X,top-10,{a:"left",b:true,w:390});T(refText([2],[q]),X+516,top-24,{a:"right",s:10});T(info("time2"),X+516,top-10,{a:"right",s:11});
    let y=top;
    frame(p,X,y,W,20).forEach((x,i)=>T(["","開始時間","対 戦 カ ー ド","審 判"][i],x+W[i]/2,y+10,{s:11}));
    y+=20;
    slots.forEach((n,k)=>{
      const [nx,tx,cx]=frame(p,X,y,W,rh),mid=y+rh/2;
      if(!n){T(timeOf(2,q,k),tx+27,mid);T("休憩",cx+214,mid,{s:13});y+=rh;return}
      const m=match(n),r=results["T"+n]||{},src=sources(n);
      const v=vsCard(p,cx,y,W[2],rh,mid-6,26);
      if(ump)T(umpire(2,q,k),cx+W[2]+W[3]/2,mid,{s:13});
      if(is1()){T(shortName(kindOf(n)),nx+17,y+6,{s:8,w:32});no(n,nx+17,y+rh-11*u-1.5,11*u,14*u)}else no(n,nx+17,mid,11*u,14*u);
      T(timeOf(2,q,k),tx+27,mid);
      src.forEach((s,i)=>{if(s.g)return;const x=cx+(i?W[2]-13:13);if(is1()){T(shortName(kindOf(n)),x,mid-7,{s:8,w:28});no(s.w||s.l,x-6,mid+5.5,6,8);T(s.w?"勝":"負",x+7,mid+5.5,{s:9});return}no(s.w||s.l,x,mid-5.5,6.5,8.5);T(s.w?"勝":"負",x,mid+8,{s:10})});
      m.teams.forEach((t,i)=>{if(t.ok)T(t.name,i?v.right:v.left,mid,{w:v.nw,s:13})});
      line(v.from,mid,v.to,mid,true);
      T(r.h??"",v.l,mid-6,{b:true,s:13});T(r.a??"",v.r,mid-6,{b:true,s:13});
      T(r.ph??"",v.l,mid+7);T("PK",v.mx,mid+7,{s:10});T(r.pa??"",v.r,mid+7);
      y+=rh;
    });
  };
  if(is12())cols.forEach((q,i)=>schedule(q,577,44+i*360,44));
  else if(is1()){
    /* 2面の日程表を、上下に大きく並べる */
    if(part==="sch"){g.save();g.scale(K,K);cols.forEach((q,i)=>schedule(q,(1123/K-516)/2,(40+i*776)/K+16+i*6,29.4));g.restore()}
  }else cols.forEach((q,side)=>schedule(q,at(side,cols.length),438,27));
  return p.image();
}
function pdfButton(filename,make,label="このページをPDFで保存"){
  const msg=$("span",{className:"meta",style:"margin-left:8px"}),b=$("button",{textContent:label,hidden:!dl&&!!window.claude});
  b.onclick=async()=>{
    b.disabled=true;
    try{
      const name=typeof filename==="function"?filename():filename,data=makePdf(await make());
      if(!dl)await saveFile(data,name,msg);
      else{await dl.save({filename:name,data});msg.textContent="PDFを保存しました。"}
    }catch(e){msg.textContent=e.code==="declined"?"":"PDFを保存できませんでした。もう一度お試しください。"}
    b.disabled=false;
  };
  return $("div",{style:"margin:8px 0"},b,msg);
}
const outlinePages=()=>drawPdf($("div",{},outline()));
const matchPages=async()=>[...(two()?[]:leaguePdf()),...await tournamentPdf()];
/* 保存名: 【見出し】月.日-日 大会名 カテゴリー */
function pdfName(title){
  const [a,b]=["date1","date2"].map(k=>(info(k)||"").split("-"));
  const dates=a.length<3?"":a[1]+"."+a[2]+(b.length<3||info("date1")===info("date2")?"":"-"+(a[1]===b[1]?"":b[1]+".")+b[2]);
  return ("【"+title+"】"+[dates,info("name"),catText()].filter(Boolean).join(" ")).replace(/[\\/:*?"<>|]/g,"-")+".pdf";
}
/* 審判カード（A4横に9枚）。予選リーグはチーム名入り、トーナメントは空欄 */
function cardsPdf(day){
  const list=[...Array(venueCount()).keys()].flatMap(v=>{
    const part=courtsOf(v).flatMap(q=>{
      const slots=day===1?courtMatches(q):daySlots(q);
      return slots.flatMap((x,k)=>{
        if(!x)return [];
        const m=day===1?x:null;
        if(is6()){const cat=m?k%2:cat6(x);return [{label:`会場${courtName(q)}　第${m?k+1:shownNo(x)}試合　${timeOf(day,q,k)}　${catName(cat)}`+(m?"":" "+kind6(x)),cup:info("name")+" "+catName(cat),teams:m?[teams(m[0])[m[2]],teams(m[0])[m[3]]]:["",""]}]}
        if(is8()){const t=match(x);return [{label:`会場${courtName(q)}　第${k+1}試合　${timeOf(2,q,k)}　${catName(cat8(x))} ${c(x)}`,cup:info("name")+" "+catName(cat8(x)),teams:firstOf(x)?t.teams.map(y=>y.ok?y.name:""):["",""]}]}
        return [{label:`会場${courtName(q)}${surface(q)}　第${is12()?(day===1?matchNo(slots,q,k):shownNo(x)):gameNo(slots,k)}試合　${timeOf(day,q,k)}`+(day===2&&!is12()?"　"+(is1()?shortName(kindOf(x)):"")+c(x):""),teams:m?[teams(m[0])[m[2]],teams(m[0])[m[3]]]:["",""]}];
      });
    });
    while(part.length%9)part.push(null);
    return part;
  });
  const [y,mo,d]=(info("date"+(oneDay()?1:day))||"").split("-"),date=d?`${y}年　${+mo}月　${+d}日`:"";
  const pages=[],back=cardBack();
  for(let at=0;at<list.length;at+=9){
    const p=sheet(),{g,T,box,line}=p;
    for(let i=0;i<9;i++){
      const x=28+(i%3)*367.5,top=30+Math.floor(i/3)*255,m=list[at+i];
      const cell=(cx,cy,w,h,t,o={})=>{box(x+cx,top+cy,w,h);if(t)T(t,x+cx+w/2,top+cy+h/2+.5,{s:14,w:w-6,...o})};
      if(m){g.fillStyle="#777";T(m.label,x+336,top-6,{a:"right",s:8.5});g.fillStyle="#000"}
      [["大会名",m?.cup||cupName(),0],["日　時",date,27]].forEach(([h,v,cy])=>{cell(0,cy,103,27,h);cell(103,cy,233,27,v)});
      let cx=0;
      [["チーム名",103],["前半",54],["後半",54],["延長前半",42],["延長後半",42],["合計得点",41]].forEach(([h,w],j)=>{
        cell(cx,57,w,24,h,{s:j>2?9.5:14,w:w-3});
        cell(cx,81,w,38,j?"":m?.teams[0],{b:true,s:18,w:w-6});
        cell(cx,119,w,38,j?"":m?.teams[1],{b:true,s:18,w:w-6});
        cx+=w;
      });
      [["警　　告",161],["退　　場",191]].forEach(([h,cy])=>{cell(0,cy,103,30,h);cell(103,cy,233,30)});
    }
    /* 切り取り線 */
    [378.7,746.2].forEach(x=>line(x,30,x,761));[269.5,524.5].forEach(yy=>line(28,yy,1099,yy));
    pages.push(p.image(),back);
  }
  return pages;
}
/* 審判カードの裏面。両面印刷（短辺とじ）で表とずれないよう、表を左右反転した位置に置く */
function cardBack(){
  const p=sheet(),{g,T,box,line}=p,note=["試合終了後は、試合結果","を本部に報告してください。","ご協力お願いいたします。"];
  for(let i=0;i<9;i++){
    const x=24+(i%3)*367.5,top=30+Math.floor(i/3)*255;
    const L=(x1,y1,x2,y2,color="#000")=>{g.strokeStyle=color;line(x+x1,top+y1,x+x2,top+y2);g.strokeStyle="#000"};
    const blocks=[52,195.5],W=140.5;
    blocks.forEach(bx=>{
      for(let k=1;k<5;k++)L(bx+k*W/5,41,bx+k*W/5,157,"#999");
      L(bx,65,bx+W,65,"#999");L(bx,99,bx+W,99);L(bx,123,bx+W,123,"#999");
      for(let k=1;k<4;k++)L(bx,157+k*16,bx+W,157+k*16);
      for(let k=0;k<5;k++)T(k+1,x+bx+(k+.5)*W/5,top+53.5,{s:13});
    });
    g.lineWidth=1.3;
    box(x,top,336,221);
    [52,192.5,195.5].forEach(v=>L(v,0,v,221));L(0,41,336,41);L(0,157,336,157);
    g.lineWidth=.8;
    [["チーム名",20.5],["PK",99],["交代要員",189]].forEach(([t,y])=>T(t,x+26,top+y,{s:11,w:48}));
    /* 中抜きの文字 */
    g.font=`21px "Hiragino Sans","Noto Sans JP",Meiryo,sans-serif`;g.textAlign="center";g.textBaseline="middle";
    g.strokeStyle="#aaa";g.lineWidth=1.8;g.lineJoin="round";g.fillStyle="#fff";
    note.forEach((t,k)=>{const tx=x+198,ty=top+114+k*23;g.strokeText(t,tx,ty,262);g.fillText(t,tx,ty,262)});
    g.fillStyle="#000";g.strokeStyle="#000";g.lineWidth=.8;
  }
  [269.5,524.5].forEach(y=>line(24,y,1095,y));
  return p.image();
}
/* ===== トレーニングマッチ: 最大8チーム。要項とスケジュールをA4縦1枚にする（結果は入力しない） =====
   組み合わせは config.tm に "左-右"（チームの番号0～7）の列で持つ。null なら自動。2面のときは2つで1つの時間。 */
const tmCourts=()=>info("courts")==="2"?2:1;
/* チームの番号: 1カテゴリーは0～7。2カテゴリーは0～3が1つ目、4～7が2つ目 */
const tmName=i=>i==null?"":(tmTwo()&&i>=4?teams("B")[i-4]:teams("A")[i])||"";
const tmCatOf=i=>tmTwo()&&i>=4?1:0;
const tmIds=cat=>(tmTwo()?teams(cat?"B":"A"):teams("A")).map((t,i)=>t?i+(cat?4:0):null).filter(i=>i!=null);
const tmFilled=()=>tmTwo()?[...tmIds(0),...tmIds(1)]:tmIds(0);
/* 1チームの試合数。選んでいなければ、総当り（1面15試合・2面30試合を超えるときは減らす） */
function tmGames(n,courts){
  const v=+info("perTeam");if(v)return v;
  let g=n-1;while(g>1&&(n*g/2>15*courts||n*g%2))g--;return Math.max(g,0);
}
function tmSchedule(ids,courts){
  const n=ids.length,g=tmGames(n,courts);if(n<2||!g)return [];
  /* 総当りの回を順に作り、各チームが決めた試合数になるまで使う */
  const ring=[...Array(n).keys()];if(n%2)ring.push(null);
  const rounds=[];let r=ring.slice();
  for(let k=0;k<ring.length-1;k++){rounds.push(r.slice(0,r.length/2).map((a,i)=>[a,r[r.length-1-i]]).filter(p=>p[0]!=null&&p[1]!=null));r=[r[0],r[r.length-1],...r.slice(1,-1)]}
  const count=Array(n).fill(0),pool=[];
  for(let rep=0;rep<8;rep++)for(const round of rounds)for(const [a,b] of round)
    if(count[a]<g&&count[b]<g){count[a]++;count[b]++;pool.push({a:Math.min(a,b),b:Math.max(a,b),rep})}
  /* 並べ替え: 休みの長いチームの対戦を先にして、連戦をできるだけ減らす */
  pool.sort((x,y)=>x.rep-y.rep||x.a-y.a||x.b-y.b);
  const last=Array(n).fill(-99),played=Array(n).fill(0),out=[];
  for(let slot=0;pool.length;slot++){
    const busy=new Set();
    for(let c=0;c<courts;c++){
      let best=-1,key=null;
      pool.forEach((m,i)=>{if(busy.has(m.a)||busy.has(m.b))return;
        const k=[-Math.min(slot-last[m.a],slot-last[m.b],9),played[m.a]+played[m.b],m.rep,i];
        if(!key||k.some((v,j)=>v!==key[j]&&k.slice(0,j).every((w,h)=>w===key[h])&&v<key[j])){best=i;key=k}});
      if(best<0){out.push("");continue}
      const [m]=pool.splice(best,1);for(const t of [m.a,m.b]){busy.add(t);played[t]++}
      out.push(ids[m.a]+"-"+ids[m.b]);
    }
    for(const t of busy)last[t]=slot;
  }
  return out;
}
/* 2カテゴリー: 1面は交互に試合、2面はコートAが1つ目・コートBが2つ目 */
function tmAuto(){
  const courts=tmCourts();if(!tmTwo())return tmSchedule(tmIds(0),courts);
  const [a,b]=[0,1].map(c=>tmSchedule(tmIds(c),1)),out=[];
  for(let i=0;i<Math.max(a.length,b.length);i++){
    if(courts===2)out.push(a[i]||"",b[i]||"");
    else for(const m of[a[i],b[i]])if(m)out.push(m);
  }
  return out;
}
const tmList=()=>config.tm||tmAuto();
const tmRows=()=>{const l=tmList(),c=tmCourts();return Array.from({length:Math.ceil(l.length/c)},(_,s)=>Array.from({length:c},(_,i)=>l[s*c+i]||""))};
const tmPair=m=>m?m.split("-").map(v=>v===""?null:+v):[null,null];
/* 連戦（前の時間にも出たチームがいる）の前に足す休憩。1本のときは使わない */
const tmRest=()=>single(info("time1"))?0:Math.max(0,+info("rest")||0);
const tmBreak=(rows,s)=>s>0&&tmRest()>0&&rows[s].some(m=>tmPair(m).some(t=>t!=null&&rows[s-1].some(p=>tmPair(p).includes(t))));
const tmTime=s=>{const rows=tmRows();let t=minutes(info("start1")||"09:00")+s*fmtOf(info("time1"))[0];
  for(let i=1;i<=s&&i<rows.length;i++)if(tmBreak(rows,i))t+=tmRest();return Math.floor(t/60)%24+":"+String(t%60).padStart(2,"0")};
const tmCourtName=i=>"コート"+"AB"[i]+(tmTwo()?"（"+catName(i)+"）":"");
const tmRowCat=row=>{const t=tmPair(row[0]).find(i=>i!=null);return t==null?"":catName(tmCatOf(t))};
const tmUmp=(s,c)=>{const [a,b]=tmPair(tmRows()[s][c]);return single(info("time1"))&&(a!=null||b!=null)?UMP_A[s%12]:""};
const tmRef=()=>single(info("time1"))?"審判：割り当ての通り":"審判：前半-左チーム｜後半-右チーム";
const tmTitle=()=>{const [y,m,d]=(info("date1")||"").split("-");return (d?`${y}/${+m}/${+d}　`:"")+cupName()};
/* 要項の項目。[見出し, 行の配列]。★で始まる行は太字と下線 */
function tmItems(){
  const lines=s=>String(s||"").split("\n").filter(Boolean),join=(a,b)=>[info(a),info(b)].filter(Boolean).join(" ／ ");
  const teamLines=[];
  if(tmTwo()){for(const c of[0,1]){const row=tmIds(c).map(tmName);if(row.length){row.cat=catName(c);teamLines.push(row)}}}
  else{const names=tmFilled().map(tmName);for(let i=0;i<names.length;i+=4)teamLines.push(names.slice(i,i+4))}
  const fee=info("fee")===""?"":`各チーム ${Number(info("fee")).toLocaleString("ja-JP")}円　(運営上、ご協力お願いします。)`;
  const contact=[info("contactOrg"),info("contactName"),info("contactPhone")].filter(Boolean).join("  /  ");
  const venue=info("venue")?info("venue")+(address("")?"　("+address("")+")":""):"";
  return [["主催",lines(join("host1","host2"))],["協力",lines(join("coop1","coop2"))],["協賛",info("sponsor")?[info("sponsor"),...lines(info("shop"))]:[]],
    ["会場",lines(venue)],["参加チーム",teamLines],["参加費",lines(fee)],["試合時間",[fmtOf(info("time1"))[1]]],["審判",lines(refereeText())],["その他",lines(info("notice"))],["問合せ先",lines(contact)]].filter(x=>x[1].length);
}
function tmPage(){
  const p=sheet(true),{g,T,box,line}=p,L=60,R=1063,W=R-L;
  g.fillStyle="#00b050";g.fillRect(L,36,W,58);g.fillStyle="#fff";T(tmTitle(),561,66,{s:32,b:true,w:W-20});g.fillStyle="#000";
  let y=124;const LH=30;
  const wrap=(s,max,font)=>{g.font=font;const out=[""];for(const ch of s){if(g.measureText(out[out.length-1]+ch).width>max&&out[out.length-1])out.push("");out[out.length-1]+=ch}return out};
  for(const [label,rows] of tmItems()){
    T(label,L+6,y,{a:"left",s:20});T("：",L+140,y,{s:20});
    for(const row of rows){
      if(Array.isArray(row)){
        if(row.cat!=null){T(row.cat,L+165,y,{a:"left",s:20,b:true,w:74});row.forEach((n,i)=>T(n,L+250+i*188,y,{a:"left",s:20,w:178}))}
        else row.forEach((n,i)=>T(n,L+165+i*210,y,{a:"left",s:20,w:200}));
        y+=LH;continue}
      const em=row.startsWith("★"),text=row.replace(/^★/,""),font=`${em?"bold ":""}20px "Hiragino Sans","Noto Sans JP",Meiryo,sans-serif`;
      for(const part of wrap(text,W-170,font)){
        T(part,L+165,y,{a:"left",s:20,b:em});
        if(em){g.font=font;line(L+165,y+13,L+165+g.measureText(part).width,y+13)}
        y+=LH;
      }
    }
    y+=5;
  }
  y+=22;
  const rows=tmRows(),c=tmCourts(),ump=single(info("time1"));
  T("①スケジュール",L,y,{a:"left",s:21,b:true});T(tmRef(),R,y,{a:"right",s:18});y+=22;
  const KW=tmTwo()&&c===1?78:0,NW=56,TW=100,CW=(W-NW-TW-KW)/c,UW=ump?(c===1?90:52):0,widths=[NW,TW,...(KW?[KW]:[]),...Array(c).fill(CW)],first=KW?3:2;
  const head=34,rh=Math.min(58,(1555-y-head)/Math.max(rows.length,1)),fs=Math.min(22,rh*.55);
  frame(p,L,y,widths,head).forEach((x,i)=>{
    if(i<first){T(["","開始時間","区分"][i],x+widths[i]/2,y+head/2,{s:17});return}
    T(c===1?"対 戦 カ ー ド":tmCourtName(i-first),x+(CW-UW)/2,y+head/2,{s:18,w:CW-UW-8});
    if(ump){line(x+CW-UW,y,x+CW-UW,y+head);T("審判",x+CW-UW/2,y+head/2,{s:16})}
  });
  y+=head;
  rows.forEach((row,s)=>{
    const xs=frame(p,L,y,widths,rh),mid=y+rh/2;
    T(s+1,xs[0]+NW/2,mid,{s:Math.min(28,rh*.6)});
    const brk=tmBreak(rows,s);
    T(tmTime(s),xs[1]+TW/2,brk?mid-rh*.17:mid,{s:brk?Math.min(fs,rh*.46):fs});
    if(brk){g.fillStyle="#b00";T(`連戦の為+${tmRest()}分`,xs[1]+TW/2,mid+rh*.27,{s:Math.min(14,rh*.32),w:TW-6});g.fillStyle="#000"}
    if(KW)T(tmRowCat(row),xs[2]+KW/2,mid,{s:Math.min(18,fs),w:KW-6});
    row.forEach((m,i)=>{
      const x=xs[first+i],w=CW-UW,[a,b]=tmPair(m),nw=w/2-34;
      T(tmName(a),x+8+nw/2,mid,{s:fs,w:nw});T(m?"VS":"",x+w/2,mid,{s:fs*.75});T(tmName(b),x+w-8-nw/2,mid,{s:fs,w:nw});
      if(ump){line(x+w,y,x+w,y+rh);T(tmUmp(s,i),x+w+UW/2,mid,{s:fs})}
    });
    y+=rh;
  });
  const im=p.image();return {w:im.w,h:im.h,jpg:im.jpg};
}
/* 名前を1行に収める。入りきらないときは文字を小さくする */
function tmFit(){
  for(const e of document.querySelectorAll(".tmfit")){
    Object.assign(e.style,{fontSize:"13px",whiteSpace:"nowrap",lineHeight:"1.6"});
    if(!e.clientWidth||e.scrollWidth<=e.clientWidth)continue;
    const size=Math.floor(13*e.clientWidth/e.scrollWidth*10-1)/10;
    /* 小さくなりすぎるときは、読める大きさのまま2行にする */
    if(size>=9.5)e.style.fontSize=size+"px";else Object.assign(e.style,{fontSize:"9.5px",whiteSpace:"normal",lineHeight:"1.3"});
  }
}
addEventListener("resize",tmFit);
const tmOne=(tag,text,style="")=>$(tag,{className:"tmfit",style:"display:block;min-width:0;overflow:hidden;overflow-wrap:anywhere;white-space:nowrap;font-size:13px;line-height:1.6;"+style,textContent:text});
/* 参加チームは、PDFと同じように横に並べる（2カテゴリーはカテゴリーごとに1行） */
function tmTeamList(rows){
  return $("div",{},...rows.map(x=>$("div",{style:"display:flex;gap:10px;align-items:baseline"},
    ...(x.cat!=null?[$("b",{style:"flex:none;width:2.8em",textContent:x.cat})]:[]),
    $("div",{style:"display:flex;flex-wrap:wrap;gap:0 14px;min-width:0"},...x.map(n=>$("span",{style:"white-space:nowrap",textContent:n}))))));
}
function tmView(v){
  const box=$("div");
  v.append(pdfButton(()=>pdfName("トレーニングマッチ"),async()=>[tmPage()],"要項とスケジュールをPDFで保存（A4 1枚）"),box);
  updaters.push(()=>{
    const row=(label,...c)=>$("div",{className:"yrow"},$("h3",{textContent:label}),$("div",{},...c));
    const c=tmCourts(),ump=single(info("time1"));
    /* 表ではなく枠の並びにする（スマホでも列がくずれないように）。2面のときはコートA・Bを横に並べ、1試合は縦に3行で書く */
    const rows=tmRows(),rest=s=>tmBreak(rows,s)?`連戦の為+${tmRest()}分`:"",umpW=ump?(c===1?" 30px":""):"";
    const cols="display:grid;grid-template-columns:"+(c===1?"58px minmax(0,1fr)"+umpW:"46px repeat(2,minmax(0,1fr))")+";";
    const cell=(style,...x)=>$("div",{style:"border-right:1px solid #888;border-bottom:1px solid #888;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;min-width:0;"+style},...x);
    const small=t=>$("span",{style:"font-size:11px;color:#555",textContent:t});
    const name=(m,t)=>tmOne("b",m?tmName(t)||"－":"");
    /* 左のチーム VS 右のチーム を1行で */
    /* VS がいつも中央に来るように、左右は同じ幅にする */
    const pair=(m,a,b)=>$("div",{style:"align-self:stretch;display:grid;align-items:center;grid-template-columns:"+"minmax(0,1fr) "+(c===1?"1.9em":"1.3em")+" minmax(0,1fr)"},name(m,a),small(m?"VS":""),name(m,b));
    const grid=$("div",{style:"border-top:1px solid #888;border-left:1px solid #888"},
      $("div",{style:cols+"background:#eee;font-weight:700;font-size:12px"},cell("padding:4px 0",$("span",{textContent:"開始"})),
        ...(c===1?[cell("padding:4px 0",$("span",{textContent:"対戦カード"})),...(ump?[cell("padding:4px 0",$("span",{textContent:"審判"}))]:[])]
          :[0,1].map(i=>cell("padding:4px 2px",$("span",{textContent:tmCourtName(i)}))))),
      ...rows.map((r,s)=>$("div",{style:cols+(s%2?"background:#f6f6f6":"")},
        cell("",small(s+1),$("b",{style:"font-size:14px",textContent:tmTime(s)}),...(rest(s)?[$("span",{style:"font-size:9px;line-height:1.3;color:#b00;white-space:nowrap",textContent:rest(s)})]:[])),
        ...r.map((m,i)=>{const [a,b]=tmPair(m);
          if(c===1)return cell("padding:4px 2px;min-height:42px",...(tmTwo()?[small(tmRowCat(r))]:[]),
            pair(m,a,b));
          return cell("padding:5px 1px;min-height:42px",pair(m,a,b),...(ump&&m?[$("span",{style:"font-size:11px;margin-top:2px",textContent:"審判："+tmUmp(s,i)})]:[]))}),
        ...(ump&&c===1?[cell("",$("b",{textContent:tmUmp(s,0)}))]:[]))));
    box.replaceChildren($("article",{className:"youkou",style:"padding:18px 10px"},$("h2",{textContent:tmTitle()}),
      ...tmItems().map(([label,rows])=>row(label,label==="参加チーム"?tmTeamList(rows):$("div",{className:"pre",textContent:rows.map(x=>Array.isArray(x)?x.join("\n"):x.replace(/^★/,"")).join("\n")}))),
      $("div",{style:"display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px;margin:12px 0 4px"},$("b",{textContent:"スケジュール"}),$("span",{textContent:tmRef()})),
      $("div",{className:"wide"},grid)));
    requestAnimationFrame(tmFit);
  });
}
/* 組み合わせを手で直す表 */
function tmEditor(){
  const box=$("div");let shownKey="";
  const save=list=>{setConfig({tm:list});};
  updaters.push(()=>{
    const c=tmCourts(),rows=tmRows();
    const key=JSON.stringify([rows,tmFilled().map(tmName),tmTwo(),catText(),c,info("start1"),info("time1"),tmRest(),!!config.tm]);
    if(key===shownKey)return;shownKey=key;
    const flat=()=>tmRows().flat();
    const select=(at,side,value,label)=>{
      /* 2カテゴリーで2面のときはコートごとのチームだけ、1面のときはカテゴリー別に並べる */
      const opt=i=>$("option",{value:i,textContent:tmName(i)}),court=at%c;
      const sel=$("select",{},$("option",{value:"",textContent:"－"}),...(!tmTwo()?tmFilled().map(opt):c===2?tmIds(court).map(opt):[0,1].map(k=>$("optgroup",{label:catName(k)},...tmIds(k).map(opt)))));
      sel.value=value==null?"":String(value);sel.setAttribute("aria-label",label);sel.style.minWidth="0";sel.style.width="100%";
      sel.onchange=()=>{const l=flat(),pair=(l[at]||"-").split("-");pair[side]=sel.value;l[at]=pair[0]===""&&pair[1]===""?"":pair.join("-");save(l)};
      return sel;
    };
    const list=rows.map((r,s)=>{
      const del=$("button",{type:"button",textContent:"この時間を削除",onclick:()=>{const l=flat();l.splice(s*c,c);save(l)}});
      const used=r.flatMap(m=>tmPair(m).filter(i=>i!=null));
      return $("div",{style:"border-bottom:1px solid var(--line);padding:6px 0"},
        $("div",{style:"display:flex;justify-content:space-between;align-items:center;gap:8px"},$("b",{textContent:`${s+1}　${tmTime(s)}`+(tmBreak(rows,s)?`（連戦のため休憩+${tmRest()}分）`:"")}),del),
        ...r.map((m,i)=>{const [a,b]=tmPair(m),label=`${s+1}番目${c>1?" コート"+"AB"[i]:""}`;
          return $("div",{style:"display:grid;grid-template-columns:"+(c>1?"1.2em ":"")+"minmax(0,1fr) auto minmax(0,1fr);gap:6px;align-items:center;margin-top:4px"},
            ...(c>1?[$("span",{textContent:"AB"[i]})]:[]),select(s*c+i,0,a,label+" 左"),$("span",{textContent:"VS"}),select(s*c+i,1,b,label+" 右"))}),
        ...(new Set(used).size<used.length?[$("div",{className:"meta warn",textContent:"同じチームが、この時間に2回入っています。"})]:[]));
    });
    const counts=tmFilled().map(i=>`${tmName(i)} ${flat().filter(m=>tmPair(m).includes(i)).length}試合`).join("、");
    box.replaceChildren(
      ...(tmTwo()&&c===2?[$("div",{className:"meta",textContent:"A＝"+catName(0)+"　B＝"+catName(1)})]:[]),
      $("div",{className:"meta",textContent:(config.tm?"手で直した組み合わせです。":"自動で組んだ組み合わせです。選び直すと手で直せます。")+(counts?"　"+counts:"　参加チームを2つ以上入力してください。")}),
      ...list,
      $("div",{style:"display:flex;flex-wrap:wrap;gap:8px;margin-top:8px"},
        $("button",{type:"button",textContent:"時間を追加",onclick:()=>save([...flat(),...Array(c).fill("")])}),
        $("button",{type:"button",textContent:"自動で組み直す",onclick:()=>save(null)})));
  });
  return $("section",{},$("h2",{textContent:"組み合わせ"}),box);
}
function tmCatFields(){
  const num=$("select",{id:"f_tmCats"},$("option",{value:"1",textContent:"1つ"}),$("option",{value:"2",textContent:"2つ（チームと組み合わせを分ける）"}));
  num.onchange=()=>{const v=num.value;setConfig({tm:null});setInfo({tmCats:v})};
  const second=field("cat2","カテゴリー（2つ目）",{options:catNames()});
  updaters.push(()=>{num.value=info("tmCats")||"1";for(const e of second)e.style.display=tmTwo()?"":"none"});
  return [$("label",{htmlFor:"f_tmCats",textContent:"カテゴリーの数"}),num,...field("cat","カテゴリー",{options:catNames()}),...second];
}
function tmRestField(){
  const els=field("rest","連戦のときの休憩（分）",{options:["","5","10","15","20","30"]});
  updaters.push(()=>{for(const e of els)e.style.display=single(info("time1"))?"none":""});
  return els;
}
function tmSheet(v){
  const orgs=["",...orgNames()];
  v.append($("h2",{textContent:"大会の形式"}),...formatButtons(fmt()),$("div",{className:"meta",textContent:"ここに入力した内容が、「要項・スケジュール」のページに反映されます。"}),
    block("大会",field("name","大会名"),tmCatFields(),field("host1","主催 1",{options:orgs}),field("host2","主催 2",{options:orgs}),field("sponsor","協賛",{options:["",...sponsorNames()]}),field("coop1","協力 1",{options:orgs}),field("coop2","協力 2",{options:orgs})),
    block("日時と会場",field("date1","開催日",{type:"date"}),...venueFields("","会場"),field("address","会場の住所（空欄は自動）",{ph:()=>address("")}),
      field("start1","開始時間",{type:"time"}),field("time1","試合時間",{options:timeNames()}),tmRestField()));
  const teamInput=(g,i)=>{const inp=$("input",{type:"text",id:"team"+g+i,maxLength:20});inp.setAttribute("list","dl-short");
    inp.style.minWidth="0";inp.style.width="100%";
    inp.onchange=()=>{const t=[...teams(g)];t[i]=inp.value.trim();setConfig({teams:{...config.teams,[g]:t}})};
    updaters.push(()=>{const two=tmTwo(),shown=g==="A"?!two||i<4:two;inp.style.display=shown?"":"none";
      inp.style.order=two?i*2+(g==="B"?1:0):i;
      const label=(two?catName(g==="A"?0:1)+" ":"")+"チーム "+(i+1);inp.placeholder="チーム "+(i+1);inp.setAttribute("aria-label",label);
      if(document.activeElement!==inp)inp.value=teams(g)[i]??""});return inp};
  /* 2カテゴリーのときは、左の列が1つ目・右の列が2つ目 */
  const heads=[0,1].map(k=>{const h=$("b",{});h.style.order=-1;updaters.push(()=>{h.textContent=catName(k);h.style.display=tmTwo()?"":"none"});return h});
  const title=$("h2",{});
  const section=block("参加チーム",[$("label",{textContent:"チーム名"}),$("div",{style:"display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;min-width:0"},
    ...heads,...Array.from({length:8},(_,i)=>teamInput("A",i)),...Array.from({length:4},(_,i)=>teamInput("B",i)))]);
  updaters.push(()=>{const h=section.querySelector("h2");if(h)h.textContent=tmTwo()?"参加チーム（各4チームまで）":"参加チーム（8チームまで）"});
  v.append(section,teamOptions("dl-short"));
  const pick=(k,label,options)=>{const sel=$("select",{id:"f_"+k},...options.map(([value,text])=>$("option",{value,textContent:text})));
    sel.onchange=()=>{const v=sel.value;setConfig({tm:null});setInfo({[k]:v})};updaters.push(()=>{sel.value=info(k)||options[0][0]});return [$("label",{htmlFor:"f_"+k,textContent:label}),sel]};
  v.append(block("組み合わせの決め方",pick("courts","コート数",[["1","1面"],["2","2面"]]),pick("perTeam","1チームの試合数",[["","おまかせ（できるだけ総当り）"],...[1,2,3,4,5,6,7].map(n=>[String(n),n+"試合"])])),
    tmEditor(),
    block("参加費と問い合わせ先",field("fee","参加費（円）",{type:"number"}),field("contactOrg","問い合わせ先",{options:orgs}),field("contactName","担当者"),field("contactPhone","電話番号",{type:"tel"})));
  v.append($("details",{className:"more"},$("summary",{textContent:"要項の文章を編集"}),$("div",{className:"form"},...[["referee","審判",4],["notice","その他",6],["shop","協賛の案内",3]].flatMap(([k,l,n])=>field(k,l,{area:n}))),
    $("div",{className:"meta",textContent:"行の先頭に ★ を付けると、太字と下線になります。"})));
}
function bulkButtons(){
  return $("div",{style:"display:flex;flex-wrap:wrap;gap:0 8px;border-bottom:1px solid var(--line);margin-bottom:8px"},
    pdfButton(()=>pdfName("大会要項&組合せ"),async()=>[...outlinePages(),...await matchPages()],is6()?"全ページをPDFで保存（要項・対戦表）":is8()?"全ページをPDFで保存（要項・トーナメント）":"全ページをPDFで保存（要項・リーグ・トーナメント）"),
    ...(two()?[]:[pdfButton(()=>pdfName(is12()?"予選結果&順位戦組合せ":"1日目結果&2日目組合せ"),matchPages,`リーグとトーナメントの${2*venueCount()+(is24()?1:0)+(is1()?2:0)}ページをPDFで保存`)]),
    ...(window.VIEWER?[]:[$("div",{style:"flex-basis:100%;display:flex;flex-wrap:wrap;gap:0 8px"},
      ...(is8()?[pdfButton("審判カード.pdf",()=>cardsPdf(2),"審判カードをPDFで保存")]:[1,2].map(day=>pdfButton(()=>is6()?["予選リーグ","順位決定戦"][day-1]+"審判カード.pdf":is12()?["予選リーグ","順位戦"][day-1]+"審判カード.pdf":`${day}日目審判カード.pdf`,()=>cardsPdf(day),is6()?["予選リーグ","順位決定戦"][day-1]+"の審判カードをPDFで保存":is12()?["予選リーグ","順位戦"][day-1]+"の審判カードをPDFで保存":`${day}日目の審判カードをPDFで保存`))))]));
}
/* 2日目の初戦の組み合わせを手動で入れ替える */
const codes=n=>sources(n).map(s=>s.g+s.r);
/* 試合開始時間の手入力 */
function timeEditor(day){
  const inputs=[];
  const set=(id,v)=>{const t={...config.times};if(v)t[id]=v;else delete t[id];setConfig({times:Object.keys(t).length?t:null})};
  const grids=[...Array(venueCount()).keys()].map(v=>{
    const cols=courtsOf(v),slots=cols.map(q=>day===1?courtMatches(q):daySlots(q));
    const cells=slots[0].map((first,k)=>[$("span",{textContent:is6()?(day===1?`第${k+1}試合 ${catName(k%2)}`:`第${k+7}試合`):is8()?`第${k+1}試合 ${catName(cat8(first))}`:first?(is12()?`第${(day===1?0:12)+k+1}・${(day===1?6:18)+k+1}試合`:`第${gameNo(slots[0],k)}試合`):"休憩"}),...cols.map(q=>{
      if(!first)return $("span");
      const id=matchId(day,q,k),inp=$("input",{type:"time"});
      inp.setAttribute("aria-label",`会場${courtName(q)} 第${is6()?(day===1?0:6)+k+1:is12()?(day===1?0:12)+q*6+k+1:gameNo(slots[0],k)}試合の開始時間`);inp.onchange=()=>set(id,inp.value);
      inputs.push([inp,id,q,k]);return inp;
    })]).flat();
    const grid=$("div",{className:"timegrid"},$("span"),...cols.map(q=>$("b",{textContent:ground(day,q)})),...cells);
    if(cols.length===1)grid.style.gridTemplateColumns="auto minmax(0,11em)";
    return grid;
  });
  const reset=$("button",{textContent:"すべて自動の時間に戻す",onclick:()=>{
    const t=Object.fromEntries(Object.entries(config.times||{}).filter(([id])=>id[0]!==(day===1?"L":"T")));
    setConfig({times:Object.keys(t).length?t:null})}});
  updaters.push(()=>{
    for(const [inp,id,q,k] of inputs){
      if(document.activeElement!==inp)inp.value=timeOf(day,q,k).padStart(5,"0");
      inp.classList.toggle("manual",!!config.times?.[id]);
    }
    reset.hidden=!inputs.some(([,id])=>config.times?.[id]);
  });
  return $("details",{className:"draw"},$("summary",{textContent:"試合開始時間を手動で入力"}),
    $("div",{className:"meta",textContent:"変えた試合より後は、その時刻から自動で続きます。手入力した欄は太枠になります。"}),
    ...grids,reset);
}
function drawEditor(){
  const selects=[];
  const change=(n,i,v)=>{
    const all=drawMatches(),d=Object.fromEntries(all.map(m=>[m,codes(m)])),old=d[n][i];
    for(const m of all){const j=d[m].indexOf(v);if(j>=0){d[m][j]=old;break}}
    d[n][i]=v;setConfig({draw:d});
  };
  const rows=drawMatches().flatMap(n=>{
    const pair=[0,1].map(i=>{
      const s=$("select",{},...(is24()?[..."1234"].flatMap(p=>[1,2,3,4,5,6].map(r=>p+r)):[...(two()?catOf(n)?"CD":"AB":G())].flatMap(g=>ranksList().map(r=>g+r))).map(value=>$("option",{value})));
      s.setAttribute("aria-label",(is6()?catName(cat6(n))+" "+kind6(n)+" ":is8()?catName(cat8(n))+" ":is1()?shortName(kindOf(n))+" ":multi()?"会場"+(n>24?2:1)+" ":"")+(is6()?"":c(n))+(i?" 右":" 左"));s.onchange=()=>{const v=s.value;s.blur();change(n,i,v)};
      selects.push([s,n,i]);return s;
    });
    return [...(is8()&&(n===3||n===1)||is6()&&(n===9||n===33)?[$("b",{className:"wideRow",textContent:catName(catOf(n))})]:[]),...(is1()&&n%12===1?[$("b",{className:"wideRow",textContent:tourName(kindOf(n)+1)})]:multi()&&n%24===1?[$("b",{className:"wideRow",textContent:"会場"+(n>24?2:1)})]:[]),$("span",{textContent:is6()?kind6(n):c(n)}),pair[0],$("span",{textContent:"VS"}),pair[1]];
  });
  const reset=$("button",{textContent:"自動の組み合わせに戻す",onclick:()=>setConfig({draw:null})}),note=$("div",{className:"note"});
  updaters.push(()=>{
    for(const [s,n,i] of selects){
      for(const o of s.options){const t=slot(seed(o.value[0],+o.value[1]));o.textContent=seedLabel(o.value)+(t.ok?"（"+t.name+"）":"")}
      if(document.activeElement!==s)s.value=codes(n)[i];
    }
    note.textContent=config.draw?"手動で変更した組み合わせになっています。":"";
    reset.hidden=!config.draw;
  });
  return $("details",{className:"draw"},$("summary",{textContent:"組み合わせを手動で変更"}),
    $("div",{className:"meta",textContent:"チームを選ぶと、そのチームがいた場所と入れ替わります。点数は試合番号に残るので、入力前に変更してください。"}),
    $("div",{className:"drawgrid"},...rows),note,reset);
}
/* チーム一覧・チーム印（管理者専用。全大会で共通） */
let teamdb={teams:[],seal:"",issuer:""},teamdbReady=false,sealImg=null,teamQuery="",dbMsg="";
const ISSUER="Ｆ．Ｃ．Ｐａｓｉｏｎ";
function setTeamdb(d){
  teamdb={teams:d?.teams||[],seal:d?.seal||"",issuer:d?.issuer||""};teamdbReady=true;sealImg=null;
  if(teamdb.seal){const i=new Image();i.onload=()=>{sealImg=i};i.src=teamdb.seal}
}
function saveTeamdb(patch){setTeamdb({...teamdb,...patch});persist("private/teamdb",()=>teamdb);refresh()}
const normName=s=>String(s||"").normalize("NFKC").toLowerCase().replace(/[\s.・]/g,"");
function findTeam(name){const k=normName(name);return teamdb.teams.find(t=>normName(t.n)===k)||teamdb.teams.find(t=>normName(t.s)===k)}
function teamOptions(id){
  const l=$("datalist",{id});
  let seen=null;updaters.push(()=>{if(seen!==teamdb.teams){seen=teamdb.teams;l.replaceChildren(...teamdb.teams.map(t=>$("option",{value:id==="dl-short"?t.s||t.n:t.n})))}});
  return l;
}
/* 直している途中のチーム（画面が描き直されても入力が消えないように持っておく） */
let teamEdit=null;
/* 領収書 */
const rc=()=>config.receipt||{};
const setRc=patch=>setConfig({receipt:{...rc(),...patch}});
const rcAmount=()=>rc().amount??info("fee");
const rcDate=()=>rc().date||info("date1");
const payee=name=>rc().names?.[name]??findTeam(name)?.n??name;
const participants=()=>[...G()].flatMap(g=>teams(g).map((name,i)=>({g,i,name}))).filter(t=>t.name);
/* 2カテゴリーの大会は、領収書をカテゴリーごとにする。グループからカテゴリー名を返す（1カテゴリーは ""） */
const rcCat=g=>tmTwo()?catName(g==="A"?0:1):two()?catName(g<"C"?0:1):"";
/* 出力しないチームの記録。同じチームが両方のカテゴリーに出ても別々に扱う */
const rcSkipKey=(g,name)=>rcCat(g)?rcCat(g)+"|"+name:name;
function receiptPdf(){
  const list=participants().filter(t=>!rc().skip?.[rcSkipKey(t.g,t.name)]).map(t=>{const c=rcCat(t.g);return {name:payee(t.name),cup:c?[info("name"),c].filter(Boolean).join(" "):cupName()}});
  const amount=rcAmount()===""||rcAmount()==null?"":"¥"+Number(rcAmount()).toLocaleString("ja-JP");
  const [y,m,d]=(rcDate()||"").split("-"),slash=d?`${y}/${m}/${d}`:"",kanji=d?`${y}年${+m}月${+d}日`:"　　年　　月　　日";
  const issuer=teamdb.issuer||ISSUER,pages=[];
  for(let at=0;at<Math.max(list.length,1);at+=6){
    const p=sheet(),g=p.g,K=1123/1170;
    g.save();g.scale(K,K);
    const T=(t,x,y,s,w,a="center")=>{g.font=`${s}px "Hiragino Mincho ProN","Yu Mincho","MS PMincho","Noto Serif JP",serif`;g.textAlign=a;g.textBaseline="middle";g.fillText(t,x,y,w)};
    const L=(x1,y1,x2,y2,w=1,color="#000",dash)=>{g.strokeStyle=color;g.lineWidth=w;g.setLineDash(dash?[5,3]:[]);g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();g.setLineDash([]);g.strokeStyle="#000"};
    [21,282.5,543,804].forEach(yy=>L(20,yy,1141,yy,1,"#bbb"));
    [20,580.5,1141].forEach(x=>L(x,21,x,804,1,"#bbb"));
    [181,741].forEach(x=>L(x,21,x,804,1,"#999",true));
    for(let i=0;i<6;i++){
      if(!list[at+i])continue;
      const {name,cup}=list[at+i];
      g.save();g.translate((i%2)*561,Math.floor(i/2)*260.5);
      g.lineWidth=2.5;g.strokeRect(29,43,143,218);
      [75,108,159].forEach(yy=>L(29,yy,172,yy,1.2));
      T(cup,101,59,11,138);T(slash,101,91,15,138);T(name,101,134,15,136);T("様",162,151,14);
      T("金額",32,185,15,60,"left");T(amount,101,227,18,136);
      ["領","収","書"].forEach((c,k)=>T(c,206+k*41.5,60,23));
      T(name,424,60,25,190);L(328,75,521,75,1.2);T("様",537,60,23);
      T("★",246,117,27);T(amount,411,117,31,240);L(218,142,548,142,1.6);
      T("但",232,158,15);T(cup+"　として",267,158,15.5,282,"left");
      T(kanji+"  上記正に領収いたしました。",236,184,15.5,313,"left");
      T(issuer,468,236,16,110);
      if(sealImg){g.globalCompositeOperation="multiply";g.drawImage(sealImg,495,209,70,70*sealImg.height/sealImg.width);g.globalCompositeOperation="source-over"}
      g.restore();
    }
    g.restore();pages.push(p.image());
  }
  return pages;
}
/* 一覧の取り込み（JSON または CSV「正式チーム名,略称,拠点」） */
function parseCsv(text){
  const rows=[];let row=[],v="",q=false;
  for(let i=0;i<text.length;i++){const c=text[i];
    if(q){if(c!=='"')v+=c;else if(text[i+1]==='"'){v+='"';i++}else q=false}
    else if(c==='"')q=true;else if(c===","){row.push(v);v=""}else if(c==="\n"){row.push(v);rows.push(row);row=[];v=""}else if(c!=="\r")v+=c}
  if(v||row.length){row.push(v);rows.push(row)}
  return rows;
}
async function importTeams(file){
  const buf=await file.arrayBuffer();let text;
  try{text=new TextDecoder("utf-8",{fatal:true}).decode(buf)}catch(e){text=new TextDecoder("shift_jis").decode(buf)}
  const data=/\.json$/i.test(file.name)?JSON.parse(text):{teams:parseCsv(text).filter(r=>r[0]?.trim()&&r[0].trim()!=="正式チーム名").map(r=>({n:r[0],s:r[1]||"",a:r[2]||""}))};
  const all=[...teamdb.teams],have=new Set(all.map(t=>t.n));let added=0;
  for(const t of data.teams||[]){const n=String(t.n||"").trim();if(!n||have.has(n))continue;have.add(n);all.push({n,s:String(t.s||"").trim(),a:String(t.a||"").trim()});added++}
  saveTeamdb({teams:all,seal:/^data:image\//.test(data.seal||"")?data.seal:teamdb.seal,issuer:data.issuer||teamdb.issuer});
  return added;
}
function receiptView(v){
  const input=(label,value,onchange,attrs={})=>{
    const el=$("input",{type:"text",...attrs});el.setAttribute("aria-label",label);el.onchange=()=>onchange(el.value);
    updaters.push(()=>{if(document.activeElement!==el)el.value=value()??""});return el};
  v.append($("h2",{textContent:"領収書"}),
    $("div",{className:"rcform"},
      $("label",{textContent:"金額（円）"}),input("金額",rcAmount,x=>setRc({amount:x}),{type:"number",min:0}),
      $("label",{textContent:"領収日"}),input("領収日",rcDate,x=>setRc({date:x}),{type:"date"}),
      $("label",{textContent:"発行者"}),input("発行者",()=>teamdb.issuer||ISSUER,x=>saveTeamdb({issuer:x.trim()}))));
  const img=$("img",{alt:"チーム印",width:70}),none=$("span",{className:"meta",textContent:"未登録"});
  const sealFile=$("input",{type:"file",accept:"image/png,image/jpeg"});sealFile.setAttribute("aria-label","チーム印の画像");
  sealFile.onchange=()=>{const f=sealFile.files[0];if(!f||!teamdbReady)return;
    if(f.size>200000){none.hidden=false;none.textContent="画像が大きすぎます（200KBまで）。";return}
    const r=new FileReader();r.onload=()=>saveTeamdb({seal:r.result});r.readAsDataURL(f)};
  /* 印影はふだん画面に出さず、ボタンを押している間の表示にする（画面を開き直すと隠れる） */
  let showSeal=false;
  const peek=$("button",{type:"button"});
  const sealDraw=()=>{const has=!!teamdb.seal;img.hidden=!(has&&showSeal);
    if(img.hidden)img.removeAttribute("src");else if(img.getAttribute("src")!==teamdb.seal)img.src=teamdb.seal;
    peek.hidden=!has;peek.textContent=showSeal?"隠す":"確認する";peek.setAttribute("aria-label",showSeal?"チーム印を隠す":"チーム印を確認する");
    none.hidden=has};
  peek.onclick=()=>{showSeal=!showSeal;sealDraw()};
  updaters.push(sealDraw);
  v.append($("div",{style:"display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:8px 0"},$("b",{textContent:"チーム印"}),peek,img,none,sealFile));
  v.append(pdfButton(()=>pdfName("領収書"),receiptPdf,"領収書をPDFで保存"),teamOptions("dl-full"));
  const rows=participants().flatMap(({g,i})=>{
    const name=()=>teams(g)[i],check=$("input",{type:"checkbox"}),who=$("span"),warn=$("span",{className:"meta warn",textContent:"一覧にありません"});
    check.setAttribute("aria-label",g+(i+1)+" の領収書を出力");
    check.onchange=()=>{const skip={...rc().skip},key=rcSkipKey(g,name());if(check.checked)delete skip[key];else skip[key]=true;setRc({skip})};
    const inp=input(g+(i+1)+" の宛名",()=>payee(name()),x=>{const names={...rc().names};if(x.trim())names[name()]=x.trim();else delete names[name()];setRc({names})});
    inp.setAttribute("list","dl-full");
    updaters.push(()=>{const cat=rcCat(g);check.checked=!rc().skip?.[rcSkipKey(g,name())];who.textContent=(cat?cat+"　":"")+`${tmTwo()?i+1:g+(i+1)}　${name()}`;warn.hidden=!!findTeam(payee(name()))});
    return [$("label",{className:"who"},check,who),$("div",{},inp,warn)];
  });
  v.append($("div",{className:"meta",textContent:"参加チームは入力シートから、宛名はチーム一覧の正式名から入ります。宛名はここで編集できます。チェックを外すと出力しません。"+(two()||tmTwo()?"カテゴリーが2つの大会では、領収書の大会名と但し書きに、そのチームのカテゴリーだけが入ります。":"")}),$("div",{className:"rcteams"},...rows));

}
/* ===== データベース（全大会で共通。管理者だけが読み書き） ===== */
let dbEdit=null,dbNote={},dbOpen={},dbSort={};
/* i番目を to の位置へ動かした新しい配列 */
const moved=(a,i,to)=>{const b=[...a];b.splice(to,0,...b.splice(i,1));return b};
/* 並べ替えの3つのボタン（先頭へ・上へ・下へ） */
const sortButtons=(name,i,n,go)=>[["先頭へ",0,i===0],["↑",i-1,i===0],["↓",i+1,i===n-1]].map(([t,to,off])=>{
  const b=$("button",{type:"button",textContent:t,disabled:off,onclick:()=>{const y=scrollY;go(to);scrollTo(0,y)}});
  b.setAttribute("aria-label",name+"を"+(t==="↑"?"上へ":t==="↓"?"下へ":"先頭へ"));return b});
const sortToggle=(key,redraw)=>$("button",{type:"button",textContent:dbSort[key]?"並べ替えを終わる":"並べ替え",onclick:()=>{dbSort[key]=!dbSort[key];dbEdit=null;teamEdit=null;redraw()}});
const dbKinds=()=>[
  {key:"orgs",title:"主催・協力の団体",builtin:ORGS,base:n=>{const o=orgList.find(x=>x.name===n);return {name:n,rep:o?.rep||"",phone:o?.phone||""}},
    fields:[["name","団体名"],["rep","担当者（任意）"],["phone","電話番号（任意）"]]},
  {key:"sponsors",title:"協賛",builtin:[SHOP],base:n=>({name:n,text:DEF.shop}),fields:[["name","協賛の名前"],["text","要項に載せる案内文（任意）",3]]},
  {key:"venues",title:"会場",builtin:VENUES.map(x=>x[0]),base:n=>{const r=VENUES.find(x=>x[0]===n);return {name:n,address:r[1],parking:r[2]}},
    blank:{parking:GENERAL_PARK},fields:[["name","会場の名前"],["address","住所"],["parking","駐車場の案内文",5]]},
  {key:"times",title:"試合時間",builtin:Object.keys(FORMATS),base:n=>({name:n,minutes:String(FORMATS[n][0]),text:FORMATS[n][1]}),
    fields:[["name","名前（例 10分-2分-10分）"],["minutes","次の試合が始まるまでの分数"],["text","要項に載せる文章（空欄なら名前と同じ）"]],
    check:x=>+x.minutes>0?"":"次の試合が始まるまでの分数を、数字で入力してください。"},
  {key:"cats",title:"カテゴリー",builtin:Object.keys(CATS),base:n=>({name:n,grade:CATS[n]}),fields:[["name","カテゴリー名（例 U-15）"],["grade","学年（要項の{学年}に入る数字。任意）"]]}];
const dbNames=k=>ordered(k.key,[...new Set([...kept(k.key,k.builtin),...lists[k.key].map(x=>x.name)])]);
const dbItem=(k,n)=>lists[k.key].find(x=>x.name===n)||k.base(n);
/* 直した内容を、今開いている大会にも反映する */
function dbApply(key,old,x){
  if(needChoice())return;
  const p={};
  const renamed=keys=>{for(const k of keys)if(info(k)===old)p[k]=x.name};
  if(key==="orgs"){renamed(["host1","host2","coop1","coop2","contactOrg","contact2Org"]);
    for(const k of["contact","contact2"])if(p[k+"Org"]){if(x.rep)p[k+"Name"]=x.rep;if(x.phone)p[k+"Phone"]=x.phone}}
  if(key==="sponsors"&&info("sponsor")===old){p.sponsor=x.name;p.shop=x.text}
  if(key==="venues")for(const suf of venueSufs().flatMap(v=>[v,"D"+v]))if(info("venue"+suf)===old){p["venue"+suf]=x.name;p["venueData"+suf]={...x};p["address"+suf]="";p.parkingText=null}
  if(key==="times")renamed(["time1","time2"]);
  if(key==="cats")renamed(["cat","cat2"]);
  if(Object.keys(p).length)setInfo(p);
}
const UNDO_MS=24*60*60*1000;
const dbStamp=(key,name)=>{lists={...lists,deletedAt:{...lists.deletedAt,[key]:{...lists.deletedAt[key],[name]:Date.now()}}}};
/* 元に戻せる、最初からある項目。削除した時刻の記録がないもの（以前に削除したもの）は、今から数える */
function dbRestorable(k,names){
  const gone=(lists.hidden[k.key]||[]).filter(n=>k.builtin.includes(n)&&!names.includes(n));
  const fresh=gone.filter(n=>!lists.deletedAt[k.key]?.[n]);
  if(fresh.length&&listsReady){for(const n of fresh)dbStamp(k.key,n);persist("private/lists",()=>lists)}
  return gone.filter(n=>Date.now()-(lists.deletedAt[k.key]?.[n]??Date.now())<UNDO_MS);
}
const dbSaveLists=()=>{persist("private/lists",()=>lists);views()};
const dbSay=(key,t)=>{dbNote={[key]:t}};
/* old は直す前の名前（追加のときは null）。失敗したときは理由を返す */
function dbPut(k,old,x){
  if(!x.name)return "名前を入力してください。";
  if(x.name!==old&&dbNames(k).includes(x.name))return "「"+x.name+"」はすでにあります。";
  const err=k.check?.(x);if(err)return err;
  const plain=k.builtin.includes(x.name)&&JSON.stringify(k.base(x.name))===JSON.stringify(x);
  let arr=[...lists[k.key]];const at=arr.findIndex(y=>y.name===old);
  if(at>=0)arr.splice(at,1,...(plain?[]:[x]));else if(!plain)arr.push(x);
  const hidden=(lists.hidden[k.key]||[]).filter(n=>n!==x.name);
  if(old&&old!==x.name&&k.builtin.includes(old)){hidden.push(old);dbStamp(k.key,old)}
  lists={...lists,[k.key]:arr,hidden:{...lists.hidden,[k.key]:hidden}};
  /* 名前を変えても、並びの位置は変えない */
  if(old&&old!==x.name&&lists.order?.[k.key])lists.order={...lists.order,[k.key]:lists.order[k.key].map(n=>n===old?x.name:n)};
  dbApply(k.key,old??x.name,x);
  return "";
}
function dbRemove(k,name){
  const hidden=(lists.hidden[k.key]||[]).filter(n=>n!==name);
  if(k.builtin.includes(name)){hidden.push(name);dbStamp(k.key,name)}
  lists={...lists,[k.key]:lists[k.key].filter(y=>y.name!==name),hidden:{...lists.hidden,[k.key]:hidden}};
}
/* 入力欄の組。draft に入力中の値を持つ */
function dbForm(k,draft,prefix){
  return k.fields.map(([f,label,rows])=>{
    const id=prefix+k.key+"_"+f,el=rows?$("textarea",{id,rows}):$("input",{id,type:f==="phone"?"tel":f==="minutes"?"number":"text"});
    el.value=draft[f]??"";el.oninput=()=>{draft[f]=el.value};
    return $("label",{},$("span",{textContent:label}),el)});
}
const dbClean=(k,d)=>Object.fromEntries(k.fields.map(([f])=>[f,f==="name"&&k.key==="cats"?String(d[f]||"").normalize("NFKC").trim():String(d[f]||"").trim()]));
function dbSection(key,title,count,...body){
  const d=$("details",{className:"dbsec",id:"db_"+key,open:!!dbOpen[key]},$("summary",{textContent:title+(count==null?"":"（"+count+"）")}),...body);
  d.addEventListener("toggle",()=>{dbOpen[key]=d.open});
  return d;
}
function dbView(v){
  v.append($("h2",{textContent:"データベース"}),$("div",{className:"meta",textContent:"ここで追加・修正したものは、すべての大会の選択欄に出ます。削除しても、すでに選んでいる大会の内容は変わりません。見出しを押すと開きます。"}));
  for(const k of dbKinds()){
    const names=dbNames(k),note=$("div",{className:"note",textContent:dbNote[k.key]||""});
    const rows=names.map((n,i)=>{
      if(dbSort[k.key])return $("div",{className:"listrow"},$("span",{textContent:n}),
        ...sortButtons(n,i,names.length,to=>{lists={...lists,order:{...lists.order,[k.key]:moved(names,i,to)}};dbNote={};dbSaveLists()}));
      if(dbEdit?.key===k.key&&dbEdit.old===n){
        const ok=$("button",{type:"button",textContent:"保存"}),no=$("button",{type:"button",textContent:"やめる"});
        ok.onclick=()=>{const x=dbClean(k,dbEdit.draft),err=dbPut(k,n,x);if(err){note.textContent=err;return}dbEdit=null;dbSay(k.key,"「"+x.name+"」を保存しました。");dbSaveLists()};
        no.onclick=()=>{dbEdit=null;dbNote={};views()};
        return $("div",{className:"dbedit"},...dbForm(k,dbEdit.draft,"edit_"),$("div",{className:"newsbtns"},ok,no));
      }
      const fix=$("button",{type:"button",textContent:"編集"}),del=$("button",{type:"button",textContent:"削除"});let sure=false;
      fix.setAttribute("aria-label",n+"を編集");del.setAttribute("aria-label",n+"を削除");
      fix.onclick=()=>{dbEdit={key:k.key,old:n,draft:{...dbItem(k,n)}};dbNote={};views()};
      del.onclick=()=>{if(!sure){sure=true;del.textContent="本当に削除";return}dbRemove(k,n);dbEdit=null;dbSay(k.key,"「"+n+"」を削除しました。");dbSaveLists()};
      return $("div",{className:"listrow"},$("span",{textContent:n}),fix,del);
    });
    const gone=dbRestorable(k,names);
    const restore=gone.map(n=>{const back=$("button",{type:"button",textContent:"元に戻す"});
      back.onclick=()=>{lists={...lists,hidden:{...lists.hidden,[k.key]:(lists.hidden[k.key]||[]).filter(y=>y!==n)}};dbNote={};dbSaveLists()};
      return $("div",{className:"listrow gone"},$("span",{textContent:n}),back)});
    const draft={...k.blank},add=$("button",{type:"button",textContent:"追加",id:"addbtn_"+k.key});
    const form=$("div",{className:"dbedit"},$("b",{textContent:"新しく追加"}),...dbForm(k,draft,"add_"),$("div",{className:"newsbtns"},add));
    add.onclick=()=>{const x=dbClean(k,draft),err=dbPut(k,null,x);if(err){note.textContent=err;return}dbSay(k.key,"「"+x.name+"」を追加しました。");dbSaveLists()};
    v.append(dbSection(k.key,k.title,names.length,note,...(names.length>1?[sortToggle(k.key,views)]:[]),...(rows.length?rows:[$("div",{className:"meta",textContent:"リストは空です。"})]),
      ...(restore.length?[$("div",{className:"meta",textContent:"削除した項目（24時間は元に戻せます）"}),...restore]:[]),form));
  }
  v.append(dbSection("teams","チーム一覧",null,...teamBlock()));
}
function teamBlock(){
  /* チーム一覧 */
  const count=$("h2"),note=$("span",{className:"meta"}),body=$("tbody"),order=$("div");
  const say=t=>{dbMsg=t;note.textContent=t};
  const draw=()=>{
    const q=normName(teamQuery),hit=teamdb.teams.filter(t=>!q||[t.n,t.s,t.a].some(x=>normName(x).includes(q)));
    count.textContent=`チーム一覧（${teamdb.teams.length}チーム${q?"、該当 "+hit.length:""}）`;
    order.replaceChildren(...(q?[]:[sortToggle("teams",()=>{draw()})]),...(q&&dbSort.teams?[$("div",{className:"meta",textContent:"並べ替えは、検索を消してから行います。"})]:[]));
    const table=body.parentElement;
    if(table){const on=!!dbSort.teams&&!q;table.tHead.style.display=on?"none":"";table.style.minWidth=on?"0":"";table.style.width=on?"100%":""}
    body.replaceChildren(...hit.map((t,i)=>{
      /* 並べ替え中は、名前とボタンだけにする（スマホでも両方が見えるように） */
      if(dbSort.teams&&!q)return $("tr",{},$("td",{textContent:t.n,style:"white-space:normal;overflow-wrap:anywhere"}),$("td",{className:"rcacts"},
        ...sortButtons(t.n,i,hit.length,to=>{saveTeamdb({teams:moved(teamdb.teams,i,to)});draw()})));
      if(teamEdit?.key===t.n)return editRow(t);
      const fix=$("button",{type:"button",textContent:"編集"});fix.setAttribute("aria-label",t.n+"を編集");
      fix.onclick=()=>{teamEdit={key:t.n,n:t.n,s:t.s||"",a:t.a||""};say("");draw();body.querySelector("input")?.focus()};
      const del=$("button",{textContent:"削除"});
      del.onclick=()=>{if(del.textContent==="削除"){del.textContent="本当に削除";return}saveTeamdb({teams:teamdb.teams.filter(x=>x!==t)});say(t.n+" を削除しました。");draw()};
      return $("tr",{},$("td",{textContent:t.n}),$("td",{textContent:t.s}),$("td",{textContent:t.a}),$("td",{className:"rcacts"},fix,del));
    }));
  };
  const editRow=t=>{
    const d=teamEdit,fields=[["n","正式チーム名"],["s","略称"],["a","拠点（府県）"]].map(([k,l])=>{
      const e=$("input",{type:"text",value:d[k],id:"edit_"+k});e.oninput=()=>{d[k]=e.value};
      e.onkeydown=ev=>{if(ev.key==="Enter"&&!ev.isComposing)ok.click()};return $("label",{},$("span",{textContent:l}),e)});
    const ok=$("button",{type:"button",textContent:"保存",id:"edit_ok"}),no=$("button",{type:"button",textContent:"やめる"});
    no.onclick=()=>{teamEdit=null;say("");draw()};
    ok.onclick=()=>{
      const n=d.n.trim(),sh=d.s.trim()||n,a=d.a.trim();
      if(!n)return say("正式チーム名を入力してください。");
      if(teamdb.teams.some(x=>x!==t&&x.n===n))return say(n+" はすでに一覧にあります。");
      teamEdit=null;
      /* この大会の領収書の宛名に直す前の正式名を指定していたら、新しい名前にする */
      const names=rc().names||{};
      if(n!==t.n&&Object.values(names).includes(t.n))setRc({names:Object.fromEntries(Object.entries(names).map(([k,v])=>[k,v===t.n?n:v]))});
      saveTeamdb({teams:teamdb.teams.map(x=>x===t?{...x,n,s:sh,a}:x)});say(n+" を編集しました。");draw();
    };
    return $("tr",{},$("td",{colSpan:4},$("div",{className:"rcedit"},...fields,ok,no)));
  };
  const search=$("input",{type:"search",placeholder:"チーム名・拠点で検索",value:teamQuery});search.setAttribute("aria-label","チーム一覧を検索");search.oninput=()=>{teamQuery=search.value;draw()};
  const [an,as,aa]=["正式チーム名","略称","拠点（府県）"].map(l=>{const e=$("input",{type:"text",placeholder:l});e.setAttribute("aria-label","追加する"+l);return e});
  const add=$("button",{textContent:"追加"});
  add.onclick=()=>{
    const n=an.value.trim();
    if(!teamdbReady)return say("一覧を読み込み中です。少し待ってください。");
    if(!n)return say("正式チーム名を入力してください。");
    if(teamdb.teams.some(t=>t.n===n))return say(n+" はすでに一覧にあります。");
    saveTeamdb({teams:[...teamdb.teams,{n,s:as.value.trim()||n,a:aa.value.trim()}]});an.value=as.value=aa.value="";say(n+" を追加しました。");draw();
  };
  const file=$("input",{type:"file",accept:".json,.csv"});file.setAttribute("aria-label","一覧ファイルを読み込む");
  file.onchange=async()=>{const f=file.files[0];if(!f)return;if(!teamdbReady)return say("一覧を読み込み中です。少し待ってください。");
    try{const n=await importTeams(f);say(n+"チームを追加しました。");draw()}catch(e){say("読み込めませんでした。JSONかCSVのファイルを選んでください。")}file.value=""};
  note.textContent=dbMsg;
  let seen=null;updaters.push(()=>{if(seen!==teamdb.teams){seen=teamdb.teams;draw()}});
  return [count,$("div",{className:"rcadd"},an,as,aa,add),note,search,order,
    $("div",{className:"rclist"},$("table",{},$("thead",{},$("tr",{},...["正式チーム名","略称","拠点",""].map(t=>$("th",{textContent:t})))),body)),
    $("div",{style:"margin:8px 0"},$("div",{className:"meta",textContent:"まとめて追加する場合は、一覧ファイル（JSON、または「正式チーム名,略称,拠点」のCSV）を選んでください。同じ名前は追加しません。"}),file)];

}
/* 24チーム: 順位ごとの順位表 */
function crossTable(place){
  const box=$("div");
  updaters.push(()=>{
    if(box.contains(document.activeElement))return;
    const {sorted,done}=crossRank(place),any=[...G()].some(g=>standings(g).rows.some(r=>r.n));
    const head=$("tr",{},$("th",{textContent:"予選"+place+"位"}),...["組","勝点","得点","失点","得失点","順位"].map(t=>$("th",{textContent:t})));
    const body=[...sorted].sort((a,b)=>any?a.rank-b.rank:a.g.localeCompare(b.g)).map(r=>{
      let rank=$("td",{textContent:r.n?r.rank:""});
      if(done&&r.tied&&!window.VIEWER){
        const s=$("select",{},...[1,2,3,4,5,6].map(n=>$("option",{value:n,textContent:n})));s.value=r.rank;s.setAttribute("aria-label",r.name+"の順位");
        s.onchange=()=>{const o=Object.fromEntries(sorted.map(x=>[x.g,x.rank])),nv=Number(s.value),other=sorted.find(x=>x.rank===nv);if(other)o[other.g]=r.rank;o[r.g]=nv;s.blur();setConfig({order:{...config.order,["x"+place]:o}})};
        rank=$("td",{},s);
      }
      return $("tr",{},nameCell(any?r.name:""),...[any?r.g:"",...[r.p,r.gf,r.ga,r.gf-r.ga].map(v=>r.n?v:"")].map(v=>$("td",{textContent:v})),rank);
    });
    box.replaceChildren($("div",{className:"scroll"},$("table",{className:"standings"},$("colgroup",{},...[136,44,44,44,44,54,58].map(w=>$("col",{style:`width:${w}px`}))),$("tbody",{},head,...body))));
    fit(box);
    if(done&&!window.VIEWER&&sorted.some(r=>r.tied))box.append($("div",{className:"note",textContent:"勝点・得失点・得点が同じチームがあります。コイントスなどの結果に合わせて順位を選んでください。"}));
  });
  return box;
}
/* 6チーム×2カテゴリの最終順位 */
function finalTable(i){
  const box=$("div");
  updaters.push(()=>{
    const names=finalRanks(i);
    box.replaceChildren($("div",{className:"scroll"},$("table",{className:"standings",style:"width:auto"},$("colgroup",{},...[80,170].map(w=>$("col",{style:`width:${w}px`}))),
      $("tbody",{},$("tr",{},$("th",{textContent:catName(i)}),$("th",{textContent:"チーム名"})),...["優勝","準優勝","3位","4位","5位","6位"].map((t,k)=>$("tr",{},$("td",{textContent:t}),nameCell(names[k]||"－")))))));
    fit(box);
  });
  return box;
}
/* 休憩の枠 */
function restRow(day,q,k){
  const el=$("div",{className:"meta rest"});
  updaters.push(()=>{el.textContent=timeOf(day,q,k)+"　休憩"});
  return el;
}
/* 当日のお知らせ。予選リーグ(news1)とトーナメント(news2)は別々で、閲覧ページにはその大会の日の前日と当日に出す。
   管理用と得点入力用のログインで書ける（得点入力でも保存できるように、点数と同じ場所に置く） */
const newsDraft={},newsOpen={};
const today=()=>new Date().toLocaleDateString("sv-SE",{timeZone:"Asia/Tokyo"});
const dayBefore=v=>{const d=new Date(v+"T00:00:00Z");d.setUTCDate(d.getUTCDate()-1);return d.toISOString().slice(0,10)};
/* 点数が入力されているか（お知らせは数えない） */
const hasScores=()=>Object.keys(results).some(k=>!k.startsWith("news"));
let newsDay=today();setInterval(()=>{if(today()!==newsDay){newsDay=today();refresh()}},30000);
function newsBox(day){
  const key="news"+day,name=isTM()?"トレーニングマッチ":day===1?"予選リーグ":is6()?"順位決定戦":is12()?"順位トーナメント":"トーナメント";
  const date=()=>info(day===2&&!oneDay()?"date2":"date1");
  const md=v=>{const [,m,d]=v.split("-").map(Number);return m+"月"+d+"日"};
  const body=$("div",{className:"newsbody"}),when=$("div",{className:"newswhen"}),only=$("div",{className:"newsonly",hidden:true});
  const banner=$("div",{className:"news",hidden:true},$("div",{className:"newshead",textContent:"大会からのお知らせ"}),body,when,only);
  banner.setAttribute("role","alert");
  const viewOnly=window.VIEWER&&!window.SCORER;
  updaters.push(()=>{const n=results[key],v=date(),now=today(),on=!v||(now===v||now===dayBefore(v));
    banner.hidden=!n?.text||(viewOnly&&!on);if(banner.hidden)return;
    if(body.textContent!==n.text)body.textContent=n.text;
    const d=new Date(n.at);when.textContent=`${d.getMonth()+1}月${d.getDate()}日 ${d.getHours()}:${String(d.getMinutes()).padStart(2,"0")} 更新`;
    /* 管理者には、当日以外も下書きの確認として見せる */
    only.hidden=on;if(!on)only.textContent=v>now?"閲覧ページには、まだ出ていません。"+md(dayBefore(v))+"から表示されます。":"閲覧ページには出ていません。"+md(v)+"が過ぎました。"});
  if(viewOnly)return $("div",{},banner);
  const area=$("textarea",{id:"newsText"+day,rows:3,maxLength:500,placeholder:"例）雨のため、第3試合から開始を30分遅らせます。"});
  area.setAttribute("aria-label",name+"のお知らせの文章");
  const note=$("div",{className:"note"});
  area.oninput=()=>{newsDraft[day]=area.value;note.textContent=""};
  const post=$("button",{type:"button",id:"newsPost"+day,textContent:"閲覧ページに出す"}),off=$("button",{type:"button",id:"newsOff"+day,textContent:"お知らせを消す"});
  post.onclick=()=>{const text=area.value.trim();if(!text){note.textContent="お知らせの文章を入力してください。";return}
    delete newsDraft[day];setResult(key,{text,at:Date.now()});
    note.textContent=name+"のページに登録しました。"+(date()?"閲覧ページには"+md(dayBefore(date()))+"と"+md(date())+"に表示されます。":"")};
  off.onclick=()=>{delete newsDraft[day];area.value="";setResult(key,{text:"",at:Date.now()});note.textContent="お知らせを消しました。"};
  updaters.push(()=>{off.hidden=!results[key]?.text;if(newsDraft[day]==null&&document.activeElement!==area)area.value=results[key]?.text||""});
  if(newsDraft[day]!=null)area.value=newsDraft[day];
  const d=$("details",{className:"newsedit",id:"newsEdit"+day,open:!!newsOpen[day]},$("summary",{textContent:name+"のお知らせを書く・編集"}),area,$("div",{className:"newsbtns"},post,off),note);
  d.addEventListener("toggle",()=>{newsOpen[day]=d.open});
  return $("div",{},banner,d);
}
function views(){
  for(const t of document.getElementById("tabs").children){
    if(t.dataset.k==="league")t.textContent=is12()||is6()?"予選リーグ":TABS.league;
    if(t.dataset.k==="tournament")t.textContent=is6()?"順位決定戦":is12()?"順位トーナメント":is8()?"トーナメント":TABS.tournament;
    if(t.dataset.k==="league")t.hidden=is8()||isTM();
    if(t.dataset.k==="tournament")t.hidden=isTM();
    if(t.dataset.k==="outline")t.textContent=isTM()?"要項・スケジュール":TABS.outline;
  }
  if(isTM()&&(tab==="league"||tab==="tournament")){tab="outline";for(const t of document.getElementById("tabs").children)t.setAttribute("aria-selected",t.dataset.k===tab)}
  if(is8()&&tab==="league"){tab="tournament";for(const t of document.getElementById("tabs").children)t.setAttribute("aria-selected",t.dataset.k===tab)}
  shown=layoutKey();shownMode=modeKey();
  const v=document.getElementById("view");updaters=[];v.replaceChildren();
  if(needChoice()&&tab!=="database"){
    v.append($("h2",{textContent:"はじめに、大会の形式を選んでください"}),...formatButtons(0),
      $("div",{className:"meta",textContent:"あとで入力シートの一番上から切り替えることもできます（点数を入力する前まで）。"}));
    const make=v.querySelectorAll(".format");make.forEach((b,i)=>b.onclick=()=>{tab="settings";for(const t of document.getElementById("tabs").children)t.setAttribute("aria-selected",t.dataset.k===tab);history.replaceState(null,"","#settings");setFormat(FORMAT_LIST[i][0])});
    refresh();return;
  }
  if(tab==="league"||tab==="tournament")v.append(newsBox(tab==="league"?1:2));
  if(tab!=="database"&&!isTM())if(!window.VIEWER)v.append(bulkButtons());
  if(tab==="league"){
    v.append(is6()?pdfButton("対戦表.pdf",leaguePdf,"対戦表をPDFで保存（予選と順位決定戦で1ページ）"):pdfButton("予選リーグ.pdf",leaguePdf));
    if(!window.VIEWER)v.append(timeEditor(1));
    v.append($("div",{className:"meta",textContent:(is6()?"試合時間　"+[0,1].map(i=>catName(i)+" "+info(i?"time2":"time1")).join(" ／ "):info("time1"))+"　"+refText([1],courts())}));
    for(let i=0;i<venueCount();i++){
      v.append($("div",{className:"cols"},...courtsOf(i).map(q=>{const list=courtMatches(q);return $("div",{},$("h2",{textContent:ground(1,q)}),
        ...list.map((m,k)=>m?card(leagueId(q,k),()=>`${matchNo(list,q,k)}　${timeOf(1,q,k)}　${groupName(m[0])}`+umpLabel(1,q,k),()=>[teams(m[0])[m[2]],teams(m[0])[m[3]]]):restRow(1,q,k)))})));
    }
    v.append($("h2",{textContent:"順位表"}),$("div",{className:"tables"},...[...G()].map(groupTable)));
    if(is24())v.append($("h2",{textContent:"順位ごとの順位（2日目の組み合わせ）"}),$("div",{className:"tables"},...[1,2,3,4].map(crossTable)));
  }else if(tab==="tournament"){
    v.append(is6()?pdfButton("対戦表.pdf",tournamentPdf,"対戦表をPDFで保存（予選と順位決定戦で1ページ）"):pdfButton("トーナメント.pdf",tournamentPdf));
    v.append($("div",{className:"meta",textContent:"試合時間　"+(two()?[0,1].map(i=>catName(i)+" "+info(i?"time2":"time1")).join(" ／ "):info("time2"))+"　"+refText([2],courts())}));
    if(!window.VIEWER)v.append(timeEditor(2),drawEditor());
    if(is6())v.append($("h2",{textContent:"最終順位"}),$("div",{className:"tables"},...[0,1].map(finalTable)));
    /* 32チーム1会場は、1つのコートに複数のトーナメントが入るので、先に4つの表を並べる */
    if(is1())for(const i of [0,1])for(const br of bracketsOf(i))v.append($("h2",{textContent:br.title}),diagram(br));
    for(let i=0;i<venueCount();i++){
      if(!is1())for(const br of bracketsOf(i))v.append($("h2",{textContent:br.title+(multi()?"（会場"+(i+1)+"）":"")}),diagram(br));
      v.append($("div",{className:"cols"},...courtsOf(i).map(q=>$("div",{},$("h2",{textContent:ground(2,q)}),
        ...daySlots(q).map((n,k)=>n?card("T"+n,()=>[shownNo(n),timeOf(2,q,k)+(is8()?"　"+catName(cat8(n)):"")+(is6()?"　"+catName(cat6(n))+" "+kind6(n):"")+(is1()?"　"+tourName(kindOf(n)+1):"")+umpLabel(2,q,k)],()=>match(n).teams.map(x=>x.name),true):restRow(2,q,k))))));
    }
  }else if(tab==="database"){
    dbView(v);
  }else if(tab==="receipt"){
    receiptView(v);
  }else if(tab==="outline"){
    outlineView(v);
  }else{
    sheetView(v);
    const clr=$("button",{textContent:"試合結果をすべて消す"}),yes=$("button",{textContent:"本当に消す（参加チームも消えます）",hidden:true});
    clr.onclick=()=>{yes.hidden=!yes.hidden};
    yes.onclick=async()=>{yes.hidden=true;try{for(const k in timers){clearTimeout(timers[k]);delete timers[k]}
      if(db){await Promise.all(Object.values(chains));for(const id of Object.keys(results))await db.doc("results/"+id).delete()}
      results={};delete newsDraft[1];delete newsDraft[2];setConfig({order:{},draw:null,times:null,receipt:null,teams:null,tm:null,blankTeams:true});status("試合結果を消しました")}catch(e){status("消せませんでした。編集権限と通信状態を確認してください。")}};
    v.append($("h2",{textContent:"次の大会の準備"}),$("div",{style:"display:flex;gap:8px;flex-wrap:wrap"},clr,yes));
  }
  refresh();
}
/* 32チームの順位表の斜めのますに出す拠点。チーム一覧は管理者しか読めないので、
   参加チームの分だけ大会の設定に写して、閲覧ページでも表示できるようにする */
const baseOf=name=>!is32()||!name?"":(!window.VIEWER&&findTeam(name)?.a)||config.bases?.[name]||"";
function syncBases(){
  if(window.VIEWER||!loaded||!teamdbReady||!is32()||needChoice())return;
  const bases={...config.bases};let changed=false;
  for(const {name} of participants()){const t=findTeam(name);if(!t)continue;
    const a=t.a||"";if((bases[name]||"")===a)continue;
    if(a)bases[name]=a;else delete bases[name];changed=true}
  if(changed){config={...config,bases};persist("settings/main",()=>config)}
}
function refresh(){syncBases();syncMaster();showTitle();updaters.forEach(f=>f())}
let shown="",shownMode="",loaded=false;
const layoutKey=()=>["cat","cat2","venue","venue2","venueD","venueD2","day1a","day1b","day1c","day1d","day2a","day2b","day2c","day2d","start1","time1","start2","time2","rank1","rank2","rank3","rank4","tour1","tour2","tour3","tour4","slot1","slot2","slot3","lunch"].map(info).join("|")+modeKey();
function remote(){if(modeKey()!==shownMode||((tab==="league"||tab==="tournament")&&layoutKey()!==shown))views();else refresh()}

const TABS={...(window.VIEWER?{}:{settings:"入力シート"}),outline:"大会要項",league:"予選リーグ（1日目）",tournament:"トーナメント（2日目）",...(window.VIEWER?{}:{receipt:"領収書",database:"データベース"})};
function show(k){tab=k;dbEdit=null;dbNote={};document.getElementById("dbbtn")?.setAttribute("aria-selected",k==="database");for(const b of document.getElementById("tabs").children)b.setAttribute("aria-selected",b.dataset.k===k);views()}
for(const[k,t]of Object.entries(TABS)){const b=$("button",{textContent:t});b.dataset.k=k;b.onclick=()=>{show(k);history.replaceState(null,"","#"+k)};
  /* 管理ページは、上の列の「データベース」ボタンから開く */
  if(k==="database"&&document.getElementById("dbbtn"))b.hidden=true;
 document.getElementById("tabs").append(b)}
show(TABS[location.hash.slice(1)]?location.hash.slice(1):window.VIEWER?"outline":"league");
addEventListener("hashchange",()=>{const k=location.hash.slice(1);if(TABS[k])show(k)});

(async()=>{
  db=window.APPDB||null;
  if(!db){
    if(window.SEED){orgList=window.SEED.orgs}
    try{const d=JSON.parse(localStorage.getItem("taikai"));if(d){results=d.results||{};config=d.config||{}}}catch(e){}
    if(window.SEED&&!config.info)config.info={...window.SEED.contact};
    let td=window.SEED?.teamdb;try{td=JSON.parse(localStorage.getItem("taikai_teamdb"))||td}catch(e){}setTeamdb(td);try{setLists(JSON.parse(localStorage.getItem("taikai_lists")))}catch(e){}loaded=true;
    status("この端末だけに保存されます（他の人とは共有されません）");remote();return;
  }
    views();
  if(!window.VIEWER)db.doc("private/teamdb").onSnapshot(s=>{if(!timers["private/teamdb"]){setTeamdb(s.exists?s.data():null);refresh()}},()=>{});
  if(!window.VIEWER)db.doc("private/lists").onSnapshot(s=>{if(timers["private/lists"])return;const before=JSON.stringify(lists);setLists(s.exists?s.data():null);
    if(JSON.stringify(lists)!==before){if(tab==="settings"||tab==="database")views();else refresh()}},()=>{});
  if(!window.VIEWER)db.doc("private/main").get().then(d=>{if(d.exists){orgList=d.data().orgs;refresh()}}).catch(()=>{});
  const fail=()=>status("読み込めませんでした。ページを開き直してください。");
  db.collection("results").onSnapshot(s=>{
    const next={};s.docs.forEach(d=>next[d.id]={...d.data()});
    for(const k in timers)if(k.startsWith("results/"))next[k.slice(8)]=results[k.slice(8)];
    results=next;status(window.SCORER?"点数を入力すると自動で保存されます":window.VIEWER?"結果は自動で更新されます":"共有データと同期中");remote();
  },fail);
  db.doc("settings/main").onSnapshot(s=>{if(!timers["settings/main"])config=s.exists?{...s.data()}:{};loaded=true;remote()},fail);
})();
