// Drive codes keep the original -1,0,1 steering protocol at full throttle.
// Adding 3 selects half power, adding 6 requests a controlled stop.
export function pedals(enabled, changed, language, steering=()=>0) {
  const brake = document.querySelector('#brake');
  const gas = document.querySelector('#gas');
  const labels = ({
    vi: ['Phanh','Đi','Chậm','Nhanh'], km: ['ហ្វ្រាំង','ទៅ','យឺត','លឿន'],
    th: ['เบรก','ไป','ช้า','เร็ว'], lo: ['ເບຣກ','ໄປ','ຊ້າ','ໄວ']
  })[language] || ['Brake','Go','Slow','Fast'];
  let power = 0;
  function set(value) {
    power = value;
    const skidding=power===9&&corner;
    brake.textContent=skidding?({vi:'Trượt',km:'អូស',th:'ดริฟต์',lo:'ດຣິຟ'}[language]||'Drift'):labels[0];
    brake.classList.toggle('drifting',skidding);
    brake.setAttribute('aria-pressed', String(power >= 6));
    gas.textContent = labels[power >= 6 ? 1 : power === 3 ? 3 : 2];
    gas.classList.toggle('resume', power >= 6);
    changed();
  }
  let timer, pointer, corner, previous;
  function begin(id) {
    if (!enabled() || pointer !== undefined) return;
    pointer=id;
    previous=power;
    corner=!!steering();
    set(6);
    timer=setTimeout(()=>{ if(enabled()) set(9) },160);
  }
  function release(id,cancel=false) {
    if(pointer!==id)return;
    clearTimeout(timer);
    pointer=undefined;
    // Straight braking latches the stop. A turning release recovers drive.
    set(!cancel && corner && previous!==6 ? previous : 6);
  }
  brake.onpointerdown=e=>{
    if(e.button!==0||pointer!==undefined)return;
    if(!enabled())return;
    if(e.cancelable)e.preventDefault();
    try{brake.setPointerCapture(e.pointerId)}catch{}
    begin(e.pointerId);
  };
  window.addEventListener('pointerup',e=>release(e.pointerId),true);
  window.addEventListener('pointercancel',e=>release(e.pointerId,true),true);
  brake.onlostpointercapture=e=>release(e.pointerId,true);
  brake.onclick=e=>{ if(!e.detail && !e.pointerType && enabled() && pointer===undefined)set(6) };
  function interrupt(){
    if(pointer!==undefined)release(pointer,true);
  }
  window.addEventListener('blur',interrupt);
  window.addEventListener('keyup',e=>release(e.code));
  gas.onclick = () => {if(enabled() && pointer===undefined)set(power === 0 ? 3 : 0)};
  window.addEventListener('keydown', e => {
    if (!enabled() || e.repeat || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target.closest('input,textarea,select,dialog,aside,[contenteditable=true]')) return;
    // Let keyboard users activate the focused toolbar action with Space.
    if (e.code === 'Space' && e.target.closest('button:focus-visible:not(#brake)')) return;
    if (e.code === 'Space' || e.code === 'KeyS' || e.code === 'ArrowDown') begin(e.code);
    else if(pointer!==undefined)return;
    else if (e.code === 'KeyW' || e.code === 'ArrowUp') set(0);
    else if (e.code === 'KeyX') set(3);
    else return;
    e.preventDefault();
  });
  return {
    interrupt,
    holding:()=>pointer!==undefined,
    turn(direction){
      if(pointer===undefined||corner||!direction)return;
      corner=true;
      if(power===9)set(9);
    },
    encode(direction) {
      if(!enabled())return direction;
      return direction+power;
    },
    reset(input=0){
      clearTimeout(timer);pointer=undefined;corner=false;
      set(input>=5?6:input>=2?3:0);
    }
  };
}
