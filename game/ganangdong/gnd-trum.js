/* Gà năng động - ba trùm của ba bức tranh sau: Cú chúa (rừng đêm), Gấu trắng (đèo tuyết), Rết lửa (núi lửa). Chỉ có luật, không đụng tới hình.
 * Luật chung với Cáo già: chiêu nào cũng có dáng báo trước, hết một tràng chiêu thì trùm kiệt sức ('ho'): chỉ lúc đó mới đánh được. Mất mạng nào thì tràng chiêu dài và gấp hơn mạng đó.
 * r = khoảng cách tới gà (mét, dương là phía trước), y = cao độ. Mọi trạng thái là số hay chữ nằm thẳng trong c, để máy chép ván đi nghĩ trước được.
 */
(function () {
  'use strict';
  const G = (typeof window !== 'undefined' ? window : globalThis).GND, sin = Math.sin, PI = Math.PI, min = Math.min, max = Math.max, abs = Math.abs;
  const LA_MOI = G.LA_TRUM_MOI = { cu: 1, gau: 1, ret: 1 };

  G.trumMoi = function (S, P) {
    const { ev, dau, nay, lien, cong, hop, catNen, boc01, PH } = P, V = PH.V;
    const pha = c => max(0, 4 - c.mau), nhanh = c => 1 + pha(c) * .08 + min(.2, c.vong * .08);
    const vao = (c, tt, k) => { c.tt = tt; c.t = 0; c.trung = false; if (k) ev(k, { x: S.x + c.r, y: max(0, c.y) }); };
    const tha = (c, k, D, o) => { S.vat.push(Object.assign({ k, x: S.x + D, xm: S.x + D, y: 0, c: 0, tr: S.tranh, kieu: Math.floor(boc01(c) * 6), qua: false, cua: 1 }, o)); c.cho = max(c.cho || 0, S.t + D / V); }; // thả một vật gặp gà sau D mét chạy
    const moHo = c => { vao(c, 'ho', 'trumho'); c.y = 0; c.lao2 = 0; };
    const kiet = c => S.t > (c.cho || 0) - .12; // đòn cuối đã sắp tới chân gà: được phép ra đòn kế tiếp
    // bốc một chiêu khác chiêu vừa ra
    const boc = (c, ds) => { const q = ds.filter(k => k !== c.truoc), k = q[Math.floor(boc01(c) * q.length)]; c.truoc = k; return k; };

    // ------------------------------------------------------------------ Cú chúa: bay trước mặt, bổ xuống quét móng, sà ngang đầu, vòng ra sau đánh tiếp, rải lông
    const CU = {
      vao(c, dt) { const u = min(1, c.t / 1.1); c.r = -9 + 18.4 * u; c.y = 6.2 - 1.8 * u * u; if (u >= 1) vao(c, 'ngam'); },
      ngam(c, dt) { c.r += (9.4 - c.r) * min(1, dt * 5); c.y += (4.3 + sin(S.t * 5) * .15 - c.y) * min(1, dt * 6); if (c.t > .36 / nhanh(c) && kiet(c)) { if (c.con <= 0) { vao(c, 'sup', 'trumsup'); c.y0 = c.y; return; } c.con--; const k = boc(c, ['bo', 'sa', 'long', 'sau']); if (k === 'long') { c.n = 3 + min(2, pha(c)); vao(c, 'long0', 'cuvo'); } else if (k === 'sau') { c.r0 = c.r; vao(c, 'vongsau', 'cuvo'); } else vao(c, k + '0', k === 'bo' ? 'cukeu' : 'cuhu'); } },
      bo0(c, dt) { c.r += (9.8 - c.r) * min(1, dt * 6); c.y += (5.1 - c.y) * min(1, dt * 7); if (c.t > .60 / nhanh(c)) { c.r0 = c.r; vao(c, 'bo', 'cubo'); } },
      bo(c) { const u = c.t / .98; c.r = c.r0 - (c.r0 + 7.5) * u; c.y = c.r > 0 ? .04 + 4.9 * Math.pow(c.r / c.r0, 2.2) : .04 + .085 * c.r * c.r; if (u >= 1) this.het(c); },
      sa0(c, dt) { c.r += (11 - c.r) * min(1, dt * 6); c.y += (1.55 - c.y) * min(1, dt * 7); if (c.t > .60 / nhanh(c)) { c.r0 = c.r; vao(c, 'sa', 'cubo'); } },
      sa(c) { const u = c.t / .92; c.r = c.r0 - (c.r0 + 7.5) * u; c.y = 1.10 + (c.r < -1.5 ? .06 * Math.pow(-1.5 - c.r, 2) : 0) + (c.r > 4 ? (c.r - 4) * .06 : 0); if (u >= 1) this.het(c); },
      het(c) { if (pha(c) > 0 && boc01(c) < .30 + pha(c) * .12) { c.truoc = 'sau'; vao(c, 'sau0', 'cukeu'); } else { c.r0 = c.r; c.y0 = c.y; vao(c, 'vong', 'cuvo'); } }, // từ mạng thứ hai: hụt rồi quay phắt lại quét từ sau lưng
      vongsau(c) { const u = min(1, c.t / .70); c.r = c.r0 - (c.r0 + 5.6) * u; c.y = 4.4 + sin(PI * u) * 1.1 - u * 3.2; if (u >= 1) vao(c, 'sau0', 'cukeu'); },
      sau0(c, dt) { c.r += (-4.4 - c.r) * min(1, dt * 7); c.y += (1.0 - c.y) * min(1, dt * 7); if (c.t > .56 / nhanh(c)) { c.r0 = c.r; vao(c, 'sau', 'cubo'); } },
      sau(c) { const u = min(1, c.t / .95); c.r = c.r0 + (10 - c.r0) * u; c.y = c.r < 1.5 ? max(.04, .04 + (-1 - c.r) * .22) : .04 + .05 * Math.pow(c.r - 1.5, 2); if (u >= 1) vao(c, 'ngam'); },
      vong(c) { const u = min(1, c.t / .62); c.r = c.r0 + (9.4 - c.r0) * u; c.y = c.y0 + (4.3 - c.y0) * u + sin(PI * u) * 2.4; if (u >= 1) vao(c, 'ngam'); },
      long0(c, dt) { c.r += (9.6 - c.r) * min(1, dt * 5); c.y += (5.0 - c.y) * min(1, dt * 6); if (c.t > .42 / nhanh(c)) { vao(c, 'long', 'culong'); let D = 8.4; for (let i = 0; i < c.n; i++) { tha(c, 'f', D); D += pha(c) > 1 && boc01(c) < .4 ? 6 : pha(c) > 2 && i % 2 ? 4 : 5; } } },
      long(c, dt) { c.r += (9.8 - c.r) * min(1, dt * 4); c.y = 5.0 + sin(S.t * 9) * .2; if (c.t > .5) vao(c, 'ngam'); },
      sup(c) { const u = min(1, c.t / .55); c.r = 9.4 - 1.2 * u; c.y = c.y0 * (1 - u * u); if (u >= 1) moHo(c); },
    };

    // ------------------------------------------------------------------ Gấu trắng: đứng chặn đầu đường, dậm đất thành sóng, ném tuyết cao thấp, cuộn tròn lăn tới rồi lăn ngược từ sau lưng
    const GAU = {
      vao(c) { const u = min(1, c.t / .75); c.r = 11; c.y = 9 * (1 - u * u); if (u >= 1) { c.y = 0; ev('gaudam', { x: S.x + c.r, y: 0 }); tha(c, 'z', c.r / 14 * V); vao(c, 'dung'); } },
      dung(c, dt) { c.y = 0; c.r += (10.4 - c.r) * min(1, dt * 4); if (c.t > .34 / nhanh(c) && kiet(c)) { if (c.con <= 0) { vao(c, 'met'); return; } c.con--; const k = boc(c, ['dam', 'nem', 'lan', 'bang']); if (k === 'nem') c.n = 3 + min(2, pha(c)); vao(c, k + '0', k === 'lan' ? 'gauganh' : 'gaugam'); } },
      dam0(c, dt) { c.r += (10.4 - c.r) * min(1, dt * 4); if (c.t > .50 / nhanh(c)) { c.n = 1 + (pha(c) > 0 ? 1 : 0) + (pha(c) > 2 ? 1 : 0); vao(c, 'dam'); } },
      dam(c) { c.y = c.t < .34 ? sin(c.t / .34 * PI) * 1.5 : 0; if (c.t >= .34) { c.n--; ev('gaudam', { x: S.x + c.r, y: 0 }); tha(c, 'z', c.r / 14 * V); if (c.n > 0) c.t = -.22; else vao(c, 'dung'); } },
      bang0(c) { if (c.t > .42 / nhanh(c)) vao(c, 'bang'); }, // giậm hai tay vào vách: nhũ băng rụng dọc đường
      bang(c) { if (!c.lao2) { c.lao2 = 1; ev('gaudam', { x: S.x + c.r, y: 0 }); const n = 2 + min(2, pha(c)); let D = 8.6; for (let i = 0; i < n; i++) { tha(c, 'i', D); D += boc01(c) < .5 ? 6 : 8; } } if (c.t > .4) { c.lao2 = 0; vao(c, 'dung'); } },
      nem0(c) { if (c.t > .34) vao(c, 'nem'); },
      nem(c, dt) { c.r += (11 - c.r) * min(1, dt * 4); const nhip = .48 - .03 * pha(c); if (c.n > 0 && c.t > .16) { c.t -= nhip; c.n--; c.vung = S.t; const cao = boc01(c) < .45 && c.caoTruoc !== 1; c.caoTruoc = cao ? 1 : 0; tha(c, cao ? 'J' : 'N', c.r / 1.5); ev('caovung'); } else if (c.n <= 0 && c.t > .3) vao(c, 'dung'); },
      lan0(c, dt) { c.r += (11.5 - c.r) * min(1, dt * 4); if (c.t > .62 / nhanh(c)) { c.r0 = c.r; vao(c, 'lan', 'gaulan'); } },
      lan(c, dt) { c.r -= dt * 13.5 * (1 + pha(c) * .05); if (c.r < -7.5) { if (pha(c) > 0 || boc01(c) < .4) vao(c, 'lan1', 'gauganh'); else vao(c, 'ra'); } },
      lan1(c, dt) { c.r += (-4.9 - c.r) * min(1, dt * 6); if (c.t > .52 / nhanh(c)) vao(c, 'lan2', 'gaulan'); },
      lan2(c, dt) { c.r += dt * 12.5; if (c.r > 10.4) vao(c, 'dung'); },
      ra(c) { const u = min(1, c.t / .8); c.r = -7.5 + 18 * u; c.y = sin(PI * u) * 4.4; if (u >= 1) { c.y = 0; ev('gaudam', { x: S.x + c.r, y: 0 }); tha(c, 'z', c.r / 14 * V); vao(c, 'dung'); } }, // nhảy vượt qua đầu gà về phía trước, chạm đất lại dấy sóng
      met(c) { if (c.t > .3) moHo(c); },
    };

    // ------------------------------------------------------------------ Rết lửa: trồi lên từ dung nham, vắt qua đầu, luồn dưới đất nhô từng khúc, phun lửa, gọi cột lửa
    const RET = {
      vao(c) { const u = min(1, c.t / .6); c.r = 11; c.y = -3 + 3 * u; if (u >= 1) vao(c, 'dung'); },
      dung(c, dt) { c.y = 0; c.r += (11 - c.r) * min(1, dt * 5); if (c.t > .34 / nhanh(c) && kiet(c)) { if (c.con <= 0) { vao(c, 'can', 'retcan'); return; } c.con--; const k = boc(c, ['vat', 'luon', 'phun', 'cot']); if (k === 'phun') c.n = 3 + min(2, pha(c)); vao(c, k + '0', 'retkeu'); } },
      vat0(c) { if (c.t > .56 / nhanh(c)) { vao(c, 'vat', 'retlao'); if (pha(c) > 0) tha(c, 'N', 8.8); if (pha(c) > 2) tha(c, 'N', 14.8); } }, // thân vắt qua đầu: nhảy cao là đụng bụng rết; từ mạng thứ hai bụng rết rơi than hồng, chỉ được nhảy nhẹ
      vat(c) { const u = c.t / 1.9; c.r = 11 - 19 * min(1, u * 2.1); c.y = min(1, u * 2.1) < 1 ? 4.3 * Math.pow(max(0, sin(PI * min(1, u * 2.1))), .62) : -2; if (u >= 1) vao(c, 'trom'); },
      luon0(c) { c.y = -2.6 * min(1, c.t / .3); if (c.t > .42 / nhanh(c)) { const n = 3 + min(2, pha(c)); let D = 9; for (let i = 0; i < n; i++) { tha(c, 'u', D, { thu: i, cuoi: i === n - 1 ? 1 : 0 }); D += pha(c) > 1 && i % 2 ? 6 : 4.6; } vao(c, 'luon', 'caochui'); } },
      luon(c) { c.y = -4; if (kiet(c)) vao(c, 'trom'); },
      trom(c) { c.r = 11; c.y = -3 + 3 * min(1, c.t / .34); if (c.t >= .34) { ev('rettroi', { x: S.x + c.r, y: 0 }); vao(c, 'dung'); } },
      phun0(c) { if (c.t > .44 / nhanh(c)) vao(c, 'phun'); },
      phun(c, dt) { c.r += (11.4 - c.r) * min(1, dt * 4); const nhip = .47 - .025 * pha(c); if (c.n > 0 && c.t > .12) { c.t -= nhip; c.n--; c.vung = S.t; const cao = boc01(c) < .45 && c.caoTruoc !== 1; c.caoTruoc = cao ? 1 : 0; tha(c, cao ? 'J' : 'N', c.r / 1.5); ev('retphun', { x: S.x + c.r - 1, y: 1.4 }); } else if (c.n <= 0 && c.t > .3) vao(c, 'dung'); },
      cot0(c) { if (c.t > .46 / nhanh(c)) { const n = 1 + (pha(c) > 0 ? 1 : 0) + (pha(c) > 2 ? 1 : 0); let D = 10.6; for (let i = 0; i < n; i++) { tha(c, 'P', D); D += 9; } vao(c, 'cot', 'retdap'); } },
      cot(c) { if (c.t > .5) vao(c, 'dung'); },
      can(c) { c.y = c.t < .3 ? sin(c.t / .3 * PI) * 1.1 : 0; if (c.t > .42) moHo(c); }, // bổ đầu cắm xuống mặt đường, kẹt lại
    };
    const BO = { cu: CU, gau: GAU, ret: RET }, DON = { bo: 1, sa: 1, sau: 1, lan: 1, lan2: 1, vat: 1 };

    // hộp đòn của từng chiêu: [nửa rộng, đáy, đỉnh]
    const hopDon = c => c.tt === 'bo' || c.tt === 'sau' ? [.95, c.y + .05, c.y + 1.15] : c.tt === 'sa' ? [.95, c.y + .02, c.y + 2.0] : c.tt === 'vat' ? [2.6, c.y - .55, c.y + .6] : [1.0, c.y, c.y + 1.72];

    function danh(c, cach) { if (c.tt !== 'ho' || c.xong) return; c.mau--; c.tt = 'choang'; c.t = 0; c.y = 0; c.trung = true; lien(3); ev('trumdau', { trum: c.k, d: cong(200), x: S.x + c.r, y: 1.6, mau: c.mau, cach }); }
    function ho(c, dt) { c.r -= dt * (c.r > 3.4 ? 8.6 : 3.7); if (c.r < -2.8) { c.lan++; c.con = 2 + pha(c); if (c.lan >= 9) { c.xong = 1; c.tt = 'bo_di'; if (!S.sao) catNen(S.x + 38); ev('caobo'); } else tinh(c); } }
    function tinh(c) { c.cho = 0; c.truoc = ''; if (c.k === 'cu') { c.r0 = c.r; c.y0 = c.y; vao(c, 'vong', 'cuvo'); } else if (c.k === 'gau') { c.r = max(-7.5, c.r); vao(c, 'ra'); } else vao(c, 'trom'); }

    return {
      laMoi: c => !!LA_MOI[c.k],
      vao(c) { c.r = c.k === 'cu' ? -9 : 11; c.y = 6; c.con = 2; c.cho = 0; c.tt = 'vao'; c.t = 0; },
      trung(q) { // trứng rơi trúng trùm: chỉ ăn lúc nó kiệt sức, còn lại bị gạt đi
        const c = S.trum; if (c.xong || c.tt === 'choang' || c.y < -.5 || c.tt === 'vat') return false; const cao = c.k === 'ret' && c.tt !== 'ho' ? 2.6 : 1.7; if (abs(c.x - q.x) > 1.25 || q.y > c.y + cao || q.y < c.y - .4) return false;
        if (c.tt === 'ho') danh(c, 'trung'); else { c.gat = S.t; ev('gattrung', { x: q.x, y: q.y }); } return true;
      },
      buoc(c, dt) {
        c.t += dt; if (c.tt === 'ho') ho(c, dt);
        else if (c.tt === 'choang') { c.r -= dt * 8; if (c.t > .95) { c.t = 0; if (c.mau <= 0) { c.xong = 1; c.tt = 'thua'; S.diem += 1000; S.dem[c.k] = (S.dem[c.k] || 0) + 1; for (const q of S.vat) if (q.cua && !q.c) { q.c = 1; q.an = 1; q.tC = S.t; } if (!S.sao) catNen(S.x + 38); ev(c.k + 'thua', { d: 1000 }); } else { c.con = 2 + pha(c); tinh(c); } } }
        else { const b = BO[c.k]; if (b[c.tt]) b[c.tt](c, dt); }
        c.x = S.x + c.r; if (c.xong) return; const laHo = c.tt === 'ho'; if (!laHo && !DON[c.tt]) return;
        const [ha, hb, hw] = hop(), [w, a, b] = laHo ? [1.0, 0, 1.35] : hopDon(c);
        if (S.ot > 0 && laHo && c.r > 0 && c.r < 4) { danh(c, 'lua'); return; }
        if (abs(c.r) > w + hw || ha >= b || hb <= a || c.trung) return;
        if (laHo) { const tu = !S.dat && S.vy <= .5 && S.y > b - .8; if (S.vang > 0 || S.lon > 0 || S.lao > 0) danh(c, 'huc'); else if (tu) { S.dem.dap++; danh(c, 'dap'); nay(S.giu ? PH.nayTo : PH.nay * 1.1, S.giu ? PH.gNayTo : PH.gNay, b); } return; }
        if (S.vang > 0 || S.lon > 0) { c.trung = true; c.gat = S.t; ev('chan', { x: S.x + c.r, y: 1 }); return; }
        if (dau(null, c.k)) c.trung = true;
      },
    };
  };
  if (typeof module !== 'undefined') module.exports = G;
})();
