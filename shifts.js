const jlSchedule=(()=>{
 const lex={
 id:'Jadwal shift|Isi beberapa tanggal|Pilih tanggal, lalu simpan. Shift dan jamnya akan diperbarui.|Batal|Simpan shift|Hari kerja|Libur & cuti|Belum diisi|Hitung transportasi|Gunakan kalender|Isi manual|Rincian biaya|Perkiraan 12 bulan|Bulan|Kereta + bus|Harga total langganan|Hari perjalanan|Bandingkan biaya|Data kalender tidak tersedia|Ubah jadwal',
 en:'Shift calendar|Select dates|Pick dates, then save. Only shifts change.|Cancel|Save shifts|Workdays|Off & leave|Unassigned|Travel costs|Use calendar|Manual|Details|12-month estimate|Month|Train + bus|Total pass price|Travel days|Compare costs|Calendar unavailable|Edit calendar',
 vi:'Lịch làm việc|Chọn ngày|Chọn ngày rồi lưu ca.|Hủy|Lưu ca|Ngày làm|Nghỉ và phép|Chưa chọn|Chi phí đi lại|Dùng lịch|Nhập tay|Chi tiết|Ước tính 12 tháng|Tháng|Tàu + xe buýt|Tổng giá vé tháng|Ngày đi lại|So sánh|Không có lịch|Sửa lịch',
 zh:'排班|多选日期|选择日期并保存班次|取消|保存班次|工作日|休假|未安排|交通费|使用日历|手动|明细|预计全年|月|电车 + 公交|定期票总价|通勤天数|比较|日历不可用|编辑日历',
 ja:'シフト表|複数日選択|日付を選んで勤務を保存|キャンセル|勤務を保存|出勤|休日・休暇|未設定|交通費|カレンダーから|手入力|内訳|年間概算|月|電車 + バス|定期券総額|通勤日数|比較|利用不可|予定編集',
 fil:'Iskedyul|Pumili ng mga araw|Piliin ang mga araw at i-save.|Kanselahin|I-save|Pasok|Pahinga at bakasyon|Walang iskedyul|Gastos sa biyahe|Gamitin ang kalendaryo|Manwal|Detalye|Tantiya sa 12 buwan|Buwan|Tren + bus|Kabuuang presyo|Araw ng biyahe|Ihambing|Walang kalendaryo|I-edit',
 'pt-BR':'Escala|Selecionar dias|Selecione as datas e salve o turno.|Cancelar|Salvar turno|Trabalho|Folgas e férias|Sem turno|Transporte|Usar calendário|Manual|Detalhes|Estimativa anual|Mês|Trem + ônibus|Preço total do passe|Dias de viagem|Comparar|Calendário indisponível|Editar escala',
 ne:'तालिका|मिति छान्नुहोस्|मिति छानेर सुरक्षित गर्नुहोस्|रद्द|सुरक्षित|काम|बिदा|खाली|यातायात|पात्रो प्रयोग|आफैं|विवरण|वार्षिक अनुमान|महिना|रेल + बस|पास मूल्य|यात्रा दिन|तुलना|उपलब्ध छैन|सम्पादन',
 my:'အလုပ်ချိန်|ရက်ရွေးပါ|ရက်ရွေးပြီး သိမ်းပါ|ပယ်ဖျက်|သိမ်းပါ|အလုပ်ရက်|နားရက်|မသတ်မှတ်|ခရီးစရိတ်|ပြက္ခဒိန်သုံး|ကိုယ်တိုင်|အသေးစိတ်|နှစ်စဉ်ခန့်မှန်း|လ|ရထား + ဘတ်စ်|စုစုပေါင်း|ခရီးရက်|နှိုင်းယှဉ်|မရပါ|ပြင်ရန်'
 }
 const lang=document.documentElement.lang,L=(lex[lang]||lex.en).split('|')
 const valid=s=>/^(19\d\d|20\d\d|2100)-(0[1-9]|1[0-2])$/.test(s)
 const wanted=new URLSearchParams(location.search).get('schedule')
 const month=valid(wanted)?wanted:new Date(Date.now()+32400000).toISOString().slice(0,7)
 function count(rows,m){
  const [y,n]=m.split('-').map(Number),total=new Date(y,n,0).getDate()
  let work=0,off=0,post=0
  for(let d=1;d<=total;d++){
   const v=rows[m+'-'+String(d).padStart(2,'0')]?.shift
   if([1,2,3,4,8].includes(v))work++
   if(v===5)post++
   if(v===6||v===7)off++
  }
  return {work,off,post,empty:total-work-off-post}
 }
 const calendar=lang==='id'?'kalender.html':'kalender-'+lang+'.html'
 return {L,lang,count,month,valid,calendar,requested:valid(wanted)}
})()
