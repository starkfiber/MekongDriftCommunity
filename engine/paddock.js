// The miniature trace is sampled from the same centreline the boats follow.
export function courseTrace(course){
  // Endless has no fixed finish. Preview one kilometre of the sample river.
  const length=Number.isFinite(course.length)?course.length:1000;
  const values=Array.from({length:100},(_,i)=>course.center(length*i/99));
  const min=Math.min(...values),range=Math.max(...values)-min;
  return values.map((v,i)=>i+','+(range?4+22*(v-min)/range:15).toFixed(1)).join(' ');
}

export function paddock(language,translate){
  const el=id=>document.getElementById(id);
  const labels={
    en:['Strong','Fair','Weak','Reconnecting…','Joining…','Room code','You','Host','Ready','In room','Copy invite','Link copied','Online race','Private race','Quick race'],
    vi:['Tốt','Vừa','Yếu','Đang kết nối lại…','Đang vào…','Mã phòng','Bạn','Chủ phòng','Sẵn sàng','Đã vào','Chép lời mời','Đã chép','Đua online','Đua riêng','Đua nhanh'],
    km:['ល្អ','មធ្យម','ខ្សោយ','កំពុងភ្ជាប់ឡើងវិញ…','កំពុងចូល…','លេខកូដបន្ទប់','អ្នក','ម្ចាស់','រួចរាល់','បានចូល','ចម្លងការអញ្ជើញ','បានចម្លង','ប្រណាំងអនឡាញ','បន្ទប់ឯកជន','ប្រណាំងរហ័ស'],
    lo:['ດີ','ປານກາງ','ອ່ອນ','ກຳລັງເຊື່ອມຄືນ…','ກຳລັງເຂົ້າ…','ລະຫັດຫ້ອງ','ເຈົ້າ','ເຈົ້າຫ້ອງ','ພ້ອມ','ເຂົ້າແລ້ວ','ສຳເນົາຄຳເຊີນ','ສຳເນົາແລ້ວ','ແຂ່ງອອນລາຍ','ຫ້ອງສ່ວນຕົວ','ແຂ່ງໄວ'],
    th:['ดี','ปานกลาง','อ่อน','กำลังเชื่อมต่อใหม่…','กำลังเข้าร่วม…','รหัสห้อง','คุณ','เจ้าห้อง','พร้อม','เข้าร่วมแล้ว','คัดลอกคำเชิญ','คัดลอกแล้ว','แข่งออนไลน์','ห้องส่วนตัว','แข่งด่วน']
  }[language];
  const link=el('linkQuality'), lobby=el('lobby');
  el('codeLabel').textContent=labels[5];
  const languageIndex=['en','vi','km','lo','th'].indexOf(language);
  const text=(...choices)=>choices[languageIndex]||choices[0];
  el('friendsLabel').textContent=text('Private room','Phòng riêng','បន្ទប់ឯកជន','ຫ້ອງສ່ວນຕົວ','ห้องส่วนตัว');
  el('publicLabel').textContent=text('Public race','Đua công khai','ប្រណាំងសាធារណៈ','ແຂ່ງສາທາລະນະ','แข่งสาธารณะ');
  el('cancelSearch').textContent=text('Cancel search','Hủy tìm trận','បោះបង់ការស្វែងរក','ຍົກເລີກການຄົ້ນຫາ','ยกเลิกการค้นหา');
  el('fallbackHint').textContent=text('Copy the selected link to invite a friend.','Sao chép liên kết đã chọn để mời bạn.','ចម្លងតំណនេះដើម្បីអញ្ជើញមិត្តភក្តិ។','ສຳເນົາລິ້ງເພື່ອເຊີນໝູ່','คัดลอกลิงก์ที่เลือกเพื่อเชิญเพื่อน');
  const restored=text('Back online','Đã kết nối lại','ភ្ជាប់ឡើងវិញហើយ','ເຊື່ອມຕໍ່ແລ້ວ','เชื่อมต่ออีกครั้งแล้ว');
  const retryHint=text('Keep this tab open while we check your seat.','Giữ thẻ này mở để kiểm tra chỗ của bạn.','បើកផ្ទាំងនេះទុក ខណៈយើងពិនិត្យកន្លែងរបស់អ្នក។','ເປີດແຖບນີ້ໄວ້ຂະນະທີ່ເຮົາກວດບ່ອນຂອງທ່ານ','เปิดแท็บนี้ไว้ขณะตรวจสอบที่นั่งของคุณ');
  function searchHint(any){
    const scope=any?text('All four courses','Cả 4 chặng','ផ្លូវទាំង ៤','ທັງ 4 ສະໜາມ','ทั้ง 4 สนาม'):
      text('This course only','Chỉ chặng này','តែផ្លូវនេះ','ສະໜາມນີ້ເທົ່ານັ້ນ','เฉพาะสนามนี้');
    el('publicHint').textContent=scope+' · '+text('Auto-start at 2+ pilots. Anyone can watch.','Tự đua từ 2 người. Ai cũng xem được.','ចាប់ផ្តើមពី ២ នាក់។ អ្នកណាក៏អាចមើលបាន។','ເລີ່ມອັດຕະໂນມັດຈາກ 2 ຄົນ. ທຸກຄົນເບິ່ງໄດ້','เริ่มอัตโนมัติเมื่อมี 2 คนขึ้นไป ทุกคนดูได้');
  }
  let restoreTimer,copyTimer,lastPing=0;
  function signal(level,lag){
    // Keep fast polling out of the live region. Show the measured round trip
    // separately and only while the pilot is looking at the room.
    if(!Number.isFinite(lag)||level!==link.dataset.level||performance.now()-lastPing>=1500&&!lobby.hidden){
      lastPing=performance.now();
      link.dataset.ping=Number.isFinite(lag)?Math.max(1,Math.round(lag))+' ms':'';
    }
    if(link.dataset.level===level&&level!=='idle')return;
    const recovered=link.dataset.level==='retry'&&Number.isFinite(lag);
    clearTimeout(restoreTimer);
    const text=labels[['good','fair','weak','retry','connecting'].indexOf(level)]||'';
    link.hidden=!text;
    link.dataset.level=level;
    el('linkText').textContent=recovered?restored:text;
    if(recovered)restoreTimer=setTimeout(()=>{el('linkText').textContent=text},3000);
    el('standings').dataset.level=level;
    lobby.classList.toggle('recovering',level==='retry');
    for(const id of ['ready','launch','rematch'])el(id).inert=level==='retry';
    el('joinPanel').inert=el('courseStrip').inert=level==='connecting'||level==='retry';
  }
  function header(course,type,seats=[]){
    const title=el('roomTitle');
    title.textContent=labels[type==='quick'?14:type==='private'?13:12];
    const editing=type==='online';
    el('coursePrev').hidden=el('courseNext').hidden=!editing;
    el('crewSummary').hidden=!seats.length;
    const count=seats.length;
    el('seatCount').textContent=text('Pilots','Tay đua','អ្នកប្រណាំង','ນັກແຂ່ງ','นักแข่ง')+'  '+count+' / 4';
    const ready=seats.filter(p=>p.ready).length;
    el('readyCount').hidden=type!=='private';
    el('readyCount').textContent=labels[8]+'  '+ready+' / '+count;
    el('readyCount').dataset.all=String(count>=2&&ready===count);
    if (lobby.dataset.track===course.id) return;
    const tile=document.querySelector('#routes [data-scene="'+course.id+'"]');
    if(tile)lobby.style.setProperty('--still',getComputedStyle(tile).getPropertyValue('--still'));
    el('raceLabel').textContent=translate(course.name)+'  ·  '+course.length+' m';
    lobby.dataset.track=course.id;
    el('riverLine').setAttribute('points',courseTrace(course));
  }
  function pilot(p,room,results){
    const row=document.createElement('div'), name=document.createElement('span');
    const state=document.createElement('b'), number=document.createElement('i');
    const mine=p.id===room.you, ready=p.ready||room.public;
    row.className='row';
    row.dataset.ready=String(!results&&ready);
    row.dataset.mine=String(mine);
    number.textContent=String(results?p.rank:p.id+1).padStart(2,'0');
    const fullName=results&&mine&&p.alias?p.alias:p.name;
    name.textContent=translate(fullName.replace(/ [0-9A-F]{6}([0-9A-F]{4})$/,' · $1'));
    name.title=fullName;
    name.dataset.noTranslate='';
    const host=!room.public&&p.id===room.host;
    if(mine||host){
      const role=document.createElement('em');
      role.textContent=[mine&&labels[6],host&&labels[7]].filter(Boolean).join(' · ');
      name.append(role);
    }
    state.textContent=results?translate(p.dnf?'DNF':p.points.toLocaleString()+' pts')+(p.rematch?' ✓':''):labels[ready?8:9];
    row.append(number,name,state);
    return row;
  }
  function copied(ok){
    clearTimeout(copyTimer);
    el('inviteLabel').textContent=labels[ok?11:10];
    if(ok){
      el('inviteFallback').hidden=true;
      copyTimer=setTimeout(()=>copied(false),2600);
    }
  }
  return {signal,header,pilot,copied,searchHint,retryHint};
}
