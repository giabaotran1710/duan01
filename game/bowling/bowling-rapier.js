/* Bowling: khu vực ki chạy bằng Rapier 3D. Không vẽ, không DOM, nên game và công cụ thử dùng chung.
 * Từ vạch ném tới DECK bóng vẫn theo luật làn của bowling-core.js (dầu, xoáy, dốc, tấm chắn, cọc), nên cảm giác ném y như cũ.
 * Tới sàn ki thì bóng và 10 ki là vật rắn thật: ki văng, lăn, nảy vách, rơi hố, đổ dây chuyền.
 * Toạ độ Rapier trùng Three.js: (x, y, -z), nên góc xoay đưa thẳng ra hình; độ dài nhân K = 10 (1 đơn vị là 10 cm)
 * vì ki chỉ to cỡ gang tay, để nguyên mét thì Rapier bắt chạm muộn và ki lún qua sàn. */
const PITB_THEM = 0.6, K = 10;
// dáng ki [cao, bán kính] (m); thân và đầu là hai khối lồi, thắt ở cổ. Chân ki rộng 5,7 cm như ki thật.
const THAN = [[.019, .037], [.057, .0515], [.091, .0598], [.114, .061], [.152, .0545], [.19, .042], [.218, .0315], [.247, .0245]];
const DAU = [[.247, .0245], [.272, .029], [.3, .0322], [.33, .0312], [.352, .025], [.37, .014], [.38, .003]];

export function taoRapier(R, BW) {
  const { LANE, GUT, HEAD, DECK, PIT, BALL_R } = BW, PITB = PIT + PITB_THEM;
  // độ nảy, ma sát: đã cho máy ném hàng nghìn lượt để khe ki 1-3 dễ Strike nhất, trúng chính diện hay chẻ đôi
  const NAY = { bong: 0.52, ki: 0.62, vach: 0.45, ms: .24, msb: .12, msan: .26, san: 0, it: 6, can: .35 };
  const N = 16, vong = a => { const o = []; for (const [y, r] of a) for (let i = 0; i < N; i++) { const g = i / N * Math.PI * 2; o.push(K * r * Math.cos(g), K * y, K * r * Math.sin(g)); } return new Float32Array(o); };
  const vThan = vong(THAN), vDau = vong(DAU);
  const SU = R.ActiveEvents.COLLISION_EVENTS, TB = R.CoefficientCombineRule;

  const chia = v => ({ x: v.x / K, y: v.y / K, z: v.z / K });

  function SimR(cond, pins, opt) {
    opt = opt || {};
    this.lan = new BW.Sim(cond, [], opt);               // làn ném: luật cũ, không có ki
    this.c = cond; this.pins = pins; this.rnd = opt.rnd || Math.random; this.ev = opt.ev || function () {};
    this.t = opt.t0 || 0; this.quiet = 0; this.after = 0; this.done = false; this.firstHit = false; this.vao = false; this.lucKi = -1;
    const w = this.w = new R.World({ x: 0, y: -9.81 * K, z: 0 });
    w.timestep = 1 / 240; w.integrationParameters.numSolverIterations = NAY.it;
    this.q = new R.EventQueue(true); this.loai = new Map();
    const hop = (hx, hy, hz, x, y, z, ms, nay, ten) => {
      const c = w.createCollider(R.ColliderDesc.cuboid(hx * K, hy * K, hz * K).setTranslation(x * K, y * K, -z * K).setFriction(ms).setRestitution(nay));
      this.loai.set(c.handle, { ten }); return c;
    };
    const z0 = HEAD - 3.5, dai = (PIT - z0) / 2, giua = (PIT + z0) / 2, rg = (GUT - LANE) / 2;
    hop(LANE, .1, dai, 0, -.1, giua, NAY.msan, NAY.san, 'san');
    [-1, 1].forEach(s => {
      hop(rg, .1, dai, s * (LANE + rg), -.17, giua, .3, .2, 'san');                              // đáy rãnh
      hop(.1, 1.1, (PITB - DECK) / 2, s * (GUT + .1), .9, (PITB + DECK) / 2, .25, NAY.vach, 'vach');  // vách bật
      hop(.1, .1, (DECK - z0) / 2, s * (GUT + .1), -.075, (DECK + z0) / 2, .3, .2, 'san');         // gờ rãnh
    });
    hop(GUT, .1, .3 + .1, 0, -.22, PIT + .4, .9, 0, 'ho');                                         // đáy hố
    hop(GUT, 1.2, .1, 0, 1, PITB + .1, .8, .02, 'ho');                                             // rèm hố: nuốt hết lực
    for (const p of pins) {
      p.body = null; if (p.st === 3) continue;
      const j = () => (this.rnd() - .5) * .003;                                                    // máy xếp ki lệch chừng 1,5 mm như thật
      const g = this.rnd() * 6.283, b = w.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation((p.x + j()) * K, 0, (-p.z + j()) * K)
        .setRotation({ x: 0, y: Math.sin(g / 2), z: 0, w: Math.cos(g / 2) }).setLinearDamping(.05).setAngularDamping(NAY.can).setCcdEnabled(true));
      for (const v of [vThan, vDau]) {
        const c = w.createCollider(R.ColliderDesc.convexHull(v).setDensity(SimR.RHO).setFriction(NAY.ms).setRestitution(NAY.ki).setRestitutionCombineRule(TB.Min).setActiveEvents(SU), b);
        this.loai.set(c.handle, { ten: 'ki', p });
      }
      // chân là trụ mỏng: mặt đáy của khối lồi mà chạm sàn thì ki cứ rung rồi tự đổ
      const c = w.createCollider(R.ColliderDesc.cylinder(.0095 * K, .0286 * K).setTranslation(0, .0095 * K, 0).setDensity(SimR.RHO).setFriction(NAY.ms).setRestitution(NAY.ki).setRestitutionCombineRule(TB.Min), b);
      this.loai.set(c.handle, { ten: 'ki', p });
      p.body = b; p.v = { x: 0, y: 0, z: 0 };
      b.sleep();
    }
    this.im = 0;
  }
  SimR.RHO = 1;
  { // cân cho ki nặng đúng 1,5 kg
    const w = new R.World({ x: 0, y: 0, z: 0 }), b = w.createRigidBody(R.RigidBodyDesc.dynamic());
    w.createCollider(R.ColliderDesc.convexHull(vThan).setDensity(1), b); w.createCollider(R.ColliderDesc.convexHull(vDau).setDensity(1), b); w.createCollider(R.ColliderDesc.cylinder(.0095 * K, .0286 * K).setTranslation(0, .0095 * K, 0).setDensity(1), b);
    w.step(); SimR.RHO = 1.5 / b.mass();  w.free();
  }

  SimR.prototype.blockX = function (b, t) { return this.lan.blockX(b, t == null ? this.t : t); };
  SimR.prototype.launch = function (x, ang, speed, spin) {
    this.lan.ev = (k, s) => this.ev(k, s); this.lan.launch(x, ang, speed, spin); this.ball = this.lan.ball; this.ball.y = BALL_R;
  };
  SimR.prototype.standing = function () { return this.pins.filter(p => p.st === 0).length; };

  /* Bóng rời luật làn, thành vật rắn 7 kg đang lăn */
  SimR.prototype.thaBong = function () {
    const b = this.ball, sp = b.spin, hx = -b.roll / 2, hy = (-.35 + sp * .35) / 2, hz = sp * .25 / 2;
    const sx = Math.sin(hx), cx = Math.cos(hx), sy = Math.sin(hy), cy = Math.cos(hy), sz = Math.sin(hz), cz = Math.cos(hz);
    const rot = { x: sx * cy * cz + cx * sy * sz, y: cx * sy * cz - sx * cy * sz, z: cx * cy * sz - sx * sy * cz, w: cx * cy * cz + sx * sy * sz };   // thứ tự YXZ
    const o = this.bong = this.w.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(b.x * K, BALL_R * K, -b.z * K).setRotation(rot).setCcdEnabled(true)
      .setLinvel(b.vx * K, 0, -b.vz * K).setAngvel({ x: -b.vz / BALL_R, y: -sp * 4, z: -b.vx / BALL_R }));
    const c = this.w.createCollider(R.ColliderDesc.ball(BALL_R * K).setMass(7).setFriction(NAY.msb).setRestitution(NAY.bong).setRestitutionCombineRule(TB.Min).setActiveEvents(SU), o);
    this.loai.set(c.handle, { ten: 'bong' }); this.vb = { x: b.vx, y: 0, z: -b.vz }; this.vao = true;
  };

  SimR.prototype.step = function (dt) {
    if (this.done) return;
    this.t += dt;
    const b = this.ball, L = this.lan;
    if (!this.vao) {
      L.step(dt); b.y = b.st === 2 ? BALL_R - .07 : BALL_R;
      if (b.st === 1 && b.z >= DECK) this.thaBong();
      else if (b.st === 0) { this.after += dt; if (this.after > .45) this.xong(); }
      return;
    }
    const w = this.w, o = this.bong;
    if (o && L.tilt) o.applyImpulse({ x: L.tilt * 7 * K * dt, y: 0, z: 0 }, true);
    w.step(this.q);
    this.nghe();
    let dong = false;
    if (o) {
      const p = chia(o.translation()), v = chia(o.linvel());
      b.x = p.x; b.y = p.y; b.z = -p.z; b.vx = v.x; b.vz = -v.z; b.q = o.rotation(); this.vb = v;
      if (b.z > PIT + .3 || p.y < -.6) { b.st = 0; w.removeRigidBody(o); this.bong = null; }
    }
    for (const p of this.pins) {
      const k = p.body; if (!k) continue;
      const c = chia(k.translation()), r = k.rotation(), v = chia(k.linvel()), g = k.angvel();
      p.x = c.x; p.y = c.y; p.z = -c.z; p.q = r; p.v = v;
      const uy = 1 - 2 * (r.x * r.x + r.z * r.z), ux = 2 * (r.x * r.y - r.w * r.z), uz = -2 * (r.y * r.z + r.w * r.x);
      const h = Math.hypot(ux, uz) || 1; p.tilt = Math.acos(Math.max(-1, Math.min(1, uy))); p.dx = ux / h; p.dz = uz / h;
      const nhanh = Math.hypot(v.x, v.y, v.z) + .06 * Math.hypot(g.x, g.y, g.z);
      if (uy > .985 && Math.abs(p.y) < .012 && Math.abs(p.x) < LANE + .01) p.st = 0;
      else p.st = nhanh > .08 ? 1 : 2;
      if (p.y < -.6 || p.z < DECK - 9) { p.st = 3; w.removeRigidBody(k); p.body = null; continue; }
      // ki trong hố không giữ lượt chơi lại; ki còn dựng mà lung lay thì phải đợi nó đứng hẳn hoặc đổ
      if (p.z < PIT && nhanh > (p.st === 0 ? .03 : .09)) dong = true;
    }
    this.after += dt;
    if (b.st === 0) { this.quiet = dong ? 0 : this.quiet + dt; if (this.quiet > .3) this.xong(); }
    if (this.after > 6) this.xong();
  };
  SimR.prototype.xong = function () {
    if (this.done) return; this.done = true;
    if (this.ball.st > 0) this.ball.st = 0;
    for (const p of this.pins) { p.body = null; if (p.st === 1) p.st = 2; }
    this.w.free(); this.w = null; this.q.free(); this.bong = null;
  };
  /* Tiếng va: lực lấy từ chênh vận tốc ngay trước cú chạm */
  SimR.prototype.nghe = function () {
    this.q.drainCollisionEvents((h1, h2, on) => {
      if (!on) return;
      let a = this.loai.get(h1), b = this.loai.get(h2); if (!a || !b) return;
      if (a.ten !== 'ki' && a.ten !== 'bong') { const x = a; a = b; b = x; }
      if (b.ten === 'bong') { const x = a; a = b; b = x; }
      const va = a.ten === 'bong' ? this.vb : a.p && a.p.v || { x: 0, y: 0, z: 0 }, vb = b.p ? b.p.v : { x: 0, y: 0, z: 0 };
      const s = Math.hypot(va.x - vb.x, va.y - vb.y, va.z - vb.z);
      if (a.ten === 'bong') {
        if (b.ten === 'ki') { if (!this.firstHit) { this.firstHit = true; this.ev('first', Math.min(1, s / 8)); } else this.ev('ball', Math.min(1, s / 8)); }
        else if (b.ten === 'vach') this.ev('wall', .5);
        return;
      }
      if (this.t - this.lucKi < .022 || s < .35) return;                    // hàng chục cú chạm một lúc: chỉ kêu cú rõ
      this.lucKi = this.t;
      if (b.ten === 'ki') this.ev('pin', Math.min(1, s / 4)); else if (b.ten === 'vach') this.ev('wall', Math.min(1, s / 5)); else if (b.ten === 'san') this.ev('pin', Math.min(.5, s / 9));
    });
  };
  return SimR;
}
