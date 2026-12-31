// Presentation only. Race state and drive codes stay with the simulation.
const labels = {
  en: ['Controls','Tap Go to resume','W · Resume','Hold ◀ or ▶ to steer','A / D steer · Space brakes',
    'A / D or ← / → to steer. X slows down.',
    'Space to stop. W to return to full speed.',
    'Hold Space and steer to drift. Release to regain grip.',
    'Hold an arrow to steer. Slide inward to switch sides.'],
  vi: ['Điều khiển','Nhấn Đi để chạy tiếp','W · Chạy tiếp','Giữ ◀ hoặc ▶ để lái','A / D lái · Space phanh',
    'Lái bằng A / D hoặc ← / →. X để chạy chậm.',
    'Space để dừng. W để chạy hết tốc lực.',
    'Giữ Space và rẽ để drift. Thả ra để lấy lại độ bám.',
    'Giữ mũi tên để lái. Vuốt vào giữa để đổi bên.'],
  th: ['วิธีควบคุม','แตะ ไป เพื่อไปต่อ','W · ไปต่อ','กด ◀ หรือ ▶ ค้างเพื่อเลี้ยว','A / D เลี้ยว · Space เบรก',
    'ใช้ A / D หรือ ← / → เพื่อเลี้ยว กด X เพื่อชะลอ',
    'กด Space เพื่อหยุด กด W เพื่อเร่งเต็มที่',
    'กด Space ค้างแล้วเลี้ยวเพื่อดริฟต์ ปล่อยเพื่อคืนการทรงตัว',
    'กดลูกศรค้างเพื่อเลี้ยว ปัดเข้ากลางเพื่อสลับด้าน'],
  lo: ['ວິທີຄວບຄຸມ','ແຕະ ໄປ ເພື່ອໄປຕໍ່','W · ໄປຕໍ່','ກົດ ◀ ຫຼື ▶ ຄ້າງເພື່ອລ້ຽວ','A / D ລ້ຽວ · Space ເບຣກ',
    'ກົດ A / D ຫຼື ← / → ເພື່ອລ້ຽວ. X ເພື່ອຊ້າລົງ.',
    'ກົດ Space ເພື່ອຢຸດ. W ເພື່ອເລັ່ງເຕັມທີ່.',
    'ກົດ Space ຄ້າງແລ້ວລ້ຽວເພື່ອດຣິຟ. ປ່ອຍເພື່ອຊົງຕົວ.',
    'ກົດລູກສອນຄ້າງເພື່ອລ້ຽວ. ປັດເຂົ້າກາງເພື່ອປ່ຽນຂ້າງ.'],
  km: ['របៀបបញ្ជា','ចុច ទៅ ដើម្បីបន្ត','W · បន្ត','ចុច ◀ ឬ ▶ ឱ្យជាប់ដើម្បីបត់','A / D បត់ · Space ហ្វ្រាំង',
    'ប្រើ A / D ឬ ← / → ដើម្បីបត់។ ចុច X ដើម្បីបន្ថយល្បឿន។',
    'ចុច Space ដើម្បីឈប់។ ចុច W ដើម្បីបើកពេញល្បឿន។',
    'ចុច Space ឱ្យជាប់ ហើយបត់ដើម្បីអូស។ លែងដើម្បីរក្សាលំនឹង។',
    'ចុចព្រួញឱ្យជាប់ដើម្បីបត់។ អូសចូលកណ្ដាលដើម្បីប្ដូរទិស។']
};

export function raceUI(language,touch,scoreLabel){
  const [controls,go,keyGo,arrows,keys,turn,stop,drift,swipe]=labels[language]||labels.en;
  const byId=id=>document.getElementById(id);
  const menu=byId('dialog'), help=byId('raceHelp'), info=byId('info');
  const stats=byId('raceSummary'), event=byId('message');
  help.querySelector('span').textContent=controls;
  function expand(open){
    help.setAttribute('aria-expanded',String(open));
    info.hidden=!open;
    stats.hidden=open;
    if(open)info.scrollTop=0;
  }
  help.onclick=()=>expand(info.hidden);
  let lastEvent;
  return {
    start:touch?arrows:keys, resume:touch?go:keyGo,
    turn:touch?swipe:turn,stop,drift,
    dialog(paused,online,course){
      help.hidden=stats.hidden=true;
      info.hidden=false;
      info.removeAttribute('tabindex');
      menu.classList.toggle('racePause',paused);
      menu.classList.toggle('livePause',paused&&online);
      if(!paused)return;
      // Reuse the selected track's existing art only when opening the menu.
      const card=document.querySelector('#routes [data-scene="'+course.id+'"]');
      menu.style.setProperty('--course-art',card?getComputedStyle(card).getPropertyValue('--still'):'none');
      if(online)return; // The race continues and any snapshot would be stale.
      for(const cell of stats.children){
        const prefix=cell.dataset.stat==='score'?scoreLabel+' ':'';
        cell.textContent=prefix+byId(cell.dataset.stat).textContent;
      }
      if(course.legacy)stats.lastElementChild.textContent=byId('clock').textContent;
      help.hidden=false;
      info.tabIndex=0;
      expand(false);
    },
    feedback(text){
      if(lastEvent===text)return;
      lastEvent=text;
      event.dataset.tone=/hit|broken|Missed/.test(text)?'loss':text.includes('+')?'gain':'signal';
    }
  };
}
