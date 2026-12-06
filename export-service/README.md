# Music Video Maker export service

This directory contains the Worker server and the browser receiver used by Music Video Maker's **Render & Save MP4** action. The production endpoint is `music-video-maker-export.permanent-service.workers.dev`. The deployed version recorded for the reviewed implementation is `73d4d7ea-e0be-4b82-ac73-d1ee160260c7`. The live receiver files were checked against the source here.

- [Worker](worker.mjs) creates short-lived rooms, checks sender/receiver credentials, brokers the WebRTC offer and answer, and accepts a receipt with file size and SHA-256. It has no MP4 upload or media storage endpoint. It uses the connecting IP for rate limiting. Connection offers and answers can contain network candidate information. Room credentials, connection messages and receipt expire after five minutes; a storage alarm clears room contents.
- [Browser page](public/index.html) and [receiver script](public/receive.mjs) receive the video directly over the WebRTC data channel, verify its size and checksum, and offer it as a local download. The rendered MP4 and its audio are not sent to the Worker. The connection is user-triggered; no separate save helper is needed.
- `node --test worker.test.mjs` checks room role authorization and isolation, message limits, and rate limiting. Production account settings, credentials, environment files, and logs are not part of this source snapshot.

These notes describe the application's data flow; they do not make claims about the hosting provider's request logs.
