// Supplementary cards without individual headings in GoatFormat.com's A–Z index.
// Keep contemporary commentary, Judge List answers and applications of general
// rules distinguishable in both the source labels and the individual answers.
(() => {
  'use strict';
  const entries = window.goatEntries;
  const byId = new Map(entries.map(card => [card.id, card]));
  const added = [];
  const gf = 'https://www.goatformat.com/';
  const cog = 'https://www.cogonline.net/threads/';
  const pojo = 'https://www.pojo.com/yu-gi-oh/';
  const sources = {
    tp6: ['Pojo', '海外版の旧テキスト紹介', 'TP6-EN001 / TP6-EN002', pojo+'PriceGuide/Season_6-Spoiler.shtml', '2005年'],
    toon: ['Pojo', '当時の海外解説', 'Toon Table of Contents', pojo+'COTD/2005/2005May/26.shtml', '2005-05-26'],
    table: ['City of Geeks', '当時の海外解説', 'TP6-EN002 / DB2-EN121', cog+'toon-table-of-contents-tp6-en002-db2-en121.41241/', '2005-08-20'],
    forum: ['City of Geeks', '海外掲示板・非公式', '《トゥーンのもくじ》の投稿 #5・#8', cog+'activation-valkyrion-and-the-shallow-grave.42457/', '2005-11-06'],
    vortexForum: ['City of Geeks', '海外掲示板・非公式', '《ライトニング・ボルテックス》の投稿 #3', cog+'activation-valkyrion-and-the-shallow-grave.42457/', '2005-11-06'],
    library: ['City of Geeks', '海外解説・ゴート期後', 'Royal Magical Library', cog+'royal-magical-library-mfc-074-sye-023-dr1-en129.41569/', '2005-09-12'],
    abyss: ['City of Geeks', '当時の海外解説', 'Abyss Soldier', cog+'abyss-soldier-cmc-en001.41229/', '2005-08-18'],
    vortex: ['Pojo', '当時の海外解説', 'Lightning Vortex', pojo+'COTD/2005/2005Apr/08.shtml', '2005-04-08'],
    stein: ['Pojo', '当時の海外解説', 'Cyber-Stein', pojo+'COTD/2004/2004Dec/22C.shtml', '2004-12-22'],
    combo: ['GoatFormat.com', 'デッキ解説', 'Cyber-Stein OTK', 'https://beta.goatformat.com/deck-guides/cyber-stein-otk'],
    libraryFTK: ['GoatFormat.com', 'デッキ解説', 'Library FTK', gf+'library-ftk.html'],
  };
  function cite(key) {
    if (sources[key]) {
      const [site, sourceType, sourceHeading, sourceUrl, sourceDate=''] = sources[key];
      return {site,sourceType,sourceHeading,sourceUrl,sourceDate};
    }
    const [part,heading,type,date] = key.split('|');
    const basic = part==='rules';
    const url = gf+(basic?'basics':'rulings'+part)+'.html';
    return {site:'GoatFormat.com',sourceType:type || (basic?'基本ルールの適用':'関連カードのFAQ'),
      sourceHeading:heading,sourceDate:date||'',sourceUrl:url+'#:~:text='+encodeURIComponent(heading)};
  }
  function card(cid,ja,en,reading,section,aliases,meta,rows,review='') {
    const id='goat-'+cid;
    const rulings=rows.map(([refs,question,answer,origin=''],index)=>{
      const keys=Array.isArray(refs)?refs:[refs];
      const src=cite(keys[0]);
      const num=String(index).padStart(3,'0');
      return {id:'g-'+cid+(index?'-q'+num:'-basic'),kind:index?'Q&A':'裁定',
        ...(index?{managementId:'G-'+cid+'-Q'+num}:{}),question,answer,...src,origin,
        sourceRefs:keys,additionalSources:keys.slice(1).map(cite),
        status:origin==='要確認'?'要確認':'下書き',environments:['GOAT'],supportedEnvironments:['GOAT']};
    });
    const entry={id,ja,en,reading,section,cid,dataId:'G-'+cid,aliases, ...meta,
      officialUrl:'https://www.db.yugioh-card.com/yugiohdb/card_search.action?cid='+cid+'&ope=2&request_locale=ja',
      sourcePage:rulings[0].sourceUrl,sourceLabel:rulings[0].site,summary:rulings[0].answer,rulings,
      related:[],groupIds:[],reviewNotes:review?[review]:[],status:review?'要確認':'下書き',
      supplement:'2026-12-10'};
    added.push(entry);
    byId.set(id,entry);
  }
  const spell={type:'spell',spellType:'通常魔法'};
  const trap={type:'trap',trapType:'通常罠'};
  function monster(level,attribute,race,...tags){
    return {type:'monster',cardClass:'effect',level,attribute:attribute+'属性',race:race+'族',monsterTags:['効果モンスター',...tags]};
  }

  card(5474,'トゥーンのもくじ','Toon Table of Contents','トゥーンのもくじ','S–T',
    ['トゥーンの目次','もくじ','目次','Toon Index','TToC'],spell,[
    [['tp6','table'],'','デッキから「トゥーン」カード１枚を手札に加える。2005年の英語版では、英語名に「Toon」を含まない《トゥーン・ドラゴン・エッガー》（Manga Ryu-Ran）もカード名で指定されていた。'],
    [['toon','table'],'《トゥーンのもくじ》で２枚目の《トゥーンのもくじ》を手札に加え、同じターンに発動できますか？','はい。１枚目の処理を終えてから２枚目を発動し、さらに３枚目を手札に加えることもできます。３枚を同じチェーン上で発動する処理ではありません。'],
    [['toon','libraryFTK'],'モンスター以外の《トゥーン・ワールド》も手札に加えられますか？','はい。カード名が条件を満たすため、魔法カードの《トゥーン・ワールド》も選べます。フィールドに《トゥーン・ワールド》が存在している必要もありません。'],
    ['table','英語名に「Toon」が含まれない《トゥーン・ドラゴン・エッガー》は選べますか？','はい。当時の英語版では「Manga Ryu-Ran」が個別に明記されているため、手札に加えられます。'],
    [['toon','library'],'《王立魔法図書館》が表側表示で存在する時、このカードを３枚続けて発動すると魔力カウンターはいくつ増えますか？','最初に０個で、３回とも発動が無効にならず、《王立魔法図書館》の効果も有効なら、１枚ずつ処理するたびに１個、合計３個置きます。手札に加えただけでは増えません。','効果の適用例'],
    [['forum','6|REINFORCEMENT OF THE ARMY','rules|Verifying Hands and Decks'],'デッキにカードは残っていますが、手札に加えられる「トゥーン」カードはありません。発動（空打ち）できますか？','2005年11月の海外掲示板では「発動できる」と回答されています。該当カードがなければ相手にデッキを確認してもらい、シャッフルします。該当カードが残っているのに、あえて加えずに終えることはできません。《増援》と同様とした投稿で、ゴート期の個別公式回答は未確認です。','要確認']
  ],'空打ちの可否はゴート期後の海外掲示板（投稿 #5・#8）に基づく参考情報です。《トゥーンのもくじ》を名指ししたゴート期の公式回答は確認できていません。');

  card(5477,'トゥーン・キャノン・ソルジャー','Toon Cannon Soldier','トゥーン・キャノン・ソルジャー','S–T',
    ['トゥーンキャノン','トゥーンキャノソル','トゥーン・キャノンソルジャー'],monster(4,'闇','機械','トゥーン'),[
    ['tp6','','召喚・反転召喚・特殊召喚したターンは攻撃できない。自分フィールドのモンスター１体をリリースして相手に500ダメージを与える効果は、そのターンにも使える。自分フィールドに《トゥーン・ワールド》があり、相手フィールドにトゥーンモンスターがいなければ直接攻撃できる。《トゥーン・ワールド》がフィールドで破壊された場合、このカードも破壊される。'],
    [['toon','tp6'],'《トゥーン・ワールド》がない状態で召喚し、そのまま自身をリリースできますか？','はい。《トゥーンのもくじ》で手札に加えて召喚し、このカード自身をリリースして500ダメージを与える使い方が当時の海外記事で紹介されています。'],
    [['7|SCAPEGOAT|Netrep Rulings','tp6'],'羊トークンをリリースしてダメージを与えられますか？','はい。《スケープ・ゴート》の羊トークンはアドバンス召喚のためにはリリースできませんが、効果の発動コストには使えます。','共通処理の適用例'],
    [['combo','5|LAST WILL'],'先に《遺言状》を適用し、自分のこのカードを自身の効果でリリースして自分の墓地へ送りました。《デビル・フランケン》を出せますか？','はい。《遺言状》の条件を満たすので、デッキから攻撃力1500以下の《デビル・フランケン》を特殊召喚できます。','デッキでの使用例']
  ]);

  card(5658,'王立魔法図書館','Royal Magical Library','おうりつまほうとしょかん','P–R',
    ['図書館','RML','図書館エクゾ'],monster(4,'光','魔法使い'),[
    [['library','libraryFTK'],'','自分か相手が魔法カードを発動するたびに魔力カウンターを１個置く。上限は３個。自分メインフェイズに３個取り除いて１枚ドローできる。'],
    ['5|NULL AND VOID','魔力カウンターを３個取り除いて発動した効果に《無効》をチェーンできますか？','はい。効果処理で行うのはドローだけなので、《無効》をチェーンできます。魔力カウンターを取り除くのは発動時です。'],
    ['3|GORGON\'S EYE','守備表示のこのカードに魔力カウンターが置かれています。《ゴーゴンの眼》が適用されるとどうなりますか？','置かれていた魔力カウンターは全て取り除かれます。'],
    ['5|MEGA TON MAGICAL CANNON|Netrep Q&A・bishop|2004-01-08','自分フィールドの魔力カウンターが９個です。《メガトン魔導キャノン》自体の発動で増える予定の１個を数えられますか？','いいえ。発動する時点で既に10個必要です。《王立魔法図書館》に置かれる予定の分は数えません。'],
    [['library','toon'],'《トゥーンのもくじ》で次の同名カードを手札に加えると、それだけでもう１個置きますか？','いいえ。１枚目の発動に対して１個です。手札に加えた２枚目も発動すれば、その分をさらに１個置けます。','効果の適用例']
  ]);

  card(4434,'聖なる魔術師','Magician of Faith','セイント・マジシャン','L–O',
    ['セイマジ','聖マジ','せいなるまじゅつし','MoF'],monster(1,'光','魔法使い','リバース効果'),[
    ['2|DISAPPEAR','','リバース効果の発動時に自分の墓地の魔法カード１枚を対象に取る。処理時にそのカードが墓地に存在しなければ、別のカードは選び直さない。'],
    ['2|DISAPPEAR','墓地の《強欲な壺》を選んだ後、相手が《ロスト》をチェーンしてそのカードを除外しました。他の魔法カードを手札に加えられますか？','いいえ。発動時に選んだ《強欲な壺》が墓地を離れたため、何も手札に加えません。'],
    [['5|NECROVALLEY','7|THE END OF ANUBIS'],'《王家の眠る谷－ネクロバレー》または《エンド・オブ・アヌビス》の効果が適用されている場合、回収できますか？','どちらの場合もできません。フィールドで発動する効果ですが、墓地のカードを対象に取るため、この効果は無効になります。'],
    ['2|DARK RULER HA DES','相手の《冥界の魔王 ハ・デス》に裏側守備表示のこのカードが攻撃され、戦闘で破壊された場合はどうなりますか？','ダメージ計算後に処理するリバース効果は無効になり、魔法カードを手札に加えられません。'],
    ['rules|The Shallow Grave','自分が《浅すぎた墓穴》を発動し、相手がこのカードを裏側守備表示で特殊召喚しました。《精神操作》でコントロールを得て、同じターンに反転召喚できますか？','はい。ゴートでは、この例で特殊召喚を行ったのは相手です。自分はコントロールを得たターン中に反転召喚できます。']
  ]);

  card(4844,'強欲な壺','Pot of Greed','ごうよくなつぼ','P–R',['強欲なツボ','強壺','強欲壺','壺','PoG'],spell,[
    [['3|GREED','5|NULL AND VOID'],'','自分はデッキから２枚ドローする。ドロー以外の処理を含まないので、《無効》を直接チェーンできる。'],
    ['rules|Killing Yourself to Live','自分のデッキが残り１枚でも発動できますか？','はい。ゴートでは必要な枚数をドローできない場合も発動できます。効果がそのまま適用され、２枚をドローできなければ自分の敗北になります。','ゴート特有の処理'],
    ['3|GREED','《強欲な壺》にチェーンして相手が《グリード》を発動しました。《強欲な壺》でドローする２枚もダメージの計算に含めますか？','はい。先に《グリード》の適用が始まります。そのまま適用されていれば、エンドフェイズにこの２枚分で1000ダメージを受けます。'],
    ['4|JAR ROBBER','自分の《強欲な壺》に自分で《壺盗み》を発動できますか？','はい。ただし《強欲な壺》の発動に直接チェーンします。間に別の効果が入った後からは発動できません。'],
    ['7|SPIRIT OF THE POT OF GREED','《強欲な壺の精霊》の追加ドローは、いつ発動しますか？','《強欲な壺の精霊》の適用条件を満たしていれば、《強欲な壺》の処理が終わった後に発動します。《強欲な壺》の発動に直接チェーンする効果ではありません。'],
    ['6|PETEN THE DARK CLOWN','このカードにチェーンした《破壊輪》で《闇・道化師のペーテン》が破壊されました。ペーテンの効果を発動できますか？','いいえ。墓地へ送られた後に《強欲な壺》のドローが行われるので、ペーテンの任意効果は発動のタイミングを逃します。']
  ]);

  card(5210,'強欲な瓶','Jar of Greed','ごうよくなかめ','I–K',['強欲なびん','強欲瓶'],trap,[
    [['3|GREED','5|NULL AND VOID'],'','自分はデッキから１枚ドローする。通常のドローと区別し、ドローフェイズに発動してもカードの効果によるドローとして扱う。'],
    ['3|GREED','相手の《グリード》の発動に《強欲な瓶》をチェーンした場合、この１枚分のダメージを受けますか？','いいえ。《強欲な瓶》でドローした時点では、まだ《グリード》が適用されていません。'],
    ['6|PROTECTOR OF THE SANCTUARY','相手の《神殿を守る者》が適用中です。相手のドローフェイズに発動できますか？','はい。自分・相手のどちらのドローフェイズでも発動できます。ドローフェイズ以外では発動できません。'],
    ['3|HEART OF THE UNDERDOG','自分のドローフェイズに通常モンスターをドローしました。《凡骨の意地》の効果を使えますか？','はい。《強欲な瓶》によるドローが最後の処理であれば、通常モンスターを相手に見せて発動できます。'],
    ['3|FREED THE MATCHLESS GENERAL','この効果によるドローを《無敗将軍 フリード》の効果で戦士族を手札に加える処理に変えられますか？','いいえ。置き換えられるのはドローフェイズの通常のドローだけです。']
  ]);

  card(4895,'成金ゴブリン','Upstart Goblin','なりきんゴブリン','U–Z',['成金','Upstart'],spell,[
    ['6|PROTECTOR OF THE SANCTUARY','','自分が１枚ドローし、相手のLPを1000回復する。相手の《神殿を守る者》の効果でドローできなくなった場合、相手のLPも回復しない。'],
    ['6|PROTECTOR OF THE SANCTUARY','相手が《リビングデッドの呼び声》をチェーンし、《神殿を守る者》を特殊召喚しました。相手のLPだけ回復しますか？','いいえ。自分はドローできず、相手のLPも回復しません。'],
    ['5|NULL AND VOID','《強欲な壺》と同様に《無効》をチェーンできますか？','いいえ。《無効》はドローだけを行う効果にチェーンします。《成金ゴブリン》は相手のLPを回復する処理も含みます。','発動条件の適用例']
  ]);

  card(5905,'地砕き','Smashing Ground','じくだき','S–T',['地くだき','じくだき'],spell,[
    [['6|RIRYOKU FIELD','6|POLE POSITION'],'','相手の表側表示モンスターのうち、守備力が最も高いモンスター１体を破壊する。発動時に対象を取らない。'],
    ['6|RIRYOKU FIELD','相手フィールドの表側表示モンスターが１体だけなら、《フォースフィールド》をチェーンできますか？','いいえ。結果として破壊されるモンスターが１体に決まっていても、対象を取る効果にはなりません。'],
    ['6|POLE POSITION','相手の《青眼の白龍》と《ワイト》だけが表側表示で存在し、《ポールポジション》で《青眼の白龍》が魔法の効果を受けません。《ワイト》を破壊しますか？','いいえ。守備力が最も高いのは《青眼の白龍》です。このモンスターが魔法の効果を受けなくても、次に守備力の高いモンスターへ処理を移しません。'],
    [['3|FREED THE MATCHLESS GENERAL','6|RYU SENSHI'],'《無敗将軍 フリード》や《ドラゴン・ウォリアー》自身の効果で無効にできますか？','いいえ。どちらも自身を対象にする魔法に対する効果なので、《地砕き》を無効にはできません。']
  ]);

  card(5932,'D.D.アサイラント','D.D. Assailant','ディー．ディー．アサイラント','D–E',
    ['ＤＤアサイラント','アサイラント','Ｄ・Ｄ・アサイラント','DDA'],monster(4,'地','戦士'),[
    [['rules|D.D. Assailant','1|APPRENTICE MAGICIAN|Judge List・Curtis Schultz|2005-05-01'],'','相手モンスターとの戦闘で破壊されることが決まったダメージ計算後に、フィールドで必ず発動する。戦闘を行ったこのカードと相手モンスターを除外する。'],
    ['1|APPRENTICE MAGICIAN|Judge List・Curtis Schultz|2005-05-01','《スキルドレイン》と《エンド・オブ・アヌビス》のどちらで効果を無効にできますか？','《スキルドレイン》で無効になります。墓地へ送られる前にフィールドで発動し、墓地のカードも対象に取らないため、《エンド・オブ・アヌビス》では無効になりません。'],
    ['5|LONE WOLF','相手の《孤高の格闘家》が適用された《マスターモンク》に、このカードが戦闘で破壊された場合はどうなりますか？','このカードだけが除外されます。《マスターモンク》はこのモンスター効果を受けないため、フィールドに残ります。']
  ]);

  card(5544,'サンダー・ブレイク','Raigeki Break','サンダー・ブレイク','P–R',['サンブレ','サンダーブレイク'],trap,[
    [['6|PETEN THE DARK CLOWN','1|CURSE OF ROYAL|Netrep Rulings'],'','手札１枚を捨てるのは発動コスト。フィールドのカード１枚を対象に取って破壊する。選んだカードによって、チェーンできるカードが異なる。'],
    ['6|PETEN THE DARK CLOWN','コストで《闇・道化師のペーテン》を捨てました。別のペーテンを特殊召喚できますか？','いいえ。コストで墓地へ送られた後に破壊の処理が行われるため、ペーテンの任意効果は発動のタイミングを逃します。'],
    [['1|CURSE OF ROYAL|Netrep Rulings','5|MY BODY AS A SHIELD'],'《王家の呪い》と《我が身を盾に》はどのように使い分けますか？','魔法・罠カード１枚を対象とした場合には《王家の呪い》を、モンスターを破壊する場合には《我が身を盾に》をチェーンできます。'],
    ['5|MAKYURA THE DESTRUCTOR','手札の《処刑人－マキュラ》を捨てる予定なら、その《サンダー・ブレイク》を手札から発動できますか？','いいえ。発動できるかを確認する時点では、まだその《処刑人－マキュラ》が墓地へ送られていません。']
  ]);

  card(5217,'ライトニング・ボルテックス','Lightning Vortex','ライトニング・ボルテックス','L–O',['ライボル','ライボ'],spell,[
    [['vortex','6|PETEN THE DARK CLOWN'],'','手札１枚を捨てて発動し、相手フィールドの表側表示モンスターを全て破壊する。手札を捨てるのは発動コスト。《サンダー・ブレイク》と同様、コストで捨てた《闇・道化師のペーテン》は効果を発動するタイミングを逃す。','関連裁定の適用例'],
    ['vortex','相手の攻撃表示、表側守備表示、裏側守備表示のモンスターが１体ずつ存在します。どれを破壊しますか？','表側の２体を破壊します。攻撃表示か守備表示かは問いません。裏側守備表示の１体はそのまま残ります。','旧テキストの適用例'],
    ['vortexForum','相手フィールドにモンスターがいない場合、手札を捨てるためだけに発動できますか？','いいえ。破壊できる相手モンスターが存在しないため、手札を減らす目的だけでは発動できません。2005年11月の海外掲示板で扱われた事例です。','要確認']
  ],'相手モンスターが存在しない場合の発動については、ゴート期後の非公式回答を参考にしています。');

  card(6101,'暗黒のミミック LV１','Dark Mimic LV1','あんこくのミミック レベル１','D–E',
    ['暗黒のミミックレベル１','ミミック１'],monster(1,'闇','悪魔','リバース効果'),[
    ['2|DARK MIMIC LV3','','リバースした場合に１枚ドローする。自分スタンバイフェイズには、表側表示のこのカードを墓地へ送って手札・デッキから《暗黒のミミック LV３》１体を特殊召喚できる。'],
    ['2|DARK MIMIC LV3','《強奪》でコントロールを得た相手のこのカードを、自分スタンバイフェイズに墓地へ送って効果を発動できますか？','はい。自分の手札・デッキから《暗黒のミミック LV３》を特殊召喚できます。'],
    ['2|DARK MIMIC LV3','《レベルアップ！》でこのカードを墓地へ送って出した《暗黒のミミック LV３》が戦闘で破壊され、墓地へ送られました。２枚ドローできますか？','いいえ。特殊召喚したのは《レベルアップ！》の効果なので、ドローするのは１枚です。'],
    ['2|DARK MIMIC LV3','このカードの効果で出した《暗黒のミミック LV３》が《月読命》で裏側守備表示になった後、戦闘で破壊され墓地へ送られました。何枚ドローしますか？','１枚です。裏側守備表示になった時点で、このカードの効果で特殊召喚されたという情報が失われます。']
  ]);

  card(5927,'アビス・ソルジャー','Abyss Soldier','アビス・ソルジャー','A–C',
    ['アビソル','アビスソルジャー'],monster(4,'水','水'),[
    ['abyss','','自分メインフェイズに１ターンに１度、手札の水属性モンスター１体を墓地へ捨て、フィールドのカード１枚を対象に発動できる。そのカードを持ち主の手札に戻す。'],
    [['2|ELEMENTAL MISTRESS DORIADO','abyss'],'手札の《精霊術師 ドリアード》を水属性モンスターとして捨てられますか？','はい。ゴートでは手札でも水属性として扱うため、このカードの発動コストにできます。'],
    [['abyss','7|SINISTER SERPENT'],'コストで捨てた《キラー・スネーク》を次の自分スタンバイフェイズに手札に戻せますか？','はい。その時点で自分の墓地に存在し、効果が有効なら手札に戻せます。当時の《キラー・スネーク》には、回収後に墓地から除外する処理はありません。','当時のテキストの適用例']
  ]);

  card(4426,'デビル・フランケン','Cyber-Stein','デビル・フランケン','A–C',
    ['デビフラ','デビルフランケン','Cyber Stein'],monster(2,'闇','機械'),[
    ['stein','','5000LPを払って発動する。自分の融合デッキから融合モンスター１体を表側攻撃表示で特殊召喚する。この特殊召喚は融合召喚として扱わない。'],
    ['rules|Killing Yourself to Live','自分のLPがちょうど5000の場合、この効果を発動できますか？','いいえ。ゴートでは発動コストを払った後にLPが１以上残る必要があります。5000LPを払うには、発動時に5001LP以上必要です。','ゴート特有の処理'],
    [['8|XYZ FUSION MONSTERS','stein'],'《XYZ－ドラゴン・キャノン》を特殊召喚できますか？','いいえ。このモンスターは自身に記された手順でしか特殊召喚できません。','召喚条件の適用例'],
    [['stein','5|MEGAMORPH'],'特殊召喚した《マスター・オブ・OZ》に《巨大化》を装備しました。自分のLPが相手より少ない場合の攻撃力はいくつですか？','他の効果が適用されていなければ、元々の攻撃力4200の倍の8400になります。','当時の使用例'],
    [['5|LAST WILL','combo'],'《トゥーン・キャノン・ソルジャー》を自身の効果でリリースしてから《遺言状》を発動すれば、このカードを特殊召喚できますか？','そのリリースを利用することはできません。ゴートでは先に《遺言状》の効果を適用しておく必要があります。適用後に自分フィールドのモンスターが自分の墓地へ送られれば、デッキからこのカードを特殊召喚できます。','ゴート特有の処理']
  ]);

  card(4837,'融合','Polymerization','ゆうごう','P–R',['Poly'],spell,[
    [['2|DISTURBANCE STRATEGY','4|KING OF THE SWAMP'],'','効果処理時に自分の手札・フィールドから融合素材を墓地へ送り、融合デッキから融合モンスター１体を融合召喚する。素材を墓地へ送るのは発動コストではない。'],
    ['2|DISTURBANCE STRATEGY','手札のモンスターを素材にする予定でしたが、相手が《攪乱作戦》をチェーンしました。引き直した結果、融合素材をそろえられない場合はどうなりますか？','融合召喚は行いません。素材の一部だけを墓地へ送ることもありません。'],
    ['4|KING OF THE SWAMP','手札の《沼地の魔神王》を融合素材として墓地へ送りました。さらに《融合》を手札に加えられますか？','いいえ。融合素材として墓地へ送ることは、《沼地の魔神王》自身の効果を発動するために手札から捨てることにはなりません。'],
    ['5|NON-SPELLCASTING AREA','《絶対魔法禁止区域》の適用中、自分フィールドの表側表示の通常モンスターを融合素材にできますか？','いいえ。表側表示で魔法の効果を受けないため、《融合》の効果で融合素材にできません。'],
    ['5|OJAMA TRIO|Netrep Q&A・Curtis Schultz|2004-01-13','相手が《おジャマトリオ》をチェーンし、自分のモンスターゾーンが全て埋まりました。自分フィールドの融合素材を墓地へ送れば空きができます。融合召喚できますか？','はい。素材を墓地へ送った時点で融合モンスターを出す場所が空くため、融合召喚できます。']
  ]);

  const toon=byId.get('GG-toonmonsters');
  const soldier=byId.get('goat-5477');
  if (toon && !toon.members.includes(soldier.id)) {
    toon.members.push(soldier.id);
    toon.memberNames.push(soldier.ja);
    soldier.groupIds.push(toon.id);
  }

  const normalize=name=>name.normalize('NFKC').replace(/\s+/g,'');
  const byName=new Map([...byId.values()].map(c=>[normalize(c.ja),c]));
  for (const entry of added) {
    for (const row of entry.rulings) {
      for (const match of (row.question+row.answer).matchAll(/《([^《》]+)》/g)) {
        const target=byName.get(normalize(match[1]));
        if (!target || target===entry) continue;
        if (!entry.related.includes(target.id)) entry.related.push(target.id);
        if (!target.related.includes(entry.id)) target.related.push(entry.id);
      }
    }
    let position=0;
    for (let i=0;i<entries.length;i++) {
      const other=entries[i];
      if (other.section!==entry.section || other.type==='group') continue;
      position=i;
      if (other.en.localeCompare(entry.en,'en',{sensitivity:'base'})>0) break;
      position++;
    }
    entries.splice(position,0,entry);
  }
  window.goatSupplementIds=added.map(c=>c.id);
})();
