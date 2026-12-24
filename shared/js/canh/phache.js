/* Chuyển cảnh riêng của Pha chế thức uống: kéo cửa cuốn đóng quán, cuốn cửa lên mở quán; biển trên cửa ghi ngày bán.
   Nạp trước scene.js, cách khai xem đầu tệp scene.js. */
(function () {
'use strict';

const LY = `<path d="M92 10l-14 60" stroke="#ff7b9c" stroke-width="7" stroke-linecap="round"/><path d="M38 40h74l-9 96a6 6 0 0 1-6 5H53a6 6 0 0 1-6-5z" fill="rgba(255,255,255,.6)" stroke="#fff" stroke-width="3"/><path d="M42 66h66l-6.8 70a6 6 0 0 1-6 5H54.8a6 6 0 0 1-6-5z" fill="#f2a65a"/><path d="M42 66h66l-1 10H43z" fill="#ffd08a"/><rect x="56" y="74" width="16" height="16" rx="3" fill="rgba(255,255,255,.6)" transform="rotate(-12 64 82)"/><rect x="80" y="78" width="15" height="15" rx="3" fill="rgba(255,255,255,.6)" transform="rotate(14 88 86)"/><g fill="#3a2418"><circle cx="58" cy="128" r="4"/><circle cx="68" cy="132" r="4"/><circle cx="80" cy="129" r="4"/><circle cx="91" cy="131" r="4"/><circle cx="74" cy="124" r="4"/></g><path d="M100 42c10-8 20-4 22 2-8 4-16 4-22-2z" fill="#4cc068"/><path d="M98 44c4-12 14-16 20-12-4 8-12 12-20 12z" fill="#3fae5a"/>`;
window.CANH_RIENG = {
 tinh: true,
 dai: [300, 110, 420], ngan: [220, 50, 330],
 tieng(T, pha) { if (pha === 'dong') { for (let i = 0; i < 7; i++) T.xao(.03, 1300, 700, 1.5, .1, i * .03); T.not(150, 70, .12, 'triangle', .2, .2); } else { for (let i = 0; i < 6; i++) T.xao(.03, 1500, 900, 1.5, .07, i * .035); T.not(1760, 1750, .5, 'sine', .05, .2); T.not(2217, 2200, .5, 'sine', .035, .28); } },
 sap(el, kieu) { const c = el.querySelector('.chu'); if (c) c.textContent = kieu === 'ra' ? 'Hẹn gặp lại' : window.sceneDay ? 'Ngày ' + window.sceneDay() : ''; },
 css:`.cua{position:absolute;left:0;right:0;top:-60px;bottom:-4px;will-change:transform;transition:transform var(--d) cubic-bezier(.5,.02,.75,.9);background:
  linear-gradient(90deg,rgba(60,20,20,.34),transparent 9%,transparent 91%,rgba(60,20,20,.34)),repeating-linear-gradient(180deg,rgba(255,255,255,.34) 0 2px,rgba(255,255,255,.05) 3px 12px,rgba(40,15,10,.16) 20px,rgba(40,15,10,.38) 22px 24px),linear-gradient(180deg,#5fc6a6,#3fa88a)}
 .from .cua{transform:translateY(-102%)}.closing .cua,.closed .cua{transform:none}.opening .cua,.open .cua{transform:translateY(-102%);transition-timing-function:cubic-bezier(.45,-.12,.7,.7)}
 .ve{position:absolute;left:0;right:0;top:0;bottom:0;mix-blend-mode:multiply;opacity:.92}.ve2{position:absolute;inset:0}
 .day{position:absolute;left:0;right:0;bottom:0;height:26px;background:linear-gradient(#e9ecef,#8f979f 60%,#5d656d);box-shadow:0 10px 18px rgba(40,15,10,.4)}.day::after{content:"";position:absolute;left:50%;top:7px;width:74px;height:10px;margin-left:-37px;border-radius:5px;background:#3c4349;box-shadow:inset 0 2px 0 #16191c}`,
 html:'<div class="cua"><div class="ve2"></div><div class="day"></div></div>',
 ve(el,W,H){const s=Math.min(W*.62,H*.5)/256,x=W/2-128*s,y=60+H*.44-128*s;
  el.querySelector('.ve2').innerHTML=`<svg width="${W}" height="${H+64}" style="position:absolute;inset:0"><defs><pattern id="S" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="1.6" fill="#fff" opacity=".26"/><rect y="19" width="24" height="5" fill="#12382d" opacity=".26"/></pattern></defs>
  <g transform="translate(${x} ${y}) scale(${s})"><circle cx="128" cy="128" r="126" fill="#fff3df"/><circle cx="128" cy="128" r="112" fill="#1f7a62"/><circle cx="128" cy="128" r="104" fill="none" stroke="#fff3df" stroke-width="4" stroke-dasharray="1 13" stroke-linecap="round"/>
  <g transform="translate(37 14) scale(1.18)">${LY}</g>
  <g><path d="M-6 196h268l-16 27 16 27H-6l16-27z" fill="#c9443f"/><path d="M14 190h228v60H14z" fill="#e8584f"/><path d="M14 190h228v5H14z" fill="#fff" opacity=".28"/></g></g>
  <rect width="${W}" height="${H+64}" fill="url(#S)"/>
  <text class="chu" x="${x+128*s}" y="${y+231*s}" text-anchor="middle" font-size="${36*s}" font-weight="800" fill="#fff8ec" font-family="${getComputedStyle(document.body||document.documentElement).fontFamily.replace(/"/g,"'")}"></text></svg>`}
};
})();
