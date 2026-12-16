(()=>{
 const id='G-ZTT874ZVFW',key='jlt-stat-v1'
 if(!/^G-[A-Z0-9]+$/.test(id)||location.origin!=='https://japanlifetools.github.io')return
 const box=document.querySelector('#stats'), edit=document.querySelector('#prefs')
 let choice,active=false
 try{choice=localStorage.getItem(key)}catch{}
 function start(){
 if(active)return
 active=true
 window.dataLayer=window.dataLayer||[]
 function tag(){window.dataLayer.push(arguments)}
 tag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'})
 tag('js',new Date())
 tag('config',id,{page_location:location.origin+location.pathname,page_referrer:'',allow_google_signals:false,allow_ad_personalization_signals:false})
 const script=document.createElement('script')
 script.async=true;script.src='https://www.googletagmanager.com/gtag/js?id='+id
 document.head.append(script)
 }
 edit.hidden=false
 edit.onclick=()=>{box.hidden=false;box.scrollIntoView({block:'center'})}
 box.onclick=e=>{
 const answer=e.target.dataset.answer
 if(!['yes','no'].includes(answer))return
 try{localStorage.setItem(key,answer)}catch{}
 box.hidden=true
 if(answer==='yes')start()
 else if(active){window['ga-disable-'+id]=true;location.reload()}
 }
 if(choice==='yes')start()
 else if(choice!=='no')box.hidden=false
})()
