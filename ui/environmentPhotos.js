// Optional environmental examples. Source and license identifiers remain with each image.
const PHOTOS=Object.freeze([
  {
    "name": "01_surface_asphalt.jpg",
    "title": [
      "アスファルトの表面",
      "Asphalt surface"
    ],
    "description": [
      "細かな石が舗装の一部になっています。",
      "Small stones form part of the pavement."
    ],
    "alt": [
      "細かな石を含む灰色のアスファルト表面",
      "Close view of grey asphalt with small aggregate stones."
    ],
    "author": "Kurt Kaiser",
    "license": "CC0 1.0",
    "licenseURL": "https://creativecommons.org/publicdomain/zero/1.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Asphalt_road_texture.jpg",
    "width": 800,
    "height": 600
  },
  {
    "name": "02_surface_packed_gravel.jpg",
    "title": [
      "砂利が混じる土道",
      "Dirt and gravel"
    ],
    "description": [
      "締め固められた土に小石が混じる例です。",
      "Small stones can be embedded in compacted soil."
    ],
    "alt": [
      "土の道に細かな砂利が混じり、中央に締め固められたような部分が見える",
      "Dirt path with small stones embedded in the middle."
    ],
    "author": "Mateusz Konieczny",
    "license": "CC0 1.0",
    "licenseURL": "https://creativecommons.org/publicdomain/zero/1.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Gravel_road_with_gravel_beaten_into_dirt.jpg",
    "width": 800,
    "height": 600
  },
  {
    "name": "03_surface_wet_cracks.jpg",
    "title": [
      "雨後のひび割れた舗装",
      "Wet cracked pavement"
    ],
    "description": [
      "水の反射とひび割れが見えます。駐車場の写真です。",
      "Water reflects light and cracks are visible. This example is a parking area."
    ],
    "alt": [
      "青みがかった濡れた舗装面に多数のひび割れと水の反射が見える",
      "Bluish wet pavement with visible cracks and reflections."
    ],
    "author": "W.carter",
    "license": "CC0 1.0",
    "licenseURL": "https://creativecommons.org/publicdomain/zero/1.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Cracked_asphalt_after_rain_at_blue_hour.jpg",
    "width": 800,
    "height": 450
  },
  {
    "name": "04_weather_sun_and_shade.jpg",
    "title": [
      "日差しと木陰が混在する道",
      "Sun and shade"
    ],
    "description": [
      "同じ道の中に、日が当たる場所と木陰があります。",
      "Sunlight and tree shade occur along the same path."
    ],
    "alt": [
      "木々に囲まれた土道に日差しが差し込み、明るい部分と木陰が混在している",
      "Forest path with patches of sunlight and shade."
    ],
    "author": "BVBurton",
    "license": "CC BY-SA 4.0",
    "licenseURL": "https://creativecommons.org/licenses/by-sa/4.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Daylight_through_forest_001.jpg",
    "width": 800,
    "height": 389
  }
]);
const escapeText=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function environmentPhotos(language,kind,{links=false,skipFirst=false}={}){
 const l=language==='en'||language===1?1:0,t=(ja,en)=>l?en:ja,e=escapeText;
 const selected=kind==='surface'?PHOTOS.slice(skipFirst?1:0,3):kind==='weather'?PHOTOS.slice(skipFirst?4:3):[];
 if(!selected.length)return '';
 const ref=(url,title)=>links?`<a href="${e(url)}" target="_blank" rel="noopener noreferrer">${e(title)}</a>`:`${e(title)}: ${e(url)}`;
 return `<details class="environment-photo-examples" data-environment-photos="${e(kind)}"><summary>${t('写真で環境の特徴を見る','See environmental features in photos')}</summary><p>${kind==='surface'?t('見える特徴と、走って感じた足元の特徴を分けて考えましょう。','Notice visible features, then consider how the ground felt during your run.'):t('日差しと木陰の違いに注目しましょう。','Notice the contrast between sunlight and shade.')}</p><div class="environment-photo-list">${selected.map(x=>`<figure><img src="./assets/environment/${e(x.name)}" width="${x.width}" height="${x.height}" loading="lazy" decoding="async" alt="${e(x.alt[l])}"><figcaption><strong>${e(x.title[l])}</strong><p>${e(x.description[l])}</p><small>${e(x.author)} · ${ref(x.licenseURL,x.license)} · ${ref(x.source,'Wikimedia Commons')} · ${t('縮小・JPEG再圧縮','Resized and JPEG-recompressed')}</small></figcaption></figure>`).join('')}</div><p>${kind==='surface'?t('写真は見た目の例です。硬さや摩擦は測定していません。','These are visual examples; hardness and friction were not measured.'):t('撮影時の気温・湿度・風・暑さ指数は不明です。','Temperature, humidity, wind and WBGT at the time of the photo are unknown.')}</p></details>`;
}
