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
  function signal(level){
    if(link.dataset.level===level)return;
    const text=labels[['good','fair','weak','retry','connecting'].indexOf(level)]||'';
    link.hidden=!text;
    link.dataset.level=level;
    el('linkText').textContent=text;
    el('standings').dataset.level=level;
    lobby.classList.toggle('recovering',level==='retry');
    for(const id of ['ready','launch','rematch'])el(id).inert=level==='retry';
    el('joinPanel').inert=level==='connecting'||level==='retry';
  }
  function header(course,type,count=0){
    const title=el('roomTitle');
    title.textContent=labels[type==='quick'?14:type==='private'?13:12];
    el('seatCount').textContent=count?count+' / 4':'';
    if (lobby.dataset.track===course.id) return;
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
    if(mine||p.id===room.host){
      const role=document.createElement('em');
      role.textContent=[mine&&labels[6],p.id===room.host&&labels[7]].filter(Boolean).join(' · ');
      name.append(role);
    }
    state.textContent=results?translate(p.dnf?'DNF':p.points.toLocaleString()+' pts')+(p.rematch?' ✓':''):labels[ready?8:9];
    row.append(number,name,state);
    return row;
  }
  function copied(ok){el('inviteLabel').textContent=labels[ok?11:10]}
  return {signal,header,pilot,copied};
}
