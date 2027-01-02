<div align="center">

# MekongDrift　/　Bến sông

**Long-tail racing on the Mekong　·　Đua vỏ lãi trên sông**

[**PLAY NOW**](https://starkfiber.my/mekongdrift)　 /　 [RIVER PASSPORT](https://starkfiber.my/mekongdrift/world)　 /　 [GET THE ALPHA](https://github.com/starkfiber/MekongDriftCommunity/releases)

[![Four boats racing past the lanterns](media/local-four-pilot0.jpg)](https://starkfiber.my/mekongdrift)

**24 river sections　 /　 4 countries　 /　 5 languages　 /　 1 shared river**

</div>

## First across the line

**[@Rishhhhh](https://github.com/Rishhhhh)** was our first community code contributor. Their [four Alpha 4 fixes](https://github.com/starkfiber/MekongDriftCommunity/releases/tag/v0.1.0-alpha.4) made pier selection more reliable, kept River Cup rewards fair, caught oversized replays and helped Windows contributors check the river map.

## Race a friend

On the [public game](https://starkfiber.my/mekongdrift), choose **Online → Create room**. Send **Copy invite** and keep the room open. Your friend can use a different network. Both pilots tap **Ready**, then the host taps **Start race**. If your chat app loses the link, choose **Online**, enter the six-character code and tap **Join**. **Find race** is public matchmaking. A solo course link opens practice.

**Coming back from chat?** Return to the same tab. A brief interruption or refresh can recover your private seat while the server still holds it. If the invite opens in another browser, paste the message into **Online → Room code or invite**. Wait for your name and **Ready**. Bars show your connection to the race server. The race keeps moving during a dropout.

**Đua cùng bạn bè.** Chọn **Online → Tạo phòng**, gửi lời mời và giữ phòng mở. Cả hai nhấn **Sẵn sàng**, rồi chủ phòng nhấn **Vào đua**. Nếu liên kết bị mất, nhập mã phòng gồm sáu ký tự và nhấn **Vào**. Khi quay lại từ ứng dụng nhắn tin, hãy mở lại thẻ cũ để khôi phục chỗ nếu còn hạn. Bạn cũng có thể dán cả tin nhắn mời vào ô mã phòng.

## At the helm

Steer with the arrows at the two edges. Tap **Brake** to stop or hold it for a shorter stop. For a tight bend, hold Brake and turn, then release to regain grip. Tap **Go** to pull away. **Slow** and **Fast** change cruising speed. In free roam, drop anchor below the chart. Raise it at the pier before moving off.

## Meet at Cần Thơ

Pick the same pier and direction as a friend. Cast off, drop anchor and open **Crew**. One pilot creates a code. The other joins. Keep your bows within 45 metres for a 250-metre run together. When the sky turns grey, watch the wake of the boat ahead.

**Rủ một người bạn cùng lái.** Chọn cùng bến, cùng hướng rồi thả neo để lập đội. Giữ khoảng cách trong vòng 45 mét và cùng nhau đi hết 250 mét.

![The journey from Việt Nam through Cambodia and Laos to Thailand, a schematic route](media/rivers.svg)

| Race at dusk | Wait out the rain | Call it home |
|:---:|:---:|:---:|
| ![Race replay](media/replay.jpg) | ![River weather](media/weather-20.jpg) | ![Houseboat](media/cabin1280.jpg) |
| [Watch gameplay](media/example.mp4) | [Explore the rivers](https://starkfiber.my/mekongdrift/world) | [Build a boat](https://github.com/starkfiber/MekongDriftCommunity/releases) |

## Build your stretch of the river

**Bạn biết một khúc sông mà chúng tôi chưa vẽ đúng?** Kể cho chúng tôi nghe về chuyến phà, hàng quán hoặc khúc cua ấy. Chỉ cần hai địa danh gần nhất và hướng nhìn từ thuyền.

- **River stewards** · [Find your section](https://github.com/starkfiber/MekongDriftCommunity/blob/v0.1.0-alpha.1/RIVERS.md) and sketch a landing from both directions.
- **Boat builders** · [Download the alpha](https://github.com/starkfiber/MekongDriftCommunity/releases) for hull profiles, bow height, trim and paint. The instructions below use the alpha tag.
- **Pilots** · [Report a handling issue](https://github.com/starkfiber/MekongDriftCommunity/issues/new?template=playtest.md) with a route, device and a short clip.
- **Developers** · [Pick a first task](https://github.com/starkfiber/MekongDriftCommunity/issues) · [Contributing](CONTRIBUTING.md) · [Changes](CHANGELOG.md) · [Release process](RELEASE.md)

![Two pilots crossing into the Bassac](media/border.jpg)

### Your first crossing

Use Node.js 24 and a WebGL browser. Clone, start and open [the map](http://127.0.0.1:8680/world).

```sh
git clone https://github.com/starkfiber/MekongDriftCommunity.git
cd MekongDriftCommunity
git switch --detach v0.1.0-alpha.1
node server.mjs
```

Choose a stop, select **Free roam**, then **Cast off**. To try co-op, open the same stop and direction in two browser profiles. Drop anchor on each boat and share the crew code between them. Local saves belong to each profile.

## Chạy trên máy · Play locally

**Alpha 7 local review** · Open two browser profiles. In one, select Floating Market and choose **Online → Any course → Find race**. In the other, choose Village Sprint and **Online → Find race**. Both should enter Village Sprint. Finish to earn a stamp, then open **Trophies → River circuit** to pick the next course. All four stamps earn 200 credits once per local save.

For the optional moderation demo, stop the regular server and run `node server.mjs --review` from this directory. No npm install, SFE account, production server or build step is required. The source modules run directly. The optional review console is for a single trusted local operator only.

| Local page | What to try |
|---|---|
| [Bến sông](http://127.0.0.1:8680/) | Choose EN to change language. Start a race or watch the 15-second prerecorded clip. |
| [Vào đua](http://127.0.0.1:8680/mekongdrift) | Start racing or try [Drift school](http://127.0.0.1:8680/mekongdrift#lesson). Steer with A/D, brake with Space and resume with W. Hold Brake and turn to drift. |
| [Xem trực tiếp](http://127.0.0.1:8680/mekongdrift#watch) | Open two tabs on the same machine and pick the same course. Choose Online and Find race in each. Once racing, watch from a third tab. Switch pilots or angles. |
| [Tuyến sông](http://127.0.0.1:8680/#river) | Pick a section, then a starting pier. River bends are compressed and scenery is imagined. |
| [Tự vẽ dòng sông](http://127.0.0.1:8680/#builder) | Open the editor, choose terrain, tap 3–36 points, save the file and ride it. Try a new river without changing the regular save. |
| [Xưởng sơn](http://127.0.0.1:8680/studio/) | Choose Swift, Dart or Barge. Adjust bow height, rails and three colours. Save the JSON file and try it solo. Submit original work for review. |
| [Duyệt bài](http://127.0.0.1:8681/) | Refresh, review a submission, optionally reply, then approve or close. Reload the player hub to see the gallery. |
| [Góp sức](http://127.0.0.1:8680/#help) | Submit a river detail or support request. Refresh My submissions in the same browser for replies. |

**Thử thách đầu tiên** · Vẽ một đoạn sông, chạy thử hai chiều rồi gửi tệp JSON cho bạn cùng thử. Nếu góp ý về một địa danh thật, ghi rõ tên tuyến, hai mốc gần nhất và hướng nhìn từ thuyền. Đừng gửi thông tin cá nhân.

## Launch a custom boat · Xưởng thuyền

Open [Boatyard](http://127.0.0.1:8680/studio/) with your local server running. Rotate the model, choose a silhouette and lift the bow. **Save boat** exports a small JSON design. **Open boat** restores it. **Try solo** applies the look without changing handling. To contribute, paste the file contents into a Boat issue with a screenshot. The local gallery stays on your machine.

SFE runs the official championship, verified standings, store and monetization decisions. This alpha offers local competition and design tools only. No payment, marketplace listing, official result or exclusive river rights come with a contribution. Independent forks may operate their own services under the applicable licences.

## Developer map

- hub/ contains the bilingual page, route editor and receipt inbox. engine/vietnam.js contains the original map records. engine/sketch.js validates temporary sketches. engine/tour.js turns points into a playable route. See tests/community.mjs for both directions.
- engine/course.js simulates movement. engine/rooms.mjs runs local races and spectator views in memory. Restarting loses room state and local boards. This checkout does not connect to official accounts, services, payment providers or inventory.
- studio/paint.mjs accepts legacy colours and bounded version 2 designs. The studio hands a design to the game for a local preview. Online opponents see stock presets. No uploads of images, executable content, paid listings or asset ownership claims.
- queue.mjs stores review records in .local/review.json outside Git. Use REVIEW_DIR to redirect. One process per directory. No more than 500 submissions. Browser storage remembers the last 30 receipts. Clearing storage loses the inbox lookup. The review port has no authentication. Anyone on this machine can open it while enabled. Never expose or forward either port. Use fictional test data only.
- The included clip is a local game capture. Live spectating uses race snapshots rendered by the viewer. There is no external video broadcast.

## Checks

Run `sh check.sh` for the offline checks. The voyage and river-stop simulator scripts are separate long-running local servers. For the optional browser walkthrough use `node tests/play.cjs` with Playwright and Chrome already available. It launches isolated test listeners on 8684 and 8685. Set EVIDENCE to a fresh directory to retain captures. Use disposable browser profiles.

## Make one bend better

Pick a [river detail](https://github.com/starkfiber/MekongDriftCommunity/issues/new?template=river.md), record a [playtest](https://github.com/starkfiber/MekongDriftCommunity/issues/new?template=playtest.md) or bring a small patch against main. A useful first contribution can be one corrected label and a screenshot. For a new section, start in engine/upstream.js, check the handoff in engine/delta.js and ride both ways.

**[MPL 2.0](LICENSE)** · [Credits, map data and brand](NOTICE.md) · [Security](SECURITY.md)
