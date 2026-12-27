/* 得点の入力だけができるページ。書き込める範囲はFirebaseのルールで制限する */
const form=document.getElementById("login"),err=document.getElementById("err");
if(!CUP){location.replace("score.html?c=1");throw new Error("redirect")}
startFirebase();
const auth=firebase.auth();
let started=false;
form.onsubmit=async e=>{
  e.preventDefault();err.textContent="";
  if(!CONFIG.scorerEmail){err.textContent="config.js に scorerEmail がありません。";return}
  try{await auth.signInWithEmailAndPassword(CONFIG.scorerEmail,document.getElementById("pw").value)}
  catch(x){err.textContent=x.code==="auth/too-many-requests"?"何度も間違えたため一時的に入れません。しばらく待ってください。":x.code==="auth/network-request-failed"?"通信できませんでした。":"パスワードが違います。"}
};
auth.onAuthStateChanged(async user=>{
  if(!user||started)return;started=true;
  const el=(t,p={})=>Object.assign(document.createElement(t),p),main=document.querySelector("main");
  form.hidden=true;main.hidden=false;
  const out=el("button",{id:"logout",textContent:"ログアウト",onclick:async()=>{await auth.signOut();location.reload()}});
  const names={};(await firebase.firestore().collection("cups").get()).docs.forEach(d=>names[d.id]=d.data().name);
  const ids=Object.keys(names).sort((a,b)=>a-b);if(!ids.includes(CUP))ids.push(CUP);
  const pick=el("select",{id:"cup"});
  pick.append(...ids.map(id=>el("option",{value:id,textContent:"大会"+id+"："+(names[id]||"（未使用）")})));pick.value=CUP;
  pick.onchange=()=>location.href="score.html?c="+pick.value;
  const bar=el("div",{className:"cupbar"});bar.append(el("label",{htmlFor:"cup",textContent:"入力する大会"}),pick);
  main.prepend(out,bar);
  window.VIEWER=true;window.SCORER=true;window.APPDB=makeDb();loadApp();
});
