function commuteTotal(values, rail, option){
 const [a,b,c,d,e,f,g]=values
 const regular=rail?a*2*b:Math.round(a/b*c+d+e+f/12+g)
 const compare=rail&&option.ticket!=='single'
 const pass=compare&&(option.ticket==='pass'||c<regular)
 const gross=pass?c:regular
 const covered=Math.min(gross,option.support==='none'?0:option.amount)
 const net=gross-covered
 return {regular,compare,pass,gross,covered,net,budget:option.support==='salary'?gross:net}
}
function installCommute(i,t,form,fields,untouched,card,info,go,update){
 const rail=i===6||i===7
 const locale=document.documentElement.lang
 const id=locale==='id'
 const labels={
 id:'Tiket yang kamu pakai|Tiket biasa per perjalanan|Tiket langganan bulanan|Bandingkan • pilih termurah|Tunjangan transportasi dari perusahaan|Tidak ada|Ada • di luar gaji bersih|Ada • termasuk dalam gaji|Jumlah tunjangan per bulan|Biaya sebelum tunjangan|Ditanggung perusahaan|Biaya sendiri per bulan|Biaya yang masuk ke anggaran|Harga tiket sekali jalan|Jumlah hari pulang-pergi per bulan|Harga tiket langganan 1 bulan|Selisih|Pakai di Biaya hidup',
 en:'Ticket type|Pay per trip|Monthly pass|Use the cheaper option|Employer travel benefit|None|Excluded from take-home pay|Included in take-home pay|Monthly benefit|Before benefit|Covered by employer|Out of pocket per month|Budget expense|One-way fare|Round-trip days per month|One-month pass price|Difference|Use in budget',
 vi:'Loại vé|Vé lẻ|Vé tháng|Chọn giá thấp hơn|Trợ cấp đi lại|Không|Ngoài lương thực nhận|Đã gồm trong lương|Trợ cấp tháng|Trước trợ cấp|Công ty trả|Tự trả mỗi tháng|Chi phí trong ngân sách|Giá một chiều|Số ngày khứ hồi mỗi tháng|Giá vé tháng|Chênh lệch|Dùng cho sinh hoạt',
 fil:'Uri ng tiket|Bawat biyahe|Buwanang pass|Gamitin ang mas mura|Tulong ng kumpanya|Wala|Hiwalay sa sahod|Kasama sa sahod|Tulong bawat buwan|Bago ang tulong|Sagot ng kumpanya|Sariling gastos bawat buwan|Gastos sa badyet|Pamasahe isang daan|Araw ng balikan sa isang buwan|Presyo ng buwanang pass|Pagkakaiba|Gamitin sa badyet',
 zh:'车票类型|按次付费|月票|选择较低费用|公司交通补贴|无|未计入实发工资|已计入实发工资|每月补贴|补贴前|公司承担|每月自付|计入预算|单程票价|每月往返天数|月票价格|差额|计入生活费',
 'pt-BR':'Tipo de passagem|Por viagem|Passe mensal|Usar a opção mais barata|Auxílio da empresa|Nenhum|Fora do salário líquido|Incluído no salário líquido|Auxílio mensal|Antes do auxílio|Pago pela empresa|Custo próprio mensal|Despesa no orçamento|Tarifa de ida|Dias de ida e volta por mês|Preço do passe mensal|Diferença|Usar no orçamento',
 ja:'乗車券|都度払い|定期券|安い方を使う|通勤手当|なし|手取りに含まない|手取りに含む|月額手当|手当適用前|会社負担|月の自己負担|家計への計上額|片道運賃|月の往復日数|定期券の月額|差額|生活費に反映',
 ne:'टिकट|प्रति यात्रा|मासिक पास|सस्तो छान्नुहोस्|यातायात भत्ता|छैन|तलब बाहिर|तलबमा समावेश|मासिक भत्ता|भत्ता अघि|कम्पनीको भाग|मासिक आफ्नै खर्च|बजेट खर्च|एकतर्फी भाडा|मासिक आवतजावत दिन|मासिक पास मूल्य|फरक|बजेटमा राख्नुहोस्',
 my:'လက်မှတ်|တစ်ခေါက်ချင်း|လစဉ်လက်မှတ်|စျေးသက်သာရာရွေးမည်|ကုမ္ပဏီခရီးစရိတ်|မရှိ|လစာပြင်ပ|လစာတွင်ပါသည်|လစဉ်ထောက်ပံ့ငွေ|မနုတ်မီ|ကုမ္ပဏီမှပေးငွေ|လစဉ်ကိုယ်တိုင်ပေးငွေ|ဘတ်ဂျက်စရိတ်|တစ်ကြောင်းခ|တစ်လအသွားအပြန်ရက်|လစဉ်လက်မှတ်စျေး|ကွာခြားချက်|ဘတ်ဂျက်ထဲထည့်ရန်'
 }
 const L=(labels[locale]||labels.en).split('|')
 const make=(tag,text='')=>{const x=document.createElement(tag);x.textContent=text;return x}
 const grid=form.querySelector('.fields')
 form.classList.add('commute')
 const ticketKeys=['single','pass','auto'],supportKeys=['none','outside','salary']
 function choice(at,keys){
  const label=make('label',L[at]),pick=make('select')
  keys.forEach((v,j)=>pick.add(new Option(L[at+j+1],v)))
  label.append(pick);grid.append(label)
  return pick
 }
 let ticket
 if(rail){
  form.closest('article').querySelector('p').textContent=id?'Hitung satu rute untuk satu bulan. Gunakan tarif yang sama untuk berangkat dan pulang.':L[13]+' × 2 × '+L[14]
  fields.forEach((x,j)=>{x.parentElement.firstChild.textContent=L[13+j]+(j===1?'':' (¥)');x.max=j===1?31:999999999;x.inputMode='numeric'})
  fields[2].min=1;fields[2].defaultValue='';fields[2].value='';fields[2].placeholder='20000'
  ticket=choice(0,ticketKeys)
  grid.append(fields[2].parentElement)
  if(id){
   fields[0].defaultValue=570;fields[1].defaultValue=21
   fields[0].parentElement.append(make('small','Satu arah saja. Jika transit, jumlahkan tarif semua bagian perjalanan satu arah.'))
   fields[1].parentElement.append(make('small','Hitung hari perjalanan, bukan jumlah naik kendaraan. Berangkat dan pulang dihitung 1 hari.'))
   fields[2].parentElement.append(make('small','Masukkan harga untuk rute yang sama. Untuk langganan 3 atau 6 bulan, bagi total dengan jumlah bulan dan bulatkan ke yen.'))
  }
 }
 const support=choice(4,supportKeys)
 const amount=make('input'),amountLabel=make('label',L[8]+' (¥)')
 Object.assign(amount,{type:'number',min:'0',step:'1',max:'999999999',required:true,inputMode:'numeric',placeholder:'10000'})
 amountLabel.append(amount);grid.append(amountLabel)
 if(id){
  support.parentElement.append(make('small','Periksa slip gaji. Jika tunjangan sudah masuk angka gaji di Biaya hidup, pilih “termasuk dalam gaji”. Jika belum tahu, pilih “Tidak ada” dulu.'))
  amountLabel.append(make('small','Isi penggantian untuk rute ini saja. Jika dibayar per hari, kalikan nominal harian dengan jumlah hari yang diganti.'))
  const guide=make('details')
  guide.className='travelHelp'
  guide.append(make('summary','Cara menghitung dan contoh'))
  const examples=rail?['Tiket biasa dihitung setiap kali naik. Contoh, ¥570 × 2 arah × 21 hari = ¥23.940.','Tiket langganan berlaku untuk rute tertentu. Jika harganya ¥20.000, selisihnya ¥3.940. Pilih “Bandingkan” jika belum membeli tiket.']:['Biaya bensin = jarak bulanan ÷ kilometer per liter × harga per liter.','Tambahkan parkir, asuransi dan cicilan bulanan. Biaya tahunan seperti pajak dan servis dibagi 12. Isi 0 untuk biaya yang tidak ada.']
  examples.push('Contoh biaya ¥20.000 dengan tunjangan ¥12.000. Kamu menanggung ¥8.000.','Jika gaji bersih sudah mencakup tunjangan, anggaran mencatat biaya penuh ¥20.000 agar tunjangan tidak dihitung dua kali. Jika belum, anggaran mencatat ¥8.000.','Tombol di hasil mengganti angka Transportasi di Biaya hidup. Untuk beberapa rute, jumlahkan sendiri sebelum mengisi anggaran.')
  examples.forEach(x=>guide.append(make('p',x)))
  grid.after(guide)
 }
 const read=()=>({ticket:ticket?.value||'single',support:support.value,amount:amount.disabled?0:amount.valueAsNumber})
 function visible(x,show){x.disabled=!show;x.parentElement.hidden=!show}
 function sync(){
  if(rail){visible(fields[2],ticket.value!=='single');untouched.delete(fields[2])}
  visible(amount,support.value!=='none')
 }
 function restore(r){
  if(rail)ticket.value=ticketKeys.includes(r.trip?.ticket)?r.trip.ticket:r.values[2]>0?'auto':'single'
  support.value=supportKeys.includes(r.trip?.support)?r.trip.support:'none'
  amount.value=support.value==='none'?'':r.trip.amount
  if(rail&&ticket.value==='single')fields[2].value=''
  sync()
 }
 function describe(o){
  return [rail?L[1+ticketKeys.indexOf(o.ticket)]:'',L[4]+' · '+L[5+supportKeys.indexOf(o.support)],yen(o.amount)].filter(Boolean).join(' · ')
 }
 function result(v){
  const opt=read(),r=commuteTotal(v,rail,opt)
  function line(key,val){
   const row=make('span');row.className='costRow'
   row.append(make('span',key),make('b',val));info.append(row)
  }
  if(rail){
   line(yen(v[0])+' × 2 × '+v[1]+(id?' hari':''),yen(r.regular))
   if(r.compare){
    line(L[2],yen(v[2]))
    const delta=r.regular-v[2]
    if(id){
     line(delta===0?'Kedua pilihan sama':delta>0?'Langganan lebih murah':'Tiket biasa lebih murah',yen(Math.abs(delta)))
     if(v[0]>0){
      const min=Math.floor(v[2]/(2*v[0]))+1
      info.append(make('p',min>31?'Dalam 31 hari, langganan belum lebih murah.':'Langganan mulai lebih murah pada '+min+' hari pulang-pergi.'))
     }
    }else line(L[16],yen(Math.abs(delta)))
   }
  }else if(id){
   line('Bensin • '+v[0]+' km ÷ '+v[1]+' × '+yen(v[2]),yen(v[0]/v[1]*v[2]))
   ;['Parkir','Asuransi','Biaya tahunan ÷ 12','Cicilan'].forEach((k,j)=>line(k,yen(v[j+3]/(j===2?12:1))))
  }
  line(L[9],yen(r.gross))
  line(L[10],yen(r.covered))
  if(id&&opt.amount>r.gross)info.append(make('p','Penggantian dibatasi sebesar biaya perjalanan. Selisih tidak dihitung sebagai pendapatan.'))
  if(opt.support==='salary')info.append(make('p',id?'Gaji sudah mencakup tunjangan. Gunakan biaya penuh di anggaran agar tunjangan tidak dihitung dua kali.':L[7]))
  line(L[12],yen(r.budget))
  if(r.budget<=999999999999){
   go.hidden=false;go.textContent=L[17]+' · '+yen(r.budget)+' →'
   go.onclick=()=>{
    const dest=panels.children[3],x=dest.querySelectorAll('form input')[4]
    x.value=r.budget;x.dispatchEvent(new Event('input',{bubbles:true}))
    const note=dest.querySelector('.notice');note.textContent=t.tab+' → '+yen(r.budget);note.hidden=false
    switchPanel(3);nav.scrollIntoView()
   }
  }
  return [L[11],yen(r.net),rail?L[r.pass?2:1]:t.tab]
 }
 sync()
 return {sync,read,result,restore,describe}
}
