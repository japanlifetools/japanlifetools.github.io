function cleanPlan(raw,nested=false){
 const result={}
 for(const k of ['initial','target','amount','limit','pay','save','review']){
 const max=['pay','save','review'].includes(k)?31:999999999
 if(!Number.isInteger(raw[k])||raw[k]<(k==='initial'?0:1)||raw[k]>max)throw Error('Invalid value')
 result[k]=raw[k]
 }
 if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(raw.time)||typeof raw.active!=='boolean'||!raw.months||typeof raw.months!=='object'||Array.isArray(raw.months))throw Error('Invalid plan')
 result.time=raw.time;result.active=raw.active;result.demo=false;result.months={}
 for(const [m,row] of Object.entries(raw.months)){
 if(m==='goals'&&!nested){
 if(!Array.isArray(row)||row.length>100)throw Error('Invalid goals')
 result.months.goals=row.map(g=>{
 if(typeof g.name!=='string'||!g.name.trim()||g.name.length>48)throw Error('Invalid name')
 const {initial,target,amount,months}=cleanPlan({...result,initial:g.initial,target:g.target,amount:g.amount,months:g.months},true)
 return {name:g.name,initial,target,amount,months}
 })
 continue
 }
 if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(m))throw Error('Invalid month')
 if(!row||typeof row!=='object'||Array.isArray(row))throw Error('Invalid row')
 const spent=row.spent,deposit=row.deposit??0
 if(![spent,deposit].every(x=>Number.isInteger(x)&&x>=0&&x<=999999999))throw Error('Invalid totals')
 result.months[m]={spent,deposit}
 if(row.entries!==undefined){if(Array.isArray(row.entries)&&row.entries.every(n=>Number.isSafeInteger(n)&&n>0)&&row.entries.reduce((a,b)=>a+b,0)===deposit)result.months[m].entries=row.entries.slice()
 else throw Error('Inconsistent deposits')}
 }
 if(typeof raw.snooze==='string'&&/^\d{4}-\d\d-\d\d$/.test(raw.snooze))result.snooze=raw.snooze
 return result
}
function nextRevision(remote,expected,plan){
 if((remote?.revision??0)!==expected)throw Error('Conflict')
 return {revision:expected+1,plan:cleanPlan(plan)}
}
async function connectAccount(){
 const a=id=>document.getElementById(id)
 const cfg=window.JL_FIREBASE,zone=a('workspace'),label=a('accountState'),note=a('accountNote'),btn=a('loginGoogle'),panel=a('accountPanel'),out=a('logoutGoogle'),copy=a('copyGuest')
 const words=JSON.parse(panel.dataset.words)
 const guest=structuredClone(state)
 const idle=600000,absolute=43200000,sessionKey='jl7-session'
 let last=0,start=0,ended=false,masked=false
 const curtain=a('curtain')
 function cover(hide){
 masked=hide;zone.hidden=hide;curtain.textContent=hide?curtain.dataset.show:curtain.dataset.hide
 }
 curtain.onclick=()=>{if(!ended&&(!user||check()))cover(!masked)}
 a('reloadAccount').onclick=()=>location.reload()
 async function end(){
 if(ended)return
 ended=true;zone.hidden=true;curtain.hidden=true;panel.open=true;label.textContent=words[1];a('portrait').replaceChildren()
 try{sessionStorage.removeItem(sessionKey)}catch{}
 try{await au.signOut(auth);location.reload()}catch{info(6);a('reloadAccount').hidden=false}
 }
 function check(){
 if(ended)return false
 const now=Date.now()
 if(now<last||now-last>=idle||now-start>=absolute){end();return false}
 return true
 }
 function touch(e){
 if(!e.isTrusted||!check()||masked||document.hidden)return
 last=Date.now()
 try{sessionStorage.setItem(sessionKey,JSON.stringify([user.uid,start,last]))}catch{end()}
 }

 let auth,user,db,ref,fs,au,revision=0,saving=false
 const info=i=>{note.textContent=words[i]}
 const busy=flag=>{zone.inert=flag;btn.disabled=flag;copy.disabled=flag;out.disabled=flag}
 function showGuest(){
 curtain.hidden=false;state=structuredClone(guest);window.saveMember=null;user=null;label.textContent=words[0];out.hidden=copy.hidden=true;btn.hidden=false
 a('localNote').hidden=false;zone.hidden=false;render(true);busy(false)
 if(API&&state.link&&!redirecting)sync()
 }
 if(!cfg?.projectId||location.protocol==='file:'){showGuest();info(3);btn.disabled=true;return}
 zone.hidden=true;busy(true);info(4)
 const stale=()=>{curtain.hidden=true;zone.hidden=true;copy.hidden=true;panel.open=true;info(6);a('reloadAccount').hidden=false;busy(false)}
 addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
 addEventListener('pagehide',()=>{if(user)zone.hidden=true})
 addEventListener('beforeunload',e=>{if(saving){e.preventDefault();e.returnValue=''}})
 try{
 const base='https://www.gstatic.com/firebasejs/13.5.1/'
 const [app,authLib,store]=await Promise.all(['app','auth','firestore'].map(x=>import(base+'firebase-'+x+'.js')))
 au=authLib;fs=store
 const client=app.initializeApp(cfg)
 if(window.JL_APP_CHECK_SITE_KEY){
 const ac=await import(base+'firebase-app-check.js')
 ac.initializeAppCheck(client,{provider:new ac.ReCaptchaEnterpriseProvider(window.JL_APP_CHECK_SITE_KEY),isTokenAutoRefreshEnabled:true})
 }
 auth=au.getAuth(client);db=fs.getFirestore(client)
 await auth.authStateReady()
 user=auth.currentUser
 out.onclick=end
 btn.onclick=async()=>{
 busy(true)
 try{
 await au.setPersistence(auth,au.browserSessionPersistence)
 const provider=new au.GoogleAuthProvider()
 provider.setCustomParameters({prompt:'select_account'})
 const cred=await au.signInWithPopup(auth,provider)
 const now=Date.now()
 try{sessionStorage.setItem(sessionKey,JSON.stringify([cred.user.uid,now,now]))}catch{await end();return}
 location.reload()
 }catch{info(6);busy(false)}
 }
 au.onAuthStateChanged(auth,u=>{if(user&&u?.uid!==user.uid){zone.hidden=true;curtain.hidden=true;if(!ended)location.reload()}})
 if(!user){showGuest();note.textContent='';return}
 let saved
 try{saved=JSON.parse(sessionStorage.getItem(sessionKey))}catch{}
 if(!Array.isArray(saved)||saved[0]!==user.uid||!Number.isSafeInteger(saved[1])||!Number.isSafeInteger(saved[2])||saved[1]>saved[2]||!user.emailVerified){await end();return}
 start=saved[1];last=saved[2]
 if(!check())return
 setInterval(check,5000)
 for(const type of ['pointerdown','keydown','wheel','touchstart'])addEventListener(type,touch,{capture:true,passive:true})
 addEventListener('visibilitychange',()=>{if(!check())return;if(document.hidden)cover(true)})
 addEventListener('focus',check)
 label.textContent=user.displayName||user.email||words[1]
 const avatar=a('portrait')
 avatar.textContent=Array.from(label.textContent.trim())[0]?.toUpperCase()||'•'
 try{
 const url=new URL(user.photoURL)
 if(url.protocol==='https:'&&/^lh[0-9]+\.googleusercontent\.com$/.test(url.hostname)){
 const photo=document.createElement('img');photo.alt='';photo.referrerPolicy='no-referrer'
 photo.onload=()=>{if(auth.currentUser?.uid===user?.uid)avatar.replaceChildren(photo)}
 photo.src=url.href
 }
 }catch{}
 btn.hidden=true;out.hidden=false;a('localNote').hidden=true
 ref=fs.doc(db,'savings',user.uid)
 const snap=await fs.getDocFromServer(ref)
 if(!check()||auth.currentUser?.uid!==user.uid)return
 if(snap.exists()){
 revision=snap.data().revision
 state=cleanPlan(snap.data().plan)
 }else{
 state={initial:0,target:1000000,amount:50000,limit:130000,pay:25,save:26,review:15,time:'09:00',active:false,demo:false,months:{}}
 copy.hidden=guest.demo!==false
 a('plan').open=true
 }
 function status(i){a('status').textContent=words[i];info(i)}
 window.saveMember=async()=>{
 if(saving||!check()||auth.currentUser?.uid!==user.uid)return
 saving=true;busy(true);status(4)
 try{
 const value=cleanPlan(state)
 await fs.runTransaction(db,async tx=>{
 const current=await tx.get(ref)
 tx.set(ref,nextRevision(current.data(),revision,value))
 })
 revision++;copy.hidden=true;status(5)
 }catch{stale();a('status').textContent=''}
 finally{saving=false;busy(false)}
 }
 copy.onclick=()=>{if(!revision&&confirm(words[8])){state=cleanPlan(guest);render(true);window.saveMember()}}
 render(true);curtain.hidden=false;cover(masked||!!document.hidden);busy(false);info(revision?5:9)
 }catch{if(user)stale();else{showGuest();info(6);btn.disabled=true;a('reloadAccount').hidden=false}}
}
