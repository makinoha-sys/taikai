/* 得点の入力だけができるページ。書き込める範囲はFirebaseのルールで制限する */
const toLogin=()=>location.replace("admin.html?c="+CUP);
if(!CUP){location.replace("score.html?c=1");throw new Error("redirect")}
startFirebase();
const auth=firebase.auth();
let started=false;
auth.onAuthStateChanged(async user=>{
  if(!user){if(!started)toLogin();return}
  if(started)return;started=true;
  const el=(t,p={})=>Object.assign(document.createElement(t),p),main=document.querySelector("main");
  main.hidden=false;
  const out=el("button",{id:"logout",textContent:"ログアウト",onclick:async()=>{started=true;await auth.signOut();toLogin()}});
  const names={};(await firebase.firestore().collection("cups").get()).docs.forEach(d=>names[d.id]=d.data().name);
  const ids=Object.keys(names).sort((a,b)=>a-b);if(!ids.includes(CUP))ids.push(CUP);
  const pick=el("select",{id:"cup"});
  pick.append(...ids.map(id=>el("option",{value:id,textContent:"大会"+id+"："+(names[id]||"（未使用）")})));pick.value=CUP;
  pick.onchange=()=>location.href="score.html?c="+pick.value;
  const bar=el("div",{className:"cupbar"});bar.append(el("label",{htmlFor:"cup",textContent:"入力する大会"}),pick);
  main.prepend(out,bar);
  useKey((await cupRef().get()).data()?.key);
  window.VIEWER=true;window.SCORER=true;window.APPDB=makeDb();loadApp();
});
