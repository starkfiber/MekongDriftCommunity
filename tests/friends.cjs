// Run with PORT=8696 node server.mjs in a separate terminal.
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const base = 'http://127.0.0.1:8696/mekongdrift';

async function friends() {
  const browser = await chromium.launch({channel: 'chrome', args: ['--mute-audio', '--disable-renderer-backgrounding']});
  try {
    const host = await browser.newPage();
    const guest = await browser.newPage({viewport: {width: 375, height: 715}, isMobile: true, hasTouch: true});
    for (const page of [host, guest]) page.setDefaultTimeout(16000);
    await host.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', {value: {writeText: async link => {window.sent = link;}}});
    });
    await host.goto(base);await host.click('#intro-race');
    await host.click('#passCourse');
    await host.click('#raceFriend');
    await host.click('#invite');
    const code = await host.innerText('#roomCode');
    const link = await host.evaluate(() => window.sent);
    assert.equal(link, base + '?room=' + code + '#room=' + code);

    // A chat app removes the fragment. The first request outlasts the old
    // deadline, and the first room refresh is lost.
    let joins = 0, dropped = false;
    await guest.route('**/rooms', async route => {
      const {op} = route.request().postDataJSON();
      if (op === 'join') {
        joins++;
        await new Promise(resolve => setTimeout(resolve, 4800));
      }
      if (op === 'poll' && !dropped) {
        dropped = true;
        return route.abort();
      }
      return route.continue();
    });
    await guest.goto(link.split('#')[0]);
    await guest.waitForSelector('#ready');
    assert.equal(await guest.innerText('#roomCode'), code);
    assert.equal(await guest.getAttribute('#ready', 'aria-pressed'), 'false');
    await host.click('#ready');
    await guest.waitForSelector('#names .row[data-ready=true]');
    assert(await host.isHidden('#launch'));
    await guest.tap('#ready');
    await host.click('#launch:enabled');
    await Promise.all([host, guest].map(page => page.waitForSelector('body[data-mode=run]')));
    assert.equal(joins, 1);
    assert(dropped);
    console.log('PASS private invitation, slow join, lost update, explicit Ready and shared start');
  } finally {
    await browser.close();
  }
}
friends().catch(error => {console.error(error); process.exitCode = 1;});
