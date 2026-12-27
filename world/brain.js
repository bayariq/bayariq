/* عقل الشيخ: يشتغل داخل صفحة اللعبة نفسها بعد الدخول، ويستخدم دوال اللعبة مثل أي لاعب.
   cfg: {ms: مدة الجلسة بالملي ثانية, p: الطبع {agg,soc,trade,breed} من ٠ إلى ١} */
window.__botRun = async function (cfg) {
  const out = [], say = m => out.push(m);
  const P = cfg.p, END = Date.now() + cfg.ms;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const nap = () => wait(1500 + Math.random() * 3500);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const chance = x => Math.random() < x;
  const left = () => END - Date.now();
  const me = () => G.me;
  const away = () => me().away > G.now;
  const safe = async (nm, fn) => { try { const r = await fn(); if (r) say(nm + ': ' + r); } catch (e) { say(nm + ' ✗ ' + (e && (e.message || e.code) || e)); } };

  /* أول ما يدخل: يسكّر الشاشات اللي تطلع للاعب */
  await safe('ترحيب', async () => {
    if (!me().tourDone && typeof endTour === 'function') endTour();
    if (typeof closeAway === 'function') closeAway();
    if (typeof closeSheet === 'function') closeSheet();
  });
  await nap();
  /* الضراب صار يدوي افتراضياً: البوت يخلي قطيعه تلقائي */
  await safe('قطيع', async () => { if (me().herdAuto) return ''; await act(p => { p.herdAuto = true; for (const k of p.camels) { k.hold = false; k.auto = false } }); return 'تلقائي' });
  await safe('مكافأة', async () => (await act(p => claimDaily(p))) ? 'أخذها' : '');

  /* الضيوف اللي جوا مخيمه */
  const REP_OK = ['حياك الله، البيت بيتك.', 'أبشر بعزك.', 'مرحبا بك وبمن جابك.', 'أبشر، وسلّم على الربع.', 'حياك، والقهوة جاهزة.'];
  const REP_NO = ['العذر والسموحة، هالأيام مشغولين.', 'السموحة، ما يمدي هالمرة.', 'سامحنا يا الشيخ، المرة الجاية إن شاء الله.'];
  await safe('ضيوف', async () => {
    let n = 0;
    for (const v of (G.vis || []).slice()) {
      if (!v.to || v.to.uid !== G.uid || v.state !== 'wait' || v.pre || v.purpose === 'gift') continue;
      const yes = v.purpose === 'sabeel' ? .85 : v.purpose === 'ally' ? .35 + P.soc * .4 : v.purpose === 'raid' ? P.agg * .6 : .7;
      const ok = chance(yes), sh = ok ? Math.min(Math.floor(me().sheep / 4), pick([0, 1, 1, 2])) : 0;
      await decideVisit(v.id, ok ? { sheep: sh, rep: chance(.6) ? pick(REP_OK) : '' } : { refuse: true, rep: pick(REP_NO) });
      n++; await nap();
    }
    return n ? 'رد على ' + n : '';
  });

  /* البناء: ترقية أو ترقيتين إذا الذهب يكفي */
  await safe('بناء', async () => {
    const done = [];
    for (let i = 0; i < 2; i++) {
      const ok = Object.keys(me().b).filter(b => !canUp(me(), b));
      if (!ok.length) break;
      const b = ok.includes('tent') && chance(.35) ? 'tent' : pick(ok);
      if (await act(p => upgrade(p, b))) done.push(b); else break;
      await nap();
    }
    return done.join('، ');
  });

  /* الجنود: يصرف جزء من ذهبه */
  await safe('تدريب', async () => {
    const kinds = P.agg > .6 ? ['mush', 'ram', 'fur', 'haj'] : ['mush', 'ram', 'haj'];
    const t = pick(kinds), budget = me().gold * (.15 + P.agg * .25);
    let n = Math.floor(budget / SD[t].g);
    while (n > 0 && canTrain(me(), t, n)) n = Math.floor(n / 2);
    if (n < 3) return '';
    return (await act(p => train(p, t, n))) ? t + ' ' + n : '';
  });

  /* الخرفان إذا قلت */
  await safe('غنم', async () => {
    if (me().sheep >= 10) return '';
    const n = Math.min(10, Math.floor(sheepCap(me()) - me().sheep));
    return n > 0 && (await act(p => buySheep(p, n) !== false)) ? 'اشترى ' + n : '';
  });

  const others = () => (G.players || []).filter(x => x.uid !== G.uid && !x.banned && x.season === G.season.num);

  /* غزو: على قده، وما يدوس على الضعيف */
  if (left() > 20000 && chance(P.force ? 1 : .15 + P.agg * .35)) await safe('غزو', async () => {
    const m = me(), army = { fur: m.sol.fur || 0, mush: m.sol.mush || 0, haj: 0, ram: 0 };
    if (away() || sum(army) < 10) return P.force ? 'ما يقدر' : '';
    const myP = attPower(army), ms = score(m);
    const tg = others().filter(x => allowed(m, x) && raidCount(m, x.uid) === 0 && score(x) > ms * .55 && defense(x) * 1.25 < myP)
      .sort((a, b) => score(b) - score(a))[0];
    if (!tg) return P.force ? 'ما فيه هدف مناسب' : '';
    selArmy = army; await doSend(tg);
    return 'على ' + tg.name;
  });

  /* ضراب: يطلب فحل منتج عند غيره لأحسن ناقة عنده */
  if (left() > 20000 && !away() && chance(P.force ? 1 : .1 + P.breed * .35)) await safe('ضراب', async () => {
    const m = me();
    const fem = m.camels.filter(k => k.sex === 'f' && !k.preg && G.now >= (k.cd || 0) && stage(m, k) >= 3).sort((a, b) => b.q - a.q)[0];
    if (!fem) return P.force ? 'ما عنده ناقة جاهزة' : '';
    let best = null;
    for (const x of others()) for (const k of x.camels || []) if (k.pd && stage(x, k) >= 3 && !(G.now < (k.cd || 0)) && (!best || k.q > best.k.q)) best = { x, k };
    if (!best) return P.force ? 'ما لقى فحل' : '';
    ui.note = chance(.5) ? pick(['أبي فحلك يضرب ناقتي، والله يحييك.', 'جيتك طالب فحلك، وأبشر بالمعروف.', 'سمعنا بفحلك، ونبي منه.']) : '';
    const r = await startVisit(best.x.uid, 'sabeel', { stud: String(best.k.id), fem: String(fem.id), who: 'sheikh' });
    return r ? (P.force ? 'ما مشى: ' + r : '') : best.x.name + ' (' + best.k.name + ')';
  });

  /* عطا: يزور أحد ويعطيه غنم */
  if (left() > 20000 && !away() && me().sheep >= 8 && chance(P.force ? 1 : P.soc * .15)) await safe('عطا', async () => {
    const tg = pick(others()); if (!tg) return '';
    ui.note = '';
    const r = await startVisit(tg.uid, 'gift', { who: 'sheikh' });
    return r ? '' : tg.name;
  });

  /* السوق: يبيع ناقة عادية أحياناً، ويشتري من التاجر إذا مر */
  if (chance(P.force ? 1 : P.trade * .2)) await safe('بيع', async () => {
    const m = me(); if ((OFFERS || []).some(o => o.uid === G.uid)) return '';
    const ks = m.camels.filter(c => !c.sp && !c.pd && !c.fp && !c.preg && stage(m, c) >= 2).sort((a, b) => a.q - b.q);
    const k = ks[Math.floor(ks.length / 3)];
    if (!k) return '';
    const [a, b] = offRange(k), pr = a + (b - a) * (.3 + Math.random() * .4);
    const r = await offerCamel(k.id, pr);
    return r ? (P.force ? 'ما مشى: ' + r : '') : k.name + ' بـ ' + Math.round(pr);
  });
  if (chance(.25 + P.trade * .3)) await safe('تاجر', async () => {
    if (!trader() || me().gold < 600) return '';
    const r = await buyTrader(pick(['camel', 'sheep']));
    return r ? '' : 'اشترى';
  });

  /* المجلس: يروح العصر والليل، ويسولف إذا كان فيه */
  const MT = ['السلام عليكم.', 'مساكم الله بالخير يا الربع.', 'حياكم الله.', 'وش علومكم؟', 'الله يعين على العلف هالأيام.', 'من عنده فحل منتج؟ أبي ضراب.',
    'انتبهوا لطريق الشمال.', 'المزاين قربت، جهزوا فردياتكم.', 'السوق اليوم غالي.', 'الله يحييكم.', 'وش أخبار الغزو؟', 'ذا الموسم قوي.', 'من شاف التاجر اليوم؟',
    'إبلي هالسنة زينة ولله الحمد.', 'الشبك يبي له توسعة.', 'مرحبا ترحيبة المطر.', 'الله يسعد مساكم.', 'مجاهيمكم ولا وضحكم؟', 'طال عمرك.', 'أبشروا بالخير.'];
  await safe('مجلس', async () => {
    const h = hourNow();
    if (!atMJ(me())) {
      if (away() || !(h >= 16 && h < 23) || !chance(.2 + P.soc * .5)) return '';
      ui.mjs = 0; ui.mjc1 = ''; ui.mjc2 = '';
      const r = await mjGo();
      return r ? '' : 'راح للمجلس';
    }
    let n = 0;
    const k = Math.floor(1 + Math.random() * (1 + P.soc * 2));
    for (let i = 0; i < k && left() > 8000; i++) {
      ui.mjt = pick(MT); await mjSay(); n++;
      await wait(6000 + Math.random() * 12000);
    }
    return n ? 'سولف ' + n : '';
  });

  /* يكمل الوقت الباقي عشان اللعبة تحسب وتحفظ */
  while (left() > 0) await wait(Math.min(3000, left()));
  if (needSave) await save();
  return out;
};
