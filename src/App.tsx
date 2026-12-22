import { useEffect, useState } from 'react'
import { ArrowDown, ArrowUpLeft, ArrowUpRight, Globe2, Menu, X, Navigation, MoveUpRight, Smartphone, Users, MapPin, ShieldCheck } from 'lucide-react'

type Lang = 'ar' | 'en'
const chapters = ['beginning','idea','passengers','drivers','syria','next']
const damascus = 'https://commons.wikimedia.org/wiki/Special:FilePath/Damascus%20from%20qasioun%20mountain.jpg'
const oldDamascus = 'https://commons.wikimedia.org/wiki/Special:FilePath/Umayyad%20Mosque%2C%20Mount%20Qasioun%2C%20Old%20Damascus.jpg'
const street = 'https://commons.wikimedia.org/wiki/Special:FilePath/Damascus%2C%20Syria%2C%20The%20streets%20of%20central%20Damascus.jpg'

const words = {
 ar: {
  nav:['البداية','الفكرة','للركاب','للسائقين','سوريا','حمّل التطبيق'],
  chapter:'فصل', begin:'ابدأ الرحلة', scroll:'مرّر للاستكشاف',
  hero:'سوريا تتحرك.\nوتوصيلة تربط الطريق.', heroSub:'منصة تنقل ذكية تجمع الركاب بالسائقين، وتقرّب المسافات بتجربة رقمية صُممت لسوريا.',
  idea:'طريق أوضح،\nوتجربة أبسط.', ideaSub:'توصيلة منصة رقمية تربط من يريد الوصول، بمن يقدم الرحلة. كل شيء يبدأ من تطبيق واحد، بخطوات واضحة.',
  passenger:'مشوارك يبدأ\nمن هاتفك.', passengerSub:'افتح التطبيق، حدد نقطة الانطلاق والوجهة، أرسل طلبك، وتابع تفاصيل رحلتك من مكان واحد.',
  driver:'مقعدك في\nقصة الحركة.', driverSub:'إذا كنت تملك مركبة، يمكنك التقدم للانضمام إلى شبكة السائقين. تُراجع بياناتك قبل تفعيل الحساب.',
  syria:'مدنٌ نعرفها.\nوطرقٌ تجمعنا.', syriaSub:'من دمشق القديمة إلى مدن الساحل والداخل؛ سوريا هي مصدر إلهام توصيلة. ظهور المدينة هنا لا يعني أن الخدمة متاحة فيها حالياً.',
  next:'الخطوة التالية\nتبدأ مع توصيلة.', nextSub:'اكتشف تجربة التنقل التي نبنيها لسوريا.',
  rider:'أنا راكب', driverCta:'أنا سائق', explore:'اكتشف الحكاية', learn:'كيف تعمل توصيلة',
  step1:'حدد وجهتك', step1d:'اختر نقطة الانطلاق والوجهة داخل التطبيق.',
  step2:'أرسل طلبك', step2d:'استعرض تفاصيل الخدمة المتاحة وأرسل طلب الرحلة.',
  step3:'تابع رحلتك', step3d:'تابع معلومات الرحلة من التطبيق عند توفر الخدمة.',
  driverSteps:'كيف تنضم؟', driverStep1:'قدّم بياناتك', driverStep2:'أرسل معلومات المركبة والوثائق المطلوبة.', driverStep3:'انتظر المراجعة', driverStep4:'بعد الموافقة وتفعيل الحساب، يمكنك استخدام التطبيق كسائق.',
  download:'تحميل التطبيق', coming:'روابط المتاجر ستضاف عند نشر التطبيق رسمياً',
  footer:'من سوريا، لكل مشوار.', restart:'ابدأ من جديد', menu:'فتح القائمة', sound:'الصوت مغلق'
 },
 en: {
  nav:['Beginning','The idea','Passengers','Drivers','Our Syria','Get the app'],
  chapter:'CHAPTER', begin:'Begin the journey', scroll:'SCROLL TO EXPLORE',
  hero:'Syria is moving.\nTAWSiLA connects the way.', heroSub:'A smart mobility platform connecting passengers and drivers through a digital experience made for Syria.',
  idea:'A clearer way.\nA simpler journey.', ideaSub:'TAWSiLA connects people who need a ride with people who provide one. One platform, clear steps.',
  passenger:'Your journey\nbegins in your hand.', passengerSub:'Open the app, set your pickup and destination, request a ride, and follow your trip in one place.',
  driver:'Your place in\na moving story.', driverSub:'Own a vehicle? Apply to join the driver network. Your details are reviewed before account activation.',
  syria:'Cities we know.\nRoads that connect.', syriaSub:'From old Damascus to the coast and inland cities, Syria inspires TAWSiLA. Featured cities do not imply current service availability.',
  next:'The next move\nstarts with TAWSiLA.', nextSub:'Discover the mobility experience we are building for Syria.',
  rider:'I am a passenger', driverCta:'I am a driver', explore:'Explore the story', learn:'How TAWSiLA works',
  step1:'Set your destination', step1d:'Choose your pickup point and destination in the app.',
  step2:'Request your ride', step2d:'Review available service details and submit your request.',
  step3:'Follow your journey', step3d:'Follow your ride information in the app when service is available.',
  driverSteps:'How to join', driverStep1:'Apply with your details', driverStep2:'Submit vehicle information and required documents.', driverStep3:'Wait for review', driverStep4:'After approval and activation, use the driver app.',
  download:'Get the app', coming:'Official store links will appear after release',
  footer:'From Syria, for every journey.', restart:'Begin again', menu:'Open menu', sound:'Sound off'
 }
}

export default function App() {
 const [lang,setLang]=useState<Lang>('ar')
 const [active,setActive]=useState(0)
 const [menu,setMenu]=useState(false)
 const t=words[lang], rtl=lang==='ar'
 useEffect(()=>{
  const nodes=chapters.map(id=>document.getElementById(id)).filter(Boolean) as HTMLElement[]
  const observer=new IntersectionObserver(entries=>{
   entries.forEach(entry=>{if(entry.isIntersecting){const i=chapters.indexOf(entry.target.id);if(i>=0)setActive(i)}})
  },{rootMargin:'-35% 0px -45% 0px',threshold:0})
  nodes.forEach(node=>observer.observe(node))
  return ()=>observer.disconnect()
 },[])
 const go=(id:string)=>{document.getElementById(id)?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});setMenu(false)}
 return <div className="experience" dir={rtl?'rtl':'ltr'} lang={lang}>
  <header className="topbar"><a className="wordmark" href="#beginning"><span className="mark"><Navigation size={19}/></span><span><b>توصيلة</b><small>TAWSiLA / SMART MOBILITY</small></span></a>
   <nav className={menu?'nav-links open':'nav-links'}>{chapters.map((id,i)=><button key={id} className={active===i?'nav-active':''} onClick={()=>go(id)}>{t.nav[i]}</button>)}</nav>
   <div className="top-actions"><button className="lang" onClick={()=>setLang(rtl?'en':'ar')}><Globe2 size={16}/>{rtl?'EN':'عربي'}</button><button className="menu-button" onClick={()=>setMenu(!menu)} aria-label={t.menu}>{menu?<X/>:<Menu/>}</button></div>
  </header>
  <aside className="chapter-rail"><span>{String(active+1).padStart(2,'0')}</span><i/><span>06</span><small>{t.chapter}</small></aside>
  <main>
   <section className="chapter hero" id="beginning">
    <div className="hero-photo" style={{backgroundImage:'url('+damascus+')'}}/>
    <div className="hero-shade"/>
    <div className="hero-copy"><span className="kicker">TAWSiLA — SYRIA / 01—06</span><h1>{t.hero.split('\n').map((s,i)=><span key={i}>{s}</span>)}</h1><p>{t.heroSub}</p><div className="hero-actions"><button className="pill-button" onClick={()=>go('idea')}>{t.begin}<MoveUpRight size={17}/></button><button className="text-button" onClick={()=>go('passengers')}>{t.rider}</button></div></div>
    <div className="scroll-cue"><span>{t.scroll}</span><ArrowDown size={16}/></div><span className="hero-index">33°30′ N&nbsp; 36°17′ E / DAMASCUS</span>
   </section>
   <section className="chapter idea" id="idea"><div className="chapter-meta"><span>02 / THE IDEA</span><span>CONNECTING PEOPLE & PLACES</span></div><div className="idea-layout"><div><p className="eyebrow">{t.chapter} 02 — THE IDEA</p><h2>{t.idea.split('\n').map((s,i)=><span key={i}>{s}</span>)}</h2></div><div className="idea-side"><p>{t.ideaSub}</p><div className="connection-art"><span className="node node-a"><Users/></span><span className="connection-line"/><span className="node node-b"><Navigation/></span><span className="connection-caption">PASSENGER <b>↔</b> DRIVER</span></div></div></div></section>
   <section className="chapter passenger" id="passengers"><div className="photo-panel passenger-photo" style={{backgroundImage:'url('+oldDamascus+')'}}/><div className="chapter-copy"><p className="eyebrow">03 — FOR PASSENGERS</p><h2>{t.passenger.split('\n').map((s,i)=><span key={i}>{s}</span>)}</h2><p>{t.passengerSub}</p><div className="steps"><article><b>01</b><div><h3>{t.step1}</h3><p>{t.step1d}</p></div></article><article><b>02</b><div><h3>{t.step2}</h3><p>{t.step2d}</p></div></article><article><b>03</b><div><h3>{t.step3}</h3><p>{t.step3d}</p></div></article></div><button className="underlink" onClick={()=>go('next')}>{t.download}<ArrowUpLeft size={17}/></button></div><div className="floating-phone"><div className="phone-speaker"/><div className="phone-screen"><span className="phone-brand">TAWSiLA</span><div className="phone-map"><span/><i/><b/></div><small>{t.step1}</small><strong>{rtl?'إلى أين نوصلك؟':'Where to?'}</strong><div className="phone-input"/><div className="phone-input short"/></div></div></section>
   <section className="chapter driver" id="drivers"><div className="driver-image" style={{backgroundImage:'url('+street+')'}}/><div className="driver-overlay"/><div className="driver-content"><p className="eyebrow">04 — FOR DRIVERS</p><h2>{t.driver.split('\n').map((s,i)=><span key={i}>{s}</span>)}</h2><p>{t.driverSub}</p><h3>{t.driverSteps}</h3><div className="driver-steps"><span><b>01</b>{t.driverStep1}</span><span><b>02</b>{t.driverStep2}</span><span><b>03</b>{t.driverStep3}</span><span><b>04</b>{t.driverStep4}</span></div><a className="pill-button" href="mailto:drivers@tawsila.app">{t.driverCta}<MoveUpRight size={17}/></a></div></section>
   <section className="chapter syria" id="syria"><div className="syria-head"><p className="eyebrow">05 — OUR SYRIA</p><h2>{t.syria.split('\n').map((s,i)=><span key={i}>{s}</span>)}</h2><p>{t.syriaSub}</p></div><div className="city-triptych"><figure className="city-large"><img src={damascus} loading="lazy" alt="Damascus viewed from Mount Qasioun"/><figcaption><b>دمشق</b><small>DAMASCUS / 01</small></figcaption></figure><figure><img src={oldDamascus} loading="lazy" alt="Umayyad Mosque and old Damascus"/><figcaption><b>دمشق القديمة</b><small>OLD CITY / 02</small></figcaption></figure><figure><img src={street} loading="lazy" alt="Streets of central Damascus"/><figcaption><b>حكاية مدينة</b><small>THE CITY / 03</small></figcaption></figure></div></section>
   <section className="chapter finale" id="next"><div className="final-photo" style={{backgroundImage:'url('+damascus+')'}}/><div className="final-shade"/><div className="final-content"><span className="eyebrow">06 — THE NEXT MOVE</span><h2>{t.next.split('\n').map((s,i)=><span key={i}>{s}</span>)}</h2><p>{t.nextSub}</p><div className="store-actions"><button className="pill-button" disabled>{t.download}<MoveUpRight size={17}/></button><small>{t.coming}</small></div></div><button className="restart" onClick={()=>go('beginning')}><ArrowUpRight size={16}/>{t.restart}</button><div className="final-wordmark">TAWSiLA<span>SYRIA / SMART MOBILITY</span></div></section>
  </main>
  <footer className="footer"><a className="wordmark" href="#beginning"><span className="mark"><Navigation size={18}/></span><span><b>توصيلة</b><small>TAWSiLA / SMART MOBILITY</small></span></a><p>{t.footer}</p><span>© {new Date().getFullYear()} TAWSiLA</span></footer>
 </div>
}
