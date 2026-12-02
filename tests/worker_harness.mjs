// tests/worker_harness.mjs : runs worker.js in Node (a vm context with
// self / importScripts / postMessage shims). send(msg) posts to the worker;
// messages from it go to onmsg.
import vm from 'vm';
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { ROOT } from './env.mjs';
export function makeWorker(onmsg) {
  const ctx = { console, performance, setTimeout, clearTimeout, fetch, WebAssembly, structuredClone, process, require: createRequire(path.join(ROOT, 'engine/x.js')), Float64Array, Float32Array, Uint8Array, Int32Array, Math, FinalizationRegistry };
  ctx.self = ctx; ctx.globalThis = ctx;
  ctx.postMessage = m => onmsg(m);
  ctx.importScripts = (...fs_) => { for (const f of fs_) { const p = path.join(ROOT, f.split('?')[0]); vm.runInContext(fs.readFileSync(p, 'utf8'), ctx, { filename: p }); } };
  vm.createContext(ctx);
  ctx.importScripts('worker.js');
  return { send: m => ctx.onmessage({ data: m }), ctx };
}
