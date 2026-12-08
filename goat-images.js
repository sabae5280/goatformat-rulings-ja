// Shared art only. The GOAT card data and rulings stay independent.
// Keyed by GOAT entry ID after matching the official card ID. Each file uses
// the main archive's original [top, right, bottom, left] inset in pixels.
window.goatArt = (() => {
  const base = 'https://sabae5280.github.io/yugioh-1103rulings-pwa/';
  const images = {
    "goat-4054": ["./k-34.png", [7, 9, 6, 8]],
    "goat-4064": ["./kuriboh-1103.jpg", [6, 5, 6, 6]],
    "goat-4592": ["https://assets.st-note.com/img/1790517824-fzVgc4QEkORy9SX8uoIKWH35.png", [4, 5, 4, 5]],
    "goat-4597": ["./images/additional-20261009/14-1.png", [5, 6, 11, 7], "./preview-card-525abcf2c3.webp", [4, 5, 8, 5]],
    "goat-4663": ["./megamorph-1103.png", [4, 5, 4, 5]],
    "goat-4737": ["./relinquished-1103.jpg", [4, 10, 11, 8]],
    "goat-4817": ["./s-55.png", [6, 11, 8, 5]],
    "goat-4818": ["./s-47.png", [7, 7, 3, 5]],
    "goat-4821": ["https://assets.st-note.com/img/1790517824-6qhHn1Lb9rVxQXRP0ClpKYuc.png", [5, 11, 6, 2]],
    "goat-4861": ["./k-07.png", [6, 12, 12, 3]],
    "goat-4866": ["./royal-decree.webp", [0, 6, 2, 0]],
    "goat-4956": ["./ceasefire-1103.jpg", [12, 11, 6, 7]],
    "goat-4962": ["./magical-hats-1103.jpg", [15, 13, 11, 10]],
    "goat-4963": ["./images/m-row/m-17.png", [6, 4, 5, 6]],
    "goat-4965": ["./shallow-grave.png", [6, 7, 6, 5]],
    "goat-4968": ["./k-28.png", null],
    "goat-4969": ["./k-03.png", [0, 3, 4, 0]],
    "goat-4988": ["./s-04.png", [5, 6, 4, 4]],
    "goat-4989": ["./images/r-row/r-06.png", [0, 2, 0, 0]],
    "goat-4993": ["./mirror-wall-1103.jpg", [5, 13, 15, 6]],
    "goat-5016": ["./king-tiger-wanghu-1103.jpg", [2, 8, 6, 2]],
    "goat-5031": ["./injection-fairy-lily-1103.jpg", [6, 7, 9, 6]],
    "goat-5034": ["./cipher-scouter-1103.jpg", [2, 8, 0, 0]],
    "goat-5099": ["./soul-exchange-1103.jpg", [6, 8, 8, 8]],
    "goat-5114": ["./torrential-tribute-1103.jpg", [7, 9, 8, 6]],
    "goat-5129": ["./limiter-removal-1103.jpg", [6, 8, 10, 7]],
    "goat-5131": ["./ha-20261022-card-14.png", null],
    "goat-5133": ["./magic-drain-1103.jpg", [6, 9, 10, 7]],
    "goat-5162": ["./k-25.png", [0, 2, 2, 0]],
    "goat-5212": ["./united-we-stand-1103.jpg", [6, 7, 5, 5]],
    "goat-5247": ["./images/additional-20261007-05/01.png", [4, 5, 4, 5], "./preview-card-e3a8c377b6.webp", [3, 4, 4, 4]],
    "goat-5248": ["./images/additional-20261009/04-1.png", [12, 11, 10, 12], "./preview-card-7b4ad3d431.webp", [9, 8, 8, 9]],
    "goat-5249": ["./summoner-of-illusions-1103.jpg", [7, 12, 9, 2]],
    "goat-5284": ["./amazoness-swords-woman-1103.jpg", [6, 9, 11, 8]],
    "goat-5338": ["./fiend-skull-dragon-1103.jpg", [4, 5, 4, 5]],
    "goat-5343": ["./a-wingbeat-of-giant-dragon-1103.jpg", [0, 6, 2, 3]],
    "goat-5352": ["./images/h-row/h-02.png", [0, 5, 3, 0]],
    "goat-5373": ["./maharaghi-1103.jpg", [0, 6, 0, 0]],
    "goat-5380": ["./hino-kagu-tsuchi-1103.jpg", [7, 11, 13, 10]],
    "goat-5386": ["./maya-20261022-card-10.png", [4, 5, 4, 5]],
    "goat-5392": ["./convulsion-of-nature-1103.jpg", [2, 5, 5, 0]],
    "goat-5399": ["./royal-oppression.webp", [2, 6, 0, 0]],
    "goat-5400": ["./images/n-row/n-06.png", [4, 5, 9, 5]],
    "goat-5430": ["./book-of-life-1103.jpg", [7, 13, 13, 5]],
    "goat-5432": ["https://assets.st-note.com/img/1790517825-pm7l5JPGdcFHkVq6CfUQ8Kw2.png", [2, 5, 0, 0]],
    "goat-5441": ["./royal-curse.webp", null],
    "goat-5442": ["https://assets.st-note.com/img/1790517827-3plRAqiB5k9SLam01vTQnjND.png", [4, 5, 4, 5]],
    "goat-5446": ["https://assets.st-note.com/img/1790517827-xw5VSeHNFl7GrTcQikzE2s63.png", [9, 9, 13, 9]],
    "goat-5484": ["./images/n-row/n-12.png", [7, 7, 2, 4]],
    "goat-5496": ["./lava-golem-1103.jpg", [8, 9, 7, 7]],
    "goat-5498": ["./machine-duplication-1103.jpg", [7, 10, 7, 6]],
    "goat-5505": ["./enemy-controller-1103.jpg", [8, 9, 9, 8]],
    "goat-5509": ["./images/h-row/h-03.png", [9, 10, 5, 7]],
    "goat-5517": ["./gravekeepers-assailant-1103.jpg", [5, 8, 11, 8]],
    "goat-5526": ["https://assets.st-note.com/img/1790518538-k5q08wBrQSvi7eYg4fynjcWh.png", [5, 7, 3, 3]],
    "goat-5530": ["./reasoning-1103.jpg", [7, 7, 2, 3]],
    "goat-5533": ["./necrovalley.webp", [0, 6, 4, 2]],
    "goat-5560": ["./interdimensional-matter-transporter-1103.jpg", [4, 8, 2, 0]],
    "goat-5605": ["./k-01.png", [12, 7, 10, 11]],
    "goat-5622": ["./k-38.png", [8, 9, 4, 6]],
    "goat-5650": ["./apprentice-magician-1103.jpg", [10, 10, 3, 7]],
    "goat-5655": ["./images/m-row/m-18.png", [6, 6, 6, 5]],
    "goat-5669": ["./big-bang-shot-1103.jpg", [6, 8, 6, 5]],
    "goat-5675": ["./images/w-row/w-01.png", [7, 8, 3, 4], "./preview-card-8e16fd4e0a.webp", [5, 6, 2, 3]],
    "goat-5682": ["./remove-brainwashing-1103.jpg", [3, 8, 5, 2]],
    "goat-5700": ["./berserk-dragon-304-019.jpg", [3, 6, 8, 6]],
    "goat-5719": ["./dd-warrior-lady.png", [6, 11, 8, 6]],
    "goat-5722": ["./a-deal-with-dark-ruler-304-030.jpg", [3, 10, 4, 0]],
    "goat-5740": ["./s-35.png", [7, 8, 3, 3]],
    "goat-5764": ["./k-44.png", [5, 8, 8, 5]],
    "goat-5789": ["./archfiends-oath-1103.jpg", [5, 10, 12, 7]],
    "goat-5796": ["https://assets.st-note.com/img/1790517827-zYvNbRCDrZjM38k9EPsf2dU5.png", [2, 8, 7, 6]],
    "goat-5822": ["./dd-scout-plane-1103.jpg", [0, 0, 0, 2]],
    "goat-5833": ["./k-02.png", [6, 9, 7, 6]],
    "goat-5835": ["./images/additional-20261009-2/09.png", [8, 8, 4, 6]],
    "goat-5856": ["https://assets.st-note.com/img/1790517827-m04U1KnF7P8WSOY6tjbkgMBV.png", [4, 10, 3, 2]],
    "goat-5883": ["./sacred-crane-1103.jpg", [2, 8, 0, 0]],
    "goat-5953": ["./s-59.png", [0, 7, 3, 0], "./preview-card-a8fd260e34.webp", [0, 5, 3, 0]],
    "goat-5961": ["./legendary-jujitsu-master-1103.jpg", [12, 10, 16, 14]],
    "goat-6042": ["./night-assailant-1103.jpg", [6, 8, 12, 9]],
    "goat-6044": ["./king-of-the-swamp-1103.jpg", [6, 6, 4, 4]],
    "goat-6054": ["./images/r-row/r-12.png", [6, 6, 3, 4]],
    "goat-6078": ["./return-from-different-dimension.png", [0, 7, 0, 0]],
    "goat-6114": ["./mobius-the-frost-monarch.jpg", [6, 8, 5, 6]],
    "goat-6147": ["./images/m-row/m-01.png", [2, 7, 4, 2]],
    "goat-6190": ["./thestalos-the-firestorm-monarch.jpg", [6, 8, 5, 5]],
    "goat-6200": ["./fusilier-dragon-1103.jpg", [3, 6, 6, 5]],
    "goat-6213": ["./monster-reincarnation-1103.jpg", [6, 8, 5, 6]],
    "goat-6217": ["https://assets.st-note.com/img/1790517825-N16GWjegHzKFyVdJYStwBhv7.png", [5, 11, 9, 3]],
    "goat-6279": ["./ha-20261022-card-36.png", [5, 7, 5, 5]],
    "goat-6284": ["./images/r-row/r-45.png", [3, 6, 6, 5], "./preview-card-5234753fcf.webp", [2, 5, 5, 4]],
    "goat-6332": ["./dd-survivor-1103.jpg", [4, 6, 4, 5]],
    "goat-6393": ["./elemental-hero-bubbleman.webp", [5, 8, 6, 6]],
    "goat-6420": ["./s-14.png", [0, 0, 3, 0]],
    "goat-6432": ["./miracle-fusion-1103.jpg", [8, 10, 7, 7]],
    "ultimate-offering": ["https://assets.st-note.com/img/1790517827-4vXHM6g1cC9m2hqt0Rro5sL7.png", [5, 7, 5, 5]]
  };
  function attach(host,card,full,onError) {
    const [original,edges,preview,previewEdges]=images[card.id];
    const img=new Image();
    img.decoding='async';
    img.alt=full ? card.ja : '';
    if(host.classList.contains('thumb'))img.loading='lazy';
    
    let small=!full && !!preview;
    img.onerror=()=>{
      if(small){small=false;img.src=new URL(original,base).href;return}
      if(img.parentNode===host)onError();
    };
    img.onload=()=>{
      if(img.parentNode!==host)return;
      const [t,r,b,l]=(small?previewEdges:edges)||[0,0,0,0];
      const w=img.naturalWidth,h=img.naturalHeight;
      if(w<=l+r || h<=t+b)return;
      const x=100*l/w,y=100*t/h,sx=w/(w-l-r),sy=h/(h-t-b);
      img.style.setProperty('--card-inset',y+'% '+100*r/w+'% '+100*b/h+'% '+x+'%');
      img.style.setProperty('--card-fit','scale('+sx+','+sy+') translate(-'+x+'%,-'+y+'%)');
      img.classList.add('trim-card');
      const tile=host.closest('.museum-piece');
      if(tile){
        tile.classList.add('has-picture');
        tile.style.setProperty('--museum-art','url('+JSON.stringify(img.src)+')');
        const height=3.3*sy;
        tile.style.setProperty('--mirror-size',100*sx+'% '+100*height+'%');
        tile.style.setProperty('--mirror-position',(l+r?100*l/(l+r):50)+'% '+100*(1-b/h*height/(height-1))+'%');
      }
    };
    host.replaceChildren(img);
    img.src=new URL(small?preview:original,base).href;
  }
  return {has:card=>Object.hasOwn(images,card.id),attach};
})();
