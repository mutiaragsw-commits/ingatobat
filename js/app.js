/* ===== Utilitas ===== */
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
const BASE=new Date(2026,11,12);
const WD=['Min','Sen','Sel','Rab','Kam','Jum','Sab'];
const MONTHS=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
function dayDate(d){const x=new Date(BASE);x.setDate(x.getDate()+d);return x;}
const dayShort=d=>{const x=dayDate(d);return WD[x.getDay()]+' '+x.getDate();};
const dayLong=d=>{const x=dayDate(d);return ['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'][x.getDay()]+', '+x.getDate()+' '+MONTHS[x.getMonth()]+' '+x.getFullYear();};
const todClass=m=>m<660?'pagi':m<900?'siang':m<1080?'sore':'malam';
const todLabel=m=>({pagi:'Pagi',siang:'Siang',sore:'Sore',malam:'Malam'})[todClass(m)];
const IC={
  check:'<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  x:'<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
  minus:'<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M6 12h12" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
  clock:'<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M12 7.5V12l3 2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  bell:'<svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="M6 17h12l-1.5-2.2V10.5a4.5 4.5 0 0 0-9 0v4.3L6 17zM10 19.5a2 2 0 0 0 4 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
};
function toast(msg){
  const t=document.createElement('div');t.className='toast';t.textContent=msg;
  document.getElementById('toasts').appendChild(t);setTimeout(()=>t.remove(),4200);
}

/* ===== Data dummy ===== */
const CHAR={T:['taken',''],L:['late',''],M:['missed','Tidak ada respons'],K:['skipped','Obat habis'],E:['skipped','Efek samping'],F:['skipped','Lupa']};
function seedLog(pattern){
  const log=[];
  pattern.split(' ').forEach((pair,i)=>{
    ['pagi','malam'].forEach((sid,k)=>{const [status,reason]=CHAR[pair[k]];log.push({day:i-6,slotId:sid,status,reason});});
  });
  return log;
}
function makeState(){
  return {
    role:'pasien',tabP:'hari',tabA:'pantau',now:415,modal:null,seq:1,
    followUps:[],
    patients:[
      {id:'PSN-001',name:'Bu Sari',age:58,cond:'Hipertensi dan DM tipe 2',live:true,requested:false,inbox:[],
        slots:[
          {id:'pagi',label:'Pagi',time:420,snooze:null,startDay:0,custom:false,items:[{drug:'Amlodipin 5 mg',rule:'1 tablet, sekali sehari'},{drug:'Metformin 500 mg',rule:'1 tablet, sesudah sarapan'}]},
          {id:'malam',label:'Malam',time:1140,snooze:null,startDay:0,custom:false,items:[{drug:'Metformin 500 mg',rule:'1 tablet, sesudah makan malam'}]}
        ],log:seedLog('TT TL TM MM TT TM')},
      {id:'PSN-002',name:'Pak Budi',age:64,cond:'Hipertensi',live:false,requested:false,inbox:[],
        slots:[{id:'pagi',label:'Pagi',time:420,items:[{drug:'Amlodipin 5 mg',rule:''}]},{id:'malam',label:'Malam',time:1140,items:[{drug:'Simvastatin 10 mg',rule:''}]}],
        log:seedLog('MT TM TM MM ET MK')},
      {id:'PSN-003',name:'Bu Ani',age:52,cond:'DM tipe 2',live:false,requested:false,inbox:[],
        slots:[{id:'pagi',label:'Pagi',time:420,items:[{drug:'Metformin 500 mg',rule:''}]},{id:'malam',label:'Malam',time:1140,items:[{drug:'Metformin 500 mg',rule:''}]}],
        log:seedLog('TT TT TM TT TT TT')},
      {id:'PSN-004',name:'Pak Dedi',age:70,cond:'Hipertensi',live:false,requested:false,inbox:[],
        slots:[{id:'pagi',label:'Pagi',time:420,items:[{drug:'Bisoprolol 5 mg',rule:''}]},{id:'malam',label:'Malam',time:1140,items:[{drug:'Simvastatin 10 mg',rule:''}]}],
        log:seedLog('TT TM TL MT TT ML')}
    ]
  };
}
let state=makeState();
const live=()=>state.patients[0];

const DRUGINFO={
  amlodipin:{use:'Membantu mengendalikan tekanan darah tinggi.',how:'Diminum sekali sehari, usahakan pada jam yang sama setiap hari.',care:'Beri tahu apoteker bila kaki bengkak atau pusing terasa mengganggu.'},
  metformin:{use:'Membantu mengendalikan kadar gula darah pada diabetes tipe 2.',how:'Diminum bersama atau sesudah makan agar lambung lebih nyaman.',care:'Beri tahu apoteker bila mual, muntah, atau diare tidak mereda.'},
  simvastatin:{use:'Membantu menurunkan kolesterol.',how:'Umumnya diminum malam hari, sesuai petunjuk apoteker.',care:'Beri tahu apoteker bila otot terasa nyeri atau lemas.'},
  atorvastatin:{use:'Membantu menurunkan kolesterol.',how:'Diminum pada jam yang sama setiap hari, sesuai petunjuk apoteker.',care:'Beri tahu apoteker bila otot terasa nyeri atau lemas.'}
};
function drugInfo(name){
  const k=Object.keys(DRUGINFO).find(x=>name.toLowerCase().includes(x));
  return k?DRUGINFO[k]:{use:'Informasi obat ini belum tersedia di prototipe.',how:'Ikuti aturan pakai pada etiket.',care:'Tanyakan kepada apoteker bila ada yang kurang jelas.'};
}

/* ===== Logika pemantauan ===== */
const entryFor=(p,day,sid)=>p.log.find(e=>e.day===day&&e.slotId===sid);
const isTaken=e=>e.status==='taken'||e.status==='late';
const windowLog=p=>p.log.filter(e=>e.day>=-6&&e.day<=0);
function adherence(p){
  const w=windowLog(p);if(!w.length)return null;
  return Math.round(w.filter(isTaken).length/w.length*100);
}
function ordered(p){
  const t=id=>{const s=p.slots.find(x=>x.id===id);return s?s.time:0;};
  return p.log.filter(e=>e.day<=0).sort((a,b)=>a.day-b.day||t(a.slotId)-t(b.slotId));
}
function trailing(p){
  let n=0;const o=ordered(p);
  for(let i=o.length-1;i>=0;i--){if(isTaken(o[i]))break;n++;}
  return n;
}
function flags(p){
  const f=[],tr=trailing(p),w=windowLog(p);
  if(tr>=2)f.push({k:'bad',t:tr+' dosis terlewat berturut-turut'});
  if(w.some(e=>e.reason==='Efek samping'))f.push({k:'bad',t:'Melaporkan efek samping'});
  if(w.some(e=>e.reason==='Obat habis'))f.push({k:'mid',t:'Obat habis, perlu pengisian ulang'});
  if(p.requested)f.push({k:'info',t:'Meminta konseling'});
  return f;
}
function category(a){return a===null?{c:'info',t:'Belum ada data',b:''}:a>=80?{c:'ok',t:'Patuh',b:''}:a>=50?{c:'mid',t:'Perlu perhatian',b:'amber'}:{c:'bad',t:'Berisiko',b:'coral'};}
const activeFu=p=>state.followUps.filter(f=>f.pid===p.id&&!f.stale);
function needsAction(p){const a=adherence(p);return ((a!==null&&a<80)||flags(p).length>0)&&activeFu(p).length===0;}

/* ===== Waktu simulasi dan pengingat ===== */
function addEntry(p,day,sid,status,reason){
  p.log.push({day,slotId:sid,status,reason:reason||'',at:state.now});
  if(!(status==='taken'||status==='late'))state.followUps.filter(f=>f.pid===p.id).forEach(f=>f.stale=true);
}
function processTime(){
  const p=live();
  p.slots.forEach(s=>{
    if(s.startDay>0||entryFor(p,0,s.id))return;
    if(state.now>=s.time+120)addEntry(p,0,s.id,'missed','Tidak ada respons');
  });
  if(state.modal)return;
  const due=[...p.slots].sort((a,b)=>a.time-b.time).find(s=>s.startDay===0&&!entryFor(p,0,s.id)&&state.now>=(s.snooze!==null?s.snooze:s.time));
  if(due)state.modal={type:'reminder',slotId:due.id};
}
function setNow(m){
  if(m<state.now){toast('Jam simulasi hanya bisa maju. Pilih "Ulang demo" untuk mengulang dari awal.');return;}
  state.now=m;processTime();render();
}

/* ===== Tampilan ===== */
function slotStatus(p,s){
  const e=entryFor(p,0,s.id);
  if(s.startDay>0)return {cls:'pending',t:'Mulai besok',ic:IC.clock};
  if(e){
    if(e.status==='taken')return {cls:'taken',t:'Sudah minum, '+fmt(e.at),ic:IC.check};
    if(e.status==='late')return {cls:'late',t:'Diminum terlambat, '+fmt(e.at),ic:IC.clock};
    if(e.status==='missed')return {cls:'missed',t:'Terlewat, tidak ada respons',ic:IC.x};
    return {cls:'skipped',t:'Dilewati: '+e.reason,ic:IC.minus};
  }
  if(s.snooze!==null&&state.now<s.snooze)return {cls:'snooze',t:'Ditunda sampai '+fmt(s.snooze),ic:IC.clock};
  if(state.now>=s.time)return {cls:'due',t:'Waktunya minum obat',ic:IC.clock};
  return {cls:'pending',t:'Pengingat pukul '+fmt(s.time),ic:IC.clock};
}
function cell(p,d,s){
  const e=entryFor(p,d,s.id);
  let cls='st-none',ic='',txt='Belum ada data';
  if(e){
    cls='st-'+e.status;
    ic={taken:IC.check,late:IC.clock,missed:IC.x,skipped:IC.minus}[e.status];
    txt={taken:'Sudah minum',late:'Diminum terlambat',missed:'Terlewat',skipped:'Dilewati: '+e.reason}[e.status];
  }else if(d===0&&p.live&&s.startDay===0){cls='st-pending';txt='Belum tercatat';}
  const label=dayShort(d)+', '+s.label+': '+txt;
  return '<span class="cell '+cls+'" role="img" aria-label="'+esc(label)+'" title="'+esc(label)+'">'+ic+'</span>';
}
function pillbox(p){
  const days=[-6,-5,-4,-3,-2,-1,0];
  const head='<span></span>'+days.map(d=>'<span class="ph">'+dayShort(d)+'</span>').join('');
  const rows=[...p.slots].sort((a,b)=>a.time-b.time).map(s=>'<span class="rl">'+esc(s.label)+'</span>'+days.map(d=>cell(p,d,s)).join('')).join('');
  return '<div class="pillbox" role="group" aria-label="Riwayat minum obat 7 hari">'+head+rows+'</div>';
}
const legend='<div class="legend"><span><i style="background:var(--pine)"></i>Sudah minum</span><span><i style="background:var(--amber-soft)"></i>Terlambat</span><span><i style="background:var(--coral-soft)"></i>Terlewat</span><span><i style="background:var(--indigo-soft)"></i>Dilewati</span><span><i style="border-style:dashed"></i>Belum tercatat</span></div>';

function demoClock(){
  return '<div class="clock"><div><span class="lbl">Kontrol demo, jam simulasi</span><strong>'+fmt(state.now)+'</strong></div><div class="clock-btns">'
   +'<button class="btn small" data-act="plus">+15 mnt</button>'
   +'<button class="btn small" data-act="goto" data-m="420">07:00</button>'
   +'<button class="btn small" data-act="goto" data-m="1140">19:00</button>'
   +'<button class="btn small" data-act="goto" data-m="1290">21:30</button>'
   +'<button class="btn small ghost" data-act="reset">Ulang demo</button></div></div>';
}
function tabs(list,cur,act){
  return '<div class="tabs" role="tablist">'+list.map(([id,l])=>'<button role="tab" aria-selected="'+(cur===id)+'" data-act="'+act+'" data-id="'+id+'">'+l+'</button>').join('')+'</div>';
}

function pHari(p){
  const slots=[...p.slots].sort((a,b)=>a.time-b.time);
  const active=slots.filter(s=>s.startDay===0);
  const done=active.filter(s=>entryFor(p,0,s.id)).length;
  const greet=state.now<660?'Selamat pagi':state.now<900?'Selamat siang':state.now<1080?'Selamat sore':'Selamat malam';
  let h='<h1>'+greet+', '+esc(p.name)+'</h1><p class="sub">'+dayLong(0)+'</p>';
  h+='<div class="card" style="margin-bottom:14px"><p><b>'+done+' dari '+active.length+'</b> dosis hari ini sudah tercatat</p><div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="'+active.length+'" aria-valuenow="'+done+'"><i style="width:'+(active.length?done/active.length*100:0)+'%"></i></div></div>';
  slots.forEach(s=>{
    const st=slotStatus(p,s),e=entryFor(p,0,s.id);
    const can=!e&&s.startDay===0&&state.now>=s.time-60;
    h+='<article class="card slot '+st.cls+'"><div class="slot-time"><span class="tod tod-'+todClass(s.time)+'">'+esc(s.label)+'</span><b>'+fmt(s.time)+'</b></div><div>'
      +'<ul>'+s.items.map(i=>'<li>'+esc(i.drug)+' <span>'+esc(i.rule)+'</span></li>').join('')+'</ul>'
      +'<p class="st">'+st.ic+esc(st.t)+'</p>'
      +(can?'<div class="acts"><button class="btn primary small" data-act="taken" data-slot="'+s.id+'">Sudah minum</button><button class="btn small" data-act="skipOpen" data-slot="'+s.id+'">Lewati</button></div>':'')
      +'</div></article>';
  });
  h+='<h2>Pesan dari apoteker</h2>';
  h+=p.inbox.length?p.inbox.map(m=>'<div class="msg"><small>Apoteker, '+esc(m.when)+'</small>'+esc(m.text)+'</div>').join(''):'<p class="note">Belum ada pesan.</p>';
  h+='<div style="margin-top:14px">'+(p.requested?'<button class="btn" disabled>Permintaan konseling sudah dikirim ke apoteker</button>':'<button class="btn" data-act="counsel">Minta konseling apoteker</button>')+'</div>';
  return h;
}
function pRiwayat(p){
  const a=adherence(p),c=category(a);
  let h='<div class="card"><p class="note">Kepatuhan 7 hari terakhir</p><div class="big">'+(a===null?'-':a+'%')+'</div><p style="margin-top:8px"><span class="chip '+c.c+'">'+c.t+'</span></p><div class="bar '+c.b+'" style="margin-top:10px"><i style="width:'+(a||0)+'%"></i></div></div>';
  h+='<h2>Kotak obat mingguan</h2>'+pillbox(p)+legend;
  const miss=windowLog(p).filter(e=>!isTaken(e)).sort((a,b)=>b.day-a.day).slice(0,5);
  h+='<h2>Dosis yang tidak diminum</h2>';
  h+=miss.length?miss.map(e=>{const s=p.slots.find(x=>x.id===e.slotId);return '<div class="card" style="margin-bottom:8px;padding:10px 14px">'+dayShort(e.day)+', '+esc(s?s.label:'')+': <b>'+esc(e.reason||'Terlewat')+'</b></div>';}).join(''):'<p class="note">Tidak ada.</p>';
  return h;
}
function pObat(p){
  const map={};
  p.slots.forEach(s=>s.items.forEach(i=>{(map[i.drug]=map[i.drug]||[]).push(s.label+' '+fmt(s.time));}));
  let h='<h1>Obat saya</h1><p class="sub">Informasi umum untuk edukasi. Ikuti petunjuk dokter dan apoteker.</p>';
  h+=Object.keys(map).map(n=>{const i=drugInfo(n);return '<article class="card druginfo" style="margin-bottom:12px"><h3>'+esc(n)+'</h3><p class="note">Jadwal: '+esc(map[n].join(', '))+'</p><dl><dt>Untuk apa</dt><dd>'+esc(i.use)+'</dd><dt>Cara minum</dt><dd>'+esc(i.how)+'</dd><dt>Perhatikan</dt><dd>'+esc(i.care)+'</dd></dl></article>';}).join('');
  h+='<p class="note">Jangan berhenti atau mengubah dosis sendiri. Hubungi apoteker atau dokter bila ada keluhan.</p>';
  return h;
}
function viewPasien(){
  const p=live();
  const body=state.tabP==='hari'?pHari(p):state.tabP==='riwayat'?pRiwayat(p):pObat(p);
  return '<section class="narrow">'+demoClock()+tabs([['hari','Hari ini'],['riwayat','Riwayat'],['obat','Obat saya']],state.tabP,'tabP')+body+guide()+'</section>';
}

function patientCard(p){
  const a=adherence(p),c=category(a),f=flags(p),fu=activeFu(p).slice(-1)[0];
  const needs=needsAction(p);
  return '<article class="card pcard"><header><div><h3>'+esc(p.name)+' <span class="meta">('+p.age+' th, '+esc(p.id)+')</span></h3><div class="meta">'+esc(p.cond)+(p.live?' &middot; terhubung ke aplikasi pasien':'')+'</div></div><span class="chip '+c.c+'">'+c.t+'</span></header>'
   +'<div class="adh"><div class="bar '+c.b+'"><i style="width:'+(a||0)+'%"></i></div><b>'+(a===null?'-':a+'%')+'</b></div>'
   +'<div class="flags">'+f.map(x=>'<span class="chip '+x.k+'">'+esc(x.t)+'</span>').join('')+(fu?'<span class="chip ok">Tindak lanjut '+fu.status.toLowerCase()+'</span>':'')+'</div>'
   +'<div class="row-acts"><button class="btn small '+(needs?'primary':'')+'" data-act="fuOpen" data-pid="'+p.id+'">Buat tindak lanjut</button></div>'
   +'<details><summary>Riwayat 7 hari</summary>'+pillbox(p)+'</details></article>';
}
function aPantau(){
  const ps=[...state.patients].sort((x,y)=>(needsAction(y)-needsAction(x))||((adherence(x)||0)-(adherence(y)||0)));
  const avg=Math.round(state.patients.reduce((s,p)=>s+(adherence(p)||0),0)/state.patients.length);
  const need=state.patients.filter(needsAction).length;
  return '<h1>Pemantauan kepatuhan</h1><p class="sub">Pasien dengan prioritas tertinggi ada di atas.</p>'
   +'<div class="stats"><div class="card stat"><div class="big">'+state.patients.length+'</div><span>pasien dipantau</span></div><div class="card stat"><div class="big">'+avg+'%</div><span>rata-rata kepatuhan 7 hari</span></div><div class="card stat"><div class="big">'+need+'</div><span>perlu tindak lanjut</span></div></div>'
   +'<div class="grid2" style="margin-top:14px">'+ps.map(patientCard).join('')+'</div>'+legend;
}
function aTindak(){
  const list=[...state.followUps].reverse();
  let h='<h1>Tindak lanjut</h1><p class="sub">Catatan tindak lanjut dan konseling pasien.</p>';
  if(!list.length)return h+'<div class="card empty">Belum ada tindak lanjut. Buat dari halaman Pemantauan.</div>';
  return h+'<div class="grid2">'+list.map(f=>{const p=state.patients.find(x=>x.id===f.pid);
    return '<article class="card fu"><h3>'+esc(p.name)+' &middot; '+esc(f.type)+'</h3><p class="note">Sumber: '+esc(f.source)+' &middot; Target: '+esc(f.due)+'</p><p>'+esc(f.note)+'</p>'
    +(f.status==='Selesai'?'<p><span class="chip ok">Selesai</span></p><p class="note">Hasil: '+esc(f.result||'-')+'</p>':'<p><span class="chip mid">Direncanakan</span></p><button class="btn primary small" data-act="fuDoneOpen" data-id="'+f.id+'">Tandai selesai</button>')+'</article>';}).join('')+'</div>';
}
function aJadwal(){
  const p=live();
  const slots=[...p.slots].sort((a,b)=>a.time-b.time);
  return '<h1>Jadwal obat</h1><p class="sub">Jadwal pasien terhubung: '+esc(p.name)+' ('+esc(p.id)+'). Perubahan langsung tampil di aplikasi pasien.</p>'
  +'<div class="grid2"><div class="card"><h2 style="margin-top:0">Jadwal saat ini</h2><ul class="sched">'+slots.map(s=>'<li><span><b>'+fmt(s.time)+'</b> '+esc(s.label)+'<br><span class="note">'+s.items.map(i=>esc(i.drug)).join(', ')+(s.startDay>0?' &middot; mulai besok':'')+'</span></span>'+(s.custom?'<button class="btn small" data-act="rmSlot" data-slot="'+s.id+'">Hapus</button>':'')+'</li>').join('')+'</ul></div>'
  +'<div class="card"><h2 style="margin-top:0">Tambah jadwal</h2>'
  +'<label for="f-drug">Nama obat dan kekuatan</label><input type="text" id="f-drug" placeholder="Contoh: Simvastatin 10 mg">'
  +'<label for="f-rule">Aturan pakai</label><input type="text" id="f-rule" placeholder="Contoh: 1 tablet, sesudah makan malam">'
  +'<label for="f-time">Jam pengingat</label><input type="time" id="f-time" value="21:00">'
  +'<p class="note" style="margin-top:10px">Isi sesuai resep yang sudah dikaji apoteker. Sistem hanya mengingatkan, tidak menentukan dosis.</p>'
  +'<button class="btn primary" data-act="addSlot">Simpan jadwal</button></div></div>';
}
function viewApoteker(){
  const need=state.patients.filter(needsAction).length;
  const body=state.tabA==='pantau'?aPantau():state.tabA==='tindak'?aTindak():aJadwal();
  return tabs([['pantau','Pemantauan'+(need?' ('+need+')':'')],['tindak','Tindak lanjut'],['jadwal','Jadwal obat']],state.tabA,'tabA')+body+guide();
}
function guide(){
  return '<details class="guide card"><summary>Panduan skenario demo</summary><ol>'
  +'<li>Tampilan Pasien: tekan <b>07:00</b> pada kontrol demo. Pengingat muncul.</li>'
  +'<li>Pilih <b>Lewati</b>, alasan <b>Efek samping</b>, lalu konfirmasi.</li>'
  +'<li>Ganti ke Tampilan Apoteker. Bu Sari naik ke prioritas dengan dua penanda.</li>'
  +'<li>Tekan <b>Buat tindak lanjut</b>, simpan. Buka tab Tindak lanjut, tekan <b>Tandai selesai</b>, tulis pesan untuk pasien.</li>'
  +'<li>Kembali ke Tampilan Pasien. Pesan apoteker tampil. Tekan <b>19:00</b>, pilih <b>Sudah minum</b>, lalu lihat tab Riwayat.</li></ol></details>';
}

function modalHtml(){
  const m=state.modal;if(!m)return '';
  const p=live();
  if(m.type==='reminder'){
    const s=p.slots.find(x=>x.id===m.slotId);
    return '<div class="overlay"><div class="modal" role="dialog" aria-modal="true" aria-labelledby="mt"><div class="bellrow">'+IC.bell+'<span class="note">Pengingat, '+fmt(state.now)+'</span></div><h2 id="mt">Waktunya minum obat, '+esc(s.label.toLowerCase())+'</h2><ul>'+s.items.map(i=>'<li><b>'+esc(i.drug)+'</b> <span class="note">'+esc(i.rule)+'</span></li>').join('')+'</ul><div class="acts"><button class="btn primary" data-act="taken" data-slot="'+s.id+'">Sudah minum</button><button class="btn" data-act="snooze" data-slot="'+s.id+'">Tunda 15 menit</button><button class="btn" data-act="skipOpen" data-slot="'+s.id+'">Lewati</button></div></div></div>';
  }
  if(m.type==='skip'){
    const rs=['Lupa','Obat habis','Efek samping','Sedang bepergian','Alasan lain'];
    return '<div class="overlay"><div class="modal" role="dialog" aria-modal="true" aria-labelledby="mt"><h2 id="mt">Mengapa dosis ini dilewati?</h2><p class="note">Alasan Anda membantu apoteker memberi bantuan yang tepat.</p><div class="reasons">'+rs.map((r,i)=>'<label><input type="radio" name="reason" value="'+r+'"'+(i===0?' checked':'')+'>'+r+'</label>').join('')+'</div><div class="acts"><button class="btn primary" data-act="skipConfirm" data-slot="'+m.slotId+'">Simpan alasan</button><button class="btn ghost" data-act="closeModal">Batal</button></div></div></div>';
  }
  if(m.type==='fu'){
    const pt=state.patients.find(x=>x.id===m.pid),f=flags(pt);
    let tpl='Tinjau pola minum obat 7 hari terakhir dan tanyakan kendala yang dialami pasien.';
    if(f.some(x=>x.t==='Melaporkan efek samping'))tpl='Gali keluhan yang dialami (jenis, waktu mulai, tingkat gangguan). Ingatkan pasien agar tidak berhenti sendiri. Informasikan kepada dokter penulis resep bila diperlukan.';
    else if(f.some(x=>x.t.indexOf('Obat habis')===0))tpl='Konfirmasi sisa obat, ingatkan jadwal kontrol, dan arahkan pengisian ulang sesuai resep.';
    return '<div class="overlay"><div class="modal" role="dialog" aria-modal="true" aria-labelledby="mt"><h2 id="mt">Tindak lanjut: '+esc(pt.name)+'</h2>'
     +'<label for="fu-type">Jenis tindak lanjut</label><select id="fu-type"><option>Konseling lewat telepon</option><option>Pesan pengingat</option><option>Kunjungan ke apotek</option><option>Rujuk ke dokter penulis resep</option></select>'
     +'<label for="fu-due">Target waktu</label><select id="fu-due"><option>Hari ini</option><option>Besok</option><option>Dalam 3 hari</option></select>'
     +'<label for="fu-note">Catatan rencana</label><textarea id="fu-note">'+esc(tpl)+'</textarea>'
     +'<p class="note">Keputusan terapi tetap pada dokter dan apoteker. Sistem hanya mencatat.</p>'
     +'<div class="acts"><button class="btn primary" data-act="fuSave" data-pid="'+pt.id+'">Simpan tindak lanjut</button><button class="btn ghost" data-act="closeModal">Batal</button></div></div></div>';
  }
  if(m.type==='fuDone'){
    const f=state.followUps.find(x=>x.id===m.id),pt=state.patients.find(x=>x.id===f.pid);
    return '<div class="overlay"><div class="modal" role="dialog" aria-modal="true" aria-labelledby="mt"><h2 id="mt">Selesaikan tindak lanjut: '+esc(pt.name)+'</h2>'
     +'<label for="fd-result">Hasil (catatan internal)</label><textarea id="fd-result">Pasien sudah dihubungi dan memahami jadwal minum obat.</textarea>'
     +(pt.live?'<label for="fd-msg">Pesan untuk pasien (opsional)</label><textarea id="fd-msg">Terima kasih sudah mencatat. Tetap minum obat sesuai jadwal. Bila keluhan berlanjut, datang ke apotek atau hubungi dokter Anda.</textarea>':'')
     +'<div class="acts"><button class="btn primary" data-act="fuDoneSave" data-id="'+f.id+'">Simpan hasil</button><button class="btn ghost" data-act="closeModal">Batal</button></div></div></div>';
  }
  return '';
}

function render(){
  document.getElementById('roleSeg').innerHTML=[['pasien','Tampilan Pasien'],['apoteker','Tampilan Apoteker']].map(([id,l])=>'<button aria-pressed="'+(state.role===id)+'" data-act="role" data-id="'+id+'">'+l+'</button>').join('');
  document.getElementById('app').innerHTML=state.role==='pasien'?viewPasien():viewApoteker();
  document.getElementById('modal-root').innerHTML=modalHtml();
  const first=document.querySelector('#modal-root button, #modal-root select');
  if(first&&state.modal)first.focus();
}

/* ===== Aksi ===== */
const A={
  role(d){state.role=d.id;render();},
  tabP(d){state.tabP=d.id;render();},
  tabA(d){state.tabA=d.id;render();},
  plus(){setNow(state.now+15);},
  goto(d){setNow(+d.m);},
  reset(){state=makeState();render();toast('Demo diulang dari awal.');},
  taken(d){
    const p=live(),s=p.slots.find(x=>x.id===d.slot);
    addEntry(p,0,s.id,state.now>s.time+30?'late':'taken');
    state.modal=null;toast('Tercatat. Ringkasan kepatuhan dapat dilihat apoteker.');processTime();render();
  },
  snooze(d){
    const s=live().slots.find(x=>x.id===d.slot);s.snooze=state.now+15;
    state.modal=null;toast('Pengingat ditunda sampai '+fmt(s.snooze)+'.');render();
  },
  skipOpen(d){state.modal={type:'skip',slotId:d.slot};render();},
  skipConfirm(d){
    const r=document.querySelector('input[name=reason]:checked');
    addEntry(live(),0,d.slot,'skipped',r?r.value:'Alasan lain');
    state.modal=null;toast('Alasan tercatat dan dapat dilihat apoteker.');processTime();render();
  },
  closeModal(){
    const m=state.modal;state.modal=null;
    if(m&&m.type==='skip'){const s=live().slots.find(x=>x.id===m.slotId);if(s&&!entryFor(live(),0,s.id)){s.snooze=state.now+15;}}
    render();
  },
  counsel(){live().requested=true;toast('Permintaan konseling dikirim ke apoteker.');render();},
  fuOpen(d){state.modal={type:'fu',pid:d.pid};render();},
  fuSave(d){
    const pt=state.patients.find(x=>x.id===d.pid);
    state.followUps.push({id:state.seq++,pid:pt.id,type:document.getElementById('fu-type').value,due:document.getElementById('fu-due').value,note:document.getElementById('fu-note').value.trim()||'-',status:'Direncanakan',result:'',source:pt.requested?'Permintaan pasien':'Pemantauan kepatuhan',stale:false});
    pt.requested=false;state.modal=null;state.tabA='tindak';toast('Tindak lanjut tersimpan.');render();
  },
  fuDoneOpen(d){state.modal={type:'fuDone',id:+d.id};render();},
  fuDoneSave(d){
    const f=state.followUps.find(x=>x.id===+d.id),pt=state.patients.find(x=>x.id===f.pid);
    f.status='Selesai';f.result=document.getElementById('fd-result').value.trim();
    const mg=document.getElementById('fd-msg');
    if(mg&&mg.value.trim())pt.inbox.push({text:mg.value.trim(),when:fmt(state.now)});
    state.modal=null;state.tabA='pantau';toast('Tindak lanjut selesai.'+(mg&&mg.value.trim()?' Pesan terkirim ke pasien.':''));render();
  },
  addSlot(){
    const drug=document.getElementById('f-drug').value.trim(),rule=document.getElementById('f-rule').value.trim(),tv=document.getElementById('f-time').value;
    if(!drug){toast('Isi nama obat terlebih dahulu.');return;}
    if(!/^\d{2}:\d{2}$/.test(tv)){toast('Isi jam pengingat.');return;}
    const t=+tv.slice(0,2)*60+ +tv.slice(3);
    const p=live();
    p.slots.push({id:'c'+state.seq++,label:todLabel(t),time:t,snooze:null,startDay:t<=state.now?1:0,custom:true,items:[{drug,rule:rule||'Sesuai etiket'}]});
    toast('Jadwal ditambahkan. Pengingat aktif di aplikasi pasien.');processTime();render();
  },
  rmSlot(d){const p=live();p.slots=p.slots.filter(s=>s.id!==d.slot);p.log=p.log.filter(e=>e.slotId!==d.slot);toast('Jadwal dihapus.');render();}
};
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-act]');if(!b||b.disabled)return;
  const fn=A[b.dataset.act];if(fn)fn(b.dataset);
});
render();
