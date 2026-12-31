import {readLanguage,phrase} from '/engine/languages.js';
import * as T from '/game/vendor/three.module.min.js';
import {createBoat} from '/engine/boats.js';
import {channels, colours, readPaint} from './paint.mjs';

import {remember} from '/hub/receipts.mjs';
const code=readLanguage('vi');
const column=['km','lo','th'].indexOf(code);
// Keep these controls local to the Boatyard. A paint name may also be a
// river name in the main game, so never rewrite player input or file data.
const captions={
  'LOCAL':['លើម៉ាស៊ីន','ໃນເຄື່ອງ','ในเครื่อง'],
  'Boatyard':['រោងទូក','ອູ່ເຮືອ','อู่เรือ'],
  'Shape':['ទម្រង់','ຮູບຊົງ','รูปทรง'],
  'Rails':['គែម','ຂອບ','ขอบเรือ'],
  'Bow lift':['កម្ពស់ក្បាលទូក','ຄວາມສູງຫົວເຮືອ','ยกหัวเรือ'],
  'Stripe':['ឆ្នូត','ລາຍ','แถบสี'],
  'Ink':['ខ្មៅ','ດຳ','ดำ'],
  'Shadow':['ស្រមោល','ເງົາ','เงา'],
  'Rotate boat':['បង្វិលទូក','ໝຸນເຮືອ','หมุนเรือ'],
  'Boat preview':['មើលទូក','ເບິ່ງເຮືອ','ตัวอย่างเรือ'],
  'Reset':['កំណត់ឡើងវិញ','ຕັ້ງໃໝ່','คืนค่า'],
  'Open boat':['បើកគំរូ','ເປີດແບບ','เปิดแบบ'],
  'Save boat':['រក្សាទុក','ບັນທຶກ','บันทึกแบบ'],
  'Try solo':['សាកល្បង','ລອງຂັບ','ลองขับ'],
  'Submit for review':['ផ្ញើពិនិត្យ','ສົ່ງໃຫ້ກວດ','ส่งให้ตรวจ'],
  'Submit':['ផ្ញើ','ສົ່ງ','ส่ง'],
  'Design name':['ឈ្មោះគំរូ','ຊື່ແບບ','ชื่อแบบ'],
  'Artist alias':['ឈ្មោះហៅក្រៅ','ນາມແຝງ','นามแฝง'],
  'My original design. Show in this local gallery if approved.':['ខ្ញុំរចនាផ្ទាល់។ អាចបង្ហាញលើម៉ាស៊ីននេះ បើបានអនុម័ត។','ຂ້ອຍອອກແບບເອງ. ສະແດງໃນເຄື່ອງນີ້ໄດ້ເມື່ອອະນຸມັດ.','ฉันออกแบบเอง อนุญาตให้แสดงในแกลเลอรีของเครื่องนี้เมื่อผ่านการตรวจ'],
  'Original boat restored.':['ស្ដារទូកដើមរួច។','ຄືນຄ່າເຮືອເດີມແລ້ວ','คืนค่าเรือเดิมแล้ว'],
  'Boat loaded.':['បើកទូករួច។','ເປີດເຮືອແລ້ວ','เปิดแบบแล้ว'],
  'Invalid boat file. Your colours are unchanged.':['ឯកសារមិនត្រឹមត្រូវ។ ពណ៌នៅដដែល។','ໄຟລ໌ບໍ່ຖືກຕ້ອງ. ສີຍັງຄືເກົ່າ','ไฟล์ไม่ถูกต้อง สียังเหมือนเดิม'],
  'Pending local review':['រង់ចាំពិនិត្យលើម៉ាស៊ីន','ລໍຖ້າກວດໃນເຄື່ອງ','รอตรวจในเครื่อง'],
  'Saved without tracking':['រក្សាទុករួច តាមដានមិនបាន','ບັນທຶກແລ້ວ ຕິດຕາມບໍ່ໄດ້','บันทึกแล้ว ติดตามไม่ได้'],
  'Check the fields and retry.':['ពិនិត្យទិន្នន័យ ហើយសាកម្ដងទៀត។','ກວດຂໍ້ມູນແລ້ວລອງໃໝ່','ตรวจข้อมูลแล้วลองอีกครั้ง'],
  'Drag the slider to turn the boat. Your design stays on this device.':['អូសរបារដើម្បីបង្វិលទូក។ គំរូនៅលើឧបករណ៍នេះ។','ລາກແຖບເພື່ອໝຸນເຮືອ. ແບບຢູ່ໃນເຄື່ອງນີ້.','เลื่อนแถบเพื่อหมุนเรือ แบบของคุณจะอยู่ในเครื่องนี้']
};
const t=(en,vi)=>code==='vi'?vi:captions[en]?.[column]??phrase(en,code);
document.documentElement.lang=code;
document.title='MekongDrift · '+t('Boatyard','Xưởng thuyền');

const find = selector => document.querySelector(selector);
const canvas = find('canvas');
const status = find('[role=status]');
const renderer = new T.WebGLRenderer({canvas, alpha: true, antialias: true});
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(34, 1, 0.1, 80);
const sun = new T.DirectionalLight(0xffe6bc, 2.4);
sun.position.set(4, 8, -4);
scene.add(sun, new T.HemisphereLight(0xfff9ec, 0x95d2df, 1.9));

let boat;
function render() {
  const width = canvas.clientWidth, height = canvas.clientHeight;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height, false);
  const distance = Math.max(8.5, 15.6 / camera.aspect);
  camera.position.set(0, distance * 0.37, -distance);
  camera.lookAt(0, 0.32, 0);
  boat.rotation.y = Number(find('#turn').value) * Math.PI / 180;
  renderer.render(scene, camera);
}

function selection() {
  const paint = {version: 2, profile: find('#profile').value,
    trim: Number(find('#trim').value), bow: Number(find('#bow').value)};
  for (const key of channels) paint[key] = find('#' + key).value;
  return readPaint(JSON.stringify(paint));
}

function repaint() {
  if (boat) {
    scene.remove(boat);
    boat.traverse(part => {
      if (!part.isMesh) return;
      part.geometry.dispose();
      part.material.dispose();
    });
  }
  boat = new T.Group();
  const design = selection();
  find('header span').textContent = design.profile.toUpperCase() + ' / ' +
    t('LOCAL','TRÊN MÁY');
  const model = createBoat({}, {...design, palette: colours(design)});
  // Rotate around the whole craft, including the long drive shaft.
  model.position.z = -new T.Box3().setFromObject(model).getCenter(new T.Vector3()).z;
  boat.add(model);
  scene.add(boat);
  render();
}

const original = selection();
function use(paint) {
  find('#profile').value = paint.profile ?? 'swift';
  find('#trim').value = paint.trim ?? 0;
  find('#bow').value = paint.bow ?? 0;
  for (const key of channels) find('#' + key).value = paint[key];
  repaint();
}
find('#turn').oninput = render;
find('section').onchange = repaint;
find('fieldset').onchange = repaint;
find('#reset').onclick = () => {
  use(original);
  status.textContent = t('Original boat restored.','Đã khôi phục màu gốc.');
};
const picker = find('input[type=file]');
find('#open').onclick = () => picker.click();
picker.onchange = async () => {
  const file = picker.files[0];
  if (!file) return;
  try {
    if (file.size > 512) throw Error();
    use(readPaint(await file.text()));
    status.textContent = t('Boat loaded.','Đã mở mẫu.');
  } catch {
    status.textContent = t('Invalid boat file. Your colours are unchanged.','Tệp không hợp lệ. Màu vẫn giữ nguyên.');
  } finally {
    picker.value = '';
  }
};
find('#save').onclick = () => {
  const data = new Blob([JSON.stringify(selection(), null, 2)], {type: 'application/json'});
  const link = document.createElement('a');
  link.href = URL.createObjectURL(data);
  link.download = 'mekong-boat.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
};
repaint();
new ResizeObserver(render).observe(canvas);

find('h1').textContent=t('Boatyard','Xưởng thuyền');
function nameFields(selector,labels){
  document.querySelectorAll(selector).forEach((label,i)=>label.firstChild.nodeValue=t(...labels[i]));
}
nameFields('fieldset label',[['Shape','Dáng'],['Rails','Viền'],['Bow lift','Độ cao mũi']]);
nameFields('section label',[['Hull','Thân'],['Shadow','Màu tối'],['Stripe','Sọc']]);
[...find('#trim').options].forEach((o,i)=>o.textContent=t(o.textContent,['Sọc','Vàng','Đen'][i]));
find('#turn').setAttribute('aria-label',t('Rotate boat','Xoay thuyền'));
canvas.setAttribute('aria-label',t('Boat preview','Mẫu thuyền'));
find('#reset').textContent=t('Reset','Đặt lại');
find('#open').textContent=t('Open boat','Mở mẫu');
find('#save').textContent=t('Save boat','Lưu mẫu')+' ↓';
find('#tryPaint').textContent=t('Try solo','Thử đua đơn')+' →';
find('#send').textContent=t('Submit for review','Gửi duyệt');
find('#submit').textContent=t('Submit','Lưu trên máy');
status.textContent=t(status.textContent,'Kéo thanh trượt để xoay thuyền. Mẫu sơn chỉ lưu trên máy này.');
find('form a').textContent=t('My submissions','Bài đã gửi')+' →';
const form = find('form');
form.elements.title.placeholder = t('Design name','Tên mẫu');
form.elements.artist.placeholder = t('Artist alias','Bút danh');
for(const input of [form.elements.title,form.elements.artist])input.setAttribute('aria-label',input.placeholder);
find('#rights').textContent = t('My original design. Show in this local gallery if approved.',
  'Tôi tự thiết kế mẫu này và đồng ý trưng bày trên máy sau khi duyệt.');
const draft = sessionStorage.getItem('studio.paint');
if (draft) {
  sessionStorage.removeItem('studio.paint');
  try { use(readPaint(draft)); } catch { use(original); }
}
find('#tryPaint').onclick = () => {
  sessionStorage.setItem('trial',JSON.stringify(selection()));
  location.href = '/mekongdrift#paint';
};
find('#send').onclick = () => {
  form.hidden = !form.hidden;
  if (!form.hidden) form.elements.title.focus();
};
form.onsubmit = async event => {
  event.preventDefault();
  find('#submit').disabled = true;
  try {
    const response = await fetch('/submit',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({type:'paint',original:form.querySelector('input[type=checkbox]').checked,
        ...Object.fromEntries(new FormData(form)),paint:selection()})});
    if (!response.ok) throw Error();
    form.reset();
    const {receipt} = await response.json();
    find('output').textContent = remember(receipt) ? t('Pending local review','Chờ duyệt trên máy') : t('Saved without tracking','Đã lưu, không theo dõi được');
  } catch { find('output').textContent = t('Check the fields and retry.','Kiểm tra và thử lại.'); }
  finally { find('#submit').disabled = false; }
};
document.body.dataset.ready = 'yes';
