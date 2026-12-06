import { test } from 'node:test';
import assert from 'node:assert/strict';
import worker, { ExportRoom } from './worker.mjs';
function staging(allowed = true) {
  const limiter = { limit: async () => ({ success: allowed }) };
  const rooms = new Map();
  const ROOMS = {
    idFromName: id => id,
    get(id) {
      if (!rooms.has(id)) {
        const store = new Map();
        const storage = {
          get: async k => store.get(k), put: async (k,v) => store.set(k,v),
          setAlarm: async () => {}, deleteAll: async () => store.clear(),
          transaction: async fn => fn(storage),
        };
        rooms.set(id, new ExportRoom({ storage }));
      }
      const room = rooms.get(id);
      return { fetch: (url, opts) => room.fetch(new Request(url, opts)) };
    },
  };
  return { rooms, async req(path, method = 'GET', token, value) {
    const headers = token ? { Authorization: 'Bearer ' + token } : {};
    return worker.fetch(new Request('https://staging.test' + path, { method, headers, body: value === undefined ? undefined : JSON.stringify(value) }), { ROOMS, START_LIMIT: limiter, ROOM_LIMIT: limiter });
  }};
}
test('room roles and two simultaneous exports stay isolated', async () => {
  const s = staging(), [a,b] = await Promise.all([s.req('/api/rooms','POST').then(r=>r.json()),s.req('/api/rooms','POST').then(r=>r.json())]);
  assert.notEqual(a.id,b.id);
  const route = (x,slot) => '/api/rooms/' + x.id + '/' + slot;
  assert.equal((await s.req(route(a,'offer'),'POST',a.receiver,{type:'offer',sdp:'a'})).status,403);
  assert.equal((await s.req(route(a,'offer'),'POST',a.sender,{type:'offer',sdp:'a'})).status,201);
  assert.equal((await s.req(route(b,'offer'),'POST',b.sender,{type:'offer',sdp:'b'})).status,201);
  assert.equal((await s.req(route(a,'offer'),'GET',b.receiver)).status,403);
  assert.equal((await (await s.req(route(a,'offer'),'GET',a.receiver)).json()).sdp,'a');
  assert.equal((await (await s.req(route(b,'offer'),'GET',b.receiver)).json()).sdp,'b');
  assert.equal((await s.req(route(a,'offer'),'POST',a.sender,{type:'offer',sdp:'replacement'})).status,409);
  assert.equal((await s.req(route(a,'answer'),'POST',a.receiver,{type:'answer',sdp:'reply'})).status,201);
  assert.equal((await (await s.req(route(a,'answer'),'GET',a.sender)).json()).sdp,'reply');
  const receipt = { ok:true, bytes:1234, sha256:'a'.repeat(64) };
  assert.equal((await s.req(route(a,'result'),'POST',a.receiver,receipt)).status,201);
  assert.deepEqual(await (await s.req(route(a,'result'),'GET',a.sender)).json(),receipt);
  await s.rooms.get(a.id).alarm();
  assert.equal((await s.req(route(a,'result'),'GET',a.sender)).status,404);
});
test('oversized data and incorrect types are rejected', async () => {
  const s=staging(), a=await (await s.req('/api/rooms','POST')).json(), path='/api/rooms/'+a.id+'/offer';
  assert.equal((await s.req(path,'POST',a.sender,{type:'offer',sdp:'x'.repeat(65536)})).status,400);
  assert.equal((await s.req(path,'POST',a.sender,{type:'answer',sdp:'x'})).status,400);
  assert.equal((await s.req(path,'OPTIONS')).headers.get('access-control-allow-origin'),'*');
});

test('rate-limits room creation before allocating a room', async () => {
  const s=staging(false);
  assert.equal((await s.req('/api/rooms','POST')).status,429);
  assert.equal(s.rooms.size,0);
});
