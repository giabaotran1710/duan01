/* Rút khối - luật và vật lý (Rapier). Không vẽ gì, nên chạy được cả ngoài trình duyệt.
   Đơn vị: khối dài 3, rộng 1, cao 0,6. Trục y hướng lên. */
export const DAI = 3, RONG = 1, CAO = 0.6, TANG = 14, G = 26;
export const HET_GIO = 20, CHO_THA = 6;
const MA_SAT = 0.42, BUOC = 1 / 120;

export function taoVan(R, hat = Date.now()) {
  let s = hat >>> 0;
  const rd = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const world = new R.World({ x: 0, y: -G, z: 0 });
  world.timestep = BUOC;
  world.integrationParameters.numSolverIterations = 8;
  world.createCollider(R.ColliderDesc.cylinder(0.5, 9).setTranslation(0, -0.5, 0).setFriction(0.8));

  // Tầng chẵn nằm dọc trục x, tầng lẻ xoay 90 độ
  const xoay = t => (t % 2 ? { x: 0, y: Math.SQRT1_2, z: 0, w: Math.SQRT1_2 } : { x: 0, y: 0, z: 0, w: 1 });
  const cho = (t, k) => (t % 2 ? { x: (k - 1) * (RONG + 0.01), z: 0 } : { x: 0, z: (k - 1) * (RONG + 0.01) });
  const khoi = [];
  function them(t, k) {
    const h = CAO - rd() * 0.016, p = cho(t, k);      // mỗi khối dày mỏng khác nhau: khối mỏng thì lỏng
    const b = world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(p.x, CAO * (t + 0.5) + 0.002 * t, p.z)
      .setRotation(xoay(t)).setLinearDamping(0.05).setAngularDamping(0.3));
    const c = world.createCollider(R.ColliderDesc.cuboid(DAI / 2, h / 2, RONG / 2).setFriction(MA_SAT).setRestitution(0).setDensity(1), b);
    const o = { id: khoi.length, b, c, h, tang: t, m: b.mass() };
    khoi.push(o); return o;
  }
  for (let t = 0; t < TANG; t++) for (let k = 0; k < 3; k++) them(t, k);

  const V = {
    world, khoi, diem: 0, pha: 'rut', gio: HET_GIO, han: HET_GIO, lyDo: '', dang: null, keo: null, treo: null,
    tangMoi: TANG, oMoi: 0, lech: 0, chinh: 0, su: []                    // su: sự kiện cho phần âm thanh và giao diện
  };
  let yen = 0, du = 0, cham = false;

  V.duocRut = o => V.pha === 'rut' && o.tang < V.tangMoi - 1;
  /* Nắm khối o tại điểm p (toạ độ thế giới) */
  V.nam = (o, p) => {
    if (!V.duocRut(o)) return false;
    const c = o.b.translation(), q = o.b.rotation(), d = quay({ x: p.x - c.x, y: p.y - c.y, z: p.z - c.z }, { x: -q.x, y: -q.y, z: -q.z, w: q.w });
    V.dang = o; V.keo = { o, d, dich: { ...p }, y: p.y }; o.b.setAngularDamping(6); o.b.wakeUp();
    return true;
  };
  V.dua = p => { if (V.keo) { V.keo.dich.x = p.x; V.keo.dich.z = p.z; } };
  V.buong = () => { if (V.keo) { V.keo.o.b.setAngularDamping(0.3); V.keo = null; } };
  V.tha = () => {
    if (V.pha !== 'treo') return;
    const T = V.treo, o = T.o; o.b.setBodyType(R.RigidBodyType.Dynamic, true);
    V.lech = Math.abs(o.b.translation()[T.truc] - T.p[T.truc]);
    o.b.setLinvel({ x: 0, y: 0, z: 0 }, true); o.b.setAngvel({ x: 0, y: 0, z: 0 }, true); o.c.setEnabled(true);
    o.tang = V.tangMoi; V.treo = null; V.pha = 'cho'; yen = du = 0; cham = false; V.su.push('tha');
  };

  function thua(vi) { V.buong(); if (V.treo) { V.treo.o.b.setBodyType(R.RigidBodyType.Dynamic, true); V.treo.o.c.setEnabled(true); V.treo = null; } V.pha = 'thua'; V.lyDo = vi; V.su.push('thua'); }

  function luotMoi() { V.pha = 'rut'; V.gio = V.han = Math.max(10, HET_GIO - V.diem * 0.5); V.dang = null; }

  /* Bàn tay: lò xo có giới hạn lực, nên khối chặt sẽ kéo lệch cả tháp */
  function keoTay() {
    const { o, d, dich, y } = V.keo, b = o.b, r = quay(d, b.rotation()), c = b.translation();
    const p = { x: c.x + r.x, y: c.y + r.y, z: c.z + r.z }, v = b.linvel(), w = b.angvel();
    const vp = { x: v.x + w.y * r.z - w.z * r.y, y: v.y + w.z * r.x - w.x * r.z, z: v.z + w.x * r.y - w.y * r.x };
    let ex = dich.x - p.x, ez = dich.z - p.z; const l = Math.hypot(ex, ez), k = l > 0 ? Math.min(7, l * 9) / l : 0;
    let fx = (ex * k - vp.x) * o.m * 0.5, fz = (ez * k - vp.z) * o.m * 0.5;
    const tran = 15 * o.m * G * BUOC, f = Math.hypot(fx, fz); if (f > tran) { fx *= tran / f; fz *= tran / f; }
    const ty = 1.1 * o.m * G * BUOC, fy = Math.max(-ty, Math.min(ty, ((y - p.y) * 9 - vp.y) * o.m * 0.4));
    b.applyImpulseAtPoint({ x: fx, y: fy, z: fz }, p, true);
  }

  function roiThap(o) { const p = o.b.translation(); return Math.hypot(p.x, p.z) > 2.75; }

  function treoLen(o) {
    V.buong(); V.pha = 'treo'; V.su.push('rut');
    let cao = 0; for (const a of khoi) if (a !== o) cao = Math.max(cao, a.b.translation().y + a.h / 2);
    o.c.setEnabled(false); o.b.setBodyType(R.RigidBodyType.KinematicPositionBased, true);
    const t = V.tangMoi, p = cho(t, V.oMoi), nen = khoi.filter(a => a !== o && a.tang === t - 1);   // đặt theo chỗ đỉnh tháp đang đứng, kể cả khi tháp đã lệch
    for (const a of nen) { const q = a.b.translation(); p.x += q.x / nen.length; p.z += q.z / nen.length; }
    const c = o.b.translation(), q = o.b.rotation();
    V.treo = { o, t: 0, den: 0, tu: { p: { ...c }, q: { ...q } }, p, truc: t % 2 ? 'z' : 'x', y: cao + CAO / 2 + 0.22, q: xoay(t), ky: Math.max(0.95, 2 - V.diem * 0.07) };
  }

  function buoc() {
    if (V.keo) keoTay();
    if (V.treo) {
      const T = V.treo, o = T.o; T.den = Math.min(1, T.den + BUOC / 0.7);
      const e = T.den * T.den * (3 - 2 * T.den), p = { x: T.p.x, y: T.y, z: T.p.z };
      if (T.den === 1) { T.t += BUOC; p[T.truc] += 1.7 * Math.sin(T.t * 2 * Math.PI / T.ky); }
      const a = T.tu.p, vong = Math.sin(Math.PI * e) * 1.6, l = Math.hypot(a.x, a.z) || 1;
      if (T.den < 1) { p.x = a.x + (p.x - a.x) * e + a.x / l * vong; p.y = a.y + (p.y - a.y) * e; p.z = a.z + (p.z - a.z) * e + a.z / l * vong; }
      o.b.setNextKinematicTranslation(p); o.b.setNextKinematicRotation(slerp(T.tu.q, T.q, e));
      if (T.t > CHO_THA) V.tha();
    }
    world.step();
    if (V.pha === 'thua') return;
    for (const o of khoi) {                           // khối nào rơi xuống bàn thì thua, trừ khối đang rút
      if (o.tang === 0 || o === V.dang && V.pha !== 'cho' || V.treo && o === V.treo.o) continue;
      if (o.b.translation().y < CAO * 0.95) return thua('do');
    }
    if (V.pha === 'rut') {
      if (V.dang && (roiThap(V.dang) || !V.keo && V.dang.tang > 0 && V.dang.b.translation().y < CAO * 0.95)) return treoLen(V.dang);
      V.gio -= BUOC; if (V.gio <= 0) return thua('gio');
    } else if (V.pha === 'cho') {
      const v = V.dang.b.linvel(); if (!cham && v.y > -0.5 && du > 0.05) { cham = true; V.su.push('cham'); } yen = Math.hypot(v.x, v.y, v.z) < 0.25 ? yen + BUOC : 0; du += BUOC;
      if (yen > 0.6 || du > 4) { du = 0; V.diem++; if (V.lech < 0.16) V.chinh++; V.oMoi++; if (V.oMoi === 3) { V.oMoi = 0; V.tangMoi++; } V.su.push('diem'); luotMoi(); }
    }
  }
  let tich = 0;
  V.chay = dt => { tich += Math.min(0.05, dt); while (tich >= BUOC) { buoc(); tich -= BUOC; } };
  V.huy = () => world.free();
  for (let i = 0; i < 180; i++) world.step();         // để tháp lún xuống cho khít trước khi chơi
  return V;
}

export function quay(v, q) {
  const tx = 2 * (q.y * v.z - q.z * v.y), ty = 2 * (q.z * v.x - q.x * v.z), tz = 2 * (q.x * v.y - q.y * v.x);
  return { x: v.x + q.w * tx + q.y * tz - q.z * ty, y: v.y + q.w * ty + q.z * tx - q.x * tz, z: v.z + q.w * tz + q.x * ty - q.y * tx };
}
function slerp(a, b, t) {
  let c = a.x * b.x + a.y * b.y + a.z * b.z + a.w * b.w; const s = c < 0 ? -1 : 1; c *= s;
  const g = Math.acos(Math.min(1, c)), n = Math.sin(g), u = n < 1e-4 ? 1 - t : Math.sin((1 - t) * g) / n, w = s * (n < 1e-4 ? t : Math.sin(t * g) / n);
  const q = { x: a.x * u + b.x * w, y: a.y * u + b.y * w, z: a.z * u + b.z * w, w: a.w * u + b.w * w }, l = Math.hypot(q.x, q.y, q.z, q.w);
  return { x: q.x / l, y: q.y / l, z: q.z / l, w: q.w / l };
}
