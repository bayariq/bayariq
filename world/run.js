/* يشغّل شيوخ البيارق: كل شيخ يدخل اللعبة الحقيقية بالاسم والرقم السري مثل أي لاعب، ويلعب دقيقة ودقيقتين ويطلع.
   القائمة تجي من المتغير BOTS (سر في GitHub): [{"n":"الاسم","p":"الرقم السري","c":"اللون"}, ...]
   خيارات: --only=الاسم  --all (الكل بدون قرعة)  --ms=90000  --local=مسار_index.html  --fb=مجلد_فايربيس */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const arg = k => { const a = process.argv.find(x => x.startsWith('--' + k)); return a ? (a.split('=')[1] ?? true) : null; };
const SITE = 'https://bayariq.github.io/bayariq/';
const BOTS = JSON.parse(process.env.BOTS || '[]');
const BRAIN = fs.readFileSync(path.join(__dirname, 'brain.js'), 'utf8');
if (!BOTS.length) { console.log('ما فيه شيوخ في BOTS'); process.exit(0); }

/* كل شيخ له طبع ثابت من اسمه، وساعات نوم */
const hash = s => { let h = 2166136261; for (const ch of s) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const trait = (s, k) => (hash(s + k) % 1000) / 1000;
const persona = n => ({ agg: trait(n, 'a'), soc: .3 + trait(n, 's') * .7, trade: trait(n, 't'), breed: trait(n, 'b') });
const riyadhH = () => (new Date().getUTCHours() + 3) % 24;
function online(n) {
  const h = riyadhH(), sleep = 1 + (hash(n + 'z') % 4); // ينام من ١ إلى ٤ الفجر ويصحى بعد ٥ أو ٦ ساعات
  const wake = sleep + 5 + (hash(n + 'w') % 2);
  if (h >= sleep && h < wake) return false;
  const busy = (h >= 16 && h < 24) ? .55 : .3; // الليل أكثر
  return Math.random() < busy * (.7 + trait(n, 'o') * .6);
}

(async () => {
  const only = arg('only'), all = arg('all'), ms = +(arg('ms') || 60000 + Math.random() * 60000), local = arg('local'), fb = arg('fb');
  const list = BOTS.filter(b => only ? b.n === only : all || online(b.n));
  console.log('الساعة', riyadhH(), '— يدخلون:', list.length, 'من', BOTS.length);
  const proxy = process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY } : undefined;
  const browser = await chromium.launch({ proxy });
  let fails = 0;
  for (const b of list) {
    const t0 = Date.now();
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ar-SA', timezoneId: 'Asia/Riyadh', userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1' });
    const page = await ctx.newPage();
    const errs = []; page.on('pageerror', e => errs.push(e.message));
    if (local) await page.route(SITE + '**', r => r.request().url().split('?')[0] === SITE ? r.fulfill({ path: local, contentType: 'text/html; charset=utf-8' }) : r.continue());
    if (fb) await page.route('https://www.gstatic.com/firebasejs/**', r => r.fulfill({ path: path.join(fb, path.basename(new URL(r.request().url()).pathname)), contentType: 'text/javascript' }));
    try {
      await page.goto(SITE, { waitUntil: 'load', timeout: 60000 });
      await page.waitForSelector('#pname', { state: 'attached', timeout: 30000 });
      const state = await login(page, b);
      if (state !== 'in') throw new Error(state);
      await page.addScriptTag({ content: BRAIN });
      const log = await page.evaluate(c => window.__botRun(c), { ms, p: arg('p') ? JSON.parse(arg('p')) : persona(b.n) });
      console.log('✓', mask(b.n), Math.round((Date.now() - t0) / 1000) + 'ث', '|', log.join(' | '));
    } catch (e) {
      fails++; console.log('✗', mask(b.n), String(e && e.message || e).slice(0, 200));
    }
    if (errs.length) console.log('  أخطاء الصفحة:', errs.slice(0, 3).join(' / ').slice(0, 300));
    await ctx.close();
  }
  await browser.close();
  process.exit(fails && fails === list.length ? 1 : 0);
})();

/* سجل GitHub عام: ما نكتب الأسماء كاملة */
function mask(n) { return [...n][0] + '…' + (hash(n) % 97); }

async function login(page, b) {
  const meIn = () => page.evaluate(() => typeof G !== 'undefined' && !!G.me);
  const errTxt = () => page.evaluate(() => { const e = document.querySelector('#lerr,.lerr'); return e ? e.textContent.trim() : ''; });
  const waitIn = async (sec) => { for (let i = 0; i < sec * 2; i++) { if (await meIn()) return true; if (await page.evaluate(() => { const r = document.getElementById('lreg'); return r && !r.hidden; })) return 'reg'; await page.waitForTimeout(500); } return false; };
  if (await meIn()) return 'in';
  const fill = async tab => {
    await page.click('#lt' + tab).catch(() => {});
    await page.fill('#pname', b.n); await page.fill('#ppin', String(b.p));
    await page.click('#pgo');
  };
  await fill(1);
  let r = await waitIn(45);
  if (r === true) return 'in';
  const e = await errTxt();
  if (r !== 'reg' && /ما لقينا مخيم/.test(e)) { await fill(2); r = await waitIn(45); }
  if (r === 'reg') {
    await page.click('#lcol button[data-c="' + b.c + '"]');
    await page.click('#breg');
    r = await waitIn(70);
  }
  if (process.env.DEBUG) await page.screenshot({ path: process.env.DEBUG });
  return r === true ? 'in' : 'ما دخل: ' + (await errTxt() || 'بدون رسالة');
}
