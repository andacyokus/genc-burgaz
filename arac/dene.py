"""Kullanım: depo kökünde `python3 -m http.server 8123`, sonra `python3 arac/dene.py` (playwright gerekir). Sunucuya bağlanmaz, örnek veriyle dener."""
import asyncio,re
from playwright.async_api import async_playwright
K='http://localhost:8123/'
ROTA='ana kesfet uret topluluk profil etkinlikler takvim fikirler oylama gonullu ozet duyurular ayarlar firsatlar puan kart ortaklar pano kulupler yerler pasaport sorunlar yardim ustalar yaptik sunum kvkk canli'.split()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); sorun=0
    async def baglam(w,h,tema=None,ek=''):
        c=await b.new_context(viewport={'width':w,'height':h},reduced_motion='reduce')
        await c.route('**/js/ayar.js*',lambda r:r.fulfill(body='',content_type='text/javascript'))
        if tema: await c.add_init_script("if(!localStorage['genc-burgaz-1'])localStorage['genc-burgaz-1']=JSON.stringify({tema:'%s',v2:1})"%tema)
        pg=await c.new_page(); pg.er=[]; pg.on('pageerror',lambda e:pg.er.append(str(e))); pg.on('console',lambda m:pg.er.append(m.text) if m.type in('error','warning') else None)
        return pg
    for w,h,t in [(320,640,'acik'),(390,844,'koyu'),(768,1024,'acik'),(1360,860,'koyu'),(390,844,'mor')]:
        pg=await baglam(w,h,t); await pg.goto(K); await pg.wait_for_timeout(500)
        det=await pg.evaluate("[...['etkinlik','fikir','kulup','ilan','yer','usta','cekilis'].flatMap(k=>Depo.liste(k).map(x=>k+'-'+x.id)), ...biletler().map(e=>'bilet-'+e.id), ...yapilanlar().map(x=>x.git)]")
        for r in ROTA+(det if w in(320,1360) else det[::4]):
            await pg.evaluate("h=>{location.hash=h}",r); await pg.wait_for_timeout(25)
            x=await pg.evaluate("""()=>{const s=document.querySelector('#sayfa');return{t:document.documentElement.scrollWidth-innerWidth,u:s.innerText.trim().length,
              d:[...document.querySelectorAll('[data-is]')].map(e=>e.dataset.is).filter(k=>!EYLEM[k]), ac:[...document.querySelectorAll('[data-is=ac]')].map(e=>e.dataset.id).filter(i=>!PENCERELER[i.split('-')[0]]),
              l:[...document.querySelectorAll('a[href^="#"]')].map(a=>a.getAttribute('href').slice(1).split('-')[0]).filter(k=>!SAYFALAR[k]),
              n:/undefined|\\[object|NaN/.test(s.innerText), k:[...document.querySelectorAll('button,a')].filter(e=>e.offsetParent&&!e.innerText.trim()&&!e.getAttribute('aria-label')&&!e.getAttribute('aria-hidden')&&!e.title&&getComputedStyle(e).visibility!='hidden').map(e=>e.className)}}""")
            if x['t']>0 or x['u']<40 or x['d'] or x['ac'] or x['l'] or x['n'] or x['k']: print(w,t,r,x); sorun+=1
        print(w,h,t,'sayfa',len(ROTA)+len(det),'hata',pg.er); sorun+=len(pg.er)
    # akışlar
    pg=await baglam(390,844,'acik'); await pg.goto(K); await pg.wait_for_timeout(500)
    ok=lambda ad,v:print('OK ' if v else 'HATA',ad)
    for i,ad in enumerate(['ana','kesfet','uret','topluluk','profil']):
        await pg.locator('#menu ul:not(.kisayol) a').nth(i).click(); await pg.wait_for_timeout(60); ok('menü '+ad,await pg.evaluate('location.hash')=='#'+ad)
    await pg.evaluate("git('ana')"); n=await pg.evaluate("katilan(etk('mic')).length")
    await pg.click('.one-cikan .dugme.canli'); await pg.fill('#f-ad',''); await pg.click('dialog .dugme.genis'); ok('boş ad reddi',await pg.locator('[data-hata=ad]').inner_text()!='')
    await pg.fill('#f-ad','Deniz Kaya'); await pg.click('dialog .dugme.genis'); await pg.wait_for_timeout(150); ok('kayıt + bilet',(await pg.evaluate('location.hash'))=='#bilet-mic' and await pg.evaluate("katilan(etk('mic')).length")==n+1)
    await pg.reload(); await pg.wait_for_timeout(500); ok('kayıt kalıcı',await pg.evaluate("!!biletim(etk('mic'))"))
    await pg.evaluate("git('uret')"); await pg.click('.uretim .ilk'); await pg.fill('#f-baslik','abc'); await pg.click('dialog .dugme.genis'); ok('kısa fikir reddi',await pg.locator('[data-hata=baslik]').inner_text()!='')
    await pg.fill('#f-baslik','Meydana açık hava piyanosu'); await pg.click('dialog .dugme.genis'); await pg.wait_for_timeout(150); ok('fikir paylaşımı',(await pg.evaluate('location.hash')).startswith('#fikir-b'))
    await pg.evaluate("git('uret')"); await pg.wait_for_timeout(50); ok('fikir Üret’te izleniyor','piyanosu' in await pg.inner_text('#sayfa'))
    await pg.evaluate("git('kesfet')"); await pg.fill('#arama','muzik'); r1=await pg.inner_text('#bulunan'); await pg.fill('#arama','piyano'); r2=await pg.inner_text('#bulunan'); await pg.fill('#arama','<b>zzz'); r3=await pg.inner_text('#bulunan'); ok('arama','piyanosu' in r2 and 'sonuç yok' in r3 and '<b>zzz' in r3); print(r1[:120].replace('\n',' | '))
    await pg.evaluate("git('ana')"); await pg.click('[data-is=ana-sec][data-id=firsat]'); ok('Sana göre sekmesi',await pg.locator('[data-is=ana-sec][data-id=firsat]').get_attribute('aria-pressed')=='true')
    o1=await pg.locator('.fikir-pano .oy').get_attribute('aria-pressed'); await pg.click('.fikir-pano .oy'); ok('destek',o1!=await pg.locator('.fikir-pano .oy').get_attribute('aria-pressed'))
    await pg.locator('[data-is=cevap]').first.click(); ok('nabız yanıtı',await pg.locator('.cubuklar').count()>0)
    await pg.evaluate("git('kulupler')"); await pg.wait_for_timeout(50); ok('kulüpten geri Topluluk',await pg.locator('.ust a').first.get_attribute('href')=='#topluluk')
    for t in ['koyu','sistem','canli']:
        await pg.evaluate("git('ayarlar')"); await pg.click(f'.tema[data-id={t}]'); ok('tema '+t,await pg.evaluate("document.documentElement.dataset.tema")==('acik' if t=='sistem' else t))
    print('akış hataları',pg.er)
    # panel
    pg=await baglam(1360,860); await pg.goto(K+'panel-demo.html'); await pg.wait_for_timeout(600)
    bl=await pg.evaluate("[...new Set([...document.querySelectorAll('#menu a[href^=\"#panel\"]')].map(a=>a.getAttribute('href')))]")
    for w in (1360,390):
        await pg.set_viewport_size({'width':w,'height':860})
        for r in bl:
            await pg.evaluate("h=>{location.hash=h}",r); await pg.wait_for_timeout(60)
            x=await pg.evaluate("[document.documentElement.scrollWidth-innerWidth,document.querySelector('#sayfa').innerText.length,[...document.querySelectorAll('[data-is]')].map(e=>e.dataset.is).filter(k=>!EYLEM[k])]")
            if x[0]>0 or x[1]<40 or x[2]: print('panel',w,r,x)
    print('panel',len(bl),bl,pg.er)
    await b.close(); print('sorun',sorun)
asyncio.run(main())
