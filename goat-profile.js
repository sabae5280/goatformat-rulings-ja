(() => {
  'use strict';
  const parts = new Map();
  function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text != null) node.textContent = text;
    if (className) node.className = className;
    return node;
  }
  function source(url, label) {
    const a = element('a', label);
    a.href = url;
    a.target = '_blank';
    a.rel = 'noreferrer';
    return a;
  }
  function chips(labels) {
    const row = element('div', null, 'profile-tags');
    for (const label of labels) row.append(element('span', label));
    return row;
  }
  function property(list, label, value) {
    const pair = element('div');
    pair.append(element('dt', label), element('dd', value));
    list.append(pair);
  }
  function show(card, row, host) {
    const stats = element('dl', null, 'profile-stats');
    if (card.type === 'monster') {
      property(stats, '属性', card.attribute);
      property(stats, '種族', card.race);
      property(stats, 'レベル', card.level);
      property(stats, '攻撃力', row.atk);
      property(stats, '守備力', row.def);
    } else {
      const kind = card.spellType || card.trapType;
      property(stats, '種類', kind);
      property(stats, 'カード発動時のスペルスピード', kind === 'カウンター罠' ? 3 :
        card.type === 'trap' || kind === '速攻魔法' ? 2 : 1);
    }
    const title = element('h3', '日本語テキスト');
    title.append(element('small', row.edition));
    const text = element('p', row.text, 'profile-text');
    const sources = element('div', null, 'profile-sources');
    if (row.printing) {
      const [date, code, pack, url] = row.printing;
      sources.append(source(url, ['国内収録版',date,code || pack].join(' ｜ ')));
    }
    sources.append(source(card.officialUrl, '現行の公式カードDB'));
    const supplement = element('details', null, 'profile-effects');
    supplement.append(element('summary', '補足・効果タグ'));
    if (row.effects) {
      for (const [name, labels] of row.effects) {
        const item = element('div', null, 'profile-effect');
        item.append(element('strong', name), chips(labels));
        supplement.append(item);
      }
    } else {
      supplement.append(element('h4', '本文の処理・条件'), chips(row.actions));
    }
    const note = element('div', null, 'profile-effect');
    note.append(element('h4', 'ゴートでの補足'));
    if (row.priority) {
      note.append(element('p', '自分メインフェイズに召喚に成功し、先に発動する誘発効果がない場合、相手が《激流葬》を発動する前に起動効果を発動できます。国内の初代マスタールールでも同じ扱いで、2011年3月19日に変更されました。'));
      note.append(source('https://jinseimukeikaku.blog44.fc2.com/blog-entry-537.html','国内のルール変更告知の当時記録（2011年2月）'));
    } else if (row.periodNote) {
      const [body, url, label] = row.periodNote;
      note.append(element('p', body), source(url, label));
    } else {
      const matched = row.rulingTags && card.rulings.find(r => r.id === row.rulingTags[0]);
      note.append(element('p', matched ? matched.answer : card.summary));
      if (matched) note.append(chips(row.rulingTags[1]));
    }
    const heading = row.domesticRecord && card.rulings[0]?.sourceHeading;
    const goatSource = heading ? card.sourcePage + '#:~:text=' + encodeURIComponent(heading) : card.sourcePage;
    note.append(source(goatSource, card.sourceLabel || '収録裁定の出典'));
    if (row.priority) note.append(source('https://www.goatformat.com/basics.html','ゴートの優先権'));
    supplement.append(note);
    if (row.domesticRecord) {
      const history = element('div', null, 'profile-effect');
      const links = element('div', null, 'profile-sources');
      for (const [label, url] of row.domesticRecord.sources) links.append(source(url, label));
      history.append(element('h4', '当時の国内資料との照合'), element('p', row.domesticRecord.note), links);
      supplement.append(history);
    }
    const refs = element('div', null, 'profile-sources');
    refs.append(source(row.wiki, '遊戯王カードWikiでカードを参照'));
    const guide = element('a', '国内ルール資料と裁定の読み方');
    guide.href = './rules.html#card-text';
    refs.append(guide);
    supplement.append(refs);
    host.replaceChildren(stats, title, text, sources, supplement);
    if (row.edition.startsWith('現行')) {
      title.after(element('p','対戦時の処理はこのページのゴート裁定を参照してください。','profile-caption'));
    }
  }
  async function mount(card, host) {
    const key = card.section.replace('–', '').toLowerCase();
    try {
      if (!parts.has(key)) {
        const request = fetch('./profiles/' + key + '.json?v=' + (key === 'ac' ? '2' : '1')).then(response => {
          if (!response.ok) throw new Error('Profile unavailable');
          return response.json();
        }).catch(error => { parts.delete(key); throw error; });
        parts.set(key, request);
      }
      const row = (await parts.get(key))[card.cid];
      if (host.isConnected) show(card, row, host);
    } catch {
      if (!host.isConnected) return;
      const retry = element('button', '再読み込み');
      retry.type = 'button';
      retry.onclick = () => mount(card, host);
      host.replaceChildren(element('p', 'カード情報を読み込めませんでした。'), retry, source(card.officialUrl,'公式カードDB'));
    }
  }
  window.goatProfile = { mount };
})();
