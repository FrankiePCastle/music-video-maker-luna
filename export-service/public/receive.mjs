const status = document.getElementById('status');
const save = document.getElementById('save');
const [id, token] = location.hash.slice(1).split('.');
if (location.hash) history.replaceState(null, '', location.pathname);
const expire = AbortSignal.timeout(290000);
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const report = text => { status.textContent = text; };
const hex = bytes => Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, '0')).join('');
async function signal(slot, value) {
  const options = { headers: { Authorization: 'Bearer ' + token }, signal: expire };
  if (value !== undefined) {
    options.method = 'POST';
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(value);
  }
  const res = await fetch('/api/rooms/' + id + '/' + slot, options);
  if (!res.ok) throw new Error('This export link is unavailable. Start another export in LUNA.');
  return res.json();
}
async function run() {
  if (!/^[a-f0-9]{32}$/.test(id) || !/^[a-f0-9]{64}$/.test(token ?? '')) {
    report('Open this page from Render & Save MP4 in LUNA.'); return;
  }
  const pc = new RTCPeerConnection({ iceServers: [] });
  let finished = false;
  let downloadUrl;
  const timeout = setTimeout(() => { if (!finished) report('Export timed out. Try again in LUNA.'); pc.close(); }, 290000);
  window.addEventListener('pagehide', () => { clearTimeout(timeout); pc.close(); if (downloadUrl) URL.revokeObjectURL(downloadUrl); }, { once: true });
  pc.ondatachannel = ({ channel }) => {
    if (channel.label !== 'mp4') { channel.close(); return; }
    channel.binaryType = 'arraybuffer';
    let info, size = 0;
    const pieces = [];
    channel.onmessage = async ({ data }) => {
      if (finished) return;
      try {
        if (typeof data !== 'string') {
          if (!info || size + data.byteLength > info.bytes) throw Error('Unexpected MP4 data');
          size += data.byteLength; pieces.push(data); return;
        }
        if (data !== 'complete') {
          if (info) throw Error('Unexpected MP4 metadata');
          info = JSON.parse(data);
          if (!Number.isSafeInteger(info.bytes) || info.bytes < 1 || !/^[a-f0-9]{64}$/.test(info.sha256)
              || typeof info.name !== 'string') throw Error('Invalid MP4 metadata');
          report('Receiving MP4 from LUNA…'); return;
        }
        if (!info || size !== info.bytes) throw Error('Incomplete MP4');
        finished = true;
        const blob = new Blob(pieces, { type: 'video/mp4' });
        pieces.length = 0;
        const sha256 = hex(await crypto.subtle.digest('SHA-256', await blob.arrayBuffer()));
        if (sha256 !== info.sha256) throw Error('MP4 did not match the render');
        downloadUrl = URL.createObjectURL(blob);
        save.href = downloadUrl;
        save.download = info.name.replace(/[\\/\u0000-\u001f]/g, '_').slice(0, 200) || 'Music Video.mp4';
        save.hidden = false;
        report('MP4 verified. Choose Save MP4.');
        try { await signal('result', { ok: true, bytes: size, sha256 }); } catch { /* local save remains available */ }
      } catch { finished = true; report('The MP4 could not be verified. Try rendering again in LUNA.'); pc.close(); }
    };
  };
  let offer;
  while (!(offer = await signal('offer'))) await sleep(1100);
  await pc.setRemoteDescription(offer);
  await pc.setLocalDescription(await pc.createAnswer());
  while (pc.iceGatheringState !== 'complete') { expire.throwIfAborted(); await sleep(100); }
  await signal('answer', pc.localDescription.toJSON());
}
run().catch(() => report('Couldn’t connect to LUNA. Start a new export and keep both windows open.'));
