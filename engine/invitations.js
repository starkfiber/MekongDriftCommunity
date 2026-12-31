// A public invitation is a room code only. The second copy survives clients
// that discard either query parameters or the fragment when forwarding.
const valid = /^[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{6}$/;
export function invitationURL(address, code) {
  if (!valid.test(code)) throw new Error('Invalid room code');
  const url = new URL(address);
  url.search = '?room=' + code;
  url.hash = 'room=' + code;
  return url.href;
}

export function readInvitation(address) {
  const url = new URL(address);
  const codes = url.searchParams.getAll('room');
  if (/^#room(?:=|$)/i.test(url.hash)) {
    codes.push(...new URLSearchParams('room' + url.hash.slice(5)).getAll('room'));
  }
  if (!codes.length) return null;
  const values = codes.map(code => code.trim().toUpperCase());
  return valid.test(values[0]) && values.every(code => code === values[0]) ? values[0] : '';
}

export function withoutRoom(address) {
  const url = new URL(address);
  url.searchParams.delete('room');
  if (/^#room(?:=|$)/i.test(url.hash)) url.hash = '';
  return url.pathname + url.search + url.hash;
}

// People paste the full WhatsApp message, including newlines and punctuation.
// Only read codes, never navigate to or fetch any pasted URL.
export function pastedRoom(message) {
  const text = message.replace(/[\u200b-\u200f\ufeff]/g,'').trim();
  if (valid.test(text.toUpperCase())) return text.toUpperCase();
  const candidates = [];
  for (const match of text.matchAll(/https?:\/\/[^\s<>]+/gi)) {
    try {
      const code = readInvitation(match[0].replace(/[.,;!?)\]]+$/, ''));
      if (code !== null) candidates.push(code);
    } catch { return ''; }
  }
  for (const match of text.matchAll(/(?:^|\s)(?:room|phòng|code|#)\s*[:#-]?\s*([a-z2-9]{6})(?!\w)/gi)) {
    candidates.push(match[1].toUpperCase());
  }
  const [code] = candidates;
  return valid.test(code) && candidates.every(value => value === code) ? code : '';
}
