import { useState } from 'react'
import { ArrowLeft, Bell, CarFront, ChevronDown, Clock3, Crosshair, MapPin, Menu, Moon, Navigation, Search, ShieldCheck, Star, Sun, Users, Wallet } from 'lucide-react'

type RideType = 'اقتصادية' | 'مريحة' | 'عائلية' | 'فاخرة'
const cities = ['دمشق','حلب','حمص','حماة','اللاذقية','طرطوس','إدلب','درعا','السويداء','دير الزور','الرقة','الحسكة','القنيطرة']
const rides: {name:RideType;detail:string;price:string;icon:string}[] = [
 {name:'اقتصادية',detail:'تنقل يومي بسعر مناسب',price:'يُحدد بعد حساب المسار',icon:'🚗'},
 {name:'مريحة',detail:'مساحة وراحة إضافية',price:'يُحدد بعد حساب المسار',icon:'🚘'},
 {name:'عائلية',detail:'مساحة للعائلة والأمتعة',price:'يُحدد بعد حساب المسار',icon:'🚙'},
 {name:'فاخرة',detail:'تجربة تنقل مميزة',price:'يُحدد بعد حساب المسار',icon:'✨'}
]
export default function App(){
 const [city,setCity]=useState('دمشق')
 const [from,setFrom]=useState('')
 const [to,setTo]=useState('')
 const [ride,setRide]=useState<RideType>('اقتصادية')
 const [dark,setDark]=useState(false)
 const [role,setRole]=useState<'راكب'|'سائق'>('راكب')
 const [notice,setNotice]=useState('')
 const [menu,setMenu]=useState(false)
 const request=()=>setNotice(!from.trim()||!to.trim()?'يرجى إدخال نقطة الانطلاق والوجهة أولاً.':'تم تجهيز تفاصيل الطلب. ربط الخرائط والرحلات الحقيقية يتطلب إعداد خدمات الخادم أولاً.')
 return <div className={dark?'app dark':'app'} dir="rtl">
  <header className="topbar">
   <button className="icon-btn mobile-menu" onClick={()=>setMenu(!menu)} aria-label="القائمة"><Menu/></button>
   <a className="brand" href="#"><span className="brand-mark"><Navigation size={23}/></span><span><b>توصيلة</b><small>TAWSiLA · SMART MOBILITY</small></span></a>
   <nav className={menu?'nav open':'nav'}><a className="active" href="#home">الرئيسية</a><a href="#how">كيف تعمل</a><a href="#drivers">للسائقين</a><a href="#help">المساعدة</a></nav>
   <div className="top-actions"><button className="icon-btn" onClick={()=>setDark(!dark)} aria-label="تبديل المظهر">{dark?<Sun/>:<Moon/>}</button><button className="icon-btn notification" aria-label="الإشعارات"><Bell/></button><button className="login-btn" onClick={()=>setNotice('سيتم تفعيل تسجيل الدخول بعد ربط خدمة المصادقة.')}>تسجيل الدخول <ArrowLeft size={16}/></button></div>
  </header>
  <main id="home">
   <section className="hero">
    <div className="hero-copy"><div className="eyebrow"><span className="pulse"/> تنقّل أسهل. حياة أسرع.</div><h1>مشوارك علينا،<br/><em>وين ما بدك بسوريا.</em></h1><p>اطلب رحلتك بكل سهولة، وتواصل مع سائقين موثوقين. تجربة تنقّل ذكية صُممت لتناسبك.</p><div className="hero-points"><span><ShieldCheck size={17}/> تجربة آمنة</span><span><Clock3 size={17}/> طلب سريع</span><span><MapPin size={17}/> داخل سوريا</span></div></div>
    <div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="city-pin pin-a"><MapPin/></div><div className="city-pin pin-b"><MapPin/></div><div className="route-line"/><div className="car-visual"><div className="car-glow"/><CarFront size={112} strokeWidth={1.15}/></div><div className="float-card card-top"><span className="mini-icon"><ShieldCheck size={17}/></span><span><b>رحلتك بأمان</b><small>من البداية للنهاية</small></span></div><div className="float-card card-bottom"><span className="rating"><Star size={15} fill="currentColor"/> 4.9</span><span><b>سائقون بتقييم عالٍ</b><small>جودة خدمة تهمّنا</small></span></div></div>
   </section>
   <section className="booking-wrap">
    <div className="booking-head"><div><span className="section-kicker">ابدأ رحلتك</span><h2>إلى أين تريد الذهاب؟</h2></div><div className="role-switch"><button className={role==='راكب'?'selected':''} onClick={()=>setRole('راكب')}>أنا راكب</button><button className={role==='سائق'?'selected':''} onClick={()=>setRole('سائق')}>أنا سائق</button></div></div>
    {role==='راكب'?<div className="booking-grid"><div className="field city-field"><label>المدينة</label><div className="select-wrap"><MapPin size={18}/><select value={city} onChange={e=>setCity(e.target.value)}>{cities.map(c=><option key={c}>{c}</option>)}</select><ChevronDown size={16}/></div></div><div className="field"><label>موقع الانطلاق</label><div className="input-wrap"><span className="dot green"/><input value={from} onChange={e=>setFrom(e.target.value)} placeholder="أدخل موقع الانطلاق"/></div></div><div className="field"><label>الوجهة</label><div className="input-wrap"><span className="dot blue"/><input value={to} onChange={e=>setTo(e.target.value)} placeholder="إلى أين تريد الذهاب؟"/></div></div><button className="locate-btn" onClick={()=>setNotice('ميزة تحديد GPS ستعمل بعد تفعيل صلاحية الموقع ومزود الخرائط.')}><Crosshair size={18}/> موقعي</button></div>:<div className="driver-callout"><CarFront size={30}/><div><b>انضم إلى شبكة سائقي توصيلة</b><p>قدّم طلب الانضمام وأكمل بياناتك ووثائق المركبة لمراجعتها.</p></div><button onClick={()=>setNotice('سيتم فتح تسجيل السائقين بعد إعداد المصادقة والخادم.')}>سجّل كسائق <ArrowLeft size={16}/></button></div>}
    {role==='راكب'&&<><div className="ride-types">{rides.map(r=><button key={r.name} className={ride===r.name?'ride-option chosen':'ride-option'} onClick={()=>setRide(r.name)}><span className="ride-emoji">{r.icon}</span><span className="ride-text"><b>{r.name}</b><small>{r.detail}</small></span><span className="ride-price">{r.price}</span></button>)}</div><div className="booking-footer"><span className="estimate"><Wallet size={17}/> السعر يظهر بعد التحقق من المسار</span><button className="primary-btn" onClick={request}>اعثر على توصيلة <ArrowLeft size={18}/></button></div></>}
    {notice&&<div className="notice" role="status">{notice}<button onClick={()=>setNotice('')}>إغلاق</button></div>}
   </section>
   <section className="trust-row" id="how"><div><span className="trust-icon"><MapPin/></span><b>تغطية المدن السورية</b><small>اختر مدينتك وابدأ</small></div><div><span className="trust-icon"><ShieldCheck/></span><b>سائقون معتمدون</b><small>مراجعة قبل التفعيل</small></div><div><span className="trust-icon"><Wallet/></span><b>دفع نقدي</b><small>ادفع مباشرة للسائق</small></div><div><span className="trust-icon"><Users/></span><b>لكل أفراد المجتمع</b><small>راكب وسائق في مكان واحد</small></div></section>
  </main>
  <footer id="help"><div className="footer-brand"><span className="brand-mark"><Navigation size={20}/></span><b>توصيلة TAWSiLA</b></div><span>من سوريا، وإلى كل مشوار.</span><small>© {new Date().getFullYear()} TAWSiLA. جميع الحقوق محفوظة.</small></footer>
 </div>
}