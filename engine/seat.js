// One handoff in this tab, only while navigating away. No persistent login,
// no seat in an invite, and no racing input until the referee replies.
const key = 'mekong.race.handoff';
export function lifetime(phase, isPublic) {
  if (phase === 'racing' || phase === 'countdown') return 15000;
  return isPublic ? 12000 : 60000;
}
export function forgetSeat() {
  try { sessionStorage.removeItem(key); } catch {}
}
export function parkSeat(session, state, lastReply) {
  if (!session || !state || state.public || state.phase === 'results') return false;
  const until = lastReply + lifetime(state.phase, false);
  if (Date.now() >= until) return false;
  try {
    sessionStorage.setItem(key, JSON.stringify({...session, until}));
    return true;
  } catch { return false; }
}
export function pendingRoom() {
  try {
    const seat = JSON.parse(sessionStorage.getItem(key));
    if (seat?.until > Date.now() && seat.until <= Date.now()+60000 &&
        /^[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{6}$/.test(seat.code)) return seat.code;
    forgetSeat();
  } catch {}
  return null;
}
export function takeSeat(code) {
  let seat;
  try { seat = JSON.parse(sessionStorage.getItem(key)); } catch {}
  forgetSeat();
  if (!code || !seat || seat.code !== code || !Number.isFinite(seat.until) ||
      seat.until <= Date.now() || seat.until > Date.now()+60000 ||
      !/^[A-Za-z0-9_-]{32}$/.test(seat.token)) return null;
  return {code, token: seat.token};
}
