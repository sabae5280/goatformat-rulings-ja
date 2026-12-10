(() => {
  'use strict';
  const art = window.goatArt;
  const main = document.querySelector('#main');
  const toast = document.querySelector('#toast');
  const entries = window.goatVisibleEntries;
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

  const initial = () => ({query:'',section:'',type:'all',filter:'any',attribute:'',race:'',level:'',page:1});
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
      if (fields.some(k=>state[k] && String(c[k])!==state[k])) continue;
      const inName=t=>names.some(n=>n.includes(t));
      if(!tokens.every(t=>inName(t)||body.includes(t))) continue;
      const score=!whole?0:names.includes(whole)?4:names.some(n=>n.startsWith(whole))?3:tokens.every(inName)?2:1;
      hits.push({c,count,score});
    }
    return hits.sort((a,b)=>b.score-a.score);
  }
  const recent=["goat-5655","goat-5650","goat-5381","goat-4913","goat-5823","goat-5880","goat-5505","goat-5719","goat-6217","goat-6284","goat-5350","goat-5822","goat-4985","goat-5888","goat-5515","goat-5517","goat-5513","goat-5786","goat-6385","goat-4948","goat-5837","goat-5605","goat-5560","goat-5016","goat-5247","goat-6044","goat-6042","goat-4885","goat-5124","goat-5496","goat-5595","goat-5433","goat-5399","goat-6085","goat-4966","goat-5530","goat-4608","goat-6027","goat-4737","goat-5622","goat-5817","goat-6236","goat-6073","goat-5649","goat-6206","goat-5334","goat-5410","goat-6314","goat-4580","goat-4880","goat-5965","goat-5990","goat-5212"];
  function related(title,items) {
    if (!items.length) return '';
    return '<section><div class="rulings-heading"><h2>'+title+'</h2></div><div class="links">'+items.join('')+'</div></section>';
  }
  function renderDetail(card) {
    document.title=card.ja+' | ゴートフォーマット裁定';
    const damage = new URLSearchParams(location.search).get('damage');
    const chartSections = ['battle','start','before','calculation','damage','after','end','battle-end','reference'];
    const chartThumb = window.goatBattleThumb?.(card.id) || '';
    const chartReturn = chartSections.includes(damage)
      ? '<a class="damage-entry" href="./damage-step.html#'+damage+'">← ダメージステップ表の該当欄へ戻る</a>'
      : '';
    const basics=card.rulings.filter(r=>r.kind!=='Q&A');
    const qa=card.rulings.filter(r=>r.kind==='Q&A');
    const relatedLinks=ids=>ids.filter(id=>byId.has(id)).map(id=>link(byId.get(id)));
    const lessonLinks = (window.goatRuleTopics || []).filter(topic => topic.cards.some(cid => card.id === 'goat-' + cid))
      .map(topic => '<a href="./rules.html#' + topic.id + '">' + esc(topic.title) + '</a>');
    const members=(card.memberNames||[]).map(n=>{
      const item=byName.get(norm(n));
      return item && card.members.includes(item.id)?link(item):'<span>'+esc(n)+'</span>';
    });
    const info=[card.attribute,card.race,card.level?'星'+card.level:'',...(card.monsterTags||[])].filter(Boolean).join(' ・ ');
    const historyNote=card.historicalNote;
    detail.innerHTML=`<div class="detail-shell">
      ${chartReturn}
      <button class="back-button" data-back>← 一覧へ戻る</button>
      <section class="detail-hero">
        ${card.type==='group'?'':art.has(card)?'<button class="goat-art detail-art" data-zoom aria-label="'+esc(card.ja)+'のカード画像を拡大"></button>':chartThumb?'<div class="battle-detail-thumb" role="img" aria-label="'+esc(card.ja)+'のイラスト" style="'+esc(chartThumb)+'"></div>':'<div class="card-blank '+card.type+'">画像<br>準備中</div>'}<div>
        <p class="eyebrow">Goat Format · ${esc(card.section)}</p>
        <h1 tabindex="-1">${esc(card.ja)}</h1>
        <p class="detail-english" lang="en">${esc(card.en)}</p>
        <div class="detail-meta">${tag(card)}${info?'<span class="entry-count">'+esc(info)+'</span>':''}
          ${card.officialUrl?external(card.officialUrl,'公式日本語名'):''}</div>
      </div></section>
      ${card.reviewNotes.length?'<aside class="historical-note review-notice"><h2>要確認</h2><p>'+rich(card.reviewNotes.join('\n'),card)+'</p></aside>':''}
      ${card.type!=='group'?'<section class="goat-profile" aria-label="カード情報"><p>カード情報を読み込み中…</p></section>':''}
      ${related('このカードを使う盤面図解',lessonLinks)}
      ${related('該当する共通裁定',relatedLinks(card.groupIds))}
      <section><div class="rulings-heading"><h2>基本情報</h2></div>
      ${basics.every(r=>r.answer!==card.summary)?'<div class="summary-box"><p>'+rich(card.summary,card)+'</p></div>':''}
      <div class="ruling-list">${basics.map(r=>renderRuling(card,r)).join('')}</div></section>
      ${qa.length?'<section><div class="rulings-heading"><h2>Q&A</h2><span>'+qa.length+'件</span></div><div class="ruling-list">'+qa.map(r=>renderRuling(card,r)).join('')+'</div></section>':''}
      ${historyNote?'<aside class="historical-note"><h2>現行OCGとの比較</h2><p>'+esc(historyNote.text)+'</p>'+external(historyNote.url,'公式カードデータベース')+'</aside>':''}
      ${related('対象カード',members)}
      ${related('関連カード',relatedLinks(card.related.filter(id=>id!==card.id && !card.members?.includes(id))))}
      <div class="detail-sources"><span>裁定の収録元</span>${external(card.sourcePage,card.sourceLabel||'GoatFormat.com')}<span>${esc(card.dataId)}</span></div>
      <div class="detail-actions"><button class="action-button" data-share-card>ページを共有 ↗</button></div>
    </div>`;
    const profile = detail.querySelector('.goat-profile');
    if (profile) window.goatProfile.mount(card, profile);
    const picture = detail.querySelector('[data-zoom]');
    if (picture) art.attach(picture,card,false,()=>{
      picture.outerHTML='<div class="card-blank '+card.type+'">画像<br>準備中</div>';
    });
    if (location.hash) revealAnchor();
  }
  const $=selector=>document.querySelector(selector);
  const overview=$('#overview'), detail=$('#detail'), menu=$('#siteMenu'), input=$('#search');
  const fields=['attribute','race','level'];
  const available=['section','filter',...fields];
  const savedKey='goat-ja:ruling-favorites:1';
  const readSaved=()=>{
    try {
      const stored=JSON.parse(localStorage.getItem(savedKey)||'[]');
      return Array.isArray(stored) ? stored.filter(pair=>Array.isArray(pair) && pair.length===2) : [];
    } catch {return []}
  };
  let favorites=readSaved();
  let nudge, pressed;
  const saved=(id,key)=>favorites.some(([c,r])=>c===id && r===key);
  function renderSaved(){
    const ids=[...new Set(favorites.map(f=>f[0]).filter(id=>byId.has(id)))];
    $('#saved').innerHTML=ids.map(id=>{
      const card=byId.get(id);
      const list=card.rulings.filter(r=>saved(id,r.id));
      const target=r=>'<a href="?card='+encodeURIComponent(id)+'#'+esc(r.id)+'" data-open="'+esc(id)+'">'+esc(r.question||r.answer)+'</a>';
      return '<details><summary>'+(art.has(card)?'<span class="goat-art thumb" data-picture="'+esc(id)+'"></span>':'')+esc(card.ja)+'（'+list.length+'件）</summary>'+list.map(target).join('')+'</details>';
    }).join('')||'<p>まだお気に入りはありません。</p>';
  }
  function star(id,key){
    const on=saved(id,key);
    return '<button class="star" data-star="'+esc(key)+'" aria-pressed="'+on+'" aria-label="お気に入り'+(on?'から削除':'に追加')+'">'+(on?'★':'☆')+'</button>';
  }
  function toggleSaved(b){
    const id=currentCard().id, key=b.dataset.star;
    const exists=saved(id,key);
    const updated=exists?favorites.filter(([c,r])=>c!==id||r!==key):[[id,key],...favorites];
    if(new Set(updated.map(([c])=>c).filter(id=>byId.has(id))).size>25) return showToast('お気に入りは25枚までです');
    try {localStorage.setItem(savedKey,JSON.stringify(updated))}
    catch {return showToast('この端末には保存できませんでした')}
    favorites=updated;
    const parent=b.parentElement;
    b.outerHTML=star(id,key);
    parent.querySelector('.star').focus({preventScroll:true});
    showToast(exists?'お気に入りから削除しました':'お気に入りに保存しました');
  }
  function renderRuling(card,r){
    const qa=r.kind==='Q&A';
    const top='<div class="ruling-item-top">'+star(card.id,r.id)+'<button class="copy-ruling" data-share-ruling="'+esc(r.id)+'">この裁定を共有 ↗</button></div>';
    const answer='<div class="answer">'+(qa?'<span class="badge a">A</span>':'')+'<p class="answer-text">'+rich(r.answer,card)+'</p></div>';
    const labels=items=>items.filter(Boolean).map(t=>'<span>'+esc(t)+'</span>').join('');
    const sources=[r,...(r.additionalSources||[])].map((src,i)=>{
      const label=src.site ? src.site+' ｜ '+src.sourceHeading : '原文ページ';
      return '<div class="ruling-source">'+labels([src.sourceType,i?'':r.origin,src.sourceDate])+
        external(src.sourceUrl,label)+labels([i?'':r.managementId])+'</div>';
    }).join('');
    const label='<span class="badge kind-tag qa">Q</span>';
    const question=qa?'<summary>'+label+'<span class="question-text">'+(card.supplement?review(r):'')+rich(r.question,card)+'</span></summary>':'';
    const tag=qa?'details':'article';
    return '<'+tag+' class="ruling-item '+(qa?'qa-item':'basic')+'" id="'+esc(r.id)+'">'+question+answer+top+sources+'</'+tag+'>';
  }
  function revealAnchor(){
    const target=document.getElementById(location.hash.slice(1));
    if(!target||!detail.contains(target))return;
    if(target.matches('details'))target.open=true;
    target.scrollIntoView({block:'center'});
  }
  function controls(){
    $('.filter-row').innerHTML=Object.entries(types).map(([key,label])=>
      '<button class="filter-button" data-type="'+key+'">'+label+'</button>').join('');
    for(const k of ['section',...fields]){
      const options=k==='section'?sections:[...new Set(entries.map(c=>c[k]).filter(Boolean))].sort((a,b)=>k==='level'?a-b:a.localeCompare(b,'ja'));
      const select=$('#'+k);
      select.add(new Option(k==='section'?'A–Z':'すべて',''));
      for(const v of options)select.add(new Option(k==='level'?'星'+v:v,v));
    }
    $('.stats').innerHTML='<span>登録カード <b>'+format(entries.length-groups.length)+'</b>枚</span><button data-list="group">共通裁定 <b>'+groups.length+'</b>件</button><button data-list="qa">Q&amp;A <b>'+totalQA+'</b>件</button>';
    $('#springRecent').innerHTML=window.goatSpringIds.filter(id=>byId.has(id)).map(id=>link(byId.get(id))).join('');
    $('#supplementRecent').innerHTML=(window.goatSupplementIds||[]).filter(id=>byId.has(id)).map(id=>link(byId.get(id))).join('');
    $('#recent').innerHTML=recent.filter(id=>byId.has(id)).map(id=>link(byId.get(id))).join('');
    $('#notice p').textContent=$('#noticeText').textContent=$('.notice-track').textContent;
  }
  function advanced(on){
    $('#advancedPanel').hidden=!on;
    $('#advancedToggle').setAttribute('aria-expanded',String(on));
  }
  function help(on){
    $('#searchHelpBody').hidden=!on;
    $('#searchHelp').setAttribute('aria-expanded',String(on));
  }
  function sync(){
    input.value=state.query;
    $('#clearButton').hidden=!input.value;
    for(const key of available) $('#'+key).value=state[key];
    main.querySelectorAll('[data-type]').forEach(b=>b.setAttribute('aria-pressed',String(state.type===b.dataset.type)));
    const conditions=['type','section',...fields].filter(k=>k==='type'?state.type!=='all':state[k]);
    $('#conditions').innerHTML=conditions.map(k=>'<button data-remove="'+k+'">'+esc(k==='type'?types[state.type]:k==='level'?'星'+state[k]:state[k])+' ×</button>').join('');
  }
  function renderRow({c,count,score}){
    const words=state.query.trim().split(/\s+/).map(norm).filter(Boolean);
    const snippet=words.length && score===1 && c.rulings.find(q=>q.kind==='Q&A' && words.some(w=>norm(q.question+q.answer).includes(w)));
    const open='<a class="result-card" href="?card='+encodeURIComponent(c.id)+'" data-open="'+esc(c.id)+'">';
    return '<article class="result-row">'+open+(art.has(c)?'<span class="goat-art thumb" data-picture="'+esc(c.id)+'"></span>':'')+tag(c)+'<div><h3>'+esc(c.ja)+'</h3><small lang="en">'+esc(c.en)+'</small></div>'+
      '<span class="meta">'+review(c)+(count?'Q&A '+count+'件':'')+'</span><span class="arrow">›</span></a>'+
      (snippet?'<a class="snippet" data-open="'+esc(c.id)+'" href="?card='+encodeURIComponent(c.id)+'#'+esc(snippet.id)+'"><span class="badge">Q</span> '+esc(snippet.question)+'<small>回答　'+esc(snippet.answer)+'</small><b>このQ&Aを開く →</b></a>':'')+'</article>';
  }
  function renderResults(){
    const matches=match(), pages=Math.max(1,Math.ceil(matches.length/size));
    state.page=Math.min(pages,Math.max(1,state.page));
    const start=(state.page-1)*size;
    const slice=matches.slice(start,start+size);
    const groupCount=matches.filter(x=>x.c.type==='group').length;
    const unfiltered=!state.query.trim() && !state.section && state.type==='all' && state.filter==='any' && !fields.some(k=>state[k]);
    $('#catalog-title').textContent=state.query.trim()?'「'+state.query.trim()+'」の検索結果':unfiltered?'登録カード一覧':'絞り込み結果';
    $('#result-count').textContent=(matches.length!==groupCount?'カード '+format(matches.length-groupCount)+'枚':'')+(groupCount?' 共通 '+groupCount+'件':'')+(!matches.length?'0件':'');
    let previous;
    $('#results').innerHTML=slice.map(row=>{
      const type=row.score>=2?'カード名に該当':'裁定内容に該当';
      const heading=state.query.trim() && previous!==type?'<h3 class="group-title">'+type+'</h3>':'';
      previous=type;
      return heading+renderRow(row);
    }).join('')||'<p>該当する項目がありません。検索語を短くするか、絞り込みを解除してください。</p><button data-reset-all>検索条件をすべて解除</button>';
    for (const el of $('#results').querySelectorAll('[data-picture]')) {
      art.attach(el,byId.get(el.dataset.picture),false,()=>el.remove());
    }
    $('.pagination').innerHTML=pages===1?'':
      '<button data-step="-1" '+(state.page===1?'disabled':'')+'>← 前へ</button>'+
      '<span>'+state.page+' / '+pages+'</span>'+
      '<button data-step="1" '+(state.page===pages?'disabled':'')+'>次へ →</button>';
    window.syncCardMuseum(unfiltered);
  }
  function render(){
    const card=currentCard();
    overview.hidden=!!card;detail.hidden=!card;
    document.body.classList.toggle('is-detail',!!card);
    if(card){
      window.syncCardMuseum(false);
      renderDetail(card);
    }else{
      document.title='ゴートフォーマット裁定 | 日本語版';
      detail.replaceChildren();sync();renderResults();
    }
  }
  function jump(){
    const h=$('.card-museum:not([hidden]) .museum-head')||$('.result-heading');
    h.tabIndex=-1;h.focus({preventScroll:true});h.scrollIntoView({block:'start'});
  }
  function resetFeedback(){
    clearTimeout(nudge);clearTimeout(pressed);
    $('#submitSearch').removeAttribute('data-feedback');
  }
  function submit(){
    resetFeedback();help(false);
    state.query=input.value.trim();state.page=1;
    advanced(false);sync();renderResults();
    $('#submitSearch').dataset.feedback='sent';
    pressed=setTimeout(resetFeedback,900);
    jump();
  }
  function remember(){
    history.replaceState({catalog:state,scroll:window.scrollY,museum:window.museumPosition()},'');
  }
  function move(url,scroll=0){
    remember();
    history.pushState({catalog:state,scroll,museum:window.museumPosition()},'',url);
    render();
    if(!location.hash)window.scrollTo(0,scroll);
  }
  function openCard(url){
    if(!currentCard())state.listY=window.scrollY;
    resetFeedback();help(false);
    move(url);
    detail.querySelector('h1').focus({preventScroll:true});
  }
  window.openGoatCard=id=>openCard('?card='+encodeURIComponent(id));
  function catalog(mode){
    remember();resetFeedback();advanced(false);help(false);
    state=initial();
    if(mode==='group')state.type='group';
    if(mode==='qa')state.filter='qa';
    window.restoreMuseum(mode==='all');
    history.pushState({catalog:state,museum:window.museumPosition()},'',location.pathname);
    render();
    if(mode)jump();else window.scrollTo(0,0);
  }
  $('#cardSearchForm').addEventListener('submit',e=>{e.preventDefault();submit()});
  input.addEventListener('input',()=>{
    resetFeedback();$('#clearButton').hidden=!input.value;
    if(input.value.trim())nudge=setTimeout(()=>$('#submitSearch').dataset.feedback='ready',2600);
    else {state.query='';state.page=1;renderResults()}
  });
  $('#clearButton').onclick=()=>{input.value='';input.dispatchEvent(new Event('input'));input.focus()};
  $('#searchHelp').onclick=()=>help($('#searchHelpBody').hidden);
  $('#searchExample').onclick=()=>{input.value='ブレイカー　破壊輪';submit()};
  $('#advancedToggle').onclick=()=>advanced($('#advancedPanel').hidden);
  $('#showResults').onclick=submit;
  for(const k of available)$('#'+k).onchange=e=>{
    state[k]=e.target.value;state.page=1;state.query=input.value;sync();renderResults();
  };
  document.addEventListener('click',e=>{
    if(!e.target.closest('.search-help-wrap'))help(false);
    const b=e.target.closest('button,a');
    if(!b||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    const d=b.dataset;
    if(d.open){
      e.preventDefault();
      if(menu.open)menu.close();
      openCard(b.href);
    }else if('back' in d){
      move(location.pathname,state.listY||0);
    }else if('home' in d){
      e.preventDefault();catalog();
    }else if(d.list){
      if(menu.open)menu.close();
      catalog(d.list);
    }else if(d.type || d.remove || 'reset' in d || 'resetAll' in d){
      state.query=input.value;
      if(d.type)state.type=d.type;
      else if(d.remove)state[d.remove]=initial()[d.remove];
      else state={...initial(),query:'resetAll' in d?'':input.value};
      state.page=1;sync();renderResults();
    }else if(d.step){
      state.page+=Number(d.step);renderResults();jump();
    }else if('zoom' in d){
      const zoom=$('#cardZoom');
      art.attach(zoom.querySelector('.goat-art'),currentCard(),true,()=>{zoom.close();showToast('画像を読み込めませんでした')});
      zoom.showModal();
    }else if(d.star)toggleSaved(b);
    else if('shareCard' in d || d.shareRuling)share(currentCard(),d.shareRuling);
  });
  $('#cardZoom').onclick=e=>{if(!e.target.closest('button'))$('#cardZoom').close()};
  $('#cardZoom').onclose=()=>$('#cardZoom .goat-art').replaceChildren();
  $('#menuButton').onclick=()=>{favorites=readSaved();renderSaved();
    for(const el of $('#saved').querySelectorAll('[data-picture]'))art.attach(el,byId.get(el.dataset.picture),false,()=>el.remove());
    menu.showModal();$('.site-menu__drawer').scrollTop=0};
  $('#menuClose').onclick=()=>menu.close();
  menu.addEventListener('click',e=>{if(e.target===menu)menu.close()});
  $('#noticeOpen').onclick=()=>$('#notice').showModal();
  $('#shareButton').onclick=async()=>{
    menu.close();
    const url=new URL('./',location.href).href;
    if(navigator.share){
      try {await navigator.share({title:'ゴートフォーマット裁定',url});return}
      catch(e){if(e.name==='AbortError')return}
    }
    copyText(url);
  };
  document.addEventListener('keydown',e=>{if(e.key==='Escape')help(false)});
  $('#backToTop').onclick=()=>window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  history.scrollRestoration='manual';
  window.addEventListener('popstate',e=>{
    if(menu.open)menu.close();
    if($('#cardZoom').open)$('#cardZoom').close();
    state=e.state?.catalog||initial();
    if(e.state?.museum)window.restoreMuseum(e.state.museum.list,e.state.museum.index);
    render();
    if(!location.hash)window.scrollTo(0,e.state?.scroll||0);
  });
  window.addEventListener('pageshow',e=>{if(e.persisted&&menu.open)menu.close()});
  const topVisibility=()=>{$('#backToTop').hidden=window.scrollY<180};
  window.addEventListener('scroll',topVisibility,{passive:true});
  controls();
  document.documentElement.classList.add('archive-ready');
  render();
})();

