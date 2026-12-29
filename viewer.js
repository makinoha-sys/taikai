window.VIEWER=true;
(async()=>{
  const note=document.getElementById("closed");
  const say=t=>{note.textContent=t;note.hidden=false;document.querySelector("main").hidden=true};
  if(!/^[0-9]+$/.test(CUP||"")){say("大会要項のQRコードから開いてください。");return}
  startFirebase();
  let meta;
  try{meta=(await cupRef().get()).data()}catch(e){say("通信できませんでした。電波の良い場所で開き直してください。");return}
  if(!meta){say("この大会はまだ公開されていません。");return}
  if(!meta.key||KEY!==meta.key){say("このアドレスでは開けません。大会要項のQRコードから開いてください。");return}
  useKey(meta.key);
  const open=meta.openAt.toDate(),close=meta.closeAt.toDate();
  const jp=d=>d.toLocaleDateString("ja-JP",{timeZone:"Asia/Tokyo",month:"long",day:"numeric",weekday:"short"});
  const closed=()=>say(meta.name+"　閲覧できる期間は "+jp(open)+" から "+jp(new Date(close-1))+" までです。");
  /* 期間内かどうかはFirebaseが判定する */
  try{await firebase.firestore().doc("cups/"+CUP+"/data/settings").get()}catch(e){closed();return}
  document.querySelector("main").hidden=false;
  window.APPDB=makeDb();loadApp();
  const rest=close-Date.now();if(rest>0&&rest<2**31)setTimeout(()=>location.reload(),rest);
})();
