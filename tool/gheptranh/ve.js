/* Vẽ 15 bức tranh của Ghép tranh (game/gheptranh/tranh/). Mỗi tranh một tệp t-<mã>.js, đồ nghề chung ở but.js.
   Cần: npm i --no-save @resvg/resvg-js   Chạy: node tool/gheptranh/ve.js <thư mục ra> [mã tranh...], được PNG 1200, rồi đổi sang webp 1080 (chất lượng 84) và bản <mã>-nho 260 (chất lượng 82). */
const { Resvg } = require(process.env.RESVG || '@resvg/resvg-js'), fs = require('fs'), path = require('path');
const ra = process.argv[2], co = Number(process.env.CO || 1200), ds = process.argv.slice(3);
for (const t of ds.length ? ds : fs.readdirSync(__dirname).filter(x => /^t-.*\.js$/.test(x)).map(x => x.slice(2, -3))) {
  const s = `<svg xmlns="http://www.w3.org/2000/svg" width="${co}" height="${co}" viewBox="0 0 800 800">${require(path.join(__dirname, `t-${t}.js`))()}</svg>`;
  fs.writeFileSync(`${ra}/${t}.svg`, s); fs.writeFileSync(`${ra}/${t}.png`, new Resvg(s).render().asPng()); console.log(t, s.length);
}
