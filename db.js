/* Firebaseとの接続。大会ごとに cups/番号 の下へ保存する */
const CUP=new URLSearchParams(location.search).get("c");
function startFirebase(){
  const base=CONFIG.viewUrl||new URL("./",location.href).href;
  window.VIEW_URL=base+"?c="+CUP;
  if(CONFIG.firebase.apiKey.startsWith("ここに")){document.body.textContent="config.js に Firebase の設定を貼り付けてください。";throw new Error("config")}
  firebase.initializeApp(CONFIG.firebase);
}
/* 閲覧できる期間：大会1日目の前日0時から、最終日の2日後の終わりまで（日本時間） */
function period(date1,date2){
  if(!date1)return {openAt:new Date(0),closeAt:new Date(0)};
  const day=86400000,at=d=>new Date(d+"T00:00:00+09:00").getTime();
  return {openAt:new Date(at(date1)-day),closeAt:new Date(at(date2||date1)+3*day)};
}
const cupRef=()=>firebase.firestore().doc("cups/"+CUP);
/* 大会名と閲覧期間を書き出す（管理ページだけが実行する） */
function saveMeta(){return cupRef().set({name:cupName(),...period(info("date1"),info("date2"))})}
function makeDb(){
  const fs=firebase.firestore(),results=fs.doc("cups/"+CUP+"/data/results"),settings=fs.doc("cups/"+CUP+"/data/settings");
  let checked=false;
  const ensureMeta=async()=>{if(checked)return;checked=true;if((await cupRef().get()).exists)return;if(!(await settings.get()).exists){const c={};for(const k of["contactName","contactPhone","contact2Name","contact2Phone"])if(info(k))c[k]=info(k);await settings.set({...config,info:{...config.info,...c}})}await saveMeta()};
  return {
    doc(path){
      const [col,id]=path.split("/");
      if(col==="private")return fs.doc(path);
      if(col==="settings")return {set:async d=>{await settings.set(d);await saveMeta()},onSnapshot:(n,f)=>settings.onSnapshot(n,f)};
      return {set:async d=>{if(!window.SCORER)await ensureMeta();await results.set({[id]:d},{merge:true})},delete:()=>results.set({[id]:firebase.firestore.FieldValue.delete()},{merge:true})};
    },
    collection(){return {onSnapshot:(next,fail)=>results.onSnapshot(s=>next({docs:Object.entries(s.data()||{}).map(([id,d])=>({id,data:()=>d}))}),fail)}}
  };
}
function loadApp(){const s=document.createElement("script");s.src="app.js";document.body.append(s)}
