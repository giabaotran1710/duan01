/* sinh sẵn màn kế tiếp ở luồng riêng, để lúc qua màn không phải chờ */
importScripts('dbv-luat.js?v=20261226a');
onmessage = e => { const { n, W, H } = e.data; postMessage({ n, W, H, w: DBV.taoMan(n, W, H) }); };
