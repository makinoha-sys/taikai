/* パスワードはFirebaseが確認する。ページの中には書かない */
if(!CUP){location.replace("admin.html?c=1");throw new Error("redirect")}
startFirebase();
const auth=firebase.auth(),form=document.getElementById("login"),err=document.getElementById("err");
let started=false;
let password="";
/* 連絡先の一覧は暗号化して持ち、最初のログインのときに復号してFirebaseへ保存する */
async function seedContacts(fs){
  if(!password||(await fs.doc("private/main").get()).exists)return;
  const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
  try{
    const base=await crypto.subtle.importKey("raw",new TextEncoder().encode(password),"PBKDF2",false,["deriveKey"]);
    const key=await crypto.subtle.deriveKey({name:"PBKDF2",salt:bytes(CONTACTS.salt),iterations:CONTACTS.iterations,hash:"SHA-256"},base,{name:"AES-GCM",length:256},false,["decrypt"]);
    const plain=await crypto.subtle.decrypt({name:"AES-GCM",iv:bytes(CONTACTS.iv)},key,bytes(CONTACTS.data));
    await fs.doc("private/main").set(JSON.parse(new TextDecoder().decode(plain)));
  }catch(e){alert("担当者と電話番号の一覧を読み込めませんでした。パスワードが手順と違う場合は、初期データを読み込んでください。")}
}
const loginError=x=>x.code==="auth/too-many-requests"?"何度も間違えたため一時的に入れません。しばらく待ってください。":x.code==="auth/network-request-failed"?"通信できませんでした。":"パスワードが違います。";
/* どちらの欄に入力したかで、使うユーザーを決める */
function bindLogin(id,input,email,keep){
  document.getElementById(id).onsubmit=async e=>{
    e.preventDefault();err.textContent="";const pw=document.getElementById(input).value;if(keep)password=pw;
    try{await auth.signInWithEmailAndPassword(email,pw)}catch(x){err.textContent=loginError(x)}
  };
}
bindLogin("adminForm","pw",CONFIG.adminEmail,true);
if(CONFIG.scorerEmail)bindLogin("scoreForm","spw",CONFIG.scorerEmail);
else document.getElementById("scoreForm").hidden=true;
auth.onAuthStateChanged(async user=>{
  /* ログイン済みなら（大会の切り替えなど）、ログイン画面は出さない */
  const wait=document.getElementById("loading");if(wait)wait.hidden=true;
  if(!user){form.hidden=false;return}
  if(started)return;
  if(CONFIG.scorerEmail&&(user.email||"").toLowerCase()===CONFIG.scorerEmail.toLowerCase()){location.replace("score.html?c="+CUP);return}
  started=true;
  const fs=firebase.firestore(),el=(t,p={})=>Object.assign(document.createElement(t),p);
  form.hidden=true;const main=document.querySelector("main");main.hidden=false;
  const out=el("button",{id:"logout",textContent:"ログアウト",onclick:async()=>{await auth.signOut();location.reload()}});
  const names={},cups=(await fs.collection("cups").get()).docs;cups.forEach(d=>names[d.id]=d.data().name);
  /* 合言葉は管理者だけが読める場所にも控える（まだ保存していない大会のQRコードが変わらないように） */
  const linkDoc=fs.doc("private/links");
  try{
    const links=(await linkDoc.get()).data()||{};
    for(const d of cups){
      if(d.data().key){if(d.id===CUP)useKey(d.data().key);continue}
      const k=links[d.id]||newKey();await linkDoc.set({[d.id]:k},{merge:true});await fs.doc("cups/"+d.id).set({key:k},{merge:true});
      if(d.id===CUP)useKey(k);
    }
    if(!cupKey){const k=links[CUP]||newKey();if(!links[CUP])await linkDoc.set({[CUP]:k},{merge:true});useKey(k)}
  }catch(e){alert("閲覧ページのアドレスを用意できませんでした。通信状態と firestore.rules のUIDを確認してください。")}
  const slots=Array.from({length:CONFIG.cupCount},(_,i)=>String(i+1));
  const option=id=>el("option",{value:id,textContent:"大会"+id+"："+(names[id]||"（未使用）")});
  const pick=el("select",{id:"cup"});pick.append(...slots.map(option));pick.value=CUP;
  pick.onchange=()=>location.href="admin.html?c="+pick.value;
  const bar=el("div",{className:"cupbar"});bar.append(el("label",{htmlFor:"cup",textContent:"編集中の大会"}),pick);
  const copy=el("select");copy.setAttribute("aria-label","コピー元の大会");
  copy.append(el("option",{value:"",textContent:"別の大会の入力内容をコピー…"}),...slots.filter(id=>id!==CUP&&names[id]).map(option));
  copy.onchange=async()=>{
    if(!copy.value||!confirm("この大会の入力シートを上書きします（点数はコピーしません）。よろしいですか？")){copy.value="";return}
    const d=(await fs.doc("cups/"+copy.value+"/data/settings").get()).data()||{};
    delete d.order;delete d.draw;delete d.times;delete d.receipt;config=d;await window.APPDB.doc("settings/main").set(d);location.reload();
  };
  bar.append(copy);
  const view=el("a",{href:window.VIEW_URL,target:"_blank",textContent:"この大会の閲覧ページ"});bar.append(view);
  const dbb=el("button",{id:"dbbtn",type:"button",textContent:"データベース",onclick:()=>{if(typeof show!=="function")return;show("database");history.replaceState(null,"","#database")}});
  dbb.setAttribute("aria-selected",location.hash==="#database");
  const pair=el("span",{className:"cupbtns"});pair.append(dbb);bar.append(pair);
  /* パスワードの変更。確認と保存はFirebaseが行う */
  const box=el("form",{id:"pwbox",hidden:true,autocomplete:"off"});
  const who=el("select",{id:"pwwho"});who.append(el("option",{value:"admin",textContent:"管理用"}));
  if(CONFIG.scorerEmail)who.append(el("option",{value:"scorer",textContent:"得点入力用"}));
  const uname=el("input",{type:"text",autocomplete:"username",hidden:true,value:CONFIG.adminEmail});
  const field=(id,label,auto)=>{const i=el("input",{id,type:"password",autocomplete:auto,required:true});const l=el("label");l.append(el("span",{textContent:label}),i);return [l,i]};
  const [l1,cur]=field("pwcur","今のパスワード","current-password"),[l2,nw]=field("pwnew","新しいパスワード（6文字以上）","new-password"),[l3,nw2]=field("pwnew2","新しいパスワード（もう一度）","new-password");
  const note=el("div",{id:"pwnote"});note.setAttribute("role","status");
  const ok=el("button",{id:"pwok",textContent:"変更する"}),close=el("button",{id:"pwclose",type:"button",textContent:"閉じる"});
  const btns=el("div",{className:"cupbtns"});btns.append(ok,close);
  const whoL=el("label");whoL.append(el("span",{textContent:"変更するパスワード"}),who);
  box.append(el("b",{textContent:"パスワードの変更"}),uname,whoL,l1,l2,l3,btns,note);
  const reset=()=>{cur.value=nw.value=nw2.value="";note.textContent=""};
  who.onchange=()=>{reset();uname.value=who.value==="scorer"?CONFIG.scorerEmail:CONFIG.adminEmail};
  const pwb=el("button",{id:"pwbtn",type:"button",textContent:"パスワード変更",onclick:()=>{box.hidden=!box.hidden;reset()}});
  close.onclick=()=>{box.hidden=true;reset()};
  const pwError=x=>["auth/wrong-password","auth/invalid-credential","auth/invalid-login-credentials"].includes(x.code)?"今のパスワードが違います。":
    x.code==="auth/weak-password"||x.code==="auth/password-does-not-meet-requirements"?"新しいパスワードが短すぎるか、条件に合っていません。":
    x.code==="auth/too-many-requests"?"何度も間違えたため一時的に変更できません。しばらく待ってください。":
    x.code==="auth/network-request-failed"?"通信できませんでした。":"変更できませんでした。いったんログアウトして、もう一度お試しください。";
  box.onsubmit=async e=>{
    e.preventDefault();
    if(nw.value.length<6)return note.textContent="新しいパスワードは6文字以上にしてください。";
    if(nw.value!==nw2.value)return note.textContent="新しいパスワードが2つの欄で違います。";
    if(nw.value===cur.value)return note.textContent="今と違うパスワードにしてください。";
    ok.disabled=who.disabled=true;note.textContent="変更しています…";
    const scorer=who.value==="scorer";
    try{
      if(scorer){
        /* 管理者のログインはそのままにして、別の接続で得点入力用にログインして変える */
        const sub=(firebase.apps.find(a=>a.name==="pw")||firebase.initializeApp(CONFIG.firebase,"pw")).auth();
        await sub.setPersistence(firebase.auth.Auth.Persistence.NONE);
        await sub.signInWithEmailAndPassword(CONFIG.scorerEmail,cur.value);
        try{await sub.currentUser.updatePassword(nw.value)}finally{await sub.signOut()}
      }else{
        await auth.currentUser.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(CONFIG.adminEmail,cur.value));
        await auth.currentUser.updatePassword(nw.value);
      }
      reset();note.textContent=(scorer?"得点入力用":"管理用")+"のパスワードを変更しました。次のログインから新しいパスワードを使います。";
    }catch(x){note.textContent=pwError(x)}
    ok.disabled=who.disabled=false;
  };
  const renew=el("button",{id:"renew",textContent:"閲覧アドレスを作り直す",onclick:async()=>{
    if(!confirm("この大会の閲覧アドレスとQRコードを新しくします。配布済みのQRコードは使えなくなります。よろしいですか？"))return;
    const k=newKey();await linkDoc.set({[CUP]:k},{merge:true});
    if((await cupRef().get()).exists)await cupRef().set({key:k},{merge:true});
    location.reload();
  }});pair.append(renew,pwb);
  main.prepend(out,bar,box);
  await seedContacts(fs);password="";
  window.APPDB=makeDb();loadApp();
  const imp=el("details");
  imp.innerHTML='<summary>初期データを読み込む（予備）</summary><input type="file" accept=".json">';
  imp.querySelector("input").onchange=async e=>{
    const file=e.target.files[0];if(!file||!confirm("大会"+CUP+"のデータを上書きします。よろしいですか？"))return;
    try{
      const d=JSON.parse(await file.text());
      config=d.settings;
      await fs.doc("private/main").set(d.private);
      await window.APPDB.doc("settings/main").set(d.settings);
      await fs.doc("cups/"+CUP+"/data/results").set(d.results);
      location.reload();
    }catch(x){alert("読み込めませんでした。firestore.rules のUIDを確認してください。")}
  };
  main.append(imp);
});
