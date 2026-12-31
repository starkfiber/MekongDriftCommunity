import {readLanguage,languagePicker,phrase} from './languages.js';
const language=readLanguage();
const regional=['km','lo','th'].includes(language);

// Keep the referee, ghost protocol and save data language-neutral. Only captions
// at the edge of the game are translated. Never rewrite a link or an invite code.
const words=new Map(Object.entries({
 'MekongDrift · River racing':'MekongDrift · Đua thuyền',
 'Launching the boat…':'Đang hạ thủy…',
 'MekongDrift needs WebGL 2. Try a browser with hardware acceleration enabled.':'Không thể hiển thị trò chơi. Hãy thử trình duyệt khác hoặc bật tăng tốc đồ họa.',
 'Mekong Delta river course':'Đường đua trên sông Mekong',
 'Race log and leaderboard':'Nhật ký đua và bảng xếp hạng',
 'Change camera':'Đổi góc nhìn','Camera · C':'Góc nhìn · C','Engine sound':'Tiếng máy',
 'Graphics settings':'Cài đặt hình ảnh','Pause':'Tạm dừng','Leave race options':'Tùy chọn rời cuộc đua',
 'Race type':'Kiểu đua','Solo':'Đơn','Local duel':'Đấu đôi','Online':'Online',
 'Previous course':'Chặng trước','Choose a course':'Chọn chặng đua','Next course':'Chặng sau',
 'Start race':'Vào đua','Ride endless':'Chạy vô tận','Pilot 1 · Start':'Tay lái 1 · Đua','Start duel':'Đấu đôi',
 'Room code or invite':'Mã hoặc lời mời','Connection lost. Try joining again.':'Mất kết nối. Hãy vào lại phòng.',
 'Garage':'Xưởng','Boat setup':'Thuyền đang dùng','Personal best':'Kỷ lục cá nhân',
 'King of the Mekong':'Vua sông Mekong','Leave room':'Rời phòng','Online race':'Đua online',
 'Create room':'Tạo phòng','or join a friend':'hoặc vào phòng bạn bè',
 'Six-character room code':'Mã phòng gồm 6 ký tự','Room code':'Mã phòng','Join':'Vào',
 'Copy invite':'Chép lời mời','Share room':'Mời bạn','Invitation link':'Liên kết mời',
 'Ready':'Sẵn sàng','Unready':'Khoan đã','Rematch':'Đua lại','In room':'Đã vào',
 'Boat garage /':'Xưởng thuyền /','Boat garage':'Xưởng thuyền','Make it yours.':'Độ theo ý bạn.',
 'Back to dock':'Về bến','Dock':'Bến','Copy ghost challenge link':'Chép liên kết thách đấu',
 'Share your challenge':'Gửi lời thách đấu','Challenge link':'Liên kết thách đấu',
 'Finish cruise & collect credits':'Về bến nhận xu','Steer left':'Lái trái','Steer right':'Lái phải',
 'Graphics':'Hình ảnh','Close settings':'Đóng cài đặt','Ride quality':'Chất lượng hình ảnh',
 'Basic':'Cơ bản','Comfort':'Êm ái','Cinematic':'Điện ảnh','Close race log':'Đóng nhật ký đua',
 'Today’s top 10 / Online':'Top 10 hôm nay / Online',
 'Best finish per seat. Resets at midnight UTC or when the game server restarts.':'Giữ điểm cao nhất của mỗi tay lái trong phòng. Đặt lại lúc 7 giờ sáng giờ Việt Nam hoặc khi máy chủ khởi động lại.',
 'Checking scores…':'Đang tải điểm…','Finish an online race to set the first score.':'Về đích online để ghi điểm đầu tiên.',
 'Scores unavailable. Try again later.':'Chưa tải được điểm. Thử lại sau nhé.',
 'Take turns on this device. Chase the first pilot’s ghost and beat their score.':'Luân phiên trên máy này. Đuổi theo bóng thuyền trước và vượt điểm.',
 'Online · clock running':'Online · Vẫn tính giờ','Leave the race?':'Rời cuộc đua?',
 'Your boat will coast while the race continues. Returning to the dock gives up your seat.':'Cuộc đua tiếp tục và thuyền sẽ trôi. Về bến là bỏ cuộc.',
 'Keep racing':'Đua tiếp','Paused':'Tạm dừng',
 'Steer with A / D, ← / → or hold either side. Brake to stop, Go to resume. Slow and Fast change speed. Fill the drift bar, slide through flags, then straighten up. Chain three gates for a boost. Hits cost points and damage the hull.':'Giữ bên trái hoặc phải, dùng A/D hoặc ←/→ để lái. Nhấn Phanh để dừng, Đi để chạy tiếp. Chọn Chậm hoặc Nhanh để đổi tốc độ. Drift cho đầy thanh, lướt qua cờ rồi trả lái. Qua 3 cổng liền để tăng tốc. Va chạm mất điểm và hỏng thuyền.',
 'Resume':'Tiếp tục','New river':'Đổi sông','Start Pilot 2':'Tay lái 2 · Đua','Dead heat':'Hòa!',
 'You win!':'Bạn thắng!','Ghost wins':'Bóng đua thắng','Race again':'Đua lại',
 'Pilot 1 wins!':'Tay lái 1 thắng!','Pilot 2 wins!':'Tay lái 2 thắng!',
 'Copied · send to a friend':'Đã chép · Mời bạn nhé','Select and copy below':'Chọn và chép bên dưới',
 'Chase':'Bám đuôi','Cockpit':'Buồng lái','Cinema':'Điện ảnh','High chase':'Từ trên cao','Waterline':'Sát mặt nước',
 'Gate':'Cổng','Score':'Điểm','Finish':'Đích','Finish!':'Về đích!','GO!':'Đi!',
 'Repairing':'Đang sửa','Straighten!':'Trả lái!','Drift ready':'Sẵn sàng drift','Boost':'Tăng tốc','BOOST!':'TĂNG TỐC!',
 'Waiting for other pilots':'Đợi đối thủ về đích','Hold ← / → or either side to steer':'Giữ ← / → hoặc chạm bên muốn rẽ',
 'Relaunching…':'Đang hạ thủy…','Missed gate':'Lỡ cổng','Back afloat':'Chạy tiếp!',
 'Creating…':'Đang tạo…','Joining…':'Đang vào…','Link copied':'Đã chép',
 'Enter the six characters on the invitation.':'Nhập 6 ký tự trong lời mời.',
 'Play at MekongDrift Community to race friends.':'Vào MekongDrift Community để đua cùng bạn.',
 'Endless River is solo. Create a Village Sprint race or join a friend.':'Sông vô tận chỉ chơi đơn. Tạo phòng Làng ven sông hoặc tham gia cùng bạn.',
 'Time is up':'Hết giờ','Race results':'Kết quả','Waiting for votes…':'Đợi mọi người…',
 'Beat the ghost':'Đua với bóng','Room unavailable':'Phòng không khả dụng',
 'Could not reach the room. Check your connection.':'Mất kết nối với phòng. Kiểm tra mạng nhé.',
 'Reconnecting…':'Đang kết nối lại…','Slow down and try again shortly.':'Đợi một chút rồi thử lại.',
 'Room not found. Check the invitation or create a new room.':'Không tìm thấy phòng. Xem lại lời mời hoặc tạo phòng mới.',
 'Your seat expired. Join a new race.':'Bạn đã mất chỗ. Hãy vào cuộc đua mới.',
 'Invalid race request.':'Không thể thực hiện. Hãy thử lại.',
 'All docks busy. Try again shortly.':'Các bến đều đầy. Vui lòng thử lại sau.',
 'This race has already started.':'Cuộc đua đã bắt đầu.','All four boats are taken.':'Đã đủ 4 thuyền.',
 'This seat is unavailable. Please rejoin.':'Chỗ này đã có người. Hãy tham gia lại.',
 'Race in progress.':'Đang đua.','Only the host can start.':'Chỉ chủ phòng được bắt đầu.',
 'Invite another pilot first.':'Hãy mời thêm một tay lái.',
 'Waiting for every pilot to be ready.':'Đợi mọi người sẵn sàng.',
 'Finish the race first.':'Hãy đua xong đã.','Open MekongDrift to play':'Mở MekongDrift để chơi',
 'POST required':'Vui lòng vào lại phòng.','JSON required':'Vui lòng vào lại phòng.',
 'Invalid request size':'Vui lòng vào lại phòng.','Invalid race request':'Vui lòng vào lại phòng.',
 'Boat':'Thuyền','Driver':'Tay lái','Hull':'Thân','Engine':'Máy','Livery':'Màu',
 'Upgrade to Tuned first.':'Hãy nâng lên máy độ trước.'
}));

// Race messages join multiple parts with a score, arrow or line break.
// Match the longest complete phrases first and never split a proper name.
const fragments={
 'Vietnam':'Việt Nam','Village Sprint':'Làng ven sông','Floating Market':'Chợ nổi',
 'Monsoon Madness':'Gió mùa','Lantern Run':'Đêm đèn lồng','Endless River':'Sông vô tận',
 'Drift through the flags, then straighten up.':'Drift qua cờ rồi trả lái.',
 'Skim past fruit boats without clipping them.':'Lướt sát ghe trái cây mà không va.',
 'Steer into the current before the bend.':'Lái ngược dòng trước khi vào cua.',
 'Watch for boats in the shadows.':'Coi chừng thuyền trong bóng tối.',
 'Eight gates per level. Pause to bank your run.':'8 cổng mỗi màn. Tạm dừng để chốt điểm.',
 'Slide through a gate, then straighten up for a clean exit.':'Drift qua cổng rồi trả lái để thoát cua đẹp.',
 'Each new star earns 25 credits and 75 XP.':'Mỗi sao mới thưởng 25 xu và 75 XP.',
 'Pass 10 gates':'Qua 10 cổng','Pass 12 gates':'Qua 12 cổng','Pass 14 gates':'Qua 14 cổng',
 'Pass 16 gates':'Qua 16 cổng','Chain 4 gates':'Qua liền 4 cổng','Chain 5 gates':'Qua liền 5 cổng',
 'Land 3 clean exits':'Thoát cua đẹp 3 lần','Land 4 clean exits':'Thoát cua đẹp 4 lần',
 'Skim past 2 boats':'Lướt sát 2 ghe','Drift 5 gates':'Drift qua 5 cổng','Finish without a hit':'Về đích không va chạm',
 'Beat a level':'Qua 1 màn','Ride 1.500 m':'Chạy 1.500 m','Beat 5 levels':'Qua 5 màn',
 'All stars won':'Đã đủ sao','Finish to claim stars':'Về đích nhận sao',
 'Next star':'Sao kế tiếp','Course mastered':'Chinh phục chặng đua','Next':'Chặng sau',
 'gates per level':'cổng mỗi màn','Solo':'Đơn','Gate':'Cổng','Score':'Điểm','Hull':'Thân',
 'gate':'cổng','gates':'cổng','drifts':'lượt drift','credits':'xu','coins':'xu',
 'coin':'xu','points':'điểm','point':'điểm','pts':'điểm','hit':'va chạm','hits':'va chạm',
 'wreck':'lần vỡ thuyền','wrecks':'lần vỡ thuyền','level beaten':'màn đã qua','levels beaten':'màn đã qua',
 'time bonus':'điểm thời gian','bonus':'điểm thưởng','Rank up!':'Lên hạng!','Rank':'Hạng','Best':'Kỷ lục',
 'Lv':'Màn','Level':'Màn','Current':'Dòng','Left':'Trái','Right':'Phải','On line':'Đúng hướng','Beat':'Vượt',
 'Close pass':'Lướt sát','Clean exit':'Thoát đẹp','Clean':'Qua cổng','BOOST':'TĂNG TỐC',
 'Bank hit':'Va bờ','Rock hit':'Va đá','Traffic hit':'Va thuyền','Hull broken!':'Vỡ thuyền!',
 'Pass the controls to Pilot 2. Chase the blue ghost on the same course. Highest score wins.':'Đến lượt tay lái 2. Đuổi theo bóng thuyền xanh. Ai nhiều điểm hơn sẽ thắng.',
 'Pilot':'Tay lái','You':'Bạn','YOU':'BẠN','(you)':'(bạn)','host':'chủ phòng',
 'Ghost':'Bóng đua','Finished':'Đã về đích','DNF':'Bỏ cuộc','Crew':'Đội',
 '2–4 pilots':'2–4 tay lái','Highest score wins':'Cao điểm nhất thắng',
 'Send the invite to a friend.':'Mời bạn vào phòng.','Your crew is ready.':'Tất cả đã sẵn sàng.',
 'Waiting for the host.':'Đợi chủ phòng.','Each pilot must tap Ready.':'Mỗi người cần bấm Sẵn sàng.',
 'Same hull and engine. Rivals pass through you. Highest score wins.':'Cùng thân, cùng máy. Các thuyền đua không va nhau. Ai nhiều điểm nhất sẽ thắng.',
 'Everyone still here must vote for a rematch.':'Mọi người trong phòng đều phải chọn Đua lại.',
 'points to beat.':'điểm cần vượt.','Race with the same boat and conditions. Your own garage stays unchanged.':'Đua cùng thuyền và điều kiện như đối thủ. Thuyền trong xưởng vẫn giữ nguyên.',
 'Stock':'Nguyên bản','Tuned':'Máy độ','Race':'Máy đua',
 'Balanced handling':'Cân bằng','Long slides':'Drift dài','Extra grip':'Bám nước',
 'Hold and drag the boat to rotate.':'Giữ và kéo để xoay thuyền.',
 'All engines unlocked':'Đã mở đủ máy','Race for upgrade credits':'Đua lấy xu nâng cấp',
 'km/h cruise':'km/h khi chạy đều','Livery':'Màu','Coral':'San hô','Jade':'Ngọc',
 'Saffron':'Vàng','Cobalt':'Xanh lam','Orchid':'Tím'
};
const match=new RegExp('(^|[^\\p{L}\\d])('+Object.keys(fragments).sort((a,b)=>b.length-a.length)
 .map(k=>k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')(?![\\p{L}\\d])','gu');

function caption(text){
 if(words.has(text))return words.get(text);
 if(!/[A-Za-z]/.test(text))return text.replace(/(\d),(?=\d{3}\b)/g,'$1.');
 if(/^\d+[.,]\d{1,2} s$/.test(text))return text.replace('.',',');
 if(/^\d+ m$/.test(text))return text;
 if(/^\d+ drifts?$/.test(text))return text.split(' ')[0]+' lượt drift';
 if(/^Gate \d+\//.test(text))return 'Cổng '+text.slice(5);
 if(/^Score ×/.test(text))return 'Điểm '+text.slice(6);
 if(/^Hull \d+$/.test(text))return 'Thân '+text.slice(5);
 if(/^Earn \d+ more credits by racing\.$/.test(text))return 'Đua thêm để kiếm '+text.split(' ')[1]+' xu nữa.';
 if(/^Race me on .+ in MekongDrift\. Join room /.test(text)){
   const [,track,code]=text.match(/^Race me on (.+) in MekongDrift\. Join room (.+)\.$/)||[];
   if(code)return 'Đua cùng mình ở '+caption(track)+' trong MekongDrift. Vào phòng '+code+'.';
 }
 if(/^Beat my .+ in MekongDrift!$/.test(text)){
   const [,points,track]=text.match(/^Beat my (.+) on (.+) in MekongDrift!$/)||[];
   if(track)return 'Thử vượt '+caption(points)+' điểm của mình ở '+caption(track)+' trong MekongDrift!';
 }
 return text.replace(/(\d+) of 500 XP/g,'$1/500 XP')
   .replace(/([\d.,]+) points? lost/g,'mất $1 điểm')
   .replace(/(\d+)\.(\d{1,2})(?= s\b|$)/g,'$1,$2')
   .replace(/(\d),(?=\d{3}\b)/g,'$1.')
   .replace(match,(_,prefix,key)=>prefix+fragments[key]);
}

export function translate(value,lang){
 const text=String(value);
 if(regional)return phrase(text,language);
 if(lang!=='vi'||!text)return text;
 if(/^\d+$/.test(text))return text;
 const trimmed=text.trim();
 const cleaned=trimmed.replace(/[^\S\n]+/g,' ');
 const vi=caption(cleaned);
 return vi===cleaned?text:text.replace(trimmed,()=>vi);
}

// Run once when mounting a menu or rebuilding a list. Per-frame scores
// and steering hints use translate() directly, without traversing the DOM.
export function localize(root,lang){
 if(!root)return;
 if(root.nodeType===9){
   const code=regional?language:lang;
   root.documentElement.lang=code;
   languagePicker(root.querySelector('#lang'),code);
 }
 if(!regional&&lang!=='vi')return;
 const visit=node=>{
   if(node.nodeType===3){
     if(!node.data.trim())return;
     const translated=translate(node.data,lang);
     if(node.data!==translated)node.data=translated;
     return;
   }
   if(node.nodeType===1){
     if(['SCRIPT','STYLE','TEMPLATE','NOSCRIPT'].includes(node.tagName)||node.id==='roomCode'||node.hasAttribute('data-no-translate'))return;
     for(const attr of ['aria-label','title','placeholder']){
       const value=node.getAttribute(attr);
       if(value){const vi=translate(value,lang);if(value!==vi)node.setAttribute(attr,vi)}
     }
   }
   for(let child=node.firstChild;child;child=child.nextSibling)visit(child);
 };
 visit(root);
 if(regional&&root.nodeType===9&&!menuObserver){
   // Only watch menus populated outside the regular render path. Keep the
   // racing HUD, timers, names, crew codes and progress updates out.
   const menus='#dock,#atlas,#lobby,#mooring,#angling,#shop,#settings,#logbook,#dialog';
   menuObserver=new MutationObserver(records=>{
     for(const {target,addedNodes} of records){
       if(target.closest('#roomCode,#names,#ladder,[data-no-translate],#lifePane,#lifeNav,svg'))continue;
       for(const node of addedNodes){
         if(target===root.body){
           if(!node.matches?.(menus))continue;
           menuObserver.observe(node,{childList:true,subtree:true});
         }
         visit(node);
       }
     }
   });
   for(const menu of root.querySelectorAll(menus))menuObserver.observe(menu,{childList:true,subtree:true});
   menuObserver.observe(root.body,{childList:true});
 }
}
let menuObserver;
