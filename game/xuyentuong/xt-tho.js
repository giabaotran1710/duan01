// Thợ tạc chạy ngầm: tính khối kế tiếp mà không làm khựng ván đang chơi
importScripts('xt-hinh.js?v=20261223a', 'xt-khoi.js?v=20261223a');
self.onmessage = e => { const K = XTK.tac(e.data.ids); self.postMessage({ so: e.data.so, K }, [K.P.buffer, K.I.buffer]); };
