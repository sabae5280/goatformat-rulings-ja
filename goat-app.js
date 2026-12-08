(() => {
  'use strict';
  const main = document.querySelector('#main');
  const toast = document.querySelector('#toast');
  const entries = window.goatEntries;
  const sections = ['A–C','D–E','F–H','I–K','L–O','P–R','S–T','U–Z'];
  const types = {all:'すべて',monster:'モンスター',spell:'魔法',trap:'罠',group:'共通裁定'};
  const size = 24;
  const format = n => n.toLocaleString('ja-JP');
  const norm = s => String(s || '').normalize('NFKC').toLowerCase()
    .replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96))
    .replace(/[\s・’'“”"「」《》‐‑‒–—―ー_.-]/gu,'');
  const esc = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
  const byId = new Map(entries.map(c=>[c.id,c]));
  const byName = new Map(entries.map(c=>[norm(c.ja),c]));
  const groups = entries.filter(c=>c.type==='group');
  const qaCount = c => c.rulings.filter(r=>r.kind==='Q&A').length;
  const totalQA = entries.reduce((n,c)=>n+qaCount(c),0);
  const filters = {any:'全項目',qa:'Q&Aあり',review:'要確認'};
  const initial = () => ({query:'',section:'',type:'all',filter:'any',page:1});
  let state=initial(), toastTimer;
  if (!sections.every(s=>entries.some(c=>c.type!=='group' && c.section===s)) || !groups.length) {
    main.innerHTML='<p role="alert">裁定データを読み込めませんでした。ページを再読み込みしてください。</p>';
    return;
  }
  const searchIndex = entries.map(c=>({
    c, names:[c.ja,c.en,c.reading,...c.aliases,c.id,c.dataId].filter(Boolean).map(norm),
    body:[c.summary,...(c.memberNames||[]),...c.rulings.flatMap(q=>[q.question,q.answer,q.managementId])].filter(Boolean).map(norm).join(' '),
    count:qaCount(c)
  }));
  const currentCard = () => byId.get(new URLSearchParams(location.search).get('card'));
  const link = (c,label=c.ja,cls='') => '<a class="'+cls+'" href="?card='+encodeURIComponent(c.id)+'" data-open="'+esc(c.id)+'">'+esc(label)+'</a>';
  const external = (url,label) => '<a href="'+esc(url)+'" target="_blank" rel="noreferrer">'+esc(label)+' ↗</a>';
  function rich(text,card) {
    return String(text).split(/(《[^《》]+》)/g).map(part=>{
      const ref=part.startsWith('《') && byName.get(norm(part));
      return ref && ref!==card ? link(ref,part,'inline-link') : esc(part);
    }).join('');
  }
  function tag(c) {
    return '<span class="section-tag tag-'+c.type+'">'+esc(c.trapType||c.spellType||types[c.type])+'</span>';
  }
  function review(c) {
    return c.status==='要確認' ? '<span class="review">要確認</span>' : '';
  }
      function showToast(message) {
      toast.textContent = message;
      toast.classList.add("visible");
      clearTimeout(toastTimer);
      toastTimer = setTimeout(function() { toast.classList.remove("visible"); }, 2100);
    }

    async function copyText(value) {
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(value);
        } else {
          const input = document.createElement("textarea");
          input.value = value;
          input.setAttribute("readonly", "");
          input.style.position = "fixed";
          input.style.opacity = "0";
          document.body.appendChild(input);
          input.select();
          const copied = document.execCommand("copy");
          input.remove();
          if (!copied) throw new Error("copy unavailable");
        }
        showToast("共有リンクをコピーしました");
      } catch (error) {
        showToast("共有リンクをコピーできませんでした");
      }
    }


  function share(card,anchor='') {
    if(location.protocol==='file:') {
      showToast('共有リンクはサイト上でご利用ください');
      return;
    }
    const url=new URL('?card='+encodeURIComponent(card.id), location.href);
    url.hash=anchor;
    copyText(url.href);
  }
  function match() {
    const tokens=state.query.trim().split(/\s+/u).map(norm).filter(Boolean);
    const whole=norm(state.query);
    const hits=[];
    for (const row of searchIndex) {
      const {c,names,body,count}=row;
      if (state.section && c.section!==state.section) continue;
      if (state.type!=='all' && c.type!==state.type) continue;
      if (state.filter==='qa' && !count || state.filter==='review' && c.status!=='要確認') continue;
      const inName=t=>names.some(n=>n.includes(t));
      if(!tokens.every(t=>inName(t)||body.includes(t))) continue;
      const score=!whole?0:names.includes(whole)?4:names.some(n=>n.startsWith(whole))?3:tokens.every(inName)?2:1;
      hits.push({c,count,score});
    }
    return hits.sort((a,b)=>b.score-a.score);
  }
  function renderResults() {
    const matches=match();
    const pages=Math.max(1,Math.ceil(matches.length/size));
    state.page=Math.min(pages,Math.max(1,state.page));
    const start=(state.page-1)*size;
    const slice=matches.slice(start,start+size);
    const groupCount=matches.filter(x=>x.c.type==='group').length;
    document.querySelector('#result-count').textContent='カード '+format(matches.length-groupCount)+'枚 · 共通 '+groupCount+'件';
    document.querySelector('#results').innerHTML=slice.map(({c,count})=>
      '<a class="result-card" href="?card='+encodeURIComponent(c.id)+'" data-open="'+esc(c.id)+'">'+
      '<div class="result-topline">'+tag(c)+'<span class="entry-count">'+review(c)+
      (count?'Q&A '+count+'件':'基本情報')+'<span class="open-mark" aria-hidden="true">›</span></span></div>'+
      '<h3>'+esc(c.ja)+'</h3><p class="english-name" lang="en">'+esc(c.en)+'</p>'+
      '<p class="result-excerpt">'+esc(c.summary)+'</p></a>'
    ).join('')||'<div class="empty-state">該当する項目がありません。検索語を短くするか、絞り込みを解除してください。</div>';
    document.querySelector('.pagination').innerHTML=pages===1?'':
      '<button class="action-button" data-step="-1" '+(state.page===1?'disabled':'')+'>← 前へ</button>'+
      '<span>'+state.page+' / '+pages+'</span>'+
      '<button class="action-button" data-step="1" '+(state.page===pages?'disabled':'')+'>次へ →</button>';
  }
  function renderOverview() {
    document.title='ゴートフォーマット裁定 | 日本語版';
    const options=(pairs,value)=>pairs.map(([v,l])=>'<option value="'+v+'" '+(value===v?'selected':'')+'>'+l+'</option>').join('');
    main.innerHTML=`
      <section class="hero">
        <p class="eyebrow">April 2005 · Goat Format</p>
        <h1>ゴートフォーマット<span>裁定検索</span></h1>
        <label class="search-wrap">
          <svg class="search-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8" stroke="currentColor" stroke-width="1.7"/><path d="m16 16 4.3 4.3" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>
          <input id="search" type="search" autocomplete="off" placeholder="カード名・読み・英語名・裁定内容" aria-label="裁定検索" value="${esc(state.query)}">
        </label>
        <div class="hero-stats"><span>カード <b class="stat-number">${format(entries.length-groups.length)}</b>枚</span>
        <span>共通裁定 <b class="stat-number">${groups.length}</b>件</span>
        <span>Q&A <b class="stat-number">${totalQA}</b>件</span></div>
      </section>
      <section class="catalog" aria-labelledby="catalog-title">
        <div class="tools">
          <div class="filter-row" role="group" aria-label="種類">${Object.entries(types).map(([key,label])=>
            '<button class="filter-button" data-type="'+key+'" aria-pressed="'+(key===state.type)+'">'+label+'</button>').join('')}</div>
          <div class="options">
            <select aria-label="英語名の区分" id="section">${options([['','英語名 A–Z'],...sections.map(s=>[s,s])],state.section)}</select>
            <select aria-label="掲載内容" id="filter">${options(Object.entries(filters),state.filter)}</select>
            <button class="reset" data-reset>リセット</button>
          </div>
        </div>
        <div class="section-heading" tabindex="-1"><h2 id="catalog-title">裁定一覧</h2><span class="result-count" id="result-count" role="status"></span></div>
        <div class="results" id="results"></div>
        <nav class="pagination" aria-label="検索結果のページ"></nav>
        <aside class="source-note">収録の有無は大会での使用可否を示すものではありません。裁定はゴートフォーマットの資料を基にした未監修の要約です。<br>
          ${external('https://www.goatformat.com/indivrulings.html','個別裁定一覧')} · ${external('https://www.goatformat.com/rules.html','ルール方針')}</aside>
      </section>`;
    renderResults();
  }
  function renderRuling(card,r) {
    const qa=r.kind==='Q&A';
    const head=qa?'Q&A':r.kind;
    return `<article class="ruling-item" id="${esc(r.id)}">
      <div class="ruling-item-top"><span class="kind-tag${qa?' qa':''}">${esc(head)}</span>
        <button class="copy-ruling" data-share-ruling="${esc(r.id)}">この裁定を共有 ↗</button></div>
      ${r.question?'<div class="question-block"><span class="question-label">質問</span><p class="question-text">'+rich(r.question,card)+'</p></div>':''}
      ${qa?'<span class="answer-label">回答</span>':''}
      <p class="answer-text">${rich(r.answer,card)}</p>
      <div class="ruling-source"><span class="source-type">${esc(r.sourceType)}</span>
        ${r.origin?'<span>'+esc(r.origin)+'</span>':''}
        ${r.sourceDate?'<span class="source-date">'+esc(r.sourceDate)+'</span>':''}
        ${external(r.sourceUrl,'原文ページ')}
        ${r.managementId?'<span>'+esc(r.managementId)+'</span>':''}</div></article>`;
  }
  function related(title,items) {
    if (!items.length) return '';
    return '<section><div class="rulings-heading"><h2>'+title+'</h2></div><div class="links">'+items.join('')+'</div></section>';
  }
  function renderDetail(card) {
    document.title=card.ja+' | ゴートフォーマット裁定';
    const basics=card.rulings.filter(r=>r.kind!=='Q&A');
    const qa=card.rulings.filter(r=>r.kind==='Q&A');
    const relatedLinks=ids=>ids.map(id=>link(byId.get(id)));
    const members=(card.memberNames||[]).map(n=>{
      const item=byName.get(norm(n));
      return item && card.members.includes(item.id)?link(item):'<span>'+esc(n)+'</span>';
    });
    const info=[card.attribute,card.race,card.level?'星'+card.level:'',...(card.monsterTags||[])].filter(Boolean).join(' ・ ');
    const historyNote=card.historicalNote;
    main.innerHTML=`<div class="detail-shell">
      <button class="back-button" data-back>← 一覧へ戻る</button>
      <section class="detail-hero">
        <p class="eyebrow">Goat Format · ${esc(card.section)}</p>
        <h1 tabindex="-1">${esc(card.ja)}</h1>
        <p class="detail-english" lang="en">${esc(card.en)}</p>
        <div class="detail-meta">${tag(card)}${info?'<span class="entry-count">'+esc(info)+'</span>':''}
          ${card.officialUrl?external(card.officialUrl,'公式日本語名'):''}</div>
      </section>
      ${card.reviewNotes.length?'<aside class="historical-note review-notice"><h2>要確認</h2><p>'+rich(card.reviewNotes.join('\n'),card)+'</p></aside>':''}
      ${related('該当する共通裁定',relatedLinks(card.groupIds))}
      <section><div class="rulings-heading"><h2>基本情報</h2></div>
      ${basics.every(r=>r.answer!==card.summary)?'<div class="summary-box"><p>'+rich(card.summary,card)+'</p></div>':''}
      <div class="ruling-list">${basics.map(r=>renderRuling(card,r)).join('')}</div></section>
      ${qa.length?'<section><div class="rulings-heading"><h2>Q&A</h2><span>'+qa.length+'件</span></div><div class="ruling-list">'+qa.map(r=>renderRuling(card,r)).join('')+'</div></section>':''}
      ${historyNote?'<aside class="historical-note"><h2>現行OCGとの比較</h2><p>'+esc(historyNote.text)+'</p>'+external(historyNote.url,'公式カードデータベース')+'</aside>':''}
      ${related('対象カード',members)}
      ${related('関連カード',relatedLinks(card.related.filter(id=>id!==card.id && !card.members?.includes(id))))}
      <div class="detail-sources"><span>裁定の収録元</span>${external(card.sourcePage,'GoatFormat.com')}<span>${esc(card.dataId)}</span></div>
      <div class="detail-actions"><button class="action-button" data-share-card>ページを共有 ↗</button></div>
    </div>`;
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({block:'center'});
  }
  function render() {
    const c=currentCard();
    if(c) renderDetail(c);
    else renderOverview();
  }
  function update() {state.page=1;renderResults();}
  main.addEventListener('input',e=>{
    if(e.target.id==='search') {state.query=e.target.value;update();}
  });
  main.addEventListener('change',e=>{
    if(['section','filter'].includes(e.target.id)) {state[e.target.id]=e.target.value;update();}
  });
  function remember(){
    history.replaceState({catalog:state,scroll:window.scrollY},'');
  }
  function move(url,scroll=0) {
    remember();
    history.pushState({catalog:state,scroll},'',url);
    render();
    window.scrollTo(0,scroll);
  }
  main.addEventListener('click',e=>{
    const b=e.target.closest('button,a');
    if(!b || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const d=b.dataset;
    if(d.open){
      e.preventDefault();
      if(!currentCard()) state.listY=window.scrollY;
      move(b.href);
      main.querySelector('h1').focus({preventScroll:true});
    } else if('back' in d){
      const url=new URL(location.href);
      url.search='';url.hash='';
      move(url,state.listY||0);
    } else if(d.type) {
      state.type=d.type;
      main.querySelectorAll('[data-type]').forEach(el=>el.setAttribute('aria-pressed',String(el===b)));
      update();
    } else if('reset' in d) {
      state=initial(); renderOverview();main.querySelector('#search').focus({preventScroll:true});
    } else if(d.step) {
      state.page+=Number(d.step); renderResults();
      const h=main.querySelector('.section-heading');
      h.focus({preventScroll:true});h.scrollIntoView();
    } else if('shareCard' in d || d.shareRuling) share(currentCard(),d.shareRuling);
  });
  history.scrollRestoration='manual';
  window.addEventListener('popstate',e=>{
    state=e.state?.catalog||initial();
    render();
    if(!location.hash) window.scrollTo(0,e.state?.scroll||0);
  });
  document.querySelector('[data-home]').addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey) return;
    e.preventDefault();remember();
    const url=new URL(location.href);url.search='';url.hash='';
    state=initial();history.pushState({catalog:state},'',url);renderOverview();window.scrollTo(0,0);
  });
  render();
})();
