/* MeshPack: dựng lưới three.js từ mô hình Blender đã nén (vị trí Int16, pháp tuyến Int8, màu theo bảng, tam giác Uint16).
   Dùng: MeshPack.mesh(THREE, data, { roughness, metalness }) -> THREE.Mesh. Không cần GLTFLoader. */
(function () {
  const cache = new Map();
  function bytes(b64) {
    const s = atob(b64), u = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
    return u.buffer;
  }
  function geometry(THREE, d) {
    if (cache.has(d)) return cache.get(d);
    const p16 = new Int16Array(bytes(d.p)), n8 = new Int8Array(bytes(d.n)), ci = new Uint8Array(bytes(d.c)), idx = new Uint16Array(bytes(d.i));
    const n = ci.length, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3);
    const pal = d.pal.map(h => new THREE.Color(h));
    for (let i = 0; i < n * 3; i++) { pos[i] = p16[i] / d.q; nor[i] = n8[i] / 127; }
    for (let i = 0; i < n; i++) { const c = pal[ci[i]]; col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.setIndex(new THREE.BufferAttribute(idx, 1));
    g.computeBoundingSphere();
    cache.set(d, g);
    return g;
  }
  function mesh(THREE, d, o) {
    o = o || {};
    const m = new THREE.Mesh(geometry(THREE, d), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: o.roughness != null ? o.roughness : .55, metalness: o.metalness || 0, flatShading: !!o.flat }));
    m.castShadow = o.castShadow !== false; m.receiveShadow = !!o.receiveShadow;
    return m;
  }
  window.MeshPack = { geometry, mesh };
})();
