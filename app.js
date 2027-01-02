// 빅분기랩(빅데이터분석기사): 서버 없이 동작해요. 기록은 이 브라우저의 localStorage에만 남아요.
{
// 문의처: 삭제·수정 요청을 받을 이메일이나 주소를 여기에 적으세요. https로 시작하면 링크로, 비워 두면 "준비 중"으로 보여요.
const CONTACT = 'https://docs.google.com/forms/d/e/1FAIpQLSfXEPfFISLDy8AOEBQzgUBv45pSthUQLcS8sQ6rkcjVDrK91Q/viewform';

const U = window.UNITS, SUBJ = ['', '빅데이터 분석 기획', '빅데이터 탐색', '빅데이터 모델링', '빅데이터 결과 해석'];
// 시험 구성: 과목별 문항 수, 과목이 시작하는 번호, 과락을 면하는 정답 수(40%), 합격 정답 수(60점), 시간(초), 문항당 점수
const SUB = [1, 2, 3, 4], SZ = [0, 20, 20, 20, 20], OFF = [0, 0, 20, 40, 60], MIN = [0, 8, 8, 8, 8], NQ = 80, PASS = 48, TIME = 7200, PT = 1.25, SETN = 2;
const subOf = i => (i / 20 | 0) + 1;
const FREQ = ['', '가끔', '보통', '자주'];
const cnt = {};
const QS = window.QS.map(([u, t, c, o, e, w]) => { cnt[u] = (cnt[u] || 0) + 1; const id = u + '.' + cnt[u]; return {id, n: cnt[u], u, s: +u[0], t, c, o, e, w: w || window.WHY[id]}; });
const Q = Object.fromEntries(QS.map(q => [q.id, q])), UN = Object.fromEntries(U.map(u => [u.id, u]));
const app = document.getElementById('app'), $ = i => document.getElementById(i);
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const fm = s => String(s).split(/(`[^`]+`)/).map(p => /^`.+`$/.test(p) ? '<code>' + esc(p.slice(1, -1)) + '</code>' : esc(p).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')).join('');
const expl = q => `<p>${fm(q.e)}</p>${q.w ? `<p><b>다른 보기는요?</b> ${fm(q.w)}</p>` : ''}${kw(q)}`;
const shuf = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const today = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
const pd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };

// 2027년 필기 시험일. 시험일을 따로 고르지 않으면 가장 가까운 시험으로 남은 날을 세요.
const EXAM = [['14회', '2027-04-10', '3.8 ~ 3.12', '4.30'], ['15회', '2027-09-04', '8.2 ~ 8.6', '9.24']];
// 실기: [회차, 접수, 시험, 최종 발표]
const EXAM2 = [['14회', '5.24 ~ 5.28', '6.26', '7.16'], ['15회', '10.25 ~ 10.29', '11.27', '12.17']];
const nextExam = () => EXAM.find(x => pd(x[1]) >= today())?.[1] || '';

// 기록
const KEY = 'bigdata-lab-1', blank = {done: {}, read: {}, a: {}, exam: '', mock: null, hist: [], wk: 6};
let S = {...blank};
const clean = o => ({
  done: {...o?.done}, read: {...o?.read}, a: {...o?.a},
  exam: o?.exam === '' || /^\d{4}-\d\d-\d\d$/.test(o?.exam) ? o.exam : nextExam(),
  mock: o?.mock?.ids?.length === NQ && o.mock.ids.every(i => Q[i]) ? o.mock : null,
  hist: Array.isArray(o?.hist) ? o.hist : [], wk: o?.wk === 4 ? 4 : 6
});
let canSave = true;
try { S = clean(JSON.parse(localStorage.getItem(KEY)) || {}); } catch { S = clean({}); }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { canSave = false; } };
const rec = (id, r) => { const o = S.a[id] || {n: 0, ok: 0}; S.a[id] = {n: o.n + 1, ok: o.ok + (r === 'no' ? 0 : 1), r}; };
const ask = (t, yes, f) => { $('dlgt').textContent = t; $('dyes').textContent = yes; $('dlg').showModal(); $('dyes').onclick = () => { $('dlg').close(); f(); }; $('dno').onclick = () => $('dlg').close(); };

// 학습계획: 한 주는 5일. 1~4일차에 이론을 읽고 5일차에 문제 풀이와 오답 복습을 해요.
// 하루 = {w: 주, k: 할 일(단원 번호나 할 일 이름), t: 제목, d: 설명, l: 링크}. 할 일을 마친 비율만큼 동그라미가 차요.
// 하루 시간(h)은 한곳에서 정하고, 위쪽 설명도 이 값으로 만들어요
const hr = h => (h | 0) + '시간' + (h % 1 ? ' 30분' : '');
const plan = (weeks, last) => {
  const D = [];
  weeks.forEach(([days, quiz], i) => {
    days.forEach(ids => D.push({w: i + 1, k: ids, h: ids.length, th: 1, t: ids.map(x => UN[x].t).join(', '), d: `이론 ${ids.length}단원을 읽고 단원 문제를 풀어요.`, l: ids.map(x => ['#u-' + x, UN[x].t])}));
    if (quiz) D.push({w: i + 1, k: quiz.flatMap(s => ['q', 'n'].map(x => x + s + 'w' + (i + 1))), h: quiz.length > 1 ? 2.5 : 1.5, t: quiz.join('·') + '과목 문제 풀고 오답 복습하기', d: '과목 문제를 섞어서 풀고, 틀린 문제와 찍은 문제를 다시 봐요.', l: [...quiz.map(s => ['#quiz-s' + s, s + '과목 퀴즈']), ['#notes', '오답노트']]});
  });
  last.forEach(([w, k, h, t, d, ...l]) => D.push({w, k: k.split(' '), h, t, d, l}));
  return D;
};
const span = L => { const a = Math.min(...L), b = Math.max(...L); return a === b ? hr(a) : a % 1 === 0 ? a + "~" + hr(b) : hr(a) + '~' + hr(b); };
const how = D => `이론을 읽는 날은 ${span(D.filter(d => d.th).map(d => d.h))}, 나머지 날은 ${span(D.filter(d => !d.th).map(d => d.h))}쯤으로 잡았어요.`;
const range = (s, a, b) => Array.from({length: b - a + 1}, (_, i) => s + '-' + (a + i));
const MK = ['#mock', '모의고사'], NT = ['#notes', '오답노트'], qz = s => ['#quiz-s' + s, s + '과목 퀴즈'], cr = s => ['#cram-' + s, s + '과목 정리'];
const BIG = (w, n, t) => [w, `m${n} n${n + 4}`, 3.5, `모의고사 ${n}회와 오답 정리`, t, MK, NT];
const PLANS = {
  6: {
    W: ['', '1과목 빅데이터 분석 기획', '2과목 빅데이터 탐색', '3과목 회귀부터 시계열까지', '3과목 나머지와 4과목 전체', '모의고사와 약점', '마무리'],
    how: '4주 동안 이론을 읽고, 5주에 모의고사로 약점을 찾고, 6주에 정리해요.',
    D: plan([
      [[range(1, 1, 3), range(1, 4, 6), range(1, 7, 8), range(1, 9, 10)], [1]],
      [[range(2, 1, 3), range(2, 4, 5), range(2, 6, 8), range(2, 9, 10)], [2]],
      [[range(3, 1, 2), range(3, 3, 4), range(3, 5, 7), range(3, 8, 10)], [3]],
      [[range(3, 11, 12), range(4, 1, 3), range(4, 4, 5), range(4, 6, 8)], [3, 4]]], [
      BIG(5, 1, '실제 시험처럼 120분을 재고 80문항을 푼 다음, 틀린 문제를 다시 봐요.'),
      [5, 'w1 w2', 2, '1·2과목 약점 채우기', '틀린 단원의 이론을 다시 읽고 과목 문제를 풀어요.', qz(1), qz(2)],
      [5, 'w3 w4', 2, '3·4과목 약점 채우기', '계산 문제는 손으로 따라가며 풀어요.', qz(3), qz(4)],
      BIG(5, 2, '1회와 겹치지 않는 80문항이에요. 두 번 모두 약했던 과목을 찾아요.'),
      [5, 'n9', 1.5, '오답노트 다시 풀기', '지금까지 모인 오답을 섞어서 다시 풀어요.', ['#quiz-notes', '오답 다시 풀기']],
      [6, 'mr', 2, '무작위 모의고사', '전체 문제에서 과목마다 20문항을 새로 뽑아요. 시간을 나눠 쓰는 연습도 해요.', MK],
      [6, 'c1 c2', 1.5, '1·2과목 빠른 복습', '단원마다 한 줄 요약과 함정만 읽어요. 분석 방법론과 확률분포를 먼저 봐요.', cr(1), cr(2)],
      [6, 'c3 c4', 1.5, '3·4과목 빠른 복습', '기법마다 쓰임을 견주고, 평가 지표 계산을 손으로 다시 해요.', cr(3), cr(4)],
      [6, 'nx', 1.5, '남은 오답 비우기', '오답노트에 남은 문제를 모두 풀어요.', NT],
      [6, 'cx', 1.5, '시험 직전 정리', '새 문제는 풀지 않고 정리만 읽고 일찍 자요.', ['#cram', '시험 직전 정리']]])
  },
  4: {
    W: ['', '1과목과 2과목 앞부분', '2과목 뒷부분과 3과목 앞부분', '3과목 뒷부분과 4과목', '모의고사와 마무리'],
    how: '3주 동안 이론을 읽고, 4주에 모의고사로 약점을 찾아 정리해요.',
    D: plan([
      [[range(1, 1, 3), range(1, 4, 6), range(1, 7, 10), range(2, 1, 3)], [1]],
      [[range(2, 4, 6), range(2, 7, 10), range(3, 1, 3), range(3, 4, 6)], [2]],
      [[range(3, 7, 9), range(3, 10, 12), range(4, 1, 4), range(4, 5, 8)], [3, 4]]], [
      BIG(4, 1, '실제 시험처럼 120분을 재고 80문항을 푼 다음, 틀린 문제를 다시 봐요.'),
      [4, 'w12 w34', 2.5, '과목별 약점 채우기', '정답률이 낮은 과목부터 풀어요. 계산 문제는 손으로 따라가요.', qz(1), qz(2), qz(3), qz(4)],
      BIG(4, 2, '1회와 겹치지 않는 80문항이에요. 두 번 모두 약했던 과목을 찾아요.'),
      [4, 'nx c1 c2 c3 c4', 2.5, '남은 오답 비우고 빠른 복습', '오답노트를 비우고, 과목마다 한 줄 요약과 함정을 읽어요.', NT, cr(1), cr(2), cr(3), cr(4)],
      [4, 'cx', 1.5, '시험 직전 정리', '새 문제는 풀지 않고 정리만 읽고 일찍 자요.', ['#cram', '시험 직전 정리']]])
  }
};
// 시작 권장일: 고른 시험일에서 계획의 주 수만큼 거슬러 가요
const begin = () => { if (!S.exam) return ''; const e = pd(S.exam), d = new Date(e.getFullYear(), e.getMonth(), e.getDate() - S.wk * 7), f = x => `${x.getMonth() + 1}월 ${x.getDate()}일`; return ` ${f(e)} 시험을 보려면 <b>${f(d)}</b>까지는 시작하세요.`; };
const isU = k => k in UN, has = k => !!(isU(k) ? S.read[k] : S.done[k]);
const days = () => PLANS[S.wk].D;
const got = d => d.k.filter(has).length, full = d => got(d) === d.k.length;
const nextDay = () => { const i = days().findIndex(d => !full(d)); return i < 0 ? days().length : i + 1; };
const allDone = () => days().every(full);
// 동그라미: 반쯤 읽었으면 반만 차요
const bub = d => { const n = got(d), t = d.k.length; return {c: n === t ? ' on' : n ? ' part' : '', s: n && n < t ? ` style="--p:${Math.round(n / t * 100)}%"` : '', a: n === t ? '완료' : n ? `${t}개 중 ${n}개 마침` : '아직 안 함'}; };
const setDay = (d, v) => d.k.forEach(k => { const o = isU(k) ? S.read : S.done; v ? o[k] = 1 : delete o[k]; });
// 4주와 6주 고르기: 고르면 홈페이지 전체의 계획이 바뀌어요
const pick = () => `<div class="pick" role="group" aria-label="학습 기간 고르기">${[4, 6].map(n => `<button data-p="${n}" aria-pressed="${S.wk === n}">${n}주 완성</button>`).join('')}</div>`;
const onPick = f => app.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { S.wk = +b.dataset.p; seen = 0; save(); f(); app.querySelector(`[data-p="${S.wk}"]`).focus(); });

// 블록 g는 직접 그린 그림(SVG)과 설명이에요
const block = ([k, a, ...r], i) => k === 'g' ? `<figure>${a}<figcaption>${fm(r[0])}</figcaption></figure>` : k === 's' ? `<h2 class="sec" id="s${i}">${fm(a)}</h2>` : k === 'q' ? `<details class="chk"><summary>${fm(a)}</summary><p>${fm(r[0])}</p></details>` : k === 'h' ? `<h3>${fm(a)}</h3>` : k === 'p' ? `<p>${fm(a)}</p>` : k === 'c' ? `<pre>${esc(a)}</pre>`
  : k === 'l' ? `<ul>${a.map(x => `<li>${fm(x)}</li>`).join('')}</ul>`
  : k === 'x' ? `<div class="walk"><b>${fm(a)}</b><ol>${r[0].map(x => `<li>${fm(x)}</li>`).join('')}</ol></div>`
  : `<div class="scroll"><table><tr>${a.map(x => `<th>${fm(x)}</th>`).join('')}</tr>${r.map(w => `<tr>${w.map((x, i) => `<td>${i ? fm(x) : '<b>' + fm(x) + '</b>'}</td>`).join('')}</tr>`).join('')}</table></div>`;
const trap = u => `<div class="trap"><b class="h">시험에서 헷갈리는 점</b><ul>${u.x.map(x => `<li>${fm(x)}</li>`).join('')}</ul></div>`;
const body = u => {
  if (!u.m) return u.b.map(block).join('');
  const k = u.m.findIndex(b => b[0] === 'q'), main = k < 0 ? u.m : u.m.slice(0, k), qs = k < 0 ? [] : u.m.slice(k);
  return `<nav class="toc" aria-label="이 단원의 차례"><b>이 단원의 차례</b><ol>${main.map((b, i) => b[0] === 's' ? `<li><a href="#u-${u.id}" data-to="s${i}">${fm(b[1])}</a></li>` : '').join('')}<li><a href="#u-${u.id}" data-to="key">핵심 정리</a></li>${abs(UT(u), u.id).length ? `<li><a href="#u-${u.id}" data-to="abl">영어 약어 풀이</a></li>` : ''}</ol></nav>${main.map(block).join('')}
${qs.length ? `<h2 class="sec">스스로 확인해 보기</h2><p class="s">답을 먼저 말해 본 다음 눌러서 확인하세요.</p>${qs.map(block).join('')}` : ''}<section class="key" id="key"><h2>핵심 정리</h2><p class="s">위에서 읽은 내용을 시험 직전에 다시 볼 수 있게 모았어요.</p>${u.b.map(b => block(b)).join('')}</section>`;
};
const UT = u => JSON.stringify([u.t, u.sum, u.e, u.m, u.b, u.x]);
const refs = u => u.r?.length ? `<div class="refs"><b>더 읽을 곳</b><ul>${u.r.map(([t, h]) => `<li><a href="${esc(h)}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join('')}</ul></div>` : '';
const freq = u => `<span class="f f${u.f}">출제 : ${FREQ[u.f]}</span>`;
const soon = u => !u.m, tag = u => soon(u) ? '<span class="f">쓰는 중</span>' : freq(u);
const stem = (q, no) => `<p class="t">${no ? `<em>${no}</em>` : ''}${fm(q.t)}</p>${q.c ? `<pre>${esc(q.c)}</pre>` : ''}`;
const opts = (q, perm, sel, show) => perm.map((o, i) => `<button class="o${show ? o === 0 ? ' ok' : i === sel ? ' no' : '' : ''}" data-i="${i}" aria-pressed="${i === sel}"${show ? ' disabled' : ''}><i>${i + 1}</i><span>${fm(q.o[o])}</span></button>`).join('');
const bars = f => SUB.map(s => { const [a, b] = f(s), p = b ? Math.round(a / b * 100) : 0; return `<div class="bar"><span>${s}과목 ${SUBJ[s]}</span><i style="--w:${p}%"></i><span>${b ? p + '%' : '없음'}</span></div>`; }).join('');

// 용어 풀이: 단원 본문에 나온 낱말만 골라 보여 줘요
const WORDS = window.WORDS.map(([w, d, r, en]) => ({w, d, en, r: new RegExp('(^|[^가-힣A-Za-z])(' + (r || w) + ')')}));
const wl = L => `<dl class="wl">${L.map(x => `<div><dt>${esc(x.w)}${x.en ? ` <small class="ab">(${esc(x.en)})</small>` : ''}</dt><dd>${esc(x.d)}</dd></div>`).join('')}</dl>`;
const words = u => { const t = JSON.stringify([u.sum, u.e, u.m, u.b, u.x]), L = WORDS.filter(x => x.r.test(t)); return `<details class="words"><summary>이 단원에 나오는 기본 용어 ${L.length}개 풀이</summary><p class="s">모르는 낱말이 있으면 여기서 먼저 확인하세요. 단원에서 새로 배우는 말은 본문에서 설명해요. <a href="#words">전체 용어 보기</a></p>${wl(L)}</details>`; };

// 문제에 나온 약어와 용어: 문제마다 따로 나오므로 그 문제만 보고도 뜻을 알 수 있게 모두 풀어 줘요
const inU = (p, u) => !p || p.split(' ').some(x => x.endsWith('-') ? u.startsWith(x) : x === u);
const AB = window.ABBR.map(([k, f, d, u]) => ({k, f, d, u, r: new RegExp('(?<![A-Za-z0-9])' + k.replace(/[/]/g, '\\/') + '(?![A-Za-z0-9])')}));
const TM = window.TERMS.map(([w, d, r, u]) => ({w, d, u, r: new RegExp(/^[가-힣A-Z]/.test(r || w) ? '(^|[^가-힣A-Za-z])(' + (r || w.replace(/\(.*/, '')) + ')' : r || w)}));
const EASY = new Set(['프로그램', '소프트웨어', '시스템', '데이터', '코드']);
const abs = (t, u) => AB.filter(a => inU(a.u, u) && a.r.test(t)).map(a => ({w: a.k, d: a.f + '. ' + a.d + (/[요.]$/.test(a.d) ? '' : (a.d.charCodeAt(a.d.length - 1) - 44032) % 28 ? '이에요.' : '예요.')}));
const terms = (t, u) => {
  const L = [...abs(t, u), ...TM.filter(x => inU(x.u, u) && x.r.test(t))], has = new Set(L.map(x => x.w.replace(/\(.*/, '')));
  return [...L, ...WORDS.filter(x => !EASY.has(x.w) && !has.has(x.w) && x.r.test(t))];
};
const kw = q => { const L = terms([q.t, q.c, ...q.o, q.e, q.w].join('"'), q.u); return L.length ? `<div class="kw"><b>이 문제에 나온 말</b>${wl(L)}</div>` : ''; };
const hint = q => { const L = terms(q.t + '"' + q.c, q.u); return L.length ? `<details class="words"><summary>문제에 나온 말 뜻 먼저 보기 <span class="s">(힌트가 될 수 있어요)</span></summary>${wl(L)}</details>` : ''; };
// 이론: 약어가 처음 나온 자리에 풀네임을 붙이고, 끝에 모아서 한 번 더 보여 줘요
const abl = L => L.length ? `<section class="abl" id="abl"><h2 class="sec">영어 약어 풀이 ${L.length}개</h2>${wl(L)}</section>` : '';
const letters = t => t.toLowerCase().replace(/[^a-z0-9]/g, '');
const expand = (root, us) => {
  const w = document.createTreeWalker(root, 4, n => n.parentElement.closest('h1,h2,h3,pre,code,.toc,.words,.refs,.abl,.ab,#uq,button,a.b') ? 2 : 1), N = [];
  while (w.nextNode()) N.push(w.currentNode);
  AB.filter(a => us.some(u => inU(a.u, u))).sort((a, b) => b.k.length - a.k.length).forEach(a => {
    const re = new RegExp('(?<![A-Za-z0-9/가-힣-])' + a.k.replace(/[/]/g, '\\/') + '(?![A-Za-z0-9/])');
    for (let i = 0; i < N.length; i++) {
      const m = re.exec(N[i].data); if (!m) continue;
      const near = letters(N[i].parentElement.closest('tr,li,p,summary,div').textContent);
      if (near.includes(letters(a.f.split(/[ ,]+/).slice(0, 2).join('')))) return;
      const end = m.index + m[0].length, tail = N[i].splitText(end), s = document.createElement('small');
      s.className = 'ab'; s.textContent = /\($/.test(N[i].data.slice(0, m.index)) || /^\)/.test(tail.data) ? ', ' + a.f : '(' + a.f + ')';
      tail.before(s); N.splice(i + 1, 0, tail); return;
    }
  });
};

let timer = 0, seen = 0; // seen: 학습계획에서 마지막으로 보던 주
const V = {};
V.home = () => {
  const D = days(), n = nextDay(), d = D[n - 1], A = Object.values(S.a), tn = A.reduce((x, a) => x + a.n, 0), tk = A.reduce((x, a) => x + a.ok, 0), dc = D.filter(full).length;
  const left = S.exam ? Math.round((pd(S.exam) - today()) / 864e5) : null;
  app.innerHTML = `<section class="hero"><div class="in"><div>
<h1>빅데이터분석기사 필기, 이렇게 준비해요</h1>
<dl class="intro"><div><dt>어떤 시험인가요</dt><dd>큰 데이터를 모으고, 살펴보고, 모형을 만들어 결과까지 읽을 수 있는지 보는 국가기술자격 시험이에요. 정식 이름은 빅데이터분석기사이고, 객관식 필기에 붙은 다음 코드를 쓰는 실기를 봐요.</dd></div>
<div><dt>빅분기랩은</dt><dd>비전공자도 따라올 수 있게 만든 무료 학습 사이트예요. 4과목을 쉬운 비유부터 설명하고, 계산은 숫자를 넣어 손으로 따라가요. 회원 가입도 광고도 없어요.</dd></div>
<div><dt>공부 방향</dt><dd>이론을 먼저 읽고, 5일째마다 문제를 풀어 오답을 복습하고, 마지막에 모의고사로 약점을 채워요. 남은 기간에 맞춰 4주나 6주를 고르세요.</dd></div></dl>
<div class="row"><a class="b p" href="${d.l[0][0]}">${allDone() ? '시험 직전 정리 보기' : n + '일차 시작하기'}</a><a class="b" href="#plan">학습계획 보기</a></div>
<div class="dday"><b${left === null ? ' class="ask"' : ''}>${left === null ? '시험일을 정해 볼까요?' : left > 0 ? 'D-' + left : left === 0 ? 'D-Day' : '시험이 끝났어요'}</b>
<div class="row"><span id="exl">내 시험일</span><div class="cal" id="cal"><button class="calb" id="exam" aria-haspopup="dialog" aria-expanded="false" aria-describedby="exl">${S.exam ? S.exam.replace(/-0?/g, '.') : '날짜 고르기'}</button><div class="calp" id="calp" role="dialog" aria-label="시험일 고르기" hidden></div></div></div></div></div>
<div>${pick()}<div class="omr"><header>${S.wk}주 공부 답안지<span>${dc} / ${D.length}일</span></header><div class="weeks" style="--n:${S.wk}">${range(0, 1, S.wk).map((_, i) => i + 1).map(w => `<div><b>${w}주</b>${D.map((x, i) => { if (x.w !== w) return ''; const b = bub(x); return `<a class="bub${b.c}${i + 1 === n && !allDone() ? ' now' : ''}"${b.s} href="#plan-${w}" aria-label="${i + 1}일차 ${esc(x.t)}, ${b.a}" title="${esc(x.t)}">${i + 1}</a>`; }).join('')}</div>`).join('')}</div>
<p class="s">${allDone() ? '모두 채웠어요. 남은 기간에는 오답만 다시 보세요.' : `오늘은 <b>${n}일차</b>, ${esc(d.t)}`}</p></div></div>
</div></section>
<div class="in"><div class="modes">
<a href="#theory"><b>이론 ${U.length}단원</b>용어를 처음부터 풀어 설명하고, 예제와 풀이 과정을 함께 보여 줘요.</a>
<a href="#quiz"><b>랜덤 퀴즈</b>한 문제씩 풀고 바로 자세한 해설을 봐요.</a>
<a href="#mock"><b>모의고사</b>80문항 120분. 과락까지 따져 합격 여부를 알려 줘요.</a></div>
<div class="two"><section><h2>내 학습 현황</h2><dl class="st"><div><dt>읽은 단원</dt><dd>${Object.keys(S.read).length}<small> / ${U.length}</small></dd></div><div><dt>푼 횟수</dt><dd>${tn}</dd></div><div><dt>정답률</dt><dd>${tn ? Math.round(tk / tn * 100) + '<small>%</small>' : '-'}</dd></div></dl>
${bars(s => QS.filter(q => q.s === s && S.a[q.id]).reduce(([a, b], q) => [a + S.a[q.id].ok, b + S.a[q.id].n], [0, 0]))}
<p class="warn" style="margin-top:18px">막대는 과목별 정답률이에요.${canSave ? ' 기록은 이 브라우저에만 저장돼요.' : ''}</p>${canSave ? '' : '<p class="warn">이 브라우저에서는 기록을 저장할 수 없어요.</p>'}</section>
<section><h2>필기시험 정보</h2><table><tr><th>문제</th><td>4과목 80문항(과목마다 20문항), 네 개 중 하나 고르기</td></tr><tr><th>시간</th><td>120분</td></tr><tr><th>합격</th><td>네 과목 평균 60점 이상(48문항)</td></tr><tr><th>과락</th><td>한 과목이라도 40점 미만(7문항 이하)</td></tr></table>
<table><tr><th>2027년 필기</th><th>접수</th><th>시험</th><th>발표</th></tr>${EXAM.map(([n, d, r, p]) => `<tr><td>${n}</td><td>${r}</td><td>${d.slice(5).replace(/-0?/, '.').replace(/^0/, '')}</td><td>${p}</td></tr>`).join('')}</table><table><tr><th>2027년 실기</th><th>접수</th><th>시험</th><th>발표</th></tr>${EXAM2.map(r => `<tr>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</table><p class="warn">일정은 바뀔 수 있어요. 접수하기 전에 <a href="https://www.dataq.or.kr">데이터자격검정</a>에서 확인하세요.</p></section></div></div>`;
  onPick(V.home); calendar();
};
// 시험일 달력: 마우스를 올리거나 누르면 열려요. 2027년 안에서 고를 수 있어요.
function calendar() {
  const box = $('cal'), btn = $('exam'), pop = $('calp'), M0 = 2027 * 12, M1 = 2027 * 12 + 11;
  const t = S.exam ? pd(S.exam) : today(); let m = Math.min(M1, Math.max(M0, t.getFullYear() * 12 + t.getMonth())), wait = 0;
  const iso = d => `${m / 12 | 0}-${String(m % 12 + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  const draw = () => {
    const y = m / 12 | 0, k = m % 12, n = new Date(y, k + 1, 0).getDate();
    pop.innerHTML = `<div class="calh"><button data-s="-1" aria-label="이전 달"${m === M0 ? ' disabled' : ''}>‹</button><b aria-live="polite">${y}년 ${k + 1}월</b><button data-s="1" aria-label="다음 달"${m === M1 ? ' disabled' : ''}>›</button></div><div class="calg">${[...'일월화수목금토'].map(x => `<span>${x}</span>`).join('')}${'<i></i>'.repeat(new Date(y, k, 1).getDay())}${Array.from({length: n}, (_, i) => { const v = iso(i + 1), e = EXAM.find(x => x[1] === v); return `<button data-v="${v}" class="${e ? 'xd' : ''}" aria-pressed="${v === S.exam}" aria-label="${k + 1}월 ${i + 1}일${e ? ', ' + e[0] + ' 시험일' : ''}">${i + 1}</button>`; }).join('')}</div><p class="tip"><i class="exk"></i>색칠한 날은 필기시험일이에요.</p>${S.exam ? '<button class="cald" data-v="">시험일 지우기</button>' : ''}`;
    pop.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { m += +b.dataset.s; draw(); (pop.querySelector(`[data-s="${b.dataset.s}"]:enabled`) || pop.querySelector('[data-s]:enabled')).focus(); });
    pop.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { S.exam = b.dataset.v; save(); V.home(); $('exam').focus({preventScroll: true}); });
  };
  const open = v => { clearTimeout(wait); if (v && pop.hidden) draw(); pop.hidden = !v; if (v) pop.classList.toggle('dn', btn.getBoundingClientRect().top - pop.offsetHeight - 8 < document.querySelector('.top').getBoundingClientRect().bottom); btn.setAttribute('aria-expanded', v); };
  btn.onclick = () => open(true);
  box.onpointerenter = e => { if (e.pointerType === 'mouse') open(true); };
  box.onpointerleave = e => { if (e.pointerType === 'mouse') wait = setTimeout(() => open(false), 300); };
  box.onkeydown = e => { if (e.key === 'Escape' && !pop.hidden) { open(false); btn.focus(); } };
  box.addEventListener('focusout', e => { if (e.relatedTarget && !box.contains(e.relatedTarget)) open(false); });
  app.onpointerdown = e => { if (!e.target.closest('#cal') && !$('calp')?.hidden) $('exam') && ($('calp') ? ($('calp').hidden = true, $('exam').setAttribute('aria-expanded', false)) : 0); };
}
V.plan = w => {
  const D = days(), P = PLANS[S.wk], N = range(0, 1, S.wk).map((_, i) => i + 1);
  w = seen = N.includes(+w) ? +w : seen || (D[nextDay() - 1] || D[D.length - 1]).w;
  app.innerHTML = `<div class="in page pg"><h1>학습계획(${S.wk}주)</h1>${pick()}<p>하루를 마치면 번호를 눌러 칸을 채우세요. ${P.how} ${how(D)}</p><p class="tip">단원을 다 읽고 다음 단원으로 넘어가면 동그라미가 읽은 만큼 저절로 차올라요. 한 주는 5일이고, 남은 이틀은 쉬거나 밀린 공부를 해요.${begin()}</p>
<div class="wk">${N.map(i => { const x = D.filter(d => d.w === i); return `<button class="chip" data-w="${i}" aria-pressed="${i === w}">${i}주 (${x.filter(full).length}/${x.length})</button>`; }).join('')}</div><h2>${w}주: ${P.W[w]}</h2>
${D.map((d, i) => { if (d.w !== w) return ''; const b = bub(d); return `<div class="day"><button class="bub${b.c}"${b.s} data-d="${i}" aria-pressed="${full(d)}" aria-label="${i + 1}일차 완료 표시, ${b.a}">${i + 1}</button><div><h3>${esc(d.t)}</h3><p class="s">${esc(d.d)} 약 ${hr(d.h)}</p><div class="row">${d.l.map(l => { const r = S.read[l[0].slice(3)] && l[0].startsWith('#u-'); return `<a href="${l[0]}"${r ? ' class="rd"' : ''}>${esc(l[1])}${r ? ' <span class="s">읽음</span>' : ''}</a>`; }).join('')}</div></div></div>`; }).join('')}
<details><summary>다른 기기로 기록 옮기기</summary><p>기록은 이 브라우저에만 저장돼요. 아래 코드를 복사해 다른 기기의 같은 칸에 붙여 넣고 불러오세요.</p><textarea id="bk" aria-label="기록 코드"></textarea><div class="row"><button class="b" id="mk">내 기록 코드 만들기</button><button class="b" id="ld">붙여 넣은 기록 불러오기</button></div><p class="s" id="bm" role="status"></p></details></div>`;
  document.title = `학습계획(${S.wk}주) | 빅분기랩`;
  onPick(() => { history.replaceState(null, '', '#plan'); V.plan(); });
  app.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { history.replaceState(null, '', '#plan-' + b.dataset.w); V.plan(b.dataset.w); app.querySelector(`[data-w="${b.dataset.w}"]`).focus(); });
  app.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { const k = b.dataset.d; setDay(D[k], !full(D[k])); save(); V.plan(w); app.querySelector(`[data-d="${k}"]`).focus(); });
  $('mk').onclick = async () => { $('bk').value = JSON.stringify({...S, mock: null}); $('bk').select(); try { await navigator.clipboard.writeText($('bk').value); $('bm').textContent = '코드를 복사했어요.'; } catch { $('bm').textContent = '코드를 만들었어요. 직접 복사하세요.'; } };
  $('ld').onclick = () => { let o; try { o = JSON.parse($('bk').value); if (!o || !o.done || !o.a) throw 0; } catch { $('bm').textContent = '기록 코드가 아니에요. 처음부터 끝까지 복사했는지 확인하세요.'; return; } ask('지금 기록을 지우고 붙여 넣은 기록으로 바꿀까요?', '바꾸기', () => { S = clean(o); save(); V.plan(); $('bm').textContent = '기록을 불러왔어요.'; }); };
};
V.theory = () => {
  app.innerHTML = `<div class="in page pg"><h1>이론</h1><p>다 읽은 단원은 칸이 채워져요. "출제 : 자주"는 2~13회 복원 기출 960문항에 단원의 주제가 얼마나 나왔는지 어림한 표시예요. 한 주제를 여러 단원이 다루면 나눠서 셌어요. 낱말이 낯설면 <a href="#words">용어설명</a>을 먼저 보세요.</p><p><input type="search" id="find" class="b" style="width:100%;max-width:420px;font-weight:400;color:inherit;justify-content:start;text-align:left" placeholder="낱말로 찾기 (예: 회귀, 재현율)" aria-label="낱말로 단원 찾기"></p><div id="ul"></div></div>`;
  const text = Object.fromEntries(U.map(u => [u.id, JSON.stringify([u.t, u.sum, u.e, u.m, u.b, u.x]).toLowerCase()]));
  const draw = k => { const L = U.filter(u => !k || text[u.id].includes(k)); $('ul').innerHTML = L.length ? SUB.map(s => { const x = L.filter(u => u.s === s); return x.length ? `<h2>${s}과목. ${SUBJ[s]}</h2><div class="units">${x.map(u => `<a href="#u-${u.id}"><span class="bub${S.read[u.id] ? ' on' : ''}" aria-label="${S.read[u.id] ? '읽음' : '안 읽음'}"></span><span><b>${u.id} ${esc(u.t)}</b><span class="s">${fm(u.sum)}</span></span>${tag(u)}</a>`).join('')}</div>` : ''; }).join('') : '<p>찾는 낱말이 들어 있는 단원이 없어요. 더 짧은 낱말로 찾아보세요.</p>'; };
  draw(''); $('find').oninput = e => draw(e.target.value.trim().toLowerCase());
};
// 자음 색인: 쌍자음은 홑자음에 넣고, 영어로 시작하는 말은 A-Z에 모아요
const CHO = [...'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'], SSANG = {ㄲ: 'ㄱ', ㄸ: 'ㄷ', ㅃ: 'ㅂ', ㅆ: 'ㅅ', ㅉ: 'ㅈ'}, IDX = [...CHO.filter(c => !SSANG[c]), 'A-Z'];
const cho = w => { const n = w.charCodeAt(0) - 44032; if (n < 0 || n > 11171) return 'A-Z'; const c = CHO[n / 588 | 0]; return SSANG[c] || c; };
V.words = () => {
  app.innerHTML = `<div class="in page pg col"><h1>용어설명</h1><p>자주 만나는 낱말 ${WORDS.length}개, 시험 용어 ${TM.length}개, 영어 약어 ${AB.length}개를 쉬운 말로 풀었어요. 시험에 나오는 자세한 내용은 단원 본문에 있어요.</p><p><input type="search" id="fw" class="b" style="width:100%;max-width:420px;font-weight:400;color:inherit;justify-content:start;text-align:left" placeholder="낱말로 찾기 (예: 잔차, 분산)" aria-label="용어 찾기"></p><div id="wd"></div></div>`;
  const G = [['기본 낱말', WORDS], ['시험 용어', TM], ['영어 약어', abs(AB.map(a => a.k).join(' '), '').concat(AB.filter(a => a.u).map(a => ({w: a.k, d: a.f + '. ' + a.d})))]];
  const draw = k => {
    const H = G.map(([t, A], g) => {
      const L = A.filter(x => (x.w + ' ' + (x.en || '') + ' ' + x.d).toLowerCase().includes(k)).sort((a, b) => a.w.localeCompare(b.w, 'ko')); if (!L.length) return '';
      if (g) return `<h2>${t} ${L.length}개</h2>${wl(L)}`;
      const C = IDX.map(c => L.filter(x => cho(x.w) === c));
      return `<h2>${t} ${L.length}개</h2><div class="idx" role="group" aria-label="자음으로 찾기">${IDX.map((c, i) => `<button data-c="${i}"${C[i].length ? '' : ' disabled'}>${c}</button>`).join('')}</div>${C.map((x, i) => x.length ? `<h3 class="ch" id="c${i}" tabindex="-1">${IDX[i]}</h3>${wl(x)}` : '').join('')}`;
    }).join('');
    $('wd').innerHTML = H || '<p>찾는 낱말이 없어요. <a href="#theory">이론</a>에서도 찾아보세요.</p>';
    $('wd').querySelectorAll('[data-c]').forEach(b => b.onclick = () => { const h = $('c' + b.dataset.c); h.scrollIntoView(); h.focus({preventScroll: true}); });
  };
  draw(''); $('fw').oninput = e => draw(e.target.value.trim().toLowerCase());
};
V.u = id => {
  const u = UN[id]; if (!u) return V.theory();
  const i = U.indexOf(u), qs = QS.filter(q => q.u === id), pv = U[i - 1], nx = U[i + 1];
  if (soon(u)) {
    app.innerHTML = `<div class="in page"><article class="read"><p class="s"><a href="#theory">이론</a> / ${u.s}과목 ${SUBJ[u.s]} / ${freq(u)}</p><h1>${u.id} ${esc(u.t)}</h1><p style="font-size:19px">${fm(u.sum)}</p><p class="warn">이 단원은 아직 쓰는 중이에요.</p><div class="row" style="justify-content:space-between;margin-top:28px">${pv ? `<a class="b" href="#u-${pv.id}">이전: ${esc(pv.t)}</a>` : '<span></span>'}${nx ? `<a class="b" href="#u-${nx.id}">다음: ${esc(nx.t)}</a>` : ''}</div></article></div>`; return;
  }
  app.innerHTML = `<div class="in page"><article class="read"><p class="s"><a href="#theory">이론</a> / ${u.s}과목 ${SUBJ[u.s]} / ${freq(u)}</p><h1>${u.id} ${esc(u.t)}</h1><p style="font-size:19px">${fm(u.sum)}</p>
<div class="easy"><b>쉽게 말하면</b><p>${fm(u.e)}</p></div>${words(u)}${body(u)}${trap(u)}${refs(u)}${abl(abs(UT(u), id))}
<div class="row"><button class="b p" id="rd" aria-pressed="${!!S.read[id]}">${S.read[id] ? '읽음 표시 지우기' : '다 읽었어요'}</button><span class="s">다음 단원으로 넘어가도 읽은 것으로 표시돼요.</span></div>
<h2 style="margin-top:44px">단원 문제 ${qs.length}개</h2><div id="uq"></div>
<div class="row" style="justify-content:space-between;margin-top:28px">${pv ? `<a class="b" href="#u-${pv.id}">이전: ${esc(pv.t)}</a>` : '<span></span>'}${nx ? `<a class="b" id="nu" href="#u-${nx.id}">다음: ${esc(nx.t)}</a>` : ''}</div></article></div>`;
  expand(app.querySelector('article'), [id]);
  $('rd').onclick = () => { S.read[id] ? delete S.read[id] : S.read[id] = 1; save(); $('rd').textContent = S.read[id] ? '읽음 표시 지우기' : '다 읽었어요'; $('rd').setAttribute('aria-pressed', !!S.read[id]); };
  if (nx) $('nu').addEventListener('click', () => { S.read[id] = 1; save(); });
  app.querySelectorAll('[data-to]').forEach(a => a.onclick = e => { e.preventDefault(); $(a.dataset.to).scrollIntoView(); });
  qs.forEach((q, k) => { const el = document.createElement('div'); el.className = 'q'; $('uq').append(el); card(el, q, k + 1 + '번'); });
};
// 한 문제: 고르면 바로 채점하고, 맞혔을 때는 얼마나 알고 풀었는지 남겨요
function card(el, q, no, after, next = '') {
  const perm = shuf([0, 1, 2, 3]);
  el.innerHTML = stem(q, no) + hint(q) + opts(q, perm, -1, false) + (next && `<div class="row">${next}<span class="s">답을 고르지 않고 넘기면 기록에 남지 않아요.</span></div>`);
  el.querySelectorAll('.o').forEach(b => b.onclick = () => {
    const i = +b.dataset.i, ok = perm[i] === 0; rec(q.id, ok ? 'ok' : 'no'); save();
    el.innerHTML = stem(q, no) + opts(q, perm, i, true) + (next && `<div class="row">${next}</div>`) + `<div class="ex"><p class="v ${ok ? 'ok' : 'no'}" role="status">${ok ? '맞았어요' : '정답은 ' + (perm.indexOf(0) + 1) + '번이에요'}</p>${expl(q)}${ok ? `<div class="row"><span class="s">어떻게 맞혔나요?</span>${[['ok', '알고 풀었어요'], ['hm', '헷갈렸어요'], ['gs', '찍었어요']].map(([r, t]) => `<button class="chip" data-r="${r}" aria-pressed="${r === 'ok'}">${t}</button>`).join('')}</div>` : '<p class="s">오답노트에 담았어요.</p>'}<p style="margin-top:10px"><a href="#u-${q.u}">${q.u} ${esc(UN[q.u].t)} 이론 보기</a></p></div>${next && `<div class="row" style="margin-top:16px">${next}</div>`}`;
    el.querySelectorAll('[data-r]').forEach(c => c.onclick = () => { S.a[q.id].r = c.dataset.r; save(); el.querySelectorAll('[data-r]').forEach(d => d.setAttribute('aria-pressed', d === c)); });
    after?.(ok);
  });
}
V.quiz = f => {
  const pool = f === 'notes' ? QS.filter(q => /no|hm|gs/.test(S.a[q.id]?.r)) : /^s[1-4]$/.test(f) ? QS.filter(q => q.s === +f[1]) : QS;
  const list = f === 'notes' ? shuf(pool) : [...shuf(pool.filter(q => !S.a[q.id])), ...shuf(pool.filter(q => S.a[q.id]))];
  let i = 0, ok = 0, did = 0;
  app.innerHTML = `<div class="in page pg col"><h1>${f === 'notes' ? '오답 다시 풀기' : '랜덤 퀴즈'}</h1><div class="wk">${[['', '전체'], ['s1', '1과목'], ['s2', '2과목'], ['s3', '3과목'], ['s4', '4과목'], ['notes', '오답만']].map(([k, t]) => `<a class="chip" style="text-decoration:none;line-height:30px${(f || '') === k ? '' : ';color:inherit'}" href="#quiz${k && '-' + k}" ${(f || '') === k ? 'aria-current="true"' : ''}>${t}</a>`).join('')}</div><p class="s" id="qs"></p><div class="q" id="qc"></div></div>`;
  app.querySelector('.chip[aria-current]')?.setAttribute('aria-pressed', 'true');
  if (!list.length && f !== 'notes') { $('qc').innerHTML = '<p>이 과목의 문제는 아직 쓰는 중이에요.</p><a class="b p" href="#quiz">전체 문제 풀기</a>'; return; }
  if (!list.length) { $('qc').innerHTML = '<p>오답노트가 비어 있어요. 퀴즈나 모의고사를 먼저 풀어 보세요.</p><a class="b p" href="#quiz">랜덤 퀴즈 풀기</a>'; return; }
  const stat = () => { $('qs').textContent = `${i + 1} / ${list.length}번째 문제, 지금까지 ${did}개 풀어 ${ok}개 정답`; };
  const go = () => {
    if (i >= list.length) { $('qs').textContent = ''; $('qc').innerHTML = `<h2>${list.length}문제를 모두 봤어요</h2><p>${did}문제를 풀어 ${ok}문제를 맞혔어요. 틀린 문제는 오답노트에 있어요.</p><div class="row"><a class="b p" href="#notes">오답노트 보기</a><button class="b" id="ag">다시 섞어서 풀기</button></div>`; $('ag').onclick = () => V.quiz(f); return; }
    stat();
    card($('qc'), list[i], list[i].s + '과목', r => { ok += r; did++; stat(); }, `<button class="b p" data-nx>${i + 1 < list.length ? '다음 문제' : '결과 보기'}</button>`);
  };
  $('qc').onclick = e => { if (e.target.closest('[data-nx]')) { i++; go(); scrollTo(0, 0); app.focus({preventScroll: true}); } }; go();
};
// 모의고사
const SETS = {1: '모의고사 1회', 2: '모의고사 2회', r: '무작위 모의고사'};
// 1회와 2회: 단원마다 문제를 번갈아 나눠서 두 회가 겹치지 않고, 모든 단원이 고르게 나와요
const setOf = q => (q.n + U.indexOf(UN[q.u])) % SETN + 1;
const start = k => {
  const ids = SUB.flatMap(s => { const p = QS.filter(q => q.s === s); return (k === 'r' ? shuf(p) : p.filter(q => setOf(q) === +k).sort((a, b) => a.n - b.n)).slice(0, SZ[s]).sort((a, b) => QS.indexOf(a) - QS.indexOf(b)); }).map(q => q.id);
  S.mock = {k, ids, perm: ids.map(() => shuf([0, 1, 2, 3])), ans: {}, left: TIME, end: false}; save(); V.mock();
};
const mm = s => `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`;
V.mock = () => {
  const M = S.mock, ready = SUB.every(s => [1, 2].every(k => QS.filter(q => q.s === s && setOf(q) === k).length >= SZ[s]));
  if (!M) {
    app.innerHTML = `<div class="in page pg"><h1>모의고사</h1><p>과목마다 20문항씩 모두 80문항이에요. 시간은 실제 시험처럼 120분이고, 중간에 나가면 그 자리에서 멈췄다가 이어서 풀 수 있어요. 1회와 2회에는 겹치는 문제가 없어요.</p>${ready ? '' : '<p class="warn">모의고사 문제는 아직 쓰는 중이에요.</p>'}<div class="modes">${[['1', '첫 실력을 확인해요.'], ['2', '1회 오답을 정리한 다음 풀어요.'], ['r', `전체 ${QS.length}문항에서 매번 새로 뽑아요.`]].map(([k, t]) => `<a href="#mock" data-k="${k}" role="button"${ready ? '' : ' aria-disabled="true"'}><b>${SETS[k]}</b>${t}</a>`).join('')}</div>
${S.hist.length ? `<h2>지난 결과</h2><div class="scroll"><table><tr><th>날짜</th><th>시험</th><th>점수</th><th>결과</th></tr>${[...S.hist].reverse().map(h => `<tr><td>${esc(h.d)}</td><td>${esc(SETS[h.k] || '')}</td><td>${+h.p}점</td><td>${h.pass ? '합격' : '불합격'}</td></tr>`).join('')}</table></div>` : ''}</div>`;
    app.querySelectorAll('[data-k]').forEach(a => a.onclick = e => { e.preventDefault(); if (!ready) return; start(a.dataset.k); scrollTo(0, 0); }); return;
  }
  const done = M.end, right = i => M.perm[i][M.ans[i]] === 0, sc = s => range(0, 0, SZ[s] - 1).filter((_, i) => right(OFF[s] + i)).length;
  const T = SUB.map(sc), tot = T.reduce((a, b) => a + b), low = T.map((x, i) => x < MIN[i + 1] ? i + 1 + '과목' : '').filter(Boolean), pass = tot >= PASS && !low.length;
  app.innerHTML = `<div class="in page pg"><h1>${SETS[M.k]}${done ? ' 결과' : ''}</h1>${done ? `<div class="two"><div><p class="score">${tot * PT}점</p><p class="v ${pass ? 'ok' : 'no'}" style="font-size:20px;font-weight:700">${pass ? '합격이에요' : low.length ? low.join(', ') + ' 과락으로 불합격이에요' : '불합격이에요. 합격까지 ' + (PASS - tot) + '문항 남았어요'}</p><p>${NQ}문항 중 ${tot}개를 맞혔어요. 아래에서 문제마다 해설을 볼 수 있어요.</p><div class="row"><a class="b p" href="#quiz-notes">오답 다시 풀기</a><button class="b" id="cl">다른 시험 풀기</button></div></div><div>${bars(s => [T[s - 1], SZ[s]])}<p class="s">과목마다 8개 이상 맞혀야 과락이 아니에요.</p></div></div>` : ''}
<div class="exam"><div>${M.ids.map((id, i) => (OFF.indexOf(i, 1) < 0 ? '' : `<h2 style="margin-top:${i ? 40 : 0}px">${subOf(i)}과목. ${SUBJ[subOf(i)]}</h2>`) + `<div class="q" id="q${i}">${stem(Q[id], i + 1 + '.')}<div data-q="${i}">${opts(Q[id], M.perm[i], M.ans[i] ?? -1, done)}</div>${done ? `<div class="ex"><p class="v ${right(i) ? 'ok' : M.ans[i] === undefined ? 'na' : 'no'}">${right(i) ? '맞았어요' : (M.ans[i] === undefined ? '답을 고르지 않았어요. ' : '') + '정답은 ' + (M.perm[i].indexOf(0) + 1) + '번이에요'}</p>${expl(Q[id])}<p><a href="#u-${Q[id].u}">${esc(UN[Q[id].u].t)} 이론 보기</a></p></div>` : ''}</div>`).join('')}</div>
<aside class="omr sheet" id="sheet"><header>답안지<span id="clk" role="timer">${done ? tot + ' / ' + NQ : mm(M.left)}</span></header>${done ? '' : '<button class="b p" id="sb" style="width:100%">제출하고 채점하기</button>'}<p class="s lg" id="lf">${done ? [['ok', '맞음'], ['no', '틀림'], ['na', '안 고름']].map(([c, t]) => `<span><i class="${c}"></i>${t}</span>`).join('') : ''}</p>
${SUB.map(s => `<section><h3>${s}과목 ${SUBJ[s]}<span id="sn${s}"></span></h3><div class="cells">${Array.from({length: SZ[s]}, (_, j) => `<button data-go="${OFF[s] + j}"></button>`).join('')}</div></section>`).join('')}</aside></div><button class="b p" id="osheet">답안지</button></div>`;
  $('osheet').onclick = () => { const o = $('sheet').classList.toggle('open'); $('osheet').textContent = o ? '닫기' : '답안지'; };
  // 답안지 칸: 문항 번호와 고른 답
  const cell = i => {
    const b = app.querySelector(`[data-go="${i}"]`), a = M.ans[i], r = done && right(i);
    b.className = done ? r ? 'ok' : a === undefined ? 'na' : 'no' : a === undefined ? '' : 'on';
    b.innerHTML = `<small>${i + 1}</small><b>${a === undefined ? '-' : a + 1}</b>`;
    b.setAttribute('aria-label', `${i + 1}번, ${a === undefined ? '답 안 고름' : '답 ' + (a + 1)}${done ? r ? ', 맞음' : a === undefined ? '' : ', 틀림' : ''}. 문제로 가기`);
  };
  const cnts = () => SUB.forEach(s => { $('sn' + s).textContent = done ? T[s - 1] + ' / ' + SZ[s] + ' 정답' : M.ids.filter((_, i) => subOf(i) === s && M.ans[i] !== undefined).length + ' / ' + SZ[s]; });
  M.ids.forEach((_, i) => cell(i)); cnts();
  app.querySelectorAll('[data-go]').forEach(a => a.onclick = e => { e.preventDefault(); if ($('sheet').classList.contains('open')) $('osheet').click(); $('q' + a.dataset.go).scrollIntoView(); });
  if (done) { $('cl').onclick = () => { S.mock = null; save(); V.mock(); scrollTo(0, 0); }; return; }
  const lf = () => { const n = NQ - Object.keys(M.ans).length; $('lf').textContent = n ? `남은 문제 ${n}개` : '모두 답했어요'; return n; };
  const mark = (i, k) => { M.ans[i] = k; save(); app.querySelectorAll(`[data-q="${i}"] .o`).forEach((b, j) => b.setAttribute('aria-pressed', j === k)); cell(i); cnts(); lf(); };
  app.querySelectorAll('[data-q]').forEach(d => d.onclick = e => { const b = e.target.closest('.o'); if (b) mark(+d.dataset.q, +b.dataset.i); });
  const fin = () => {
    clearInterval(timer); $('dlg').close(); M.end = true;
    M.ids.forEach((id, i) => rec(id, right(i) ? 'ok' : 'no'));
    const R = SUB.map(sc), n = R.reduce((a, b) => a + b), d = new Date();
    S.hist.push({d: `${d.getFullYear()}.${d.getMonth() + 1}.${d.getDate()}`, k: M.k, p: n * PT, pass: n >= PASS && R.every((x, i) => x >= MIN[i + 1])}); save(); V.mock(); scrollTo(0, 0);
  };
  lf(); $('sb').onclick = () => { const n = lf(); ask(n ? `아직 답하지 않은 문제가 ${n}개 있어요. 그래도 제출할까요?` : '제출하고 채점할까요?', '제출', fin); };
  let last = Date.now();
  timer = setInterval(() => { const g = Math.floor((Date.now() - last) / 1000); if (g < 1) return; last += g * 1000; M.left = Math.max(0, M.left - g); $('clk').textContent = mm(M.left); if (M.left % 5 === 0 || g > 1) save(); if (!M.left) fin(); }, 500);
};
V.notes = f => {
  const N = {no: '틀렸어요', gs: '찍었어요', hm: '헷갈렸어요'}, all = QS.filter(q => N[S.a[q.id]?.r]), L = all.filter(q => !f || S.a[q.id].r === f);
  app.innerHTML = `<div class="in page pg col"><h1>오답노트</h1><p>틀린 문제뿐 아니라 찍어서 맞힌 문제와 헷갈린 문제도 모아요. 다시 풀어 맞히고 "알고 풀었어요"로 남기면 여기서 빠져요.</p>
<div class="wk">${[['', '전체'], ...Object.entries(N)].map(([k, t]) => `<button class="chip" data-f="${k}" aria-pressed="${(f || '') === k}">${t} ${k ? all.filter(q => S.a[q.id].r === k).length : all.length}</button>`).join('')}</div>
${all.length ? '<a class="b p" href="#quiz-notes">오답만 섞어서 다시 풀기</a>' : ''}<div style="margin-top:20px">${L.length ? L.map(q => `<div class="q">${stem(q, N[S.a[q.id].r])}<details><summary>정답과 해설 보기</summary><div class="ex"><p class="v ok">${fm(q.o[0])}</p>${expl(q)}<a href="#u-${q.u}">${q.u} ${esc(UN[q.u].t)} 이론 보기</a></div></details></div>`).join('') : `<p>${all.length ? '이 분류에는 문제가 없어요.' : '아직 모인 문제가 없어요. 퀴즈를 풀면 여기에 쌓여요.'}</p>${all.length ? '' : '<a class="b p" href="#quiz">랜덤 퀴즈 풀기</a>'}`}</div></div>`;
  app.querySelectorAll('[data-f]').forEach(b => b.onclick = () => V.notes(b.dataset.f));
};
V.cram = s => {
  const L = U.filter(u => !+s || u.s === +s), seen = new Set(), CL = L.flatMap(u => abs(JSON.stringify([u.sum, u.x || '']), u.id)).filter(x => !seen.has(x.w + x.d) && seen.add(x.w + x.d)).sort((a, b) => a.w.localeCompare(b.w));
  app.innerHTML = `<div class="in page pg col read"><h1>시험 직전 정리</h1><p>단원마다 한 줄 요약과 자주 틀리는 점만 모았어요.</p><div class="wk">${['전체', '1과목', '2과목', '3과목', '4과목'].map((t, i) => `<a class="chip" style="text-decoration:none;line-height:30px${(+s || 0) === i ? '' : ';color:inherit'}" href="#cram${i ? '-' + i : ''}" aria-pressed="${(+s || 0) === i}">${t}</a>`).join('')}</div>${U.filter(u => !+s || u.s === +s).map(u => `<h3><a href="#u-${u.id}">${u.id} ${esc(u.t)}</a></h3><p>${fm(u.sum)}</p>${soon(u) ? '' : `<ul>${u.x.map(x => `<li>${fm(x)}</li>`).join('')}</ul>`}`).join('')}${abl(CL)}</div>`;
  expand(app, L.map(u => u.id));
};
V.about = () => {
  app.innerHTML = `<div class="in page"><article class="read"><h1>출처와 이용 안내</h1>
<h3>무엇을 바탕으로 만들었나요</h3><ul><li><b>범위</b>: 한국데이터산업진흥원이 <a href="https://www.dataq.or.kr/www/sub/a_07.do">데이터자격검정</a>에 공개한 빅데이터분석기사 과목과 주요 항목. 2027년부터 적용되는 기준에서 옮겨졌다고 알려진 항목(분석모형 설계는 1과목, 데이터 변환과 데이터 분할은 2과목)을 반영했어요. 세부 항목은 아직 원문과 대조하지 못했어요.</li><li><b>시험 일정</b>: <a href="https://mods.go.kr/menu.es?mid=a10411020100">국가데이터처 검정일정</a></li><li><b>출제 경향</b>: 2~13회 복원 기출 960문항을 주제별로 나눈 <a href="https://github.com/youneedpython/ADsP-CBT">ADsP-CBT</a>의 분류에서 주제가 나온 횟수만 참고했어요. 문제와 해설은 가져오지 않았어요.</li><li><b>이론과 문제</b>: 널리 알려진 통계와 데이터 분석 지식을 바탕으로 AI(Claude)의 도움을 받아 새로 썼어요. 회귀분석 단원은 ADsP랩에서 쓴 글을 이어 써요. 특정 교재나 사이트의 글을 옮기지 않았어요.</li><li><b>실행 결과</b>: R과 Python의 결과는 실제로 실행해 얻었어요.</li><li><b>화면 구성</b>: <a href="https://huuq1983.github.io/jeongcheogi-study/">정처기랩</a>, ADsP랩과 같은 틀을 써요.</li><li><b>글꼴</b>: IBM Plex Sans KR, 로고는 Jua(모두 SIL Open Font License)</li></ul>
<h3>학습용으로만 운영해요</h3><p>개인의 공부를 돕기 위한 무료 사이트예요. 광고, 판매, 후원, 유료 회원제 같은 수익 활동을 하지 않아요. 한국데이터산업진흥원, 출판사, ADsP-CBT와는 관련이 없어요.</p>
<h3>이 사이트의 내용을 써도 되나요</h3><p>네, 아래 두 가지를 지키면 허락을 따로 받지 않아도 복사하고, 나누고, 고쳐 쓸 수 있어요. 이 조건의 이름은 <a rel="license" href="https://creativecommons.org/licenses/by-nc/4.0/deed.ko">CC BY-NC 4.0</a>(저작자 표시-비영리)이에요.</p><ul><li><b>출처를 밝혀 주세요</b>: "빅분기랩"이라는 이름, 이 사이트 주소, CC BY-NC 4.0 링크를 적고, 고친 곳이 있으면 고쳤다고 알려 주세요.</li><li><b>돈을 버는 데 쓰지 마세요</b>: 유료 강의, 판매용 책, 광고 수익을 얻는 글에는 쓸 수 없어요.</li></ul><p>이 조건은 빅분기랩이 새로 만든 이론, 문제, 해설, 화면에만 적용돼요. 데이터자격검정의 출제 범위, 글꼴, "더 읽을 곳"과 "함께 보면 좋은 사이트"에 연결한 자료는 각 권리자의 조건을 따라야 해요.</p>
<h3>삭제·수정 요청</h3><p>권리를 침해했다고 생각되는 내용이나 틀린 내용을 알려 주시면, 확인하는 동안 해당 내용을 먼저 내리고 고치거나 삭제할게요. 어느 화면의 어떤 내용인지와 그 까닭을 함께 적어 주세요.</p><p><b>문의처</b>: ${/^https:/.test(CONTACT) ? `<a href="${esc(CONTACT)}" target="_blank" rel="noopener">문의하기 설문지 열기</a> (로그인하지 않아도 되고, 남긴 글은 공개되지 않아요.)` : CONTACT ? esc(CONTACT) : '준비 중이에요.'}</p>
<h3>개인정보</h3><p>회원 가입이 없고 서버로 보내는 학습 기록도 없어요. 학습 기록은 지금 쓰는 브라우저에만 저장돼요. 글꼴은 Google Fonts에서 불러와요.</p><div class="row"><button class="b" id="rs">내 학습 기록 지우기</button><span class="s" id="rm" role="status"></span></div>
<h3>틀린 내용이 있을 수 있어요</h3><p>합격을 보장하지 않아요. 시험 일정과 출제기준은 반드시 데이터자격검정에서 확인하세요.</p></article></div>`;
  $('rs').onclick = () => ask('이 브라우저의 학습 기록을 모두 지울까요? 되돌릴 수 없어요.', '지우기', () => { S = clean({}); save(); $('rm').textContent = '기록을 지웠어요.'; });
};
const TT = {home: '', plan: '학습계획', theory: '이론', quiz: '랜덤 퀴즈', mock: '모의고사', notes: '오답노트', cram: '시험 직전 정리', about: '출처와 이용 안내', words: '용어설명'};
function route(first) {
  clearInterval(timer);
  const m = /^#([a-z]+)(?:-(.+))?$/.exec(location.hash) || [], v = Object.hasOwn(V, m[1] || '') ? m[1] : 'home';
  document.querySelectorAll('#nav a').forEach(a => { const on = a.hash === '#' + (v === 'u' ? 'theory' : v); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); if (on) a.parentNode.scrollLeft = a.offsetLeft - 60; });
  document.title = (v === 'u' ? (UN[m[2]]?.t || '이론') + ' | ' : TT[v] ? TT[v] + ' | ' : '') + (v === 'home' ? '빅분기랩, 빅데이터분석기사' : '빅분기랩');
  V[v](m[2]); scrollTo(0, 0); if (first !== true) app.focus({preventScroll: true});
}
addEventListener('hashchange', route); route(true);
}
