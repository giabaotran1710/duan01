/* Cờ Thú: luật và diễn biến ván cờ (không đụng DOM). Giao diện ở cothu-ui.js nghe qua taoCoThu({ ve(api, sự kiện), noi(chữ), ketThuc(thắng, chữ) }).
   AI ở cothu-ai.js phải khớp luật ở đây: sửa luật thì sửa cả hai rồi chạy node tool/cothu-check.js */
function taoCoThu(ui) {
  const W = 7, H = 9, HUMAN_SIDE = 'blue', AI_SIDE = 'red', AI_THINK_MS = 1000;
  let tideMode = false, forestMode = false, upMode = false, deathMatchMode = false;
  let revealedIds = new Set(), pieceDefs, initialPieces, state, positionHistory = [], epoch = 0, aiThinking = false, humanBusy = false, last = {};
  // ===== luật =====
  function shuffleArray(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }
function getPieceDefs() {
  if (forestMode) {
    return {
      bear:    { rank: 7, name: 'Gấu' },
      eagle:   { rank: 7, name: 'Đại bàng' },
      crocodile: { rank: 6, name: 'Cá sấu' },
      owl:     { rank: 2, name: 'Cú' },
      wolf:    { rank: 4, name: 'Sói' },
      leopard: { rank: 5, name: 'Báo' },
      tiger:   { rank: 6, name: 'Hổ' },
      snake: { rank: 1, name: 'Rắn' },
    };
  }
  if (deathMatchMode) {
    return {
      rat:     { rank: 1, name: 'Chuột' },
      owl:     { rank: 2, name: 'Cú' },
      wolf:    { rank: 4, name: 'Sói' },
      leopard: { rank: 5, name: 'Báo' },
      tiger:   { rank: 6, name: 'Hổ' },
      lion:    { rank: 7, name: 'Sư tử' },
      elephant:{ rank: 8, name: 'Voi' }
    };
  }
  return {
    rat:     { rank: 1, name: 'Chuột' },
    cat:     { rank: 2, name: 'Mèo' },
    dog:     { rank: 3, name: 'Chó' },
    wolf:    { rank: 4, name: 'Sói' },
    leopard: { rank: 5, name: 'Báo' },
    tiger:   { rank: 6, name: 'Hổ' },
    lion:    { rank: 7, name: 'Sư tử' },
    elephant:{ rank: 8, name: 'Voi' }
  };
}
function buildInitialPieces() {
  if (forestMode) {
    // Rừng sâu: mỗi bên 7 quân (không có chuột, thay voi = gấu, sư tử = đại bàng, chó mèo = cú)
    const base = [
      // Xanh
      {id:'b_eagle',  side:'blue', type:'eagle',   x:0, y:0},
      {id:'b_tiger',  side:'blue', type:'tiger',   x:6, y:0},
      {id:'b_owl1',   side:'blue', type:'owl',     x:1, y:1},
      {id:'b_owl2',   side:'blue', type:'owl',     x:5, y:1},
      {id:'b_wolf',   side:'blue', type:'wolf',    x:2, y:2},
      {id:'b_leopard',side:'blue', type:'leopard', x:4, y:2},
      {id:'b_croc',   side:'blue', type:'crocodile', x:0, y:2},
      {id:'b_snake',   side:'blue', type:'snake',     x:6, y:2},
      {id:'b_bear',   side:'blue', type:'bear',    x:3, y:3},
      // Đỏ
      {id:'r_eagle',  side:'red',  type:'eagle',   x:6, y:8},
      {id:'r_tiger',  side:'red',  type:'tiger',   x:0, y:8},
      {id:'r_owl1',   side:'red',  type:'owl',     x:5, y:7},
      {id:'r_owl2',   side:'red',  type:'owl',     x:1, y:7},
      {id:'r_wolf',   side:'red',  type:'wolf',    x:4, y:6},
      {id:'r_snake',   side:'red',  type:'snake',     x:0, y:6},
      {id:'r_leopard',side:'red',  type:'leopard', x:2, y:6},
      {id:'r_croc',   side:'red',  type:'crocodile', x:6, y:6},
      {id:'r_bear',   side:'red',  type:'bear',    x:3, y:5}
    ];
    return base.map(p => ({...p, stunned: 0, asleep: 0}));
  }

  if (deathMatchMode) {
    // Tử chiến: thay chó mèo thành cú, còn lại giữ nguyên
    const base = [
      {id:'b_lion',    side:'blue', type:'lion',    x:0, y:0},
      {id:'b_tiger',   side:'blue', type:'tiger',   x:6, y:0},
      {id:'b_owl_d1',  side:'blue', type:'owl',     x:1, y:1},
      {id:'b_owl_c1',  side:'blue', type:'owl',     x:5, y:1},
      {id:'b_wolf',    side:'blue', type:'wolf',    x:2, y:2},
      {id:'b_leopard', side:'blue', type:'leopard', x:4, y:2},
      {id:'b_rat',     side:'blue', type:'rat',     x:0, y:2},
      {id:'b_elephant',side:'blue', type:'elephant',x:6, y:2},
      {id:'r_lion',    side:'red',  type:'lion',    x:6, y:8},
      {id:'r_tiger',   side:'red',  type:'tiger',   x:0, y:8},
      {id:'r_owl_d1',  side:'red',  type:'owl',     x:5, y:7},
      {id:'r_owl_c1',  side:'red',  type:'owl',     x:1, y:7},
      {id:'r_wolf',    side:'red',  type:'wolf',    x:4, y:6},
      {id:'r_leopard', side:'red',  type:'leopard', x:2, y:6},
      {id:'r_rat',     side:'red',  type:'rat',     x:6, y:6},
      {id:'r_elephant',side:'red',  type:'elephant',x:0, y:6}
    ];
    return base.map(p => ({...p, stunned: 0, asleep: 0}));
  }

  // Mặc định
  const base = [
    {id:'b_lion',    side:'blue', type:'lion',    x:0, y:0},
    {id:'b_tiger',   side:'blue', type:'tiger',   x:6, y:0},
    {id:'b_dog',     side:'blue', type:'dog',     x:1, y:1},
    {id:'b_cat',     side:'blue', type:'cat',     x:5, y:1},
    {id:'b_wolf',    side:'blue', type:'wolf',    x:2, y:2},
    {id:'b_leopard', side:'blue', type:'leopard', x:4, y:2},
    {id:'b_rat',     side:'blue', type:'rat',     x:0, y:2},
    {id:'b_elephant',side:'blue', type:'elephant',x:6, y:2},
    {id:'r_lion',    side:'red',  type:'lion',    x:6, y:8},
    {id:'r_tiger',   side:'red',  type:'tiger',   x:0, y:8},
    {id:'r_dog',     side:'red',  type:'dog',     x:5, y:7},
    {id:'r_cat',     side:'red',  type:'cat',     x:1, y:7},
    {id:'r_wolf',    side:'red',  type:'wolf',    x:4, y:6},
    {id:'r_leopard', side:'red',  type:'leopard', x:2, y:6},
    {id:'r_rat',     side:'red',  type:'rat',     x:6, y:6},
    {id:'r_elephant',side:'red',  type:'elephant',x:0, y:6}
  ];
  return base.map(p => ({...p, stunned: 0, asleep: 0}));
}
  function buildPiecesForMode() {
    if (!upMode) {
      revealedIds = new Set(initialPieces.map(p => p.id));
      return structuredClone(initialPieces);
    }
    revealedIds = new Set();
    const bluePieces = initialPieces.filter(p => p.side === 'blue').map(p => ({ ...p }));
    const redPieces = initialPieces.filter(p => p.side === 'red').map(p => ({ ...p }));
    const bluePos = bluePieces.map(p => ({ x: p.x, y: p.y }));
    const redPos = redPieces.map(p => ({ x: p.x, y: p.y }));
    shuffleArray(bluePos);
    shuffleArray(redPos);
    bluePieces.forEach((p, i) => { p.x = bluePos[i].x; p.y = bluePos[i].y; });
    redPieces.forEach((p, i) => { p.x = redPos[i].x; p.y = redPos[i].y; });
    return [...bluePieces, ...redPieces];
  }
  function isWaterOrTide(x, y) {
    const t = terrain(x, y);
    return t === 'water' || t === 'tide';
  }
  const terrain = (x, y) => {
  if (state && state.tideActive && y === 4 && x >= 0 && x < W) {
    return 'tide';
  }
  const denBlue = x === 3 && y === 0;
  const denRed = x === 3 && y === 8;
  // Rừng sâu: 5 ô bẫy bao quanh ô hang (2 ô hai bên, 1 ô ngay trước, 2 ô chéo trước hang).
  // Các chế độ khác chỉ có 3 bẫy (2 ô chéo + 1 ô ngay trước hang).
  const trapBlue = forestMode
    ? ((x === 2 && y === 0) || (x === 4 && y === 0) || (x === 3 && y === 1) || (x === 2 && y === 1) || (x === 4 && y === 1))
    : ((x === 2 && y === 0) || (x === 4 && y === 0) || (x === 3 && y === 1));
  const trapRed = forestMode
    ? ((x === 2 && y === 8) || (x === 4 && y === 8) || (x === 3 && y === 7) || (x === 2 && y === 7) || (x === 4 && y === 7))
    : ((x === 2 && y === 8) || (x === 4 && y === 8) || (x === 3 && y === 7));
  const water = (y >= 3 && y <= 5) && (x === 1 || x === 2 || x === 4 || x === 5);
  if (denBlue) return 'denBlue';
  if (denRed) return 'denRed';
  if (trapBlue) return 'trapBlue';
  if (trapRed) return 'trapRed';
  if (water) return 'water';
  return 'land';
}
  function isDisabled(piece) {
    return piece.stunned > 0 || piece.asleep > 0;
  }
  function isMutualKill(attacker, defender, ax, ay, dx, dy) {
  if (!deathMatchMode) return false;
  const aRank = effectiveRank(attacker, ax, ay);
  const dRank = effectiveRank(defender, dx, dy);
  return aRank === dRank;
}
  function decreaseStatuses(pieces) {
    for (let p of pieces) {
      if (p.stunned > 0) p.stunned--;
      if (p.asleep > 0) p.asleep--;
    }
  }
  function pieceAt(x, y, pieces = state.pieces) {
    return pieces.find(p => p.x === x && p.y === y) || null;
  }
  function inBounds(x, y) { return x >= 0 && x < W && y >= 0 && y < H; }
  function isTrapFor(piece, x, y) {
    const t = terrain(x, y);
    return (piece.side === 'blue' && t === 'trapRed') || (piece.side === 'red' && t === 'trapBlue');
  }
  function isOwnDen(piece, x, y) {
    const t = terrain(x, y);
    return (piece.side === 'blue' && t === 'denBlue') || (piece.side === 'red' && t === 'denRed');
  }
  function isEnemyDen(piece, x, y) {
    const t = terrain(x, y);
    return (piece.side === 'blue' && t === 'denRed') || (piece.side === 'red' && t === 'denBlue');
  }
  function effectiveRank(piece, x = piece.x, y = piece.y) {
    return isTrapFor(piece, x, y) ? 0 : pieceDefs[piece.type].rank;
  }
  function isAmphibious(type) {
    return type === 'rat' || type === 'owl' || type === 'crocodile';
  }
  function canCapture(attacker, defender, ax, ay, dx, dy) {
    if (attacker.side === defender.side) return false;
    const attackerInWater = isWaterOrTide(ax, ay);
    const defenderInWater = isWaterOrTide(dx, dy);
    if (!isAmphibious(attacker.type) && defenderInWater) return false;
    if (defender.type === 'rat' && defenderInWater && !isAmphibious(attacker.type)) return false;
    const aRank = effectiveRank(attacker, ax, ay);
    const dRank = effectiveRank(defender, dx, dy);
    if (dRank === 0) return true; // Quân địch đang đứng trong bẫy của mình -> mất sức mạnh, ai cũng ăn được
    if (attacker.type === 'rat' && defender.type === 'elephant') return true;
    if (attacker.type === 'elephant' && defender.type === 'rat') return false;
    if (attacker.type === 'owl') return true;
    if (attacker.type === 'rat' && defender.type === 'rat') return attackerInWater === defenderInWater;
    return aRank >= dRank;
  }
  function crocodileMoves(piece) {
    const moves = [];
    const diagDirs = [[1,1],[1,-1],[-1,1],[-1,-1]];
    for (const [dx, dy] of diagDirs) {
      const x = piece.x + dx;
      const y = piece.y + dy;
      if (!inBounds(x, y) || isOwnDen(piece, x, y)) continue;
      const occ = pieceAt(x, y);
      if (!occ) {
        moves.push({x, y, capture:false, fromX: piece.x, fromY: piece.y});
      } else {
        if (occ.side === piece.side) continue;
        if (upMode && !revealedIds.has(occ.id)) {
          if (canCapture(piece, occ, piece.x, piece.y, x, y))
            moves.push({x, y, capture:true, hidden:true, fromX: piece.x, fromY: piece.y});
        } else {
          if (canCapture(piece, occ, piece.x, piece.y, x, y))
            moves.push({x, y, capture:true, hidden:false, fromX: piece.x, fromY: piece.y});
        }
      }
    }
    return moves;
  }
  function snakeMoves(piece) {
    const moves = [];
    const dirs = [[1,0],[-1,0],[0,1],[0,-1]];
    for (const [dx, dy] of dirs) {
      const x = piece.x + dx;
      const y = piece.y + dy;
      if (!inBounds(x, y) || isOwnDen(piece, x, y)) continue;
      if (isWaterOrTide(x, y)) continue;
      const occ = pieceAt(x, y);
      if (!occ) {
        moves.push({x, y, capture:false, fromX: piece.x, fromY: piece.y});
      } else {
        const hidden = upMode && !revealedIds.has(occ.id);
        moves.push({x, y, capture:false, swap:true, targetId: occ.id, hidden, fromX: piece.x, fromY: piece.y});
      }
    }
    return moves;
  }
  function legalMoves(piece) {
    if (isDisabled(piece)) return [];

    if (piece.type === 'crocodile') return crocodileMoves(piece);
    if (piece.type === 'snake') return snakeMoves(piece);

    const moves = [];
    const dirs = [[1,0],[-1,0],[0,1],[0,-1]];
    const range = (piece.type === 'owl') ? 2 : 1;
    for (const [dx, dy] of dirs) {
      for (let step = 1; step <= range; step++) {
        const x = piece.x + dx * step;
        const y = piece.y + dy * step;
        if (!inBounds(x, y) || isOwnDen(piece, x, y)) break;
        const occ = pieceAt(x, y);
        if (!occ) {
          if (piece.type === 'rat' || piece.type === 'owl' || !isWaterOrTide(x, y))
            moves.push({
  x,
  y,
  capture:false,
  fromX: piece.x,
  fromY: piece.y
});
        } else {
          if (occ.side === piece.side) break;
          if (upMode && !revealedIds.has(occ.id)) {
            if (canCapture(piece, occ, piece.x, piece.y, x, y))
              moves.push({
  x,
  y,
  capture:true,
  hidden:true,
  fromX: piece.x,
  fromY: piece.y
});
          } else {
            if (canCapture(piece, occ, piece.x, piece.y, x, y))
              moves.push({
  x,
  y,
  capture:true,
  hidden:false,
  fromX: piece.x,
  fromY: piece.y
});
          }
          break;
        }
        if (piece.type !== 'owl' && isWaterOrTide(x, y)) break;
      }
    }
    if (piece.type === 'tiger' || piece.type === 'lion') {
      for (const [dx, dy] of dirs) {
        let nx = piece.x + dx, ny = piece.y + dy;
        if (!inBounds(nx, ny) || !isWaterOrTide(nx, ny)) continue;
        let blocked = false;
        while (inBounds(nx, ny) && isWaterOrTide(nx, ny)) {
          const occ = pieceAt(nx, ny);
          if (occ && occ.type === 'rat') blocked = true;
          nx += dx; ny += dy;
        }
        if (blocked || !inBounds(nx, ny) || isOwnDen(piece, nx, ny)) continue;
        const occ = pieceAt(nx, ny);
        if (!occ) moves.push({x:nx, y:ny, capture:false, jump:true});
        else if (occ.side !== piece.side && canCapture(piece, occ, piece.x, piece.y, nx, ny))
          moves.push({x:nx, y:ny, capture:true, jump:true});
      }
    }
    return moves;
  }
  function toAIPosition(st) {
    return {
      pieces: st.pieces.map(p => ({
        id: p.id, side: p.side, type: p.type, x: p.x, y: p.y,
        stunned: p.stunned, asleep: p.asleep, hidden: upMode && !revealedIds.has(p.id)
      })),
      turn: st.turn,
      tideActive: st.tideActive,
      tideCountdown: st.tideCountdown,
      modes: { up: upMode, tide: tideMode, forest: forestMode, death: deathMatchMode }
    };
  }
  function recordPosition() {
    if (!state || state.winner) return;
    positionHistory.push(CothuAI.positionKey(toAIPosition(state)));
  }
  function moveFromResult(st, res) {
    if (!res) return null;
    if (res.kind === 'reveal') return { kind: 'reveal', pieceId: res.pieceId };
    const piece = st.pieces.find(p => p.id === res.pieceId);
    const move = piece && legalMoves(piece).find(m => m.x === res.x && m.y === res.y);
    return move ? { ...move, pieceId: piece.id } : null;
  }
  function chooseAIMove(st) {
    const pos = toAIPosition(st);
    pos.history = positionHistory;
    const res = CothuAI.chooseMove(pos, { timeMs: AI_THINK_MS });
    if (!res) return null;
    if (res.kind === 'reveal') return { kind: 'reveal', pieceId: res.pieceId };
    const piece = st.pieces.find(p => p.id === res.pieceId);
    const move = piece && legalMoves(piece).find(m => m.x === res.x && m.y === res.y);
    return move ? { ...move, pieceId: piece.id } : null;
  }
  // ===== hết phần luật =====
  const vai = f => { const e = epoch; return (...a) => { if (e === epoch) f(...a); }; };
  const cho = (f, ms) => setTimeout(vai(f), ms);
  const ve = ev => ui.ve(api, ev || null);
  const noi = t => ui.noi(t, state.turn);
  let worker = null, reqId = 0;
  // AI chạy trong Web Worker để luồng chính vẫn vẽ mượt; không tạo được Worker thì tính ngay tại đây
  try {
    const url = new URL('cothu/cothu-ai.js', document.baseURI).href;
    const src = 'importScripts(' + JSON.stringify(url) + ');onmessage=function(e){var d=e.data;if(d.type==="new"){CothuAI.newGame();return;}var r=null;try{r=CothuAI.chooseMove(d.pos,{timeMs:d.timeMs});}catch(x){}postMessage({id:d.id,res:r});};';
    worker = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })));
    worker.onerror = () => { worker = null; if (choTraLoi) choTraLoi(); };
  } catch (e) { worker = null; }
  let choTraLoi = null;
  function nghi() {
    return new Promise(xong => {
      if (!worker) { xong(chooseAIMove(state)); return; }
      const pos = toAIPosition(state); pos.history = positionHistory.slice(); const id = ++reqId, w = worker, st = state;
      const nghe = e => { if (e.data && e.data.id === id) { choTraLoi = null; w.removeEventListener('message', nghe); xong(moveFromResult(st, e.data.res)); } };
      choTraLoi = () => { choTraLoi = null; xong(st === state ? chooseAIMove(st) : null); };   // Worker hỏng giữa chừng
      w.addEventListener('message', nghe); w.postMessage({ id, pos, timeMs: AI_THINK_MS });
    });
  }
  function het(ben, chu) { state.winner = ben; aiThinking = false; noi('Trận đấu kết thúc.'); ve(); ui.ketThuc(ben === HUMAN_SIDE, chu); }
  const boChon = t => { state.selectedId = null; state.legal = []; if (t) noi(t); };

  // Một nước đi: trả về sự kiện để giao diện diễn
  function di(piece, move) {
    const d = pieceAt(move.x, move.y), ev = { kieu: 'di', x: move.x, y: move.y, tu: { x: piece.x, y: piece.y }, quan: piece, an: null };
    const bo = (...q) => { state.pieces = state.pieces.filter(p => !q.includes(p)); };
    const dau = () => { last[piece.side] = { x: piece.x, y: piece.y }; };
    if (move.swap && d) { if (upMode) revealedIds.add(d.id); d.x = piece.x; d.y = piece.y; dau(); piece.x = move.x; piece.y = move.y; ev.kieu = 'doi'; return ev; }
    if (piece.type === 'owl' && move.capture && d) {
      if (d.type === 'owl') { bo(d, piece); ev.kieu = 'dongquy'; ev.an = [d, piece]; return ev; }
      if (effectiveRank(d, move.x, move.y) > effectiveRank(piece)) { d.stunned = 3; piece.asleep = 3; ev.kieu = 'choang'; return ev; }
      bo(d); dau(); piece.x = move.x; piece.y = move.y; piece.asleep = 3; ev.kieu = 'an'; ev.an = [d]; return ev;
    }
    if (move.capture && d) {
      if (isMutualKill(piece, d, piece.x, piece.y, move.x, move.y)) { bo(d, piece); ev.kieu = 'dongquy'; ev.an = [d, piece]; return ev; }
      bo(d); ev.kieu = 'an'; ev.an = [d];
    }
    dau(); piece.x = move.x; piece.y = move.y;
    if (piece.type === 'owl' && Math.abs(move.x - move.fromX) + Math.abs(move.y - move.fromY) === 2) piece.asleep = 3;
    return ev;
  }
  function luotNguoi() {
    decreaseStatuses(state.pieces);
    if (tideMode && !state.tideActive && state.tideCountdown <= 0) {
      state.tideActive = true; state.tideAnimating = true; state.tideCountdown = 3;
      const chet = state.pieces.filter(p => p.y === 4 && p.type !== 'rat'); state.pieces = state.pieces.filter(p => !chet.includes(p));
      noi(chet.length ? 'Thủy triều dâng! Một số quân bị chết đuối.' : 'Thủy triều dâng!');
      ve({ kieu: 'trieulen', an: chet });
      if (!state.pieces.some(p => p.side === HUMAN_SIDE)) return het(AI_SIDE, 'AI thắng do thủy triều!');
      if (!state.pieces.some(p => p.side === AI_SIDE)) return het(HUMAN_SIDE, 'Bạn thắng do thủy triều!');
      recordPosition(); cho(() => { state.tideAnimating = false; boChon('Đến lượt bạn.'); ve(); }, 1500); return;
    }
    recordPosition(); boChon('Đến lượt bạn.'); ve();
  }
  function luotMay() {
    aiThinking = true; recordPosition(); noi('AI đang suy nghĩ...'); ve();
    cho(() => { const t0 = performance.now(); nghi().then(vai(mv => cho(() => {
      if (!mv) return het(HUMAN_SIDE, 'Bạn thắng vì AI không còn nước đi!');
      if (mv.kind === 'reveal') { const p = state.pieces.find(q => q.id === mv.pieceId); revealedIds.add(p.id); aiThinking = false; recordPosition(); state.turn = HUMAN_SIDE; boChon('AI đã vạch cỏ.'); ve({ kieu: 'lat', x: p.x, y: p.y }); return; }
      const p = state.pieces.find(q => q.id === mv.pieceId); ve(di(p, mv));
      cho(() => {
        if (state.pieces.includes(p) && isEnemyDen(p, p.x, p.y)) return het(AI_SIDE, 'AI chiến thắng bằng cách vào hang đối thủ!');
        if (!state.pieces.some(q => q.side === HUMAN_SIDE)) return het(AI_SIDE, 'AI chiến thắng vì bạn không còn quân.');
        decreaseStatuses(state.pieces);
        const tiep = () => { state.turn = HUMAN_SIDE; aiThinking = false; luotNguoi(); };
        if (tideMode && state.tideActive) { state.tideActive = false; state.tideAnimating = true; state.tideCountdown = 3; ve({ kieu: 'trieuxuong' }); return cho(() => { state.tideAnimating = false; tiep(); }, 1500); }
        if (tideMode) state.tideCountdown--;
        tiep();
      }, 420);
    }, Math.max(0, 450 - performance.now() + t0)))); }, 260);
  }
  function cham(x, y) {
    if (humanBusy || state.tideAnimating || state.winner || state.turn === AI_SIDE || aiThinking) return;
    const sel = state.pieces.find(p => p.id === state.selectedId) || null, q = pieceAt(x, y), ten = p => pieceDefs[p.type].name;
    if (upMode && q && !revealedIds.has(q.id)) { revealedIds.add(q.id); state.turn = AI_SIDE; boChon('Đã vạch cỏ, mất lượt.'); ve({ kieu: 'lat', x, y }); luotMay(); return; }
    const doi = sel && sel.type === 'snake' && state.legal.find(m => m.x === x && m.y === y && m.swap);
    if (sel && q === sel) { boChon('Đã bỏ chọn.'); ve(); return; }
    if (q && q.side === state.turn && !doi) {
      if (isDisabled(q)) { noi(`${ten(q)} đang bị choáng hoặc ngủ.`); return; }
      state.selectedId = q.id; state.legal = legalMoves(q); noi(`Đã chọn ${ten(q)}. Chạm ô sáng để đi.`); ve({ kieu: 'chon', x, y }); return;
    }
    if (!sel) { noi('Đến lượt Xanh. Hãy chọn quân của mình.'); if (q) ve({ kieu: 'xem', x, y }); return; }
    const mv = state.legal.find(m => m.x === x && m.y === y);
    if (!mv) { noi('Nước đi không hợp lệ.'); ve({ kieu: 'sai', x: sel.x, y: sel.y }); return; }
    state.selectedId = null; state.legal = []; humanBusy = true; ve(di(sel, mv));
    cho(() => {
      humanBusy = false;
      if (state.pieces.includes(sel) && isEnemyDen(sel, sel.x, sel.y)) return het(HUMAN_SIDE, 'Bạn chiến thắng bằng cách vào hang đối thủ!');
      if (!state.pieces.some(p => p.side === HUMAN_SIDE)) return het(AI_SIDE, 'AI chiến thắng!');
      state.turn = AI_SIDE; luotMay();
    }, 420);
  }
  function vanMoi() {
    epoch++; aiThinking = false; humanBusy = false; positionHistory = []; last = {}; CothuAI.newGame(); if (worker) worker.postMessage({ type: 'new' });
    pieceDefs = getPieceDefs(); initialPieces = buildInitialPieces();
    state = { pieces: buildPiecesForMode(), turn: 'blue', selectedId: null, legal: [], winner: null, tideActive: false, tideAnimating: false, tideCountdown: 3 };
    recordPosition(); ve({ kieu: 'moi' }); noi('Đến lượt bạn.');
  }
  const api = {
    W, H, cham, vanMoi: () => vanMoi(),
    get state() { return state; }, get last() { return last; }, get nghi() { return aiThinking; },
    get ban() { return forestMode ? 'rung' : deathMatchMode ? 'tu' : tideMode ? 'trieu' : 'thuong'; }, get up() { return upMode; },
    ten: k => pieceDefs[k].name, an: p => upMode && !revealedIds.has(p.id), yeu: p => isTrapFor(p, p.x, p.y), diaHinh: (x, y) => terrain(x, y),
    datBan(b, up) { forestMode = b === 'rung'; deathMatchMode = b === 'tu'; tideMode = b === 'trieu'; upMode = !!up && b !== 'tu'; vanMoi(); },
    // chuỗi sức mạnh. '=' là ngang sức
    chuoi() { return forestMode ? ['bear', '=', 'eagle', '>', 'crocodile', '=', 'tiger', '>', 'leopard', '>', 'wolf', '>', 'owl', '>', 'snake'] : ['elephant', '>', 'lion', '>', 'tiger', '>', 'leopard', '>', 'wolf', '>', ...(deathMatchMode ? ['owl'] : ['dog', '>', 'cat']), '>', 'rat', '>', 'elephant']; },
  };
  if (typeof module !== 'undefined') api._t = { legalMoves, toAIPosition, di, decreaseStatuses, dat: s => { state = s; }, hien: id => revealedIds.add(id) };
  return api;
}
if (typeof module !== 'undefined') module.exports = taoCoThu;
