/* Genç Burgaz: etkinlik yorumları, beğeni ve emoji tepkileri */

const EMOJI = { alkis: ['👏', 'Alkış'], ates: ['🔥', 'Ateş'], kutla: ['🎉', 'Kutlama'], gulme: ['😂', 'Gülme'], fikir: ['💡', 'İyi fikir'], roket: ['🚀', 'Roket'] };
const nezaman = (t) => { const s = Math.max(0, (Date.now() - t) / 1000); return s < 45 ? 'şimdi' : s < 3600 ? `${Math.max(1, Math.round(s / 60))} dk` : s < 86400 ? `${Math.round(s / 3600)} sa` : s < 6048e2 ? `${Math.round(s / 86400)} gün` : gunAy(isoYaz(new Date(t))); };


const yorumListesi = (yer_) => sosyal.yorumlar().filter((y) => y.yer === yer_ && (!y.durum || y.uye === sosyal.ben() || uyelik.yonetici)).sort((a, b) => (b.onem.length > 0) - (a.onem.length > 0) || ilgiNo(yorumIlgi(b)) - ilgiNo(yorumIlgi(a)) || b.t - a.t);
function yorumSatir(y) {
  const u = sosyal.uye(y.uye), b = sosyal.ben(), benim = y.uye === b, bg = y.begeni.includes(b), say = {};
  for (const e of Object.values(y.tepki)) say[e] = (say[e] || 0) + 1;
  const bekliyor = y.durum === 'bekliyor', acik = ui.tepki === y.id, ilgi_ = yorumIlgi(y);
  return `<li class="yorum ${y.onem.length ? 'onemli' : ''} ${bekliyor ? 'bekler' : ''}" data-y="${y.id}">${avatar(y.uye, 42)}<div class="y-ic">
    <div class="y-ust"><b>${esc(uyeAd(y.uye))}</b>${ornekEt({ ornek: String(y.uye).startsWith('ornek_') })}${u?.yonetici ? `<span class="unvan">${esc(u.unvan || 'Ekip')}</span>` : ''}<span class="ince">${nezaman(y.t)}${bekliyor ? ', ekip onayında' : ''}</span></div>
    <p>${esc(y.metin)}</p>${y.onem.length || ilgiNo(ilgi_) ? `<div class="isaretler">${muhur(`yorum_${y.id}`)}${ilgiCip(ilgi_)}</div>` : ''}
    <div class="y-alt"><button class="y-like" data-is="yorum-begen" data-id="${y.id}" aria-pressed="${bg}" aria-label="Beğen, ${y.begeni.length} beğeni">${ikon('kalp', 19, 2.2)}<span>${y.begeni.length || 'Beğen'}</span></button>
      ${Object.entries(say).filter(([e]) => EMOJI[e]).map(([e, n]) => `<button class="y-emo" data-is="yorum-tepki" data-id="${y.id}" data-no="${e}" aria-pressed="${y.tepki[b] === e}" aria-label="${EMOJI[e][1]}, ${n} kişi">${EMOJI[e][0]}<span>${n}</span></button>`).join('')}
      <button class="y-ekle" data-is="yorum-emoji" data-id="${y.id}" aria-expanded="${acik}" aria-label="Emoji ekle"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="13" r="8"/><path d="M8 15.500c1.700 1.800 4.300 1.800 6 0M8.500 11v.01M13.500 11v.01M20 2v6M17 5h6"/></svg></button>
      ${uyelik.yonetici ? onemDugme(`yorum_${y.id}`) : ''}
      ${benim ? `<button class="y-kucuk" data-is="yorum-sil" data-id="${y.id}">${ui.sil === y.id ? 'Emin misin? Sil' : 'Sil'}</button>` : uyelik.yonetici ? '' : `<button class="y-kucuk" data-is="yorum-sikayet" data-id="${y.id}">Bildir</button>`}</div>
    ${acik ? `<div class="y-secim" role="group" aria-label="Emoji seç">${Object.entries(EMOJI).map(([k, [e, ad]]) => `<button data-is="yorum-tepki" data-id="${y.id}" data-no="${k}" aria-pressed="${y.tepki[b] === k}" aria-label="${ad}">${e}</button>`).join('')}</div>` : ''}${benim && !bekliyor && ilgiKalan(ilgi_) ? `<span class="ince">${ilgiKalan(ilgi_)}</span>` : ''}</div></li>`;
}
const YORUM_ILK = 20;
const yorumIc = (yer_) => { const l = yorumListesi(yer_), n = ui.yorumCok ? l.length : YORUM_ILK; return `${l.length ? `<ul class="yorumlar">${l.slice(0, n).map(yorumSatir).join('')}</ul>` : '<p class="ince" style="margin-top:14px">İlk yorumu sen yaz.</p>'}${l.length > n ? `<button class="dugme ikinci" data-is="yorum-cok">${l.length - n} yorumu daha göster</button>` : ''}`; };
function yorumBolumu(yer_) {
  if (!uyelik.var) return `<section>${baslik('Yorumlar')}<div class="bos">Yorumları üyeler okur ve yazar.<button class="duz" data-is="ac" data-id="uyeol">Üye ol</button></div></section>`;
  const t = ui.yTaslak?.[yer_] || '';
  return `<section>${baslik('Yorumlar')}${uyelik.engelli ? '<p class="ince">Hesabın yorum yazmaya kapatıldı. Bir yanlışlık varsa ekiple konuş.</p>' : `<form class="y-yaz" data-yorum="${yer_}" novalidate>${avatar(sosyal.ben(), 42)}<div><label class="gizli" for="y-metin">Yorumun</label><textarea id="y-metin" maxlength="300" rows="2" placeholder="Ne düşünüyorsun?">${esc(t)}</textarea>${uyelik.kucuk ? '<small class="ince">Yorumun ekip onayından sonra görünür.</small>' : ''}</div><button class="yuvarlak y-gonder" aria-label="Yorumu gönder">${ikon('ileri', 24, 2.6)}</button></form>`}
    <div id="yorumlar" data-yer="${yer_}">${yorumIc(yer_)}</div></section>`;
}
/* Yorum yazarken başkasının yorumu düşünce yazdığın kaybolmaz; yalnızca liste yenilenir */
const yorumTazele = () => { const k = $('#yorumlar'); if (!k) return; const y = yorumIc(k.dataset.yer); if (k._son !== y) { k.innerHTML = y; k._son = y; } };

document.addEventListener('input', (o) => { if (o.target.id === 'y-metin') (ui.yTaslak ||= {})[o.target.form.dataset.yorum] = o.target.value; });
document.addEventListener('keydown', (o) => { if (o.target.id === 'y-metin' && o.key === 'Enter' && (o.ctrlKey || o.metaKey)) o.target.form.requestSubmit(); });
document.addEventListener('submit', async (o) => {
  const f = o.target.closest?.('[data-yorum]'); if (!f) return; o.preventDefault();
  const g = $('#y-metin'), m = g.value.trim(), d = $('.y-gonder', f); if (m.length < 2 || d.disabled) return g.focus();
  /* Yorum hemen listeye düşer; sunucu geri çevirirse yazı kutuya geri konur */
  const yer_ = f.dataset.yorum, is = sosyal.yorumYaz(yer_, m);
  if (ui.yTaslak) delete ui.yTaslak[yer_]; g.value = ''; g.blur(); ciz(true);
  const r = await is;
  if (r) return bildir(r === 'bekliyor' ? 'Yorumun ekip onayında' : 'Yorumun yayında');
  if (!(ui.yTaslak ||= {})[yer_]) ui.yTaslak[yer_] = m; ciz(true);
});
Object.assign(EYLEM, {
  'yorum-begen': (id) => { if (uyelik.yonetici) return EYLEM.onem(`yorum_${id}`); sosyal.begen(id); yorumTazele(); },
  'yorum-emoji': (id) => { ui.tepki = ui.tepki === id ? null : id; yorumTazele(); $(`[data-y="${id}"] .y-secim button`)?.focus(); },
  'yorum-tepki': (id, d) => { ui.tepki = null; sosyal.tepkiVer(id, d.dataset.no); yorumTazele(); },
  'yorum-cok': () => { ui.yorumCok = true; yorumTazele(); },
  'yorum-sil': (id) => { if (!eminMi(id)) return; sosyal.yorumSil(id); ciz(true); bildir('Yorumun silindi'); },
  'yorum-sikayet': (id) => { sosyal.sikayetEt(id); bildir('Teşekkürler, ekip bakacak'); },
  onem: (id) => { sosyal.onemVer(id); if (GB.panel) ciz(true); else { yorumTazele(); if (!$('#yorumlar')) ciz(true); } }
});
