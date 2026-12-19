'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { runInNewContext } = require('node:vm');
const html = readFileSync(join(__dirname, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const ctx = { window: {} };
for (const label of ['QuantSprint analytics', 'Daily and result-card rules', 'Exact pattern practice']) {
  const matches = scripts.filter(src => src.trimStart().startsWith(`/* ${label}`));
  assert.equal(matches.length, 1, `find one ${label} block`);
  runInNewContext(matches[0], ctx, { timeout: 750 });
}
const { QSAnalytics, QSDaily, QSAdaptive } = ctx.window;
const plain = x => JSON.parse(JSON.stringify(x));

test('daily questions are reproducible by UTC day and do not repeat', () => {
  const make = r => { const a = Math.floor(r() * 500), b = Math.floor(r() * 500); return { a, b, op: 'add', answer: a+b }; };
  const day = '2026-12-19';
  const set = QSDaily.questionSet(day, make, 60);
  assert.equal(set.length, 60);
  assert.equal(new Set(set.map(q => `${q.op}:${q.a}:${q.b}`)).size, 60);
  assert.deepEqual(plain(set), plain(QSDaily.questionSet(day, make, 60)));
  assert.notDeepEqual(plain(set), plain(QSDaily.questionSet('2026-12-20', make, 60)));
  assert.equal(QSDaily.utcDay(new Date('2026-12-19T00:01:00+01:00')), '2026-12-18');
});

test('streak protection is one missed day per UTC week, not unlimited', () => {
  assert.deepEqual(plain(QSDaily.streak(['2026-12-14','2026-12-16'], '2026-12-16')), {count: 2, usedThisWeek: true});
  assert.deepEqual(plain(QSDaily.streak(['2026-12-14','2026-12-17'], '2026-12-17')), {count: 1, usedThisWeek: false});
  assert.equal(QSDaily.streak(['2026-12-14','2026-12-16','2026-12-18'], '2026-12-18').count,1);
  assert.equal(QSDaily.streak(['2026-12-19'], '2026-12-18').count,0);
});

test('focused drills obey operand widths and exact division; impossible patterns reject', () => {
  let n = 977; const rng = () => ((n = (Math.imul(1664525,n)+1013904223)>>>0)/4294967296);
  for (const op of ['add','sub','mul','div']) {
    const gen = QSAdaptive.patternGenerator(`${op}:3x2`, rng);
    for(let i=0;i<200;i++) {
      const q=gen();
      assert.equal(String(q.a).length,3); assert.equal(String(q.b).length,2);
      if(op==='div'){assert.equal(q.a,q.b*q.answer);assert(q.answer>=2&&q.answer<=100);}
      if(op==='sub'){assert.equal(q.answer,q.a-q.b);assert(q.answer>=0);}
      if(op==='add') assert.equal(q.answer,q.a+q.b);
      if(op==='mul') assert.equal(q.answer,q.a*q.b);
    }
  }
  assert.equal(QSAdaptive.patternGenerator('div:1x6'),null);
  assert.equal(QSAdaptive.patternGenerator('sub:1x3'),null);
});

test('retries are not first-try correct and replays do not train recommendations', () => {
  const retry={a:18,b:12,op:'mul',correct:true,errors:1,timeMs:2100};
  const clean={a:81,b:5,op:'add',correct:true,errors:0,timeMs:600};
  const groups=QSAnalytics.groupStats([retry,clean],()=> 'group');
  assert.equal(groups[0].accuracy,.5);assert.equal(groups[0].medianTime,1350);
  const adverse=Array(20).fill(retry), baseline={answers:Array(12).fill(clean)};
  assert.equal(QSAnalytics.recommend([baseline,{answers:adverse,dailyReplay:true},{answers:adverse,focusKey:'mul'},{answers:adverse,endedEarly:true}]).op,null);
  assert.equal(QSAnalytics.recommend([baseline,{answers:adverse}]).op,'mul');
});
