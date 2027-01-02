// Keep saved IDs, chart labels, invite codes and player names independent of UI language.
const labels={en:'English',vi:'Tiếng Việt',km:'ខ្មែរ',lo:'ລາວ',th:'ไทย'};
export function readLanguage(fallback='en'){
 try{
   const stored=localStorage.getItem('mekong.lang');
   if(Object.hasOwn(labels,stored))return stored;
 }catch{}
 return fallback;
}
export function languagePicker(button,code){
 if(!button||button.hasAttribute('aria-controls'))return;
 const picker=document.createElement('dialog');
 picker.id='languageSheet';
 picker.dataset.noTranslate='';
 picker.addEventListener('keydown',event=>event.stopPropagation());
 const title={en:'Language',vi:'Ngôn ngữ',km:'ភាសា',lo:'ພາສາ',th:'ภาษา'}[code];
 picker.setAttribute('aria-label',title);
 picker.style.cssText='width:min(340px,92vw);max-height:90dvh;overflow:auto;touch-action:pan-y;color:#fffbec;background:var(--panel,#082d33);border:1px solid var(--line,#7fcbb977);border-radius:20px;padding:18px;box-shadow:0 14px 60px #001721bb;margin:auto';
 const style=document.createElement('style');
 style.textContent=`
 html:is(:lang(km),:lang(lo),:lang(th)) :is(h1,h2,h3){letter-spacing:normal;line-height:1.3;overflow-wrap:anywhere}
 #languageSheet::backdrop{background:#031a21a8}
 #languageSheet button{display:flex;align-items:center;justify-content:space-between;width:100%;min-height:47px;border:1px solid #85ccb440;border-radius:var(--corner,13px);background:var(--plate,#0a383c);color:#fcfaec;font:650 16px/1.55 system-ui;padding:7px 16px;margin:6px 0;cursor:pointer}
 #languageSheet button[aria-pressed=true]{background:var(--action,#ffca59);color:var(--deep,#072830)}
 #languageSheet button:focus-visible{outline:2px solid #91ffdc;outline-offset:2px}
 #languageSheet form{padding:0;border:none;background:none;display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;font:700 19px/1.5 system-ui}
 #languageSheet form button{width:44px;min-height:44px;margin:0;justify-content:center}
 html:is(:lang(km),:lang(lo),:lang(th)) :is(button,small,label,select){letter-spacing:normal!important;line-height:1.45}
 html:is(:lang(km),:lang(lo),:lang(th)) #routes button b{font-size:clamp(13px,1vw,16px)}
 html:is(:lang(km),:lang(lo),:lang(th)) #pierActions button{white-space:normal}
 @media(max-width:550px){html:is(:lang(km),:lang(lo),:lang(th)) .launch nav button{font-size:12px;padding-inline:5px}}
 `;
 document.head.append(style);
 const form=document.createElement('form');
 form.method='dialog';
 form.textContent=title;
 const close=document.createElement('button');
 close.type='submit';close.textContent='×';
 close.setAttribute('aria-label',{en:'Close',vi:'Đóng',km:'បិទ',lo:'ປິດ',th:'ปิด'}[code]);
 form.append(close);picker.append(form);
 for(const [key,name] of Object.entries(labels)){
   const option=document.createElement('button');
   option.lang=key;
   option.dataset.language=key;
   option.setAttribute('aria-pressed',String(code===key));
   option.textContent=name;
   if(key===code){const tick=document.createElement('span');tick.textContent='✓';option.append(tick)}
   option.onclick=()=>{
     if(code===key){picker.close();return}
     try{localStorage.setItem('mekong.lang',key)}catch{return}
     location.reload();
   };
   picker.append(option);
 }
 document.body.append(picker);
 button.textContent=code.toUpperCase();
 button.lang=code;
 button.title=title;
 button.setAttribute('aria-label',title);
 button.setAttribute('aria-controls',picker.id);
 button.setAttribute('aria-haspopup','dialog');
 button.onclick=()=>{
   picker.showModal();
   picker.querySelector('[aria-pressed=true]').focus();
 };
}

// English keys and compact Khmer, Lao and Thai captions. Vietnamese has
// a separate catalogue with its own number and phrase rules in locale.js.
const rows=`Our first challenge is the Hậu between Thốt Nốt and Thới Lợi. Describe a ferry landing, the bank it sits on and how it looks on the return leg.|បញ្ហាដំបូងនៅទន្លេ Hậu រវាង Thốt Nốt និង Thới Lợi។ ពិពណ៌នាចំណតសាឡាង ច្រាំងខាងណា និងទិដ្ឋភាពពេលត្រឡប់។|ໂຈດທຳອິດແມ່ນແມ່ນ້ຳ Hậu ລະຫວ່າງ Thốt Nốt ແລະ Thới Lợi ອະທິບາຍທ່າເຮືອຂ້າມຟາກ ຝັ່ງທີ່ຕັ້ງ ແລະ ວິວຂາກັບ|โจทย์แรกคือแม่น้ำ Hậu ช่วง Thốt Nốt ถึง Thới Lợi เล่าถึงท่าเรือข้ามฟาก อยู่ฝั่งไหน และมองจากขากลับเป็นอย่างไร
Local matchmaking needs two tabs on this computer. Choose the same course in both, then Online and Find race.|បើកពីរផ្ទាំងលើម៉ាស៊ីននេះ។ ជ្រើសផ្លូវដូចគ្នា រួចចុច អនឡាញ និង ស្វែងរកប្រកួត។|ເປີດສອງແຖບໃນເຄື່ອງນີ້ ເລືອກສະໜາມດຽວກັນ ແລ້ວກົດ ອອນລາຍ ແລະ ຊອກການແຂ່ງ|เปิดสองแท็บในเครื่องนี้ เลือกสนามเดียวกันทั้งสองแท็บ จากนั้นเลือก ออนไลน์ และ หาแมตช์
Start in engine/vietnam.js. Check the place names and both directions. Include your own references and a phone capture.|ចាប់ផ្តើមនៅ engine/vietnam.js។ ពិនិត្យឈ្មោះទីកន្លែងនិងទិសទាំងពីរ។ ភ្ជាប់ប្រភពនិងរូបថតអេក្រង់ទូរសព្ទ។|ເລີ່ມທີ່ engine/vietnam.js ກວດຊື່ສະຖານທີ່ແລະທັງສອງທິດ ແນບຂໍ້ມູນອ້າງອີງແລະຮູບໜ້າຈໍມືຖື|เริ่มที่ engine/vietnam.js ตรวจชื่อสถานที่และเส้นทางทั้งสองทิศ แนบแหล่งอ้างอิงและภาพหน้าจอมือถือของคุณ
Saved locally|រក្សាទុកក្នុងម៉ាស៊ីនរួច|ບັນທຶກໃນເຄື່ອງແລ້ວ|บันทึกในเครื่องแล้ว
No submissions in this browser.|មិនទាន់ផ្ញើអ្វីនៅទីនេះ។|ຍັງບໍ່ທັນສົ່ງຫຍັງໃນບຣາວເຊີນີ້|ยังไม่ได้ส่งรายการในเบราว์เซอร์นี้
Pass|ឆ្លង|ຜ່ານ|ผ่าน
Chain|ឆ្លងជាប់គ្នា|ຜ່ານຕິດກັນ|ผ่านติดกัน
Land 3 clean exits|ចេញស្អាត៣ដង|ອອກງາມ 3 ຄັ້ງ|ออกโค้งสวย 3 ครั้ง
Land 4 clean exits|ចេញស្អាត៤ដង|ອອກງາມ 4 ຄັ້ງ|ออกโค้งสวย 4 ครั้ง
Skim past 2 boats|កៀកទូក២គ្រឿង|ແລ່ນສຽດເຮືອ 2 ລຳ|เฉียดเรือ 2 ลำ
Drift|បត់អូស|ດຣິຟ|ดริฟต์
No-hit star · Next run|ផ្កាយមិនបុក · ជុំក្រោយ|ດາວບໍ່ຕຳ · ຮອບໜ້າ|ดาวไร้การชน · รอบหน้า
Finish without a hit|បញ្ចប់ដោយមិនបុក|ຈົບໂດຍບໍ່ຕຳ|จบโดยไม่ชน
Beat a level|ឆ្លងមួយកម្រិត|ຜ່ານ 1 ດ່ານ|ผ่าน 1 ด่าน
Beat 5 levels|ឆ្លង៥កម្រិត|ຜ່ານ 5 ດ່ານ|ผ่าน 5 ด่าน
Ride 1,500 m|បើក១៥០០ម៉ែត្រ|ຂັບ 1,500 ແມັດ|แล่น 1,500 เมตร
All stars won|ឈ្នះផ្កាយទាំងអស់|ໄດ້ດາວຄົບແລ້ວ|เก็บดาวครบแล้ว
Finish to claim stars|បញ្ចប់ដើម្បីយកផ្កាយ|ຈົບເພື່ອຮັບດາວ|เข้าเส้นชัยเพื่อรับดาว
Share course|ចែករំលែកផ្លូវប្រណាំង|ແບ່ງປັນສະໜາມ|แชร์สนาม
Choose a course|ជ្រើសផ្លូវប្រណាំង|ເລືອກສະໜາມ|เลือกสนาม
Next course|ផ្លូវបន្ទាប់|ສະໜາມຖັດໄປ|สนามถัดไป
Previous course|ផ្លូវមុន|ສະໜາມກ່ອນ|สนามก่อนหน้า
Race type|ប្រភេទប្រណាំង|ປະເພດການແຂ່ງ|ประเภทการแข่งขัน
Camera|កាមេរ៉ា|ກ້ອງ|กล้อง
Continue|បន្ត|ຕໍ່ໄປ|เดินทางต่อ
total|សរុប|ລວມ|รวม
Season|រដូវកាល|ລະດູການ|ฤดูกาล
Place|ចំណាត់ថ្នាក់|ອັນດັບ|อันดับ
Stage stars|ផ្កាយប្រចាំដំណាក់កាល|ດາວປະຈຳດ່ານ|ดาวประจำด่าน
Boat transfer|ប្ដូរទូក|ປ່ຽນເຮືອ|เปลี่ยนเรือ
Race ghost|ប្រណាំងនឹងស្រមោល|ແຂ່ງກັບເງົາ|แข่งกับเรือเงา
LIVE|ផ្ទាល់|ຖ່າຍທອດສົດ|ถ่ายทอดสด
Live feed ended|បញ្ចប់ការផ្សាយ|ຈົບການຖ່າຍທອດ|จบการถ่ายทอดสด
No public race available. Start one!|មិនមានការប្រណាំងទេ។ ចាប់ផ្តើមមួយ!|ຍັງບໍ່ມີການແຂ່ງ ເລີ່ມເລີຍ!|ยังไม่มีการแข่งสาธารณะ เริ่มเลย!
Finding a live race…|កំពុងស្វែងរកការប្រណាំងផ្ទាល់…|ກຳລັງຊອກການແຂ່ງສົດ…|กำลังหาการแข่งสด…
Finding pilots…|កំពុងស្វែងរកអ្នកបើក…|ກຳລັງຊອກຄູ່ແຂ່ງ…|กำลังหาคู่แข่ง…
Quick race|ប្រណាំងរហ័ស|ແຂ່ງດ່ວນ|แข่งด่วน
Waiting for another pilot…|រង់ចាំអ្នកបើកម្នាក់ទៀត…|ລໍຖ້າຄົນຂັບອີກຄົນ…|กำลังรอผู้เล่นอีกคน…
Match found · Starting shortly|រកឃើញគូ · នឹងចាប់ផ្តើមឆាប់ៗ|ພົບຄູ່ແລ້ວ · ຈະເລີ່ມໄວໆນີ້|จับคู่แล้ว · กำลังจะเริ่ม
Unready|មិនទាន់រួច|ຍັງບໍ່ພ້ອມ|ยังไม่พร้อม
In room|ក្នុងបន្ទប់|ໃນຫ້ອງ|อยู่ในห้อง
Share room|ចែករំលែកបន្ទប់|ແບ່ງປັນຫ້ອງ|แชร์ห้อง
Rivers|ទន្លេ|ແມ່ນ້ຳ|แม่น้ำ
Creators|អ្នកបង្កើត|ຜູ້ສ້າງ|ผู้สร้าง
Support|ជំនួយ|ຊ່ວຍເຫຼືອ|ช่วยเหลือ
Community Edition|កំណែសហគមន៍|ສະບັບຊຸມຊົນ|รุ่นชุมชน
River club|ក្លឹបទន្លេ|ສະໂມສອນແມ່ນ້ຳ|ชมรมสายน้ำ
Race the|ប្រណាំងតាម|ແຂ່ງເຮືອຕາມ|ซิ่งบน
Mekong|មេគង្គ|ແມ່ນ້ຳຂອງ|แม่น้ำโขง
Take the helm of a long-tail boat. Slide through the flags, straighten up, then see who can beat your line.|បើកទូកកន្ទុយវែង បត់អូសកាត់ទង់ រួចតម្រង់ទូក។ ចាំមើលថាអ្នកណាឈ្នះអ្នកបាន!|ຂັບເຮືອຫາງຍາວ ດຣິຟຜ່ານທຸງ ຕັ້ງລຳໃຫ້ຊື່ ແລ້ວລອງເບິ່ງວ່າໃຜຊະນະເຈົ້າໄດ້|จับหางเสือเรือหางยาว ดริฟต์ผ่านธงแล้วตั้งลำให้ตรง มาดูกันว่าใครจะเอาชนะคุณได้
Play now|លេងឥឡូវ|ຫຼິ້ນເລີຍ|เล่นเลย
Spectate|ទស្សនា|ຊົມ|เข้าชม
Race film|វីដេអូប្រណាំង|ວິດີໂອແຂ່ງ|วิดีโอการแข่ง
Local preview · Open two tabs and find a race, then watch in a third.|សាកល្បងលើម៉ាស៊ីននេះ · បើកពីរផ្ទាំងដើម្បីប្រណាំង ហើយមើលក្នុងផ្ទាំងទីបី។|ລອງໃນເຄື່ອງນີ້ · ເປີດສອງແຖບຊອກການແຂ່ງ ແລ້ວເບິ່ງໃນແຖບທີສາມ|ทดสอบในเครื่อง · เปิดสองแท็บเพื่อหาแมตช์ แล้วดูในแท็บที่สาม
River atlas|ផែនទីទន្លេ|ແຜນທີ່ແມ່ນ້ຳ|แผนที่แม่น้ำ
Where will you cast off?|ចេញទូកពីណា?|ຈະອອກເຮືອຈາກໃສ?|จะออกเรือจากไหน
24 sections · 4 countries|២៤ ផ្លូវ · ៤ ប្រទេស|24 ເສັ້ນທາງ · 4 ປະເທດ|24 เส้นทาง · 4 ประเทศ
Choose a start|ជ្រើសចំណុចចាប់ផ្តើម|ເລືອກຈຸດເລີ່ມ|เลือกจุดเริ่มต้น
Shortened routes and imagined scenery. Never use for navigation.|ផ្លូវខ្លីនិងទេសភាពស្រមៃ។ ហាមប្រើសម្រាប់នាំផ្លូវ។|ເສັ້ນທາງຫຍໍ້ແລະວິວສົມມຸດ ຫ້າມໃຊ້ນຳທາງ|เส้นทางย่อและฉากสมมติ ห้ามใช้เพื่อนำทาง
Draw your own river|គូរទន្លេផ្ទាល់ខ្លួន|ແຕ້ມແມ່ນ້ຳຂອງເຈົ້າ|วาดแม่น้ำของคุณ
Tap at least three piers in order. Each point is a stop. This trial has its own temporary progress.|ចុចយ៉ាងតិចបីកំពង់តាមលំដាប់។ រាល់ចំណុចជាកន្លែងឈប់។ លទ្ធផលសាកល្បងជាបណ្តោះអាសន្ន។|ແຕະຢ່າງໜ້ອຍສາມທ່າຕາມລຳດັບ ແຕ່ລະຈຸດແມ່ນບ່ອນຈອດ ເກັບຜົນແຍກຊົ່ວຄາວ|แตะอย่างน้อยสามท่าตามลำดับ แต่ละจุดเป็นที่จอด บันทึกผลทดลองแยกชั่วคราว
Delta|ដីសណ្ដ|ປາກແມ່ນ້ຳ|ปากแม่น้ำ
Limestone hills|ភ្នំថ្មកំបោរ|ພູຫີນປູນ|เขาหินปูน
Highlands|តំបន់ខ្ពង់រាប|ເຂດພູສູງ|ที่สูง
City|ក្រុង|ເມືອງ|เมือง
Undo|មិនធ្វើវិញ|ຍ້ອນກັບ|ย้อนกลับ
Ride it|សាកបើក|ລອງຂັບ|ลองขับ
Save route|រក្សាទុកផ្លូវ|ບັນທຶກເສັ້ນທາງ|บันทึกเส้นทาง
Open route|បើកផ្លូវ|ເປີດເສັ້ນທາງ|เปิดเส้นทาง
Pilot collection|សម្រាំងអ្នកបើក|ຊຸດຄົນຂັບ|คอลเลกชันนักแข่ง
Paint the fleet|លាបពណ៌ទូក|ທາສີເຮືອ|แต่งสีเรือ
Try a colour set on the Swift, take it out solo or submit your own for local review. All designs here are free.|សាកពណ៌លើ Swift បើកម្នាក់ឯង ឬផ្ញើគំរូឱ្យពិនិត្យនៅទីនេះ។ គ្រប់គំរូឥតគិតថ្លៃ។|ລອງສີໃສ່ Swift ຂັບຄົນດຽວ ຫຼື ສົ່ງແບບໃຫ້ກວດໃນເຄື່ອງ ທຸກແບບຟຣີ|ลองสีบน Swift ขับเดี่ยว หรือส่งแบบให้ตรวจในเครื่อง ทุกแบบใช้ฟรี
Open paint studio|បើកស្ទូឌីយ៉ូពណ៌|ເປີດຫ້ອງແຕ່ງສີ|เปิดห้องแต่งสี
Try on|សាក|ລອງ|ลองใช้
Community desk|សហគមន៍|ຊຸມຊົນ|ชุมชน
Know this stretch of river?|ស្គាល់ទន្លេនេះទេ?|ຮູ້ຈັກແມ່ນ້ຳຊ່ວງນີ້ບໍ?|รู้จักแม่น้ำช่วงนี้ไหม
One bend, two directions|មួយកោង ពីរទិស|ໜຶ່ງໂຄ້ງ ສອງທິດ|หนึ่งโค้ง สองทิศ
My race won’t start|ការប្រណាំងមិនចាប់ផ្តើម|ເລີ່ມແຂ່ງບໍ່ໄດ້|เริ่มแข่งไม่ได้
I want to build a route|ខ្ញុំចង់បង្កើតផ្លូវ|ຂ້ອຍຢາກສ້າງເສັ້ນທາງ|อยากสร้างเส้นทาง
River correction|កែទន្លេ|ແກ້ໄຂແມ່ນ້ຳ|แก้ไขข้อมูลแม่น้ำ
Game support|ជំនួយហ្គេម|ຊ່ວຍເຫຼືອເກມ|ความช่วยเหลือเกม
Place or issue|ទីតាំង ឬបញ្ហា|ສະຖານທີ່ ຫຼື ບັນຫາ|สถานที่หรือปัญหา
Details · Leave out personal information|ពត៌មានលម្អិត · កុំដាក់ព័ត៌មានផ្ទាល់ខ្លួន|ລາຍລະອຽດ · ຢ່າໃສ່ຂໍ້ມູນສ່ວນຕົວ|รายละเอียด · งดใส่ข้อมูลส่วนตัว
Save for local review|រក្សាទុកឱ្យពិនិត្យក្នុងម៉ាស៊ីន|ບັນທຶກໃຫ້ກວດໃນເຄື່ອງ|บันทึกเพื่อตรวจในเครื่อง
My submissions|អ្វីដែលខ្ញុំផ្ញើ|ລາຍການທີ່ສົ່ງ|รายการที่ส่ง
Refresh replies|ផ្ទុកការឆ្លើយឡើងវិញ|ໂຫຼດຄຳຕອບໃໝ່|รีเฟรชคำตอบ
Real river bends, shorter rides. Scenery is imagined.|ផ្លូវកោងតាមទន្លេពិត ចម្ងាយខ្លី។ ទេសភាពស្រមៃ។|ໂຄ້ງນ້ຳຈິງ ໄລຍະສັ້ນ ວິວສົມມຸດ|โค้งน้ำจริง ระยะทางย่อ ฉากสมมติ
Places adapted from|ទីកន្លែងយោងតាម|ສະຖານທີ່ອ້າງອີງຈາກ|สถานที่อ้างอิงจาก
To|ទៅ|ໄປ|ไป
min|នាទី|ນາທີ|นาที
No hits|កុំឱ្យបុក|ຫ້າມຕຳ|ห้ามชน
Win in time with 60% of gates · 3 in a row boosts speed|ឈ្នះទាន់ពេល និងឆ្លង៦០%នៃច្រក · ៣ ជាប់គ្នាបង្កើនល្បឿន|ຊະນະທັນເວລາ ຜ່ານ 60% ຂອງປະຕູ · 3 ຕິດກັນເພີ່ມຄວາມໄວ|ชนะทันเวลา ผ่าน 60% ของประตู · ผ่านติดกัน 3 ประตูเพิ่มความเร็ว
Follow the arrows · Hit each gate for +150|តាមព្រួញ · រាល់ច្រក +150|ຕາມລູກສອນ · ຜ່ານແຕ່ລະປະຕູ +150|ตามลูกศร · ผ่านแต่ละประตู +150
Race long-tail boats through floating markets or explore 24 river sections across four countries.|ប្រណាំងទូកកន្ទុយវែងកាត់ផ្សារទឹក ឬរុករក២៤ផ្លូវនៅបួនប្រទេស។|ແຂ່ງເຮືອຫາງຍາວຜ່ານຕະຫຼາດນ້ຳ ຫຼືສຳຫຼວດ 24 ເສັ້ນທາງໃນສີ່ປະເທດ|แข่งเรือหางยาวผ่านตลาดน้ำ หรือสำรวจ 24 เส้นทางในสี่ประเทศ
Language|ភាសា|ພາສາ|ภาษา
MekongDrift · River racing|MekongDrift · ប្រណាំងទូក|MekongDrift · ແຂ່ງເຮືອ|MekongDrift · แข่งเรือ
Race long-tail boats through floating markets or explore four countries.|ប្រណាំងទូកកន្ទុយវែងកាត់ផ្សារទឹក ឬរុករកបួនប្រទេស។|ແຂ່ງເຮືອຫາງຍາວຜ່ານຕະຫຼາດນ້ຳ ຫຼືສຳຫຼວດສີ່ປະເທດ|แข่งเรือหางยาวผ่านตลาดน้ำ หรือออกสำรวจสี่ประเทศ
Launching the boat…|កំពុងចេញទូក…|ກຳລັງອອກເຮືອ…|กำลังออกเรือ…
Vietnam|វៀតណាម|ຫວຽດນາມ|เวียดนาม
Cambodia|កម្ពុជា|ກຳປູເຈຍ|กัมพูชา
Laos|ឡាវ|ລາວ|ลาว
Thailand|ថៃ|ໄທ|ไทย
Solo|ម្នាក់ឯង|ຄົນດຽວ|เดี่ยว
Local duel|ប្រកួតគ្នា|ແຂ່ງຄູ່|ผลัดกัน
Online|អនឡាញ|ອອນລາຍ|ออนไลน์
Explore|រុករក|ສຳຫຼວດ|สำรวจ
Start race|ចាប់ផ្តើម|ເລີ່ມແຂ່ງ|เริ่มแข่ง
Start duel|ចាប់ផ្តើមប្រកួត|ເລີ່ມແຂ່ງຄູ່|เริ่มดวล
Pilot 1 · Start|អ្នកបើកទី ១ · ចាប់ផ្តើម|ຄົນຂັບ 1 · ເລີ່ມ|ผู้เล่น 1 · เริ่ม
Ride endless|បើកឥតឈប់|ແລ່ນບໍ່ສິ້ນສຸດ|แล่นไม่สิ้นสุด
Garage|យានដ្ឋាន|ອູ່ເຮືອ|อู่เรือ
Village Sprint|ប្រណាំងតាមភូមិ|ແຂ່ງຜ່ານບ້ານ|ซิ่งผ่านหมู่บ้าน
Floating Market|ផ្សារទឹក|ຕະຫຼາດນ້ຳ|ตลาดน้ำ
Monsoon Madness|ព្យុះមូសុង|ພາຍຸມໍລະສຸມ|ฝ่ามรสุม
Lantern Run|រាត្រីគោម|ຄືນໂຄມໄຟ|คืนโคมไฟ
Endless River|ទន្លេឥតចុង|ແມ່ນ້ຳບໍ່ມີທ້າຍ|สายน้ำไร้ปลายทาง
Finish cruise & collect credits|បញ្ចប់ និងទទួលកាក់|ຈົບແລະຮັບຫຼຽນ|จบการเดินทางและรับเหรียญ
Lv|វគ្គ|ດ່ານ|ด่าน
Level|វគ្គ|ດ່ານ|ด่าน
gates per level|ច្រកក្នុងមួយកម្រិត|ປະຕູຕໍ່ດ່ານ|ประตูต่อด่าน
gates|ច្រក|ປະຕູ|ประตู
Drift through the flags, then straighten up.|បត់អូសកាត់ទង់ រួចតម្រង់ទូក។|ດຣິຟຜ່ານທຸງ ແລ້ວຕັ້ງເຮືອໃຫ້ຊື່|ดริฟต์ผ่านธงแล้วตั้งลำให้ตรง
Skim past fruit boats without clipping them.|បើកកៀកទូកផ្លែឈើដោយកុំឱ្យប៉ះ។|ແລ່ນສຽດເຮືອໝາກໄມ້ໂດຍບໍ່ຕຳ|เฉียดเรือผลไม้โดยไม่ชน
Steer into the current before the bend.|បើកទល់ចរន្តមុនដល់ផ្លូវកោង។|ຫັນທວນກະແສກ່ອນຮອດທາງໂຄ້ງ|หันหัวเรือทวนกระแสก่อนเข้าโค้ง
Watch for boats in the shadows.|ប្រយ័ត្នទូកក្នុងស្រមោល។|ລະວັງເຮືອໃນເງົາມືດ|ระวังเรือที่ซ่อนในเงามืด
Eight gates per level. Pause to bank your run.|៨ ច្រកក្នុងមួយកម្រិត។ ផ្អាកដើម្បីរក្សាពិន្ទុ។|8 ປະຕູຕໍ່ດ່ານ ຢຸດເພື່ອເກັບຄະແນນ|8 ประตูต่อด่าน หยุดเพื่อเก็บคะแนน
Take turns on this device. Chase the first pilot’s ghost and beat their score.|ប្តូរវេនលេងលើឧបករណ៍នេះ។ ដេញតាមទូកស្រមោល ហើយយកឈ្នះពិន្ទុ។|ຜັດກັນຫຼິ້ນ ໄລ່ຕາມເຮືອເງົາແລະເອົາຊະນະຄະແນນ|ผลัดกันเล่นเครื่องนี้ ไล่ตามเรือเงาแล้วทำคะแนนให้สูงกว่า
Auto throttle · Hold left or right|បង្កើនល្បឿនស្វ័យប្រវត្តិ · ចុចឆ្វេង ឬស្តាំ|ເລັ່ງອັດຕະໂນມັດ · ກົດຊ້າຍ ຫຼື ຂວາ|เร่งอัตโนมัติ · กดซ้ายหรือขวาค้าง
Auto throttle · Steer with A / D or ← / →|ល្បឿនស្វ័យប្រវត្តិ · ប្រើ A / D ឬ ← / →|ເລັ່ງອັດຕະໂນມັດ · ໃຊ້ A / D ຫຼື ← / →|เร่งอัตโนมัติ · บังคับด้วย A / D หรือ ← / →
Drift school|រៀនបត់អូស|ຮຽນດຣິຟ|ฝึกดริฟต์
Practice|ហាត់|ຝຶກ|ฝึก
Hold left|ចុចឆ្វេងជាប់|ກົດຊ້າຍຄ້າງ|กดซ้ายค้าง
Release to straighten|លែងដើម្បីតម្រង់|ປ່ອຍເພື່ອຕັ້ງລຳ|ปล่อยเพื่อตั้งลำ
Coast to the flags|បណ្តែតដល់ទង់|ປ່ອຍໄປຫາທຸງ|ปล่อยไหลไปที่ธง
Release|លែង|ປ່ອຍ|ปล่อย
Clean exit!|ចេញបានល្អ!|ອອກໂຄ້ງດີ!|ออกโค้งสวย!
Try that bend again|សាកបត់ម្ដងទៀត|ລອງໂຄ້ງນັ້ນອີກ|ลองโค้งนั้นอีกครั้ง
Race log and leaderboard|កំណត់ត្រា និងចំណាត់ថ្នាក់|ບັນທຶກແລະອັນດັບ|บันทึกและอันดับ
Trophies|ពាន|ຖ້ວຍ|ถ้วย
Boat setup|ការកំណត់ទូក|ຕັ້ງຄ່າເຮືອ|แต่งเรือ
Personal best|កំណត់ត្រាផ្ទាល់ខ្លួន|ສະຖິຕິສ່ວນຕົວ|สถิติส่วนตัว
Graphics|រូបភាព|ພາບ|ภาพ
Graphics settings|កំណត់រូបភាព|ຕັ້ງຄ່າພາບ|ตั้งค่าภาพ
Basic|មូលដ្ឋាន|ພື້ນຖານ|พื้นฐาน
Comfort|ស្រួលភ្នែក|ສະບາຍຕາ|สบายตา
Cinematic|ភាពយន្ត|ຮູບເງົາ|ภาพยนตร์
Fewer effects for slower phones.|បន្ថយបែបផែនសម្រាប់ទូរសព្ទយឺត។|ຫຼຸດເອັບເຟັກສຳລັບມືຖືຊ້າ|ลดเอฟเฟกต์สำหรับมือถือที่ช้า
Water reflections with gentler motion.|ទឹកឆ្លុះ និងចលនាទន់ភ្លន់។|ເງົານ້ຳ ແລະ ການເຄື່ອນໄຫວນຸ່ມນວນ|เงาสะท้อนน้ำและการเคลื่อนไหวที่นุ่มนวล
Full lighting and spray. Uses more battery.|ពន្លឺ និងទឹកខ្ទាតពេញលេញ។ ស៊ីថ្មច្រើន។|ແສງແລະລະອອງນ້ຳເຕັມຮູບແບບ ໃຊ້ແບັດຫຼາຍຂຶ້ນ|เปิดแสงและละอองน้ำเต็มรูปแบบ ใช้แบตมากขึ้น
Change camera|ប្ដូរកាមេរ៉ា|ປ່ຽນກ້ອງ|เปลี่ยนกล้อง
Engine sound|សំឡេងម៉ាស៊ីន|ສຽງຈັກ|เสียงเครื่องยนต์
Chase|តាមក្រោយ|ຕາມຫຼັງ|ไล่ตาม
Cockpit|កន្លែងបើក|ບ່ອນຂັບ|ที่นั่งคนขับ
Cinema|ភាពយន្ត|ຮູບເງົາ|ภาพยนตร์
High chase|តាមពីលើ|ຕາມຈາກສູງ|ตามมุมสูง
Waterline|ផ្ទៃទឹក|ຜິວນ້ຳ|ผิวน้ำ
Free ride|បើកសេរី|ຂັບອິດສະຫຼະ|ขับอิสระ
Free roam|ដំណើរសេរី|ລ່ອງເຮືອເສລີ|ล่องเรืออิสระ
Map|ផែនទី|ແຜນທີ່|แผนที่
River Passport|លិខិតឆ្លងទន្លេ|ໜັງສືຜ່ານແດນທາງນ້ຳ|พาสปอร์ตสายน้ำ
River radio|វិទ្យុទន្លេ|ວິທະຍຸແມ່ນ້ຳ|วิทยุริมแม่น้ำ
More rivers|ទន្លេផ្សេងទៀត|ແມ່ນ້ຳອື່ນ|แม่น้ำอื่น
More|បន្ថែម|ເພີ່ມ|เพิ่มเติม
Last position|ទីតាំងចុងក្រោយ|ຈຸດຫຼ້າສຸດ|จุดล่าสุด
Cast off from|ចេញពី|ອອກຈາກ|ออกจาก
Cast off|ចេញទូក|ອອກເຮືອ|ออกเรือ
Keep sailing across regions|បន្តឆ្លងតំបន់|ແລ່ນຂ້າມເຂດຕໍ່|เดินทางข้ามเขตต่อ
Pier job|ការងារកំពង់ផែ|ວຽກທ່າເຮືອ|งานที่ท่า
Downriver|តាមទឹក|ຕາມນ້ຳ|ตามน้ำ
Upriver|បញ្ច្រាសទឹក|ທວນນ້ຳ|ทวนน้ำ
Turn back|ត្រឡប់ក្រោយ|ຫັນກັບ|กลับลำ
Choose a river|ជ្រើសទន្លេ|ເລືອກແມ່ນ້ຳ|เลือกแม่น้ำ
Falls run|ប្រណាំងចុះទឹកធ្លាក់|ລ່ອງນ້ຳຕົກ|ล่องน้ำตก
Downhill|ចុះជម្រាល|ລົງຄ້ອຍ|ลงเขา
Start upstream|ចាប់ផ្តើមពីខ្សែទឹកខាងលើ|ເລີ່ມຈາກຕົ້ນນ້ຳ|เริ่มที่ต้นน้ำ
River Cup|ពានទន្លេ|ຂັນແມ່ນ້ຳ|ถ้วยสายน้ำ
Race two crews|ប្រណាំងនឹងពីរក្រុម|ແຂ່ງກັບສອງທີມ|แข่งกับสองทีม
Anchor to fish or refuel|បោះយុថ្កាដើម្បីស្ទូចត្រី ឬចាក់សាំង|ຈອດເພື່ອຕຶກປາ ຫຼື ຕື່ມນ້ຳມັນ|ทอดสมอเพื่อตกปลาหรือเติมน้ำมัน
places visited|ទីតាំងបានទៅដល់|ບ່ອນທີ່ໄປແລ້ວ|สถานที่ที่ไปแล้ว
places|ទីតាំង|ສະຖານທີ່|สถานที่
Music on|បើកភ្លេង|ເປີດເພງ|เปิดเพลง
Music off|បិទភ្លេង|ປິດເພງ|ปิดเพลง
Wave|គ្រវីដៃ|ໂບກມື|โบกมือ
Stage|ដំណាក់កាល|ດ່ານ|ด่าน
Gate|ច្រក|ປະຕູ|ประตู
Boost|បន្ថែមល្បឿន|ເລັ່ງ|เร่ง
Coins|កាក់|ຫຼຽນ|เหรียญ
Trust|ទំនុកចិត្ត|ຄວາມໄວ້ໃຈ|ความไว้ใจ
Trade|ជួញដូរ|ຄ້າຂາຍ|ค้าขาย
Slow|យឺត|ຊ້າ|ช้า
Fast|លឿន|ໄວ|เร็ว
Cruise|ជិះលេង|ລ່ອງເຮືອ|ล่องเรือ
Pause to turn back or change speed|ផ្អាកដើម្បីបត់ក្រោយ ឬប្តូរល្បឿន|ຢຸດເພື່ອຫັນກັບ ຫຼື ປ່ຽນຄວາມໄວ|พักเพื่อกลับลำหรือเปลี่ยนความเร็ว
Next|បន្ទាប់|ຕໍ່ໄປ|ถัดไป
Transfer|ប្ដូរផ្លូវ|ປ່ຽນເສັ້ນທາງ|เปลี่ยนเส้นทาง
Pause|ផ្អាក|ຢຸດ|พัก
Steer with A / D, the arrow keys or either thumb.|បញ្ជាទូកដោយប្រើ A / D គ្រាប់ចុចព្រួញ ឬមេដៃ។|ບັງຄັບເຮືອດ້ວຍ A / D, ປຸ່ມລູກສອນ ຫຼື ນິ້ວໂປ້.|บังคับด้วย A / D ปุ่มลูกศร หรือนิ้วโป้ง
Slow / Fast change speed. Hold Brake and turn to drift.|យឺត / លឿន ដើម្បីប្ដូរល្បឿន។ ចុចហ្វ្រាំងជាប់ ហើយបត់ដើម្បីអូសទូក។|ຊ້າ / ໄວ ປ່ຽນຄວາມໄວ. ກົດເບຣກຄ້າງໄວ້ແລ້ວລ້ຽວເພື່ອດຣິຟ.|แตะช้า / เร็วเพื่อปรับความเร็ว กดเบรกค้างแล้วเลี้ยวเพื่อดริฟต์
Chain three gates for a boost. Hits cost points and damage the hull.|ឆ្លងច្រកបីជាប់គ្នាដើម្បីបង្កើនល្បឿន។ បុកនឹងបាត់ពិន្ទុ និងខូចតួទូក។|ຜ່ານສາມປະຕູຕິດກັນເພື່ອເພີ່ມຄວາມໄວ. ການຕຳເຮັດໃຫ້ເສຍຄະແນນ ແລະ ລຳເຮືອເສຍຫາຍ.|ผ่านสามประตูติดกันเพื่อเร่งความเร็ว การชนทำให้เสียคะแนนและตัวเรือเสียหาย
Gold coins earn 25 points and 1 credit. Blue arrows give a boost.|កាក់មាសមួយផ្ដល់ 25 ពិន្ទុ និង 1 ក្រេឌីត។ ព្រួញខៀវបង្កើនល្បឿន។|ຫຼຽນຄຳໃຫ້ 25 ຄະແນນ ແລະ 1 ເຄຣດິດ. ລູກສອນສີຟ້າຊ່ວຍເລັ່ງຄວາມໄວ.|เหรียญทองให้ 25 คะแนนและ 1 เครดิต ลูกศรสีฟ้าช่วยเร่งความเร็ว
Paused|បានផ្អាក|ຢຸດຊົ່ວຄາວ|หยุดชั่วคราว
Resume|បន្ត|ຫຼິ້ນຕໍ່|เล่นต่อ
Dock|កំពង់ផែ|ທ່າເຮືອ|ท่าเรือ
Back to dock|ត្រឡប់កំពង់ផែ|ກັບທ່າເຮືອ|กลับท่าเรือ
Close|បិទ|ປິດ|ปิด
Exit|ចេញ|ອອກ|ออก
Steer left|បត់ឆ្វេង|ລ້ຽວຊ້າຍ|เลี้ยวซ้าย
Steer right|បត់ស្តាំ|ລ້ຽວຂວາ|เลี้ยวขวา
Score|ពិន្ទុ|ຄະແນນ|คะแนน
◀  Left|◀ ឆ្វេង|◀ ຊ້າຍ|◀ ซ้าย
Right  ▶|ស្តាំ ▶|ຂວາ ▶|ขวา ▶
◆  On line|◆ ត្រូវផ្លូវ|◆ ຖືກທາງ|◆ ตรงแนว
Clean exit|ចេញបានល្អ|ອອກໂຄ້ງດີ|ออกโค้งสวย
Clean|ឆ្លងបានល្អ|ຜ່ານງາມ|ผ่านสวย
Close pass|ឆ្លងកាត់ជិត|ຜ່ານໃກ້|เฉียดเรือ
Missed gate|ខកច្រក|ພາດປະຕູ|พลาดประตู
Bank hit|បុកច្រាំង|ຕຳຝັ່ງ|ชนฝั่ง
Rock hit|បុកថ្ម|ຕຳຫີນ|ชนหิน
Traffic hit|បុកទូក|ຕຳເຮືອ|ชนเรือ
Hull broken!|ទូកបែក!|ເຮືອແຕກ!|เรือพัง!
Back afloat|បន្តដំណើរ|ໄປຕໍ່|ไปต่อ
Repairing|កំពុងជួសជុល|ກຳລັງສ້ອມ|กำลังซ่อม
Relaunching…|កំពុងចេញទូក…|ກຳລັງອອກເຮືອ…|กำลังออกเรือ…
Straighten!|តម្រង់ទូក!|ຕັ້ງລຳ!|ตั้งลำ!
Drift ready|ត្រៀមបត់អូស|ພ້ອມດຣິຟ|พร้อมดริฟต์
drifts|ដងបត់អូស|ດຣິຟ|ดริฟต์
Current|ចរន្តទឹក|ກະແສນ້ຳ|กระแสน้ำ
Waiting for other pilots|រង់ចាំអ្នកផ្សេង|ລໍຖ້າຄົນອື່ນ|รอผู้เล่นคนอื่น
Finish|បញ្ចប់|ຈົບ|จบ
GO|ទៅ|ໄປ|ไป
Hull|តួទូក|ລຳເຮືອ|ตัวเรือ
Fuel|ប្រេង|ນ້ຳມັນ|เชื้อเพลิง
Reserve|បម្រុង|ສຳຮອງ|สำรอง
Raise anchor|លើកយុថ្កា|ຍົກສະໝໍ|ถอนสมอ
Tap Brake to stop · Go to resume|ចុចហ្វ្រាំងដើម្បីឈប់ · ទៅដើម្បីបន្ត|ກົດເບຣກເພື່ອຢຸດ · ໄປເພື່ອຂັບຕໍ່|แตะเบรกเพื่อหยุด · แตะไปเพื่อขับต่อ
Hold Brake · Slide ◀ on ▶ to drift left|ចុចហ្វ្រាំងជាប់ រួចអូសប៊ូតុង ▶ ទៅឆ្វេង|ກົດເບຣກຄ້າງ ແລ້ວເລື່ອນປຸ່ມ ▶ ໄປຊ້າຍ|กดเบรกค้างแล้วลากปุ่ม ▶ ไปทางซ้าย
Anchor|បោះយុថ្កា|ຈອດເຮືອ|ทอดสมอ
Pick a pier. Reach the next one for a stamp and 20 credits on your first visit.|ជ្រើសកំពង់ផែ។ ទៅកំពង់ថ្មីដើម្បីទទួលត្រា និង២០កាក់។|ເລືອກທ່າເຮືອ ຮັບກາປະທັບແລະ 20 ຫຼຽນເມື່ອເຖິງທ່າໃໝ່|เลือกท่าเรือ เมื่อถึงท่าใหม่ครั้งแรก รับตราประทับและ 20 เหรียญ
Shortened rides with imagined scenery. Switch sections at Khone Falls and between Pakse and the Mun. For play only.|ផ្លូវខ្លីនិងទេសភាពស្រមៃ។ ប្ដូរផ្លូវនៅទឹកធ្លាក់ខោន និងរវាងប៉ាក់សេនិងទន្លេមូន។ សម្រាប់តែហ្គេម។|ເສັ້ນທາງຫຍໍ້ແລະວິວສົມມຸດ ປ່ຽນເສັ້ນທາງທີ່ຄອນພະເພັງ ແລະ ລະຫວ່າງປາກເຊກັບແມ່ນ້ຳມູນ ສຳລັບເກມເທົ່ານັ້ນ|เส้นทางย่อและฉากสมมติ เปลี่ยนช่วงที่น้ำตกคอนพะเพ็งและระหว่างปากเซกับแม่น้ำมูล ใช้ในเกมเท่านั้น
Overview|ទិដ្ឋភាពទូទៅ|ພາບລວມ|ภาพรวม
Zoom in|ពង្រីក|ຂະຫຍາຍ|ขยาย
Visitor|ភ្ញៀវ|ແຂກ|ผู้มาเยือน
Trader|អ្នកជួញដូរ|ພໍ່ຄ້າ|พ่อค้า
Regular|អតិថិជនប្រចាំ|ລູກຄ້າປະຈຳ|ขาประจำ
Local hero|វីរជនប្រចាំភូមិ|ວິລະຊົນທ້ອງຖິ່ນ|ฮีโร่ประจำถิ่น
jobs done|ការងាររួចរាល់|ວຽກສຳເລັດ|งานสำเร็จ
credits|កាក់|ຫຼຽນ|เหรียญ
River|ទន្លេ|ແມ່ນ້ຳ|แม่น้ำ
Pomelos|ក្រូចថ្លុង|ໝາກກ້ຽງໃຫຍ່|ส้มโอ
Woven mats|កន្ទេល|ສາດ|เสื่อทอ
Coffee beans|គ្រាប់កាហ្វេ|ເມັດກາເຟ|เมล็ดกาแฟ
Rice sacks|បាវអង្ករ|ເປົາເຂົ້າ|กระสอบข้าว
Passengers|អ្នកដំណើរ|ຜູ້ໂດຍສານ|ผู้โดยสาร
Orchard lights|ភ្លើងក្នុងចម្ការ|ແສງໄຟສວນໝາກໄມ້|แสงไฟในสวนผลไม้
Lantern ferry|សាឡាងគោម|ເຮືອຂ້າມຟາກໂຄມໄຟ|เรือข้ามฟากโคมไฟ
Island lights|ភ្លើងលើកោះ|ແສງໄຟເກາະ|แสงไฟบนเกาะ
Mun regatta|ប្រណាំងទូកទន្លេមូន|ແຂ່ງເຮືອແມ່ນ້ຳມູນ|แข่งเรือแม่น้ำมูล
Tall timber piles and shaded stairs|សសរឈើខ្ពស់ និងជណ្តើរម្លប់|ເສົາໄມ້ສູງ ແລະ ຂັ້ນໄດຮົ່ມ|เสาไม้สูงและบันไดในร่ม
Bamboo screens and drying racks|រនាំងឫស្សី និងរានហាល|ມູ່ລີ່ໄມ້ໄຜ່ແລະຮາວຕາກ|ม่านไม้ไผ่และราวตาก
Steep gables and long-tail landings|ដំបូលចោត និងកំពង់ទូកកន្ទុយវែង|ຫຼັງຄາຊັນແລະທ່າເຮືອຫາງຍາວ|หน้าจั่วสูงและท่าเรือหางยาว
Fruit baskets and corrugated roofs|កន្ត្រកផ្លែឈើ និងដំបូលស័ង្កសី|ກະຕ່າໝາກໄມ້ແລະຫຼັງຄາສັງກະສີ|ตะกร้าผลไม้และหลังคาสังกะสี
Fish|ត្រី|ປາ|ปลา
Sell fish|លក់ត្រី|ຂາຍປາ|ขายปลา
Service|ថែទាំ|ບຳລຸງ|บำรุงเรือ
Paint|លាបពណ៌|ທາສີ|ทาสี
Set sail|បន្តដំណើរ|ອອກເຮືອ|ออกเรือ
At anchor|ចតទូក|ຈອດເຮືອ|จอดเรือ
Open water|កណ្ដាលទន្លេ|ກາງນ້ຳ|กลางน้ำ
Tank full · Hull repaired · Oil checked|ប្រេងពេញ · ជួសជុលរួច · ពិនិត្យប្រេងម៉ាស៊ីនរួច|ນ້ຳມັນເຕັມ · ສ້ອມແລ້ວ · ກວດນ້ຳມັນຈັກແລ້ວ|น้ำมันเต็ม · ซ่อมเรือแล้ว · เช็กน้ำมันเครื่องแล้ว
Paint saved|រក្សាពណ៌រួច|ບັນທຶກສີແລ້ວ|บันทึกสีแล้ว
Sell at a local pier|លក់នៅកំពង់ផែ|ຂາຍຢູ່ທ່າເຮືອ|ขายที่ท่าเรือ
Ready for another cast?|ស្ទូចម្ដងទៀតទេ?|ຕຶກອີກບໍ?|เหวี่ยงเบ็ดอีกไหม
Checkpoint saved · Free service|រក្សាទុកហើយ · ថែទាំឥតគិតថ្លៃ|ບັນທຶກແລ້ວ · ບໍລິການຟຣີ|บันทึกแล้ว · บริการฟรี
Saved · Find a pier to trade or refuel|រក្សាទុកហើយ · ទៅកំពង់ផែដើម្បីទិញលក់ ឬចាក់សាំង|ບັນທຶກແລ້ວ · ຊອກທ່າເຮືອເພື່ອຄ້າຂາຍ ຫຼື ຕື່ມນ້ຳມັນ|บันทึกแล้ว · หาท่าเรือเพื่อค้าขายหรือเติมน้ำมัน
Cancel|បោះបង់|ຍົກເລີກ|ยกเลิก
Reel in|ទាញខ្សែ|ດຶງເບັດ|ดึงเบ็ด
Caught!|ស្ទូចបានហើយ!|ໄດ້ປາແລ້ວ!|ได้ปลาแล้ว!
Watch the float…|មើលពោង…|ເບິ່ງທຸ່ນ…|มองทุ่น…
A bite! Reel now!|ត្រីស៊ីហើយ! ទាញឥឡូវ!|ປາກິນແລ້ວ! ດຶງເລີຍ!|ปลากินเบ็ดแล้ว! ดึงเลย!
Drag to spin|អូសដើម្បីបង្វិល|ລາກເພື່ອໝຸນ|ลากเพื่อหมุน
Full visor|កញ្ចក់ពេញមុខ|ແວ່ນເຕັມໜ້າ|กระบังเต็มหน้า
Sun peak|របាំងថ្ងៃ|ບັງແດດ|บังแดด
Goggles|វ៉ែនតា|ແວ່ນຕາ|แว่นกันลม
Balanced handling|មានលំនឹង|ສົມດຸນ|สมดุล
Long slides|អូសវែង|ດຣິຟຍາວ|ดริฟต์ไกล
Extra grip|កាន់ទឹកល្អ|ເກາະນ້ຳດີ|เกาะน้ำดี
Classic|បុរាណ|ຄລາສສິກ|คลาสสิก
Gold|មាស|ທອງ|ทอง
Carbon|កាបូន|ຄາບອນ|คาร์บอน
Coral|ផ្កាថ្ម|ປະກາລັງ|ปะการัง
Jade|ត្បូងបៃតង|ຢົກ|หยก
Saffron|លឿងទុំ|ເຫຼືອງເຂັ້ມ|เหลืองทอง
Cobalt|ខៀវចាស់|ຟ້າເຂັ້ມ|น้ำเงิน
Orchid|ស្វាយ|ມ່ວງ|ม่วง
Customize|កែតម្រូវ|ປັບແຕ່ງ|ปรับแต่ง
Upgrade to Tuned first.|ដំឡើងម៉ាស៊ីនកែសិន។|ອັບເກຣດຂັ້ນປັບແຕ່ງກ່ອນ|อัปเกรดเป็นเครื่องแต่งก่อน
Earn|រកបន្ថែម|ຫາອີກ|หาเพิ่มอีก
more credits.|កាក់។|ຫຼຽນ|เหรียญ
Course link|តំណផ្លូវប្រណាំង|ລິ້ງສະໜາມແຂ່ງ|ลิงก์สนาม
Copy link|ចម្លងតំណ|ສຳເນົາລິ້ງ|คัดลอกลิงก์
Link copied|ចម្លងតំណរួច|ສຳເນົາລິ້ງແລ້ວ|คัดลอกลิงก์แล้ว
Select Copy on your device.|ជ្រើស ចម្លង លើឧបករណ៍របស់អ្នក។|ເລືອກ ສຳເນົາ ໃນອຸປະກອນ|เลือกคัดลอกบนอุปกรณ์
Local preview · This link works on this device only.|សាកល្បង · តំណនេះប្រើបានតែលើឧបករណ៍នេះ។|ທົດລອງ · ລິ້ງນີ້ໃຊ້ໄດ້ໃນເຄື່ອງນີ້ເທົ່ານັ້ນ|ทดลองเล่น · ลิงก์นี้ใช้ได้เฉพาะเครื่องนี้
Opens this course in Solo.|បើកផ្លូវនេះសម្រាប់លេងម្នាក់ឯង។|ເປີດສະໜາມນີ້ເພື່ອຫຼິ້ນຄົນດຽວ|เปิดสนามนี้ในโหมดเล่นคนเดียว
Ride quality|គុណភាពរូបភាព|ຄຸນນະພາບພາບ|คุณภาพภาพ
Close map|បិទផែនទី|ປິດແຜນທີ່|ปิดแผนที่
Boat garage|យានដ្ឋានទូក|ອູ່ເຮືອ|อู่เรือ
Make it yours.|តុបតែងតាមចិត្ត|ແຕ່ງຕາມໃຈ|แต่งในแบบคุณ
Boat|ទូក|ເຮືອ|เรือ
Pilot|អ្នកបើក|ຄົນຂັບ|คนขับ
Engine|ម៉ាស៊ីន|ຈັກ|เครื่องยนต์
Trim|គែម|ຂອບ|ขอบ
Helmet|មួកសុវត្ថិភាព|ໝວກກັນກະທົບ|หมวกกันน็อก
Stock|ដើម|ເດີມ|เดิม
Tuned|កែលម្អ|ແຕ່ງ|แต่ง
Find race|ស្វែងរកប្រកួត|ຊອກການແຂ່ງ|หาแมตช์
Find a race|ស្វែងរកប្រកួត|ຊອກການແຂ່ງ|หาแมตช์
Watch live|មើលផ្ទាល់|ເບິ່ງສົດ|ชมสด
Public · Starts with 2–4 pilots. Anyone can watch.|សាធារណៈ · ២–៤ នាក់។ គ្រប់គ្នាអាចមើលបាន។|ສາທາລະນະ · 2–4 ຄົນ ໃຜກໍເບິ່ງໄດ້|สาธารณะ · เริ่มที่ 2–4 คน ทุกคนเข้าชมได้
King of the Mekong|ស្តេចមេគង្គ|ເຈົ້າແຫ່ງແມ່ນ້ຳຂອງ|เจ้าสายน้ำโขง
Invite or share|អញ្ជើញ ឬចែករំលែក|ເຊີນ ຫຼື ແບ່ງປັນ|เชิญหรือแชร์
Race a friend|ប្រណាំងជាមួយមិត្ត|ແຂ່ງກັບໝູ່|แข่งกับเพื่อน
Share solo course|ចែករំលែកផ្លូវលេងម្នាក់ឯង|ແບ່ງປັນສະໜາມຫຼິ້ນຄົນດຽວ|แชร์สนามเล่นคนเดียว
Private race|បន្ទប់ឯកជន|ຫ້ອງສ່ວນຕົວ|ห้องส่วนตัว
Send the invite and keep this room open.|ផ្ញើការអញ្ជើញ ហើយទុកបន្ទប់នេះឱ្យនៅបើក។|ສົ່ງຄຳເຊີນແລ້ວເປີດຫ້ອງນີ້ໄວ້|ส่งคำเชิญแล้วเปิดห้องนี้ไว้
Waiting for other pilots…|កំពុងរង់ចាំអ្នកផ្សេង…|ລໍຖ້າຄົນອື່ນ…|กำลังรอผู้เล่นคนอื่น…
Tap Join to reconnect.|ចុច ចូល ដើម្បីភ្ជាប់ម្ដងទៀត។|ກົດ ເຂົ້າ ເພື່ອເຊື່ອມຕໍ່ອີກ|แตะเข้าร่วมเพื่อเชื่อมต่ออีกครั้ง
2–4 pilots · Highest score wins|អ្នកប្រណាំង ២–៤ នាក់ · អ្នកបានពិន្ទុខ្ពស់បំផុតឈ្នះ|ຜູ້ແຂ່ງ 2–4 ຄົນ · ຄະແນນສູງສຸດຊະນະ|ผู้เล่น 2–4 คน · คะแนนสูงสุดชนะ
Offline. Waiting for signal…|គ្មានអ៊ីនធឺណិត។ កំពុងរង់ចាំសញ្ញា…|ອອບລາຍ ລໍຖ້າສັນຍານ…|ออฟไลน์ กำลังรอสัญญาณ…
Reconnecting…|កំពុងភ្ជាប់ឡើងវិញ…|ກຳລັງເຊື່ອມຄືນ…|กำลังเชื่อมต่อใหม่…
Connection lost. Try joining again.|បាត់ការតភ្ជាប់។ សូមចូលម្ដងទៀត។|ຂາດການເຊື່ອມຕໍ່ ລອງເຂົ້າໃໝ່|ขาดการเชื่อมต่อ ลองเข้าร่วมอีกครั้ง
Room code or invite|លេខបន្ទប់ ឬការអញ្ជើញ|ລະຫັດ ຫຼື ຄຳເຊີນ|รหัสหรือคำเชิญ
Enter the six characters on the invitation.|បញ្ចូលលេខកូដ ៦ តួពីការអញ្ជើញ។|ໃສ່ລະຫັດ 6 ຕົວຈາກຄຳເຊີນ|กรอกรหัส 6 ตัวจากคำเชิญ
Room not found. Check the invitation or create a new room.|រកមិនឃើញបន្ទប់ទេ។ ពិនិត្យការអញ្ជើញ ឬបង្កើតបន្ទប់ថ្មី។|ບໍ່ພົບຫ້ອງ ກວດຄຳເຊີນ ຫຼື ສ້າງຫ້ອງໃໝ່|ไม่พบห้อง ตรวจสอบคำเชิญหรือสร้างห้องใหม่
Your seat expired. Join a new race.|កន្លែងរបស់អ្នកផុតកំណត់។ ចូលប្រណាំងថ្មី។|ບ່ອນຂອງເຈົ້າໝົດເວລາແລ້ວ ເຂົ້າແຂ່ງໃໝ່|สิทธิ์ในห้องหมดเวลาแล้ว เข้าร่วมการแข่งขันใหม่
Each pilot must tap Ready.|ម្នាក់ៗត្រូវចុច រួចរាល់។|ທຸກຄົນຕ້ອງກົດ ພ້ອມ|ทุกคนต้องแตะพร้อม
Your crew is ready.|ក្រុមរបស់អ្នករួចរាល់ហើយ។|ທີມພ້ອມແລ້ວ|ทุกคนพร้อมแล้ว
Waiting for the host.|កំពុងរង់ចាំម្ចាស់បន្ទប់។|ລໍຖ້າເຈົ້າຂອງຫ້ອງ|กำลังรอเจ้าของห้อง
Online race|ប្រណាំងអនឡាញ|ແຂ່ງອອນລາຍ|แข่งออนไลน์
Online · clock running|អនឡាញ · ពេលវេលាបន្ត|ອອນລາຍ · ເວລາຍັງເດີນ|ออนไลน์ · เวลายังเดินอยู่
Leave the race?|ចាកចេញពីការប្រណាំង?|ອອກຈາກການແຂ່ງຂັນບໍ?|ออกจากการแข่งขันไหม?
Keep racing|បន្តប្រណាំង|ແຂ່ງຕໍ່|แข่งต่อ
Braking. The race continues. Tap Go after returning to move again.|កំពុងហ្វ្រាំង។ ការប្រណាំងនៅតែបន្ត។ ពេលត្រឡប់មកវិញ ចុច ទៅ ដើម្បីបន្ត។|ກຳລັງເບຣກ. ການແຂ່ງຍັງສືບຕໍ່. ເມື່ອກັບມາ ແຕະ ໄປ ເພື່ອໄປຕໍ່.|กำลังเบรก การแข่งขันยังดำเนินต่อ เมื่อกลับมาให้แตะ ไป เพื่อขับต่อ
Could not reach the room. Check your connection.|មិនអាចចូលបន្ទប់បានទេ។ ពិនិត្យអ៊ីនធឺណិត។|ຕິດຕໍ່ຫ້ອງບໍ່ໄດ້. ກວດເບິ່ງອິນເຕີເນັດ.|เชื่อมต่อห้องไม่ได้ ตรวจสอบอินเทอร์เน็ต
Create room|បង្កើតបន្ទប់|ສ້າງຫ້ອງ|สร้างห้อง
or join a friend|ឬចូលជាមួយមិត្ត|ຫຼື ເຂົ້າກັບໝູ່|หรือเข้าร่วมกับเพื่อน
Join|ចូល|ເຂົ້າ|เข้าร่วม
Room code|លេខកូដបន្ទប់|ລະຫັດຫ້ອງ|รหัสห้อง
Share|ចែករំលែក|ແບ່ງປັນ|แชร์
Ready|រួចរាល់|ພ້ອມ|พร้อม
Rematch|ប្រកួតឡើងវិញ|ແຂ່ງອີກ|แข่งอีกครั้ง
Any course|គ្រប់ផ្លូវប្រណាំង|ທຸກສະໜາມ|ทุกสนาม
Countdown in|រាប់ថយក្រោយក្នុង|ນັບຖອຍຫຼັງໃນ|นับถอยหลังใน
Finish all four|បញ្ចប់ទាំង ៤ វគ្គ|ແຂ່ງໃຫ້ຈົບທັງ 4 ສະໜາມ|แข่งให้จบทั้ง 4 สนาม
Next finish|ពេលដល់ទីលើកក្រោយ|ເຂົ້າເສັ້ນໄຊຄັ້ງໜ້າ|เข้าเส้นชัยครั้งถัดไป
River circuit|ជុំប្រណាំងតាមទន្លេ|ແຂ່ງຂັນຕາມແມ່ນ້ຳ|ทัวร์สายน้ำ
Race results|លទ្ធផលប្រណាំង|ຜົນການແຂ່ງ|ผลการแข่งขัน
Time is up|អស់ពេលហើយ|ໝົດເວລາ|หมดเวลา
You win!|អ្នកឈ្នះហើយ!|ເຈົ້າຊະນະແລ້ວ!|คุณชนะ!
Waiting for votes…|កំពុងរង់ចាំអ្នកផ្សេង…|ລໍຖ້າຄົນອື່ນ…|รอผู้เล่นคนอื่น…
Everyone still here must vote for a rematch.|អ្នកដែលនៅក្នុងបន្ទប់ទាំងអស់ត្រូវជ្រើសប្រកួតឡើងវិញ។|ທຸກຄົນໃນຫ້ອງຕ້ອງເລືອກແຂ່ງອີກ.|ทุกคนที่อยู่ในห้องต้องกดแข่งอีกครั้ง
Leave & watch replay|ចាកចេញ ហើយមើលឡើងវិញ|ອອກຈາກຫ້ອງແລ້ວເບິ່ງຄືນ|ออกจากห้องแล้วดูย้อนหลัง
Invitation link|តំណអញ្ជើញ|ລິ້ງເຊີນ|ลิงก์เชิญ
Leave room|ចេញពីបន្ទប់|ອອກຈາກຫ້ອງ|ออกจากห้อง
Copy invite|ចម្លងការអញ្ជើញ|ສຳເນົາຄຳເຊີນ|คัดลอกคำเชิญ
Replay|មើលឡើងវិញ|ເບິ່ງຄືນ|ดูย้อนหลัง
Highlights|ពេលពិសេស|ຈຸດເດັ່ນ|ไฮไลต์
Pilot licence|បណ្ណអ្នកបើក|ໃບຂັບເຮືອ|ใบขับเรือ
Rookie|អ្នកចាប់ផ្ដើម|ມືໃໝ່|มือใหม่
Navigator|អ្នកនាំផ្លូវ|ຜູ້ນຳທາງ|นักนำทาง
Captain|ប្រធានក្រុម|ກັບຕັນ|กัปตัน
River ace|ជើងខ្លាំងទន្លេ|ເຈົ້າແມ່ນ້ຳ|เจ้าแห่งสายน้ำ
to next|ទៀតដើម្បីឡើងកម្រិត|ອີກກ່ອນຂຶ້ນຂັ້ນ|ก่อนเลื่อนขั้น
Race solo best|ប្រណាំងនឹងកំណត់ត្រាខ្លួនឯង|ແຂ່ງກັບສະຖິຕິຕົນເອງ|แข่งกับสถิติของตัวเอง
Race online to get a call sign|ប្រណាំងអនឡាញដើម្បីទទួលឈ្មោះ|ແຂ່ງອອນລາຍເພື່ອຮັບຊື່|แข่งออนไลน์เพื่อรับชื่อประจำตัว
Race online|ប្រណាំងអនឡាញ|ແຂ່ງອອນລາຍ|แข่งออนไลน์
Enter cup|ចូលប្រកួតពាន|ເຂົ້າແຂ່ງຂັນ|ลงแข่งชิงถ้วย
Slide through a gate, then straighten up for a clean exit.|អូសទូកឆ្លងច្រក រួចតម្រង់ទូកឱ្យត្រង់។|ດຣິຟຜ່ານປະຕູ ແລ້ວຕັ້ງເຮືອຊື່.|ดริฟต์ผ่านประตูแล้วตั้งเรือให้ตรงเพื่อออกโค้งได้สวย
Each new star earns 25 credits and 75 XP.|ផ្កាយថ្មីមួយបាន 25 កាក់ និង 75 XP។|ແຕ່ລະດາວໃໝ່ໄດ້ 25 ຫຼຽນ ແລະ 75 XP.|ดาวดวงใหม่ให้ 25 เหรียญและ 75 XP
Finish online to claim a spot|បញ្ចប់ការប្រណាំងអនឡាញដើម្បីចូលតារាង|ແຂ່ງອອນລາຍໃຫ້ຈົບເພື່ອຂຶ້ນອັນດັບ|แข่งออนไลน์ให้จบเพื่อติดอันดับ
Finish an online race to set the first score.|ប្រណាំងអនឡាញដើម្បីដាក់ពិន្ទុដំបូង។|ແຂ່ງອອນລາຍເພື່ອສ້າງຄະແນນທຳອິດ.|แข่งออนไลน์เพื่อทำคะแนนแรก
Beat the cut|ពិន្ទុគោលដៅ|ຄະແນນເປົ້າໝາຍ|คะแนนเป้าหมาย
Checking scores…|កំពុងពិនិត្យពិន្ទុ…|ກຳລັງເບິ່ງຄະແນນ…|กำลังตรวจคะแนน…
Scores unavailable. Try again later.|មិនអាចមើលពិន្ទុបាន។ សូមសាកម្ដងទៀត។|ບໍ່ພົບຄະແນນ ລອງໃໝ່ພາຍຫຼັງ.|ดูคะแนนไม่ได้ ลองอีกครั้งภายหลัง
Top 10 · Resets at midnight UTC|កំពូល 10 · កំណត់ឡើងវិញនៅម៉ោង 00:00 UTC|10 ອັນດັບ · ເລີ່ມໃໝ່ 00:00 UTC|10 อันดับ · รีเซ็ตเวลา 00:00 UTC
Top 10 · Best per driver|កំពូល 10 · ល្អបំផុតតាមអ្នកបើក|10 ອັນດັບ · ດີສຸດຂອງແຕ່ລະຄົນ|10 อันดับ · สถิติสูงสุดของแต่ละคน
Close race log|បិទកំណត់ត្រា|ປິດບັນທຶກ|ปิดบันทึกการแข่งขัน
Next star|ផ្កាយបន្ទាប់|ດາວຕໍ່ໄປ|ดาวถัดไป
Course mastered|ឈ្នះផ្កាយទាំងអស់|ໄດ້ດາວຄົບແລ້ວ|เก็บดาวครบแล้ว
New solo ghost · Race it in Trophies|គូប្រកួតថ្មី · ប្រណាំងក្នុងពានរង្វាន់|ເງົາໃໝ່ · ແຂ່ງໃນເມນູລາງວັນ|เงาสถิติใหม่ · แข่งได้ในเมนูถ้วยรางวัล
Race again|ប្រណាំងម្ដងទៀត|ແຂ່ງອີກ|แข่งอีกครั้ง
New river|ទន្លេថ្មី|ແມ່ນ້ຳໃໝ່|แม่น้ำใหม่
Watch replay|មើលម្ដងទៀត|ເບິ່ງຄືນ|ดูรีเพลย์
Copy ghost challenge link|ចម្លងតំណប្រកួត|ຄັດລອກລິ້ງທ້າແຂ່ງ|คัดลอกลิงก์ท้าแข่ง
Share your challenge|ចែករំលែកការប្រកួត|ແບ່ງປັນຄຳທ້າ|แชร์คำท้า
Select and copy below|ជ្រើសរើសហើយចម្លងខាងក្រោម|ເລືອກແລ້ວຄັດລອກຂ້າງລຸ່ມ|เลือกและคัดลอกด้านล่าง
Copied · send to a friend|ចម្លងរួច · ផ្ញើទៅមិត្ត|ຄັດລອກແລ້ວ · ສົ່ງໃຫ້ໝູ່|คัดลอกแล้ว · ส่งให้เพื่อน
Start Pilot 2|ចាប់ផ្ដើមអ្នកបើកទី ២|ເລີ່ມຄົນທີ 2|เริ่มผู้เล่น 2
Dead heat|ស្មើគ្នា|ສະເໝີກັນ|เสมอกัน
Pilot 1 wins!|អ្នកបើកទី ១ ឈ្នះ!|ຄົນທີ 1 ຊະນະ!|ผู้เล่น 1 ชนะ!
Pilot 2 wins!|អ្នកបើកទី ២ ឈ្នះ!|ຄົນທີ 2 ຊະນະ!|ผู้เล่น 2 ชนะ!
Ghost wins|ស្រមោលឈ្នះ|ເງົາຊະນະ|เรือเงาชนะ
Pass the controls to Pilot 2. Chase the blue ghost on the same course. Highest score wins.|ប្រគល់ឱ្យអ្នកបើកទី ២។ តាមទូកស្រមោលពណ៌ខៀវ។ ពិន្ទុខ្ពស់ជាងគេឈ្នះ។|ສົ່ງໃຫ້ຄົນທີ 2 ໄລ່ຕາມເຮືອເງົາສີຟ້າ. ຄະແນນສູງກວ່າຊະນະ.|ส่งให้ผู้เล่น 2 ไล่ตามเรือเงาสีฟ้าในสนามเดิม ผู้ได้คะแนนสูงกว่าชนะ
Today|ថ្ងៃនេះ|ມື້ນີ້|วันนี้
Weekly cup|ពានប្រចាំសប្ដាហ៍|ຂັນປະຈຳອາທິດ|ถ้วยประจำสัปดาห์
All time|គ្រប់ពេល|ທຸກເວລາ|ตลอดกาล
Best|ល្អបំផុត|ດີທີ່ສຸດ|ดีที่สุด
Rank|ចំណាត់ថ្នាក់|ອັນດັບ|อันดับ
points|ពិន្ទុ|ຄະແນນ|คะแนน
pts|ពិន្ទុ|ຄະແນນ|คะแนน
Try again|ព្យាយាមម្ដងទៀត|ລອງອີກ|ลองอีกครั้ง
Race|ប្រណាំង|ແຂ່ງ|แข่ง`;

const catalogue=new Map(rows.split('\n').map(line=>{
 const [key,km,lo,th]=line.split('|');
 return [key.toLowerCase(),{km,lo,th}];
}));
const escapeKey=key=>[...key].map(c=>/[a-z0-9 ]/.test(c)?c:'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0')).join('');
const cache=new Map();
let matcher;
export function phrase(text,code){
 if((code!=='km'&&code!=='lo'&&code!=='th')||typeof text!=='string'||!/[a-z]/i.test(text)||text.includes('://'))return text;
 const key=code+text;
 if(cache.has(key))return cache.get(key);
 matcher??=new RegExp('(^|[^a-z])('+[...catalogue.keys()].sort((a,b)=>b.length-a.length).map(escapeKey).join('|')+')(?![a-z])','gi');
 const result=text.replace(matcher,(_,prefix,match)=>prefix+catalogue.get(match.toLowerCase())[code]);
 if(cache.size>=512)cache.clear();
 cache.set(key,result);
 return result;
}
