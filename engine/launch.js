// Short enough to be read between turns. Keep the key names literal.
const words={
 school:['Drift school','Tập drift','រៀនបត់','ຝຶກດຣິຟ','ฝึกดริฟต์'],
 intro:['Race through the delta or learn the turns in Drift school.','Đua trên sông miền Tây hoặc thử bốn kỹ năng ở mục Tập drift.','ជ្រើសផ្លូវប្រណាំង ឬហាត់ជំនាញបួន។','ເລືອກເສັ້ນທາງ ຫຼື ຝຶກສີ່ທັກສະ','เลือกสนามแล้วแข่งเลย หรือฝึกสี่ทักษะก่อน'],
 moves:['4 moves','4 kỹ năng','៤ ជំនាញ','4 ທັກສະ','4 ทักษะ'],
 done:['Completed','Đã xong','រួចរាល់','ສຳເລັດ','สำเร็จ'],
 skip:['Race now','Đua ngay','ប្រណាំង','ແຂ່ງເລີຍ','แข่งเลย'],
 launch:['Auto throttle · Get ready','Tự tăng tốc · Sẵn sàng','បង្កើនល្បឿនស្វ័យប្រវត្តិ','ເລັ່ງອັດຕະໂນມັດ','เร่งอัตโนมัติ · เตรียมตัว'],
 turn:['Hold left','Giữ trái','ចុចឆ្វេងឱ្យជាប់','ກົດຊ້າຍຄ້າງ','กดซ้ายค้าง'],
 straight:['Release to straighten','Thả tay để trả lái','លែងដើម្បីតម្រង់ទូក','ປ່ອຍໃຫ້ເຮືອຊື່','ปล่อยให้เรือตรง'],
 brake:['Brake to a stop','Phanh cho thuyền dừng','ចាប់ហ្វ្រាំងឱ្យឈប់','ເບຣກໃຫ້ຢຸດ','เบรกจนหยุด'],
 go:['Release brake, then go','Nhả phanh rồi nhấn Đi','លែងហ្វ្រាំង រួចទៅ','ປ່ອຍເບຣກ ແລ້ວໄປ','ปล่อยเบรกแล้วกดไป'],
 driftTip:['Slow / Fast sets speed. Brake + turn just before the flags. Release both.','Chậm / Nhanh đổi tốc độ. Phanh và rẽ trước cờ, rồi thả cả hai.','កំណត់ល្បឿន។ ចាប់ហ្វ្រាំង និងបត់មុនទង់ រួចលែងទាំងពីរ។','ປັບຄວາມໄວ. ເບຣກແລະລ້ຽວກ່ອນຮອດທຸງ ແລ້ວປ່ອຍທັງສອງ.','ปรับความเร็วด้วย ช้า / เร็ว เบรกพร้อมเลี้ยวก่อนถึงธง แล้วปล่อยทั้งคู่'],
 drift:['Hold Brake + right to drift','Giữ Phanh + phải để drift','ចាប់ហ្វ្រាំង និងបត់ស្តាំ','ກົດເບຣກຄ້າງ ແລະ ລ້ຽວຂວາ','กดเบรกพร้อมขวาค้างไว้'],
 release:['Let go · Glide through the flags','Thả tay · Lướt qua cờ','លែងដៃ ឆ្លងកាត់ទង់','ປ່ອຍມື ແລ້ວຜ່ານທຸງ','ปล่อยมือ ลอดผ่านธง'],
 bank:['Clean exit! · Bank hit ahead','Thoát đẹp! · Sắp va bờ','ចេញបានល្អ! ត្រៀមបុកច្រាំង','ອອກໂຄ້ງດີ! ກຽມຕຳຝັ່ງ','ออกโค้งสวย! เตรียมชนฝั่ง'],
 recover:['Bank hit! Hold left to recover','Va bờ! Giữ trái để thoát','បុកច្រាំង! ចុចឆ្វេងឱ្យជាប់','ຕຳຝັ່ງ! ກົດຊ້າຍຄ້າງ','ชนฝั่ง! กดซ้ายค้างเพื่อกลับ'],
 settle:['Let go to steady the boat','Thả tay để giữ thăng bằng','លែងដើម្បីរក្សាលំនឹង','ປ່ອຍມືໃຫ້ເຮືອນິ້ງ','ปล่อยให้เรือทรงตัว'],
 reset:['Release, then use Go or Fast','Thả rồi nhấn Đi hoặc Nhanh','លែង រួចចុចទៅ ឬលឿន','ປ່ອຍແລ້ວກົດໄປ ຫຼື ໄວ','ปล่อยแล้วกดไปหรือเร็ว'],
 ready:['Ready to race','Sẵn sàng đua','ត្រៀមប្រណាំង','ພ້ອມແຂ່ງ','พร้อมแข่ง'],
 settings:['Settings','Cài đặt','ការកំណត់','ການຕັ້ງຄ່າ','การตั้งค่า'],
 sound:['Engine sound','Âm thanh động cơ','សំឡេងម៉ាស៊ីន','ສຽງຈັກ','เสียงเครื่องยนต์'],
 motion:['Reduce motion','Giảm chuyển động','បន្ថយចលនា','ຫຼຸດການເຄື່ອນໄຫວ','ลดการเคลื่อนไหว'],
 on:['On','Bật','បើក','ເປີດ','เปิด'], off:['Off','Tắt','បិទ','ປິດ','ปิด']
};
export function launchText(language){
 const i=['en','vi','km','lo','th'].indexOf(language);
 return key=>words[key][i]??words[key][0];
}
export function readOption(name){
 try{return localStorage.getItem('mekong.ui.'+name)}catch{return null}
}
export function remember(name,value){
 try{localStorage.setItem('mekong.ui.'+name,String(value))}catch{}
}
export function schoolView(text,touch){
 const select=s=>document.querySelector(s);
 const pitch=select('#pitch').textContent;
 const label=select('#learn small');
 function refresh(){
   const complete=readOption('practice')==='4';
   select('#learn span').textContent=text('school');
   label.textContent=complete?'✓ '+text('done'):text('moves');
   select('#learn').classList.toggle('trained',complete);
   select('#pitch').textContent=complete?pitch:text('intro');
   select('#skipSchool').textContent=text('skip')+' →';
 }
 refresh();
 const targets={turn:['left'],brake:['brake'],go:['gas'],reset:['gas'],drift:['brake','right'],recover:['left']};
 const keys=touch?{turn:'◀',drift:'▶',recover:'◀'}:{turn:'← / A',brake:'Space',go:'W',reset:'W',drift:'Space + →',recover:'← / A'};
 const coach=select('#coach');
 function render({stage,cue}){
   if(coach.dataset.cue===cue)return;
   coach.dataset.cue=cue;
   select('#coach small').textContent=text('school')+'   '+stage+' / 4';
   select('#coach strong').textContent=text(cue)+(keys[cue]?'   ·   '+keys[cue]:'');
   coach.querySelectorAll('i').forEach((el,i)=>el.classList.toggle('lit',i<stage));
   for(const id of ['left','right','gas','brake'])
     select('#'+id).classList.toggle('prompt',!!targets[cue]?.includes(id));
 }
 return {refresh,render};
}
