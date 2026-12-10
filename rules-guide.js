(() => {
  'use strict';
  const topics = window.goatRuleTopics;
  const scenarios = window.goatRuleScenarios;
  const guide = document.getElementById('rules-guide');
  const el = id => document.getElementById(id);
  const esc = value => String(value).replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[ch]);

  // The order matches the five-column card sheet. Names on the board are abbreviated at small sizes.
  const cards = new Map([
    [5023,'天空騎士パーシアス','パーシアス'], [5719,'異次元の女戦士','女戦士'],
    [4041,'ブラック・マジシャン','ブラマジ'], [4989,'リビングデッドの呼び声','リビデ'],
    [5655,'魔導戦士 ブレイカー','ブレイカー'], [5005,'破壊輪','破壊輪'],
    [5533,'王家の眠る谷－ネクロバレー','ネクロバレー'], [5387,'伝説の都 アトランティス','アトランティス'],
    [4909,'サイクロン','サイクロン'], [4818,'スケープ・ゴート','スケゴ'],
    [5399,'王宮の弾圧','弾圧'], [4434,'聖なる魔術師','聖なる魔術師'], [5432,'月の書','月の書'],
    [4431,'サンダー・ドラゴン','サンドラ'], [4054,'クリッター','クリッター'],
    [6190,'炎帝テスタロス','炎帝'], [4064,'クリボー','クリボー']
  ].map(([id, name, short], index) => [id, {name, short, index}]));

  const state = { topic: 'replay', path: 0, step: 0 };
  function cardUrl(id) {
    return id === 4041
      ? 'https://www.db.yugioh-card.com/yugiohdb/card_search.action?ope=2&amp;cid=4041&amp;request_locale=ja'
      : './?card=goat-' + id;
  }
  function art(id, down = false) {
    if (down || id === 'draw') return '<span class="card-skin card-reverse" aria-hidden="true"></span>';
    if (id === 'sheep') return '<span class="card-skin token" aria-hidden="true"><span>羊</span></span>';
    const i = cards.get(id).index;
    return '<span class="card-skin card-front" aria-hidden="true" style="background-position:' +
      (i % 5 * 25) + '% ' + (Math.floor(i / 5) * 100 / 3) + '%"></span>';
  }
  function name(id) {
    if (id === 'sheep') return '羊トークン';
    if (id === 'draw') return 'ドローしたカード';
    return cards.get(id).name;
  }
  function fieldCell(slot, board, focus) {
    const zone = slot[1], player = slot[0].toUpperCase();
    let card = board[slot];
    let tag = '';
    if (zone === 'p') return '<div class="cell blank" aria-hidden="true"></div>';
    if (zone === 'g') { tag = '墓地'; card = card?.[card.length - 1]; }
    if (zone === 'f') tag = 'フィールド';
    if (zone === 'd') tag = 'デッキ';
    const deck = zone === 'd';
    const caption = deck && slot === 'ad' && state.topic === 'empty-search' ? '同名０枚' : tag;
    const className = 'cell' + (focus.includes(slot) ? ' marked' : '') + (card ? ' occupied' : '') + (deck ? ' deck-cell' : '');
    if (!card && !deck && !tag) return '<div class="cell empty" aria-hidden="true"></div>';
    const full = card ? name(card.id) : '';
    const short = card ? cards.get(card.id)?.short || full : '';
    const pose = card?.down ? '裏側' + (card.defense ? '守備' : '') : card?.defense ? '守備表示' : '';
    const label = tag || (card?.down ? 'セット' : short);
    const location = tag || (zone === 's' ? '魔法・罠ゾーン' : 'モンスターゾーン');
    const alt = [player,location,full,pose,card?.label].filter(Boolean).join(' ');
    const face = card ? art(card.id,card.down) : deck ? art('draw') : '';
    const isDefending = card?.defense && zone === 'm';
    const inspect = card && cards.has(card.id);
    const element = inspect ? 'button' : 'div';
    const attrs = inspect ? ' type="button" data-inspect="' + card.id + '" data-pose="' + esc(pose) + '" aria-haspopup="dialog"' : ' role="img"';
    return '<' + element + ' class="' + className + '"' + attrs + ' aria-label="' + esc(alt) + '" title="' + esc(alt) +
      '" data-slot="' + slot + '">' + (face ? '<span class="on-mat' + (isDefending ? ' defending' : '') + '">' + face + '</span>' : '') +
      '<span class="slot-label">' + esc(deck ? caption : label) + '</span>' +
      (card?.label && zone === 'm' ? '<span class="stat">' + esc(card.label) + '</span>' : '') + '</'+element+'>';
  }
  function playerBar(player, board) {
    const lp = board['lp'+player] ?? 8000;
    return '<div class="player-bar"><strong><b>'+player+'</b> '+(player==='A'?'ターンプレイヤー':'相手')+
      '</strong><span>LP <b>'+lp.toLocaleString('ja-JP')+'</b></span></div>';
  }
  function pockets(player, board, focus) {
    const list = [];
    for (const [zone, label] of [['h','手札'],['g','墓地'],['x','除外']]) {
      const slot = player + zone;
      const pile = board[slot] || [];
      if (!pile.length && !(state.topic === 'empty-search' && slot === 'ah')) continue;
      const counts = new Map();
      for (const card of pile) counts.set(card.id, (counts.get(card.id) || 0) + 1);
      const names = [...counts].map(([id, n]) => {
        const label = esc(name(id)) + (n > 1 ? ' ×'+n : '');
        return cards.has(id) ? '<button type="button" class="pocket-card" data-inspect="'+id+'" aria-haspopup="dialog">' + art(id) + label + '</button>'
          : '<span class="draw-card">'+art(id)+' '+label+'</span>';
      }).join(' ');
      list.push('<span class="pile' + (focus.includes(slot) ? ' marked' : '') + '" data-slot="' + slot +
        '"><b>' + label + '</b> ' + (names || '０枚') + '</span>');
    }
    return list.length ? '<div class="pockets">'+list.join('')+'</div>' : '';
  }
  function mat(board, focus) {
    const row = slots => '<div class="mat-row">'+slots.map(slot=>fieldCell(slot,board,focus)).join('')+'</div>';
    return '<div class="side side-b">'+playerBar('B', board) + pockets('b',board,focus) +
      row(['bd','bs5','bs4','bs3','bs2','bs1','bp']) + row(['bg','bm5','bm4','bm3','bm2','bm1','bf']) + '</div>' +
      '<div class="side side-a">'+row(['af','am1','am2','am3','am4','am5','ag']) +
      row(['ap','as1','as2','as3','as4','as5','ad']) + pockets('a',board,focus) + playerBar('A',board) + '</div>';
  }
  function locationState() {
    const [topic, path, step] = location.hash.slice(1).split('/');
    if (!Object.hasOwn(scenarios, topic)) return null;
    const paths = scenarios[topic].paths;
    const clamp = (n, max) => Math.max(0, Math.min(max-1, Number.isSafeInteger(Number(n)) ? Number(n)-1 : 0));
    const p = clamp(path, paths.length);
    return {topic, path:p, step:clamp(step,paths[p].steps.length)};
  }
  function navigate(topic, path, step) {
    const hash = '#' + topic + (path || step ? '/' + (path+1) + '/' + (step+1) : '');
    if (location.hash !== hash) history.pushState(null,'',hash);
    show({topic,path,step});
  }
  function show(next) {
    Object.assign(state,next);
    const topic = topics.find(item => item.id === state.topic);
    const lesson = scenarios[topic.id], path = lesson.paths[state.path], step = path.steps[state.step];
    el('topic-select').value = topic.id;
    for (const a of el('topic-links').children) {
      if (a.hash === '#'+topic.id) a.setAttribute('aria-current','page');
      else a.removeAttribute('aria-current');
    }
    el('lesson-phase').textContent = lesson.phase;
    el('lesson-question').textContent = lesson.question;
    el('lesson-setup').textContent = lesson.setup;
    el('lesson-key').textContent = lesson.key;
    const branches = el('lesson-branches');
    branches.hidden = lesson.paths.length < 2;
    if (branches.dataset.topic !== topic.id) {
      branches.innerHTML = lesson.paths.map((p,i)=>'<button type="button" data-path="'+i+'">'+esc(p.title)+'</button>').join('');
      branches.dataset.topic = topic.id;
    }
    for (const btn of branches.children) btn.setAttribute('aria-pressed',String(+btn.dataset.path === state.path));
    el('lesson-board').innerHTML = mat(step.board,step.focus);
    el('step-count').textContent = '手順 ' + (state.step+1) + ' / ' + path.steps.length;
    el('step-title').textContent = step.title;
    el('step-explanation').textContent = step.text;
    const jumps = el('step-jumps');
    if (jumps.dataset.path !== topic.id + '/' + state.path) {
      jumps.innerHTML = path.steps.map((s,i)=>'<button type="button" data-step="'+i+'" aria-label="'+esc('手順'+(i+1)+' '+s.title)+'">'+(i+1)+'</button>').join('');
      jumps.dataset.path = topic.id + '/' + state.path;
    }
    for (const btn of jumps.children) {
      if (+btn.dataset.step === state.step) btn.setAttribute('aria-current','step');
      else btn.removeAttribute('aria-current');
    }
    el('step-prev').disabled = state.step === 0;
    el('step-next').disabled = state.step === path.steps.length-1;
    el('lesson-cards').innerHTML = topic.cards.map(id => '<a href="'+cardUrl(id)+'">'+art(id)+'<span>'+esc(name(id))+
      (id === 4041 ? '<small>公式カードDB ↗</small>' : '')+'</span></a>').join('');
    const chart = lesson.chart || (topic.id === 'replay' ? 'battle' : '');
    el('lesson-sources').innerHTML = '<a href="https://note.com/sabae5280/n/nc04a09231b70#'+lesson.note+
      '">さばえのnoteの該当箇所 ↗</a><a href="https://www.goatformat.com/basics.html#:~:text=Goat%20Format%20Rule%20%23'+lesson.rule+
      '">GoatFormat.com 基本ルール '+lesson.rule+' ↗</a>' +
      (chart ? '<a href="./damage-step.html#'+chart+'">ダメージステップ表の該当欄 →</a>' : '');
  }
  el('topic-links').innerHTML = topics.map(t=>'<a href="#'+t.id+'">'+esc(t.title)+'</a>').join('');
  el('topic-select').innerHTML = topics.map(t=>'<option value="'+t.id+'">'+esc(t.title)+'</option>').join('');
  el('topic-select').addEventListener('change', event => navigate(event.target.value,0,0));
  document.addEventListener('click', event => {
    const anchor = event.target.closest('a[href^="#"]');
    if (!anchor || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const topic = anchor.hash.slice(1);
    if (!Object.hasOwn(scenarios,topic)) return;
    event.preventDefault();
    navigate(topic,0,0);
    if (!el('topic-links').contains(anchor)) el('diagrams').scrollIntoView();
  });
  el('lesson-branches').addEventListener('click', event => {
    const btn = event.target.closest('[data-path]');
    if (!btn) return;
    const p = +btn.dataset.path;
    navigate(state.topic,p,Math.min(state.step,scenarios[state.topic].paths[p].steps.length-1));
  });
  el('step-jumps').addEventListener('click', event => {
    const btn = event.target.closest('[data-step]');
    if (btn) navigate(state.topic,state.path,+btn.dataset.step);
  });
  el('step-next').addEventListener('click',()=>navigate(state.topic,state.path,state.step+1));
  el('step-prev').addEventListener('click',()=>navigate(state.topic,state.path,state.step-1));
  const dialog = el('inspect-card');
  el('lesson-board').addEventListener('click', event => {
    const card = event.target.closest('[data-inspect]');
    if (!card) return;
    const id = Number(card.dataset.inspect);
    el('inspect-name').textContent = name(id);
    const pose = card.dataset.pose;
    el('inspect-pose').textContent = pose ? 'この盤面では' + pose + '表示' : '';
    if (pose === '守備表示') el('inspect-pose').textContent = 'この盤面では表側守備表示';
    el('inspect-art').innerHTML = art(id);
    el('inspect-link').href = cardUrl(id).replaceAll('&amp;','&');
    el('inspect-link').textContent = id === 4041 ? '公式カードデータベースを開く ↗' : 'このカードのゴート裁定を開く →';
    dialog.showModal();
  });
  function restore() {
    const route = locationState();
    show(route || {topic:'replay',path:0,step:0});
    return route;
  }
  window.addEventListener('hashchange',restore);
  guide.hidden = false;
  if (restore()) el('diagrams').scrollIntoView();
})();
