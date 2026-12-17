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
 if(!Array.isArray(row))throw Error('Invalid goals')
 result.months.goals=row.map(g=>{
 if(typeof g.name!=='string'||!g.name.trim()||g.name.length>48)throw Error('Invalid name')
 const {initial,target,amount,months}=cleanPlan({...result,initial:g.initial,target:g.target,amount:g.amount,months:g.months},true)
 return {name:g.name,initial,target,amount,months}
 })
 continue
 }
 if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(m))throw Error('Invalid month')
 const spent=row.spent,deposit=row.deposit??0
 if(![spent,deposit].every(x=>Number.isInteger(x)&&x>=0&&x<=999999999))throw Error('Invalid totals')
 result.months[m]={spent,deposit}
 if(Array.isArray(row.entries)&&row.entries.every(n=>Number.isSafeInteger(n)&&n>0)&&row.entries.reduce((a,b)=>a+b,0)===deposit)result.months[m].entries=row.entries.slice()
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
 let auth,user,db,ref,fs,au,revision=0,saving=false
 const info=i=>{note.textContent=words[i]}
 const busy=flag=>{zone.inert=flag;btn.disabled=flag;copy.disabled=flag;out.disabled=flag}
 function showGuest(){
 state=structuredClone(guest);window.saveMember=null;user=null;label.textContent=words[0];out.hidden=copy.hidden=true;btn.hidden=false
 a('localNote').hidden=false;zone.hidden=false;render(true);busy(false)
 if(API&&state.link&&!redirecting)sync()
 }
 if(!cfg?.projectId||location.protocol==='file:'){showGuest();info(3);btn.disabled=true;return}
 zone.hidden=true;busy(true);info(4)
 const stale=()=>{zone.hidden=true;copy.hidden=true;panel.open=true;info(6);a('reloadAccount').hidden=false;busy(false)}
 addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
 addEventListener('pagehide',()=>{if(user)zone.hidden=true})
 addEventListener('beforeunload',e=>{if(saving){e.preventDefault();e.returnValue=''}})
 try{
 const base='https://www.gstatic.com/firebasejs/13.5.1/'
 const [app,authLib,store]=await Promise.all(['app','auth','firestore'].map(x=>import(base+'firebase-'+x+'.js')))
 au=authLib;fs=store
 const client=app.initializeApp(cfg)
 auth=au.getAuth(client);db=fs.getFirestore(client)
 await auth.authStateReady()
 user=auth.currentUser
 out.onclick=async()=>{try{await au.signOut(auth);location.reload()}catch{info(6)}}
 btn.onclick=async()=>{
 busy(true)
 try{
 await au.setPersistence(auth,a('rememberAccount').checked?au.browserLocalPersistence:au.browserSessionPersistence)
 const provider=new au.GoogleAuthProvider()
 provider.setCustomParameters({prompt:'select_account'})
 await au.signInWithPopup(auth,provider);location.reload()
 }catch{info(6);busy(false)}
 }
 au.onAuthStateChanged(auth,u=>{if((u?.uid||null)!==(user?.uid||null)){zone.hidden=true;location.reload()}})
 if(!user){showGuest();note.textContent='';return}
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
 btn.hidden=true;out.hidden=false;a('rememberBox').hidden=true;a('localNote').hidden=true
 ref=fs.doc(db,'savings',user.uid)
 const snap=await fs.getDocFromServer(ref)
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
 if(saving)return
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
 render(true);zone.hidden=false;busy(false);info(revision?5:9)
 }catch{if(user)stale();else{showGuest();info(6);btn.disabled=true;a('reloadAccount').hidden=false}}
}
