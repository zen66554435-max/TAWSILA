import { useState } from 'react'
import {
  ArrowLeft, ArrowUpLeft, CarFront, Check, ChevronDown, Clock3,
  Globe2, Headphones, MapPin, Menu, Moon, Navigation, ShieldCheck,
  Sparkles, Sun, Users, Wallet, X, Zap
} from 'lucide-react'
import { isSupabaseConfigured } from './services/supabase'

type RideType = 'economy' | 'comfort' | 'family' | 'premium'
type Language = 'ar' | 'en'

const cities = ['دمشق','حلب','حمص','حماة','اللاذقية','طرطوس','إدلب','درعا','السويداء','دير الزور','الرقة','الحسكة','القنيطرة']
const cityLabels: Record<string, string> = { 'دمشق':'Damascus','حلب':'Aleppo','حمص':'Homs','حماة':'Hama','اللاذقية':'Latakia','طرطوس':'Tartus','إدلب':'Idlib','درعا':'Daraa','السويداء':'As-Suwayda','دير الزور':'Deir ez-Zor','الرقة':'Raqqa','الحسكة':'Al-Hasakah','القنيطرة':'Quneitra' }
const rideTypes: { id: RideType; icon: typeof CarFront; ar: string; en: string; detailAr: string; detailEn: string }[] = [
  { id: 'economy', icon: CarFront, ar: 'اقتصادية', en: 'Economy', detailAr: 'مشاويرك اليومية ببساطة', detailEn: 'Everyday rides, made simple' },
  { id: 'comfort', icon: Sparkles, ar: 'مريحة', en: 'Comfort', detailAr: 'مساحة وراحة أكثر', detailEn: 'More room, more comfort' },
  { id: 'family', icon: Users, ar: 'عائلية', en: 'Family', detailAr: 'رحلات العائلة والأمتعة', detailEn: 'Space for family and luggage' },
  { id: 'premium', icon: Zap, ar: 'فاخرة', en: 'Premium', detailAr: 'رحلة بمستوى مختلف', detailEn: 'A more refined journey' },
]

const copy = {
  ar: {
    nav: ['الرئيسية','كيف تعمل','للسائقين','عن توصيلة'],
    signIn: 'ابدأ الآن', eyebrow: 'حركة أذكى، لكل يوم', titleA: 'كل طريق يبدأ', titleB: 'بخطوة توصيلة.', intro: 'تنقّل داخل سوريا بتجربة بسيطة وواضحة. اختر وجهتك، تعرّف على خيارات الرحلة، وخلك على اطلاع بكل خطوة.',
    safe: 'تجربة واضحة', fast: 'خطوات سهلة', local: 'مصممة لسوريا',
    bookingTag: 'خطّط لمشوارك', bookingTitle: 'إلى أين نوصلك؟', city: 'المدينة', pickup: 'من وين؟', destination: 'لوين؟', pickupHint: 'نقطة الانطلاق', destinationHint: 'الوجهة المطلوبة', locate: 'موقعي', chooseRide: 'اختر نوع الرحلة', cash: 'الدفع النقدي عند توفر الخدمة', estimate: 'السعر يُعرض بعد تفعيل المسارات والتسعير', submit: 'تابع طلب الرحلة',
    setup: 'المنصة قيد التجهيز', setupDetail: 'الحجز الفعلي يحتاج إعداد الخرائط ومشروع قاعدة البيانات المخصص قبل استقبال الرحلات.',
    driverTitle: 'قد سيارتك. وكن جزءاً من الحركة.', driverText: 'انضم إلى شبكة السائقين عند إطلاق الخدمة في مدينتك. نراجع بيانات السائق والمركبة قبل التفعيل.', driverCta: 'معلومات السائقين',
    howTag: 'بكل بساطة', howTitle: 'ثلاث خطوات، ومشوارك أوضح', step1: 'حدد وجهتك', step1d: 'اختر المدينة وأدخل نقطة الانطلاق والوجهة.', step2: 'اختر رحلتك', step2d: 'حدد الفئة المناسبة لاحتياجك.', step3: 'تابع مشوارك', step3d: 'عند الإطلاق، ستتمكن من متابعة تفاصيل الرحلة من التطبيق.',
    trustTag: 'مصممة حول احتياجاتك', trustTitle: 'تنقّل بثقة ووضوح', trust1: 'معلومات واضحة', trust1d: 'نعرض تفاصيل الخدمة والأسعار قبل تأكيد أي رحلة.', trust2: 'خصوصيتك مهمة', trust2d: 'بيانات الحساب والرحلات محمية بصلاحيات وصول مناسبة.', trust3: 'دعم ومساندة', trust3d: 'قنوات مساعدة مخصصة للركاب والسائقين عند الإطلاق.',
    footerLine: 'من سوريا، لكل مشوار.', footerAbout: 'منصة نقل ذكي قيد التطوير لتسهيل التنقل داخل المدن السورية.', rights: 'جميع الحقوق محفوظة.', noticeMissing: 'أدخل نقطة الانطلاق والوجهة للمتابعة.', noticePending: 'واجهة الحجز جاهزة بصرياً، لكن إرسال الرحلات غير مفعّل بعد. نحتاج أولاً إلى ربط الخرائط وإكمال إعداد الخدمة.', close: 'إغلاق', menu: 'فتح القائمة', language: 'English', statusReady: 'إعداد قاعدة البيانات متوفر', statusPending: 'إعداد الخدمة مطلوب'
  },
  en: {
    nav: ['Home','How it works','For drivers','About TAWSiLA'],
    signIn: 'Get started', eyebrow: 'Smarter mobility, every day', titleA: 'Every journey starts', titleB: 'with TAWSiLA.', intro: 'Move around Syria with a simpler, clearer experience. Choose your destination, explore ride options, and stay informed at every step.',
    safe: 'Clear experience', fast: 'Simple steps', local: 'Made for Syria',
    bookingTag: 'Plan your ride', bookingTitle: 'Where can we take you?', city: 'City', pickup: 'Pickup', destination: 'Destination', pickupHint: 'Enter pickup point', destinationHint: 'Enter destination', locate: 'My location', chooseRide: 'Choose a ride type', cash: 'Cash payment when service is available', estimate: 'Fare shown after routing and pricing are enabled', submit: 'Continue',
    setup: 'Platform in preparation', setupDetail: 'Live booking requires map services and a dedicated production database before rides can be accepted.',
    driverTitle: 'Drive with us. Move your city forward.', driverText: 'Join the driver network when service launches in your city. Driver and vehicle details are reviewed before activation.', driverCta: 'Driver information',
    howTag: 'A simpler way', howTitle: 'Three steps to a clearer journey', step1: 'Set your destination', step1d: 'Choose a city and enter your pickup and destination.', step2: 'Choose your ride', step2d: 'Select the category that fits your needs.', step3: 'Follow your trip', step3d: 'At launch, you will be able to follow your ride details in the app.',
    trustTag: 'Built around your needs', trustTitle: 'Move with confidence', trust1: 'Clear information', trust1d: 'Service details and fares will be shown before a ride is confirmed.', trust2: 'Your privacy matters', trust2d: 'Account and ride data are protected with appropriate access controls.', trust3: 'Help when needed', trust3d: 'Dedicated support for passengers and drivers at launch.',
    footerLine: 'From Syria, for every journey.', footerAbout: 'A smart mobility platform in development, designed for easier travel across Syrian cities.', rights: 'All rights reserved.', noticeMissing: 'Enter both pickup and destination to continue.', noticePending: 'The booking interface is ready, but ride submission is not enabled yet. Map integration and service setup are still required.', close: 'Close', menu: 'Open menu', language: 'العربية', statusReady: 'Database settings detected', statusPending: 'Service setup required'
  }
}

export default function App() {
  const [language, setLanguage] = useState<Language>('ar')
  const [dark, setDark] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [city, setCity] = useState('دمشق')
  const [pickup, setPickup] = useState('')
  const [destination, setDestination] = useState('')
  const [ride, setRide] = useState<RideType>('economy')
  const [notice, setNotice] = useState('')
  const t = copy[language]
  const rtl = language === 'ar'

  function continueBooking() {
    if (!pickup.trim() || !destination.trim()) {
      setNotice(t.noticeMissing)
      return
    }
    setNotice(t.noticePending)
  }

  return (
    <div className={dark ? 'site-shell theme-dark' : 'site-shell'} dir={rtl ? 'rtl' : 'ltr'} lang={language}>
      <header className="site-header">
        <div className="header-inner">
          <button className="icon-button menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label={t.menu} aria-expanded={menuOpen}>
            {menuOpen ? <X size={20}/> : <Menu size={20}/>}
          </button>
          <a className="brand" href="#home" aria-label="TAWSiLA home">
            <span className="brand-symbol"><Navigation size={22}/></span>
            <span className="brand-copy"><strong>توصيلة</strong><small>TAWSiLA · SMART MOBILITY</small></span>
          </a>
          <nav className={menuOpen ? 'main-nav nav-open' : 'main-nav'} aria-label={rtl ? 'التنقل الرئيسي' : 'Main navigation'}>
            <a href="#home" onClick={() => setMenuOpen(false)}>{t.nav[0]}</a>
            <a href="#how" onClick={() => setMenuOpen(false)}>{t.nav[1]}</a>
            <a href="#drivers" onClick={() => setMenuOpen(false)}>{t.nav[2]}</a>
            <a href="#about" onClick={() => setMenuOpen(false)}>{t.nav[3]}</a>
          </nav>
          <div className="header-actions">
            <button className="icon-button" onClick={() => setDark(!dark)} aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}><span className="desktop-icon">{dark ? <Sun size={18}/> : <Moon size={18}/>}</span></button>
            <button className="language-button" onClick={() => { setLanguage(rtl ? 'en' : 'ar'); setMenuOpen(false) }}><Globe2 size={16}/><span>{t.language}</span></button>
            <a className="header-cta" href="#booking">{t.signIn}<ArrowUpLeft size={16}/></a>
          </div>
        </div>
      </header>

      <main id="home">
        <section className="hero-section">
          <div className="hero-content">
            <div className="eyebrow"><span className="eyebrow-dot"/> {t.eyebrow}</div>
            <h1>{t.titleA}<br/><span>{t.titleB}</span></h1>
            <p className="hero-description">{t.intro}</p>
            <div className="hero-benefits">
              <span><ShieldCheck size={17}/>{t.safe}</span>
              <span><Zap size={17}/>{t.fast}</span>
              <span><MapPin size={17}/>{t.local}</span>
            </div>
            <a href="#booking" className="hero-link">{t.submit}<ArrowLeft size={17}/></a>
          </div>
          <div className="hero-visual" aria-label={rtl ? 'تصميم توضيحي لمسار رحلة' : 'Illustration of a ride route'} role="img">
            <div className="visual-grid"/>
            <div className="map-orbit orbit-a"/><div className="map-orbit orbit-b"/>
            <div className="route-path"><span className="route-start"/><span className="route-end"/></div>
            <div className="visual-road road-a"/><div className="visual-road road-b"/>
            <div className="map-label label-a"><MapPin size={14}/><span>{rtl ? 'نقطة الانطلاق' : 'Pickup point'}</span></div>
            <div className="map-label label-b"><Navigation size={14}/><span>{rtl ? 'وجهتك' : 'Your destination'}</span></div>
            <div className="vehicle-orb"><div className="vehicle-halo"/><CarFront size={76} strokeWidth={1.35}/></div>
            <div className="visual-chip chip-top"><span className="chip-icon"><ShieldCheck size={16}/></span><span><b>{rtl ? 'رحلتك أولويتنا' : 'Your ride matters'}</b><small>{rtl ? 'وضوح في كل خطوة' : 'Clarity at every step'}</small></span></div>
            <div className="visual-chip chip-bottom"><span className="chip-icon cyan"><Clock3 size={16}/></span><span><b>{rtl ? 'تنقّل أسهل' : 'A simpler journey'}</b><small>{rtl ? 'تجربة مصممة لك' : 'Designed around you'}</small></span></div>
          </div>
        </section>

        <section className="booking-section" id="booking" aria-labelledby="booking-title">
          <div className="booking-heading">
            <div><span className="section-label">{t.bookingTag}</span><h2 id="booking-title">{t.bookingTitle}</h2></div>
            <div className="service-status"><span className="status-dot"/><span>{isSupabaseConfigured ? t.statusReady : t.statusPending}</span></div>
          </div>
          <div className="booking-fields">
            <div className="form-field city-field"><label htmlFor="city">{t.city}</label><div className="field-control"><MapPin size={18}/><select id="city" value={city} onChange={e => setCity(e.target.value)}>{cities.map(item => <option key={item} value={item}>{rtl ? item : cityLabels[item]}</option>)}</select><ChevronDown size={16}/></div></div>
            <div className="form-field"><label htmlFor="pickup">{t.pickup}</label><div className="field-control"><span className="field-marker marker-green"/><input id="pickup" value={pickup} onChange={e => setPickup(e.target.value)} placeholder={t.pickupHint} autoComplete="street-address"/></div></div>
            <div className="form-field"><label htmlFor="destination">{t.destination}</label><div className="field-control"><span className="field-marker marker-blue"/><input id="destination" value={destination} onChange={e => setDestination(e.target.value)} placeholder={t.destinationHint} autoComplete="off"/></div></div>
          </div>
          <div className="ride-choice-heading"><span>{t.chooseRide}</span><small>{t.estimate}</small></div>
          <div className="ride-options">
            {rideTypes.map(item => {
              const Icon = item.icon
              return <button type="button" key={item.id} className={ride === item.id ? 'ride-card ride-selected' : 'ride-card'} onClick={() => setRide(item.id)} aria-pressed={ride === item.id}>
                <span className="ride-icon"><Icon size={21}/></span><span className="ride-copy"><b>{rtl ? item.ar : item.en}</b><small>{rtl ? item.detailAr : item.detailEn}</small></span>{ride === item.id && <span className="selected-check"><Check size={13}/></span>}
              </button>
            })}
          </div>
          <div className="booking-bottom">
            <div className="cash-note"><Wallet size={17}/><span>{t.cash}</span></div>
            <button className="primary-button" type="button" onClick={continueBooking}>{t.submit}<ArrowLeft size={18}/></button>
          </div>
          {notice && <div className="inline-notice" role="status"><span>{notice}</span><button onClick={() => setNotice('')} aria-label={t.close}><X size={16}/></button></div>}
          <p className="booking-disclaimer"><ShieldCheck size={14}/>{t.setupDetail}</p>
        </section>

        <section className="steps-section" id="how">
          <div className="section-heading"><span className="section-label">{t.howTag}</span><h2>{t.howTitle}</h2></div>
          <div className="steps-grid">
            {[{n:'01',icon:MapPin,title:t.step1,desc:t.step1d},{n:'02',icon:CarFront,title:t.step2,desc:t.step2d},{n:'03',icon:Navigation,title:t.step3,desc:t.step3d}].map(step => {
              const Icon = step.icon
              return <article className="step-card" key={step.n}><span className="step-number">{step.n}</span><span className="step-icon"><Icon size={22}/></span><h3>{step.title}</h3><p>{step.desc}</p></article>
            })}
          </div>
        </section>

        <section className="driver-section" id="drivers">
          <div className="driver-graphic"><div className="driver-ring ring-one"/><div className="driver-ring ring-two"/><div className="driver-car"><CarFront size={90} strokeWidth={1.25}/></div><span className="driver-spark spark-one"/><span className="driver-spark spark-two"/></div>
          <div className="driver-copy"><span className="section-label">{rtl ? 'لشركاء الطريق' : 'FOR OUR ROAD PARTNERS'}</span><h2>{t.driverTitle}</h2><p>{t.driverText}</p><a href="#about" className="outline-button">{t.driverCta}<ArrowLeft size={17}/></a></div>
        </section>

        <section className="trust-section" id="about">
          <div className="section-heading"><span className="section-label">{t.trustTag}</span><h2>{t.trustTitle}</h2></div>
          <div className="trust-grid">
            <article><span className="trust-icon"><ShieldCheck size={22}/></span><h3>{t.trust1}</h3><p>{t.trust1d}</p></article>
            <article><span className="trust-icon"><Headphones size={22}/></span><h3>{t.trust3}</h3><p>{t.trust3d}</p></article>
            <article><span className="trust-icon"><Users size={22}/></span><h3>{t.trust2}</h3><p>{t.trust2d}</p></article>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-main"><a className="brand footer-brand" href="#home"><span className="brand-symbol"><Navigation size={20}/></span><span className="brand-copy"><strong>توصيلة</strong><small>TAWSiLA · SMART MOBILITY</small></span></a><p>{t.footerAbout}</p><div className="footer-links"><a href="#how">{t.nav[1]}</a><a href="#drivers">{t.nav[2]}</a><a href="#about">{t.nav[3]}</a></div></div>
        <div className="footer-bottom"><span>{t.footerLine}</span><small>© {new Date().getFullYear()} TAWSiLA. {t.rights}</small></div>
      </footer>
    </div>
  )
}
