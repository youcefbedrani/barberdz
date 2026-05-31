import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Scissors, 
  Crown, 
  Smartphone, 
  ShieldCheck, 
  Users, 
  CheckCircle, 
  MapPin, 
  Star, 
  Clock, 
  Sparkles, 
  DollarSign 
} from 'lucide-react';

export default function LandingPage() {
  const { 
    setCurrentSpace, 
    setAuthMode, 
    setClientGender, 
    setSignupRole, 
    setSignupFormStep, 
    currentUser, 
    handleLogin 
  } = useApp();
  const [activeGenderTab, setActiveGenderTab] = useState('men');

  // Stats counting simulator (just static values or simple increment)
  const stats = [
    { label: 'عميل راضٍ', value: '+500', icon: Users },
    { label: 'حلاق معتمد', value: '+150', icon: Scissors },
    { label: 'حي في وهران', value: '+20', icon: MapPin },
    { label: 'تقييم متوسط', value: '4.9/5', icon: Star }
  ];

  const servicesMen = [
    { title: 'قص شعر', price: '2000-3000 دج', emoji: '✂️' },
    { title: 'حلاقة لحية', price: '1500-2500 دج', emoji: '🪒' },
    { title: 'مساج رأس', price: '1500 دج', emoji: '💆' },
    { title: 'حواجب', price: '500 دج', emoji: '👁️' },
    { title: 'كومبو VIP', price: '5000 دج', emoji: '💈' },
    { title: 'تلميع محلق', price: '3500 دج', emoji: '🎩' }
  ];

  const servicesWomen = [
    { title: 'قص شعر', price: '3500-5000 دج', emoji: '✂️' },
    { title: 'سشوار', price: '2000-3000 دج', emoji: '💇' },
    { title: 'صبغة', price: '4000-8000 دج', emoji: '🎨' },
    { title: 'تسريحة عروس', price: '8000-20000 دج', emoji: '💍' },
    { title: 'كيراتين', price: '5000-9000 دج', emoji: '✨' },
    { title: 'باقة عروس', price: '15000-25000 دج', emoji: '👑' }
  ];

  const handleBookNow = (gender) => {
    if (currentUser) {
      if (currentUser.role === 'client') {
        setClientGender(gender || currentUser.gender || 'male');
        setCurrentSpace('client');
      } else {
        setCurrentSpace(currentUser.role);
      }
      return;
    }
    setClientGender(gender);
    setAuthMode('signup');
    setSignupRole('client');
    setSignupFormStep(2); // Step 2A: Client form
    setCurrentSpace('auth');
  };

  const handleJoinAsAgent = () => {
    if (currentUser) {
      setCurrentSpace(currentUser.role);
      return;
    }
    setAuthMode('signup');
    setSignupRole('agent');
    setSignupFormStep(4); // Step 2B: Agent form
    setCurrentSpace('auth');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      
      {/* Dynamic Animated Particles Hero */}
      <section style={{ 
        position: 'relative', 
        padding: '6rem 1.5rem 8rem 1.5rem', 
        textAlign: 'center',
        background: 'linear-gradient(180deg, #050505 0%, #121212 100%)',
        overflow: 'hidden'
      }}>
        
        {/* Animated elements simulating scissors, crowns */}
        <div style={{
          position: 'absolute',
          top: '15%',
          right: '10%',
          opacity: 0.08,
          animation: 'float 6s ease-in-out infinite',
          color: '#B8860B'
        }}>
          <Crown size={120} />
        </div>
        <div style={{
          position: 'absolute',
          bottom: '20%',
          left: '12%',
          opacity: 0.08,
          animation: 'float 8s ease-in-out infinite alternate',
          color: '#B8860B'
        }}>
          <Scissors size={100} />
        </div>

        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <div style={{ 
              background: 'linear-gradient(135deg, #B8860B, #F5D97A)', 
              padding: '0.75rem', 
              borderRadius: '16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: 'var(--shadow-gold)'
            }}>
              <Crown size={32} color="#000" />
            </div>
            <h1 style={{ fontSize: '2.5rem', fontWeight: '800', letterSpacing: '-0.5px' }}>
              لو روا باربر <span style={{ color: 'var(--color-primary-light)' }}>👑 Le Roi Barber</span>
            </h1>
          </div>

          <h2 style={{ 
            fontSize: '3rem', 
            fontWeight: '800', 
            marginBottom: '1rem', 
            lineHeight: '1.2',
            background: 'linear-gradient(90deg, #F5D97A 0%, #B8860B 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            الحلاقة الملكية تأتيك أينما كنت
          </h2>
          
          <p className="hero-description" style={{ 
            color: 'var(--color-text-secondary)', 
            fontSize: '1.25rem', 
            maxWidth: '650px', 
            margin: '0 auto 2.5rem auto',
            lineHeight: '1.6'
          }}>
            احجز حلاقك المحترف والموثوق للحصول على جلسة حلاقة متميزة في راحة منزلك. يصل إليك في غضون ساعة واحدة.
          </p>

          <div className="hero-buttons" style={{ display: 'flex', gap: '1.25rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button 
              className="btn btn-primary"
              style={{ fontSize: '1.1rem', padding: '1rem 2.2rem' }}
              onClick={() => handleBookNow('male')}
            >
              <Crown size={20} />
              احجز الآن — للعملاء
            </button>
            <button 
              className="btn btn-outline-gold"
              style={{ fontSize: '1.1rem', padding: '1rem 2.2rem' }}
              onClick={handleJoinAsAgent}
            >
              <Scissors size={20} />
              انضم كحلاق محترف
            </button>
          </div>

        </div>
      </section>

      {/* Gender Selection Cards */}
      <section style={{ padding: '4rem 1.5rem', background: '#0D0D0D' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <h3 style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>اختر فئة الخدمة</h3>
            <p style={{ color: 'var(--color-text-secondary)' }}>خدمات مخصصة تلبي كافة احتياجاتك</p>
          </div>

          <div className="gender-cards-grid" style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', 
            gap: '2.5rem' 
          }}>
            {/* Men card */}
            <div className="card" style={{ 
              borderTop: '5px solid var(--color-accent-men)', 
              background: 'linear-gradient(180deg, rgba(30, 58, 95, 0.15) 0%, rgba(26, 26, 26, 0.95) 100%)',
              textAlign: 'center',
              padding: '2.5rem'
            }}>
              <span style={{ fontSize: '4rem', display: 'block', marginBottom: '1rem' }}>👨</span>
              <h4 style={{ fontSize: '1.6rem', marginBottom: '1.25rem', color: '#90CAF9' }}>خدمات الرجال</h4>
              
              <ul style={{ listStyle: 'none', padding: 0, marginBottom: '2rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', alignItems: 'center' }}>
                <li style={{ color: 'var(--color-text-primary)' }}>• قص وتصفيف الشعر</li>
                <li style={{ color: 'var(--color-text-primary)' }}>• تحديد وحلاقة اللحية</li>
                <li style={{ color: 'var(--color-text-primary)' }}>• ماسكات العناية بالبشرة</li>
                <li style={{ color: 'var(--color-text-primary)' }}>• تشذيب الحواجب</li>
              </ul>
              
              <p style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--color-primary-light)', marginBottom: '1.5rem' }}>
                يبدأ من <span style={{ fontSize: '1.5rem' }}>2000</span> دج
              </p>
              
              <button 
                className="btn w-full" 
                style={{ backgroundColor: 'var(--color-accent-men)', color: 'white' }}
                onClick={() => handleBookNow('male')}
              >
                احجز خدمة رجال
              </button>
            </div>

            {/* Women card */}
            <div className="card" style={{ 
              borderTop: '5px solid var(--color-accent-women)', 
              background: 'linear-gradient(180deg, rgba(107, 45, 78, 0.15) 0%, rgba(26, 26, 26, 0.95) 100%)',
              textAlign: 'center',
              padding: '2.5rem'
            }}>
              <span style={{ fontSize: '4rem', display: 'block', marginBottom: '1rem' }}>👩</span>
              <h4 style={{ fontSize: '1.6rem', marginBottom: '1.25rem', color: '#F48FB1' }}>خدمات السيدات</h4>
              
              <ul style={{ listStyle: 'none', padding: 0, marginBottom: '2rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', alignItems: 'center' }}>
                <li style={{ color: 'var(--color-text-primary)' }}>• تصفيف وقص الشعر</li>
                <li style={{ color: 'var(--color-text-primary)' }}>• سشوار وويفي</li>
                <li style={{ color: 'var(--color-text-primary)' }}>• صبغة وميش احترافي</li>
                <li style={{ color: 'var(--color-text-primary)' }}>• باقة العروس الفاخرة</li>
              </ul>
              
              <p style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--color-primary-light)', marginBottom: '1.5rem' }}>
                يبدأ من <span style={{ fontSize: '1.5rem' }}>3500</span> دج
              </p>
              
              <button 
                className="btn w-full" 
                style={{ backgroundColor: 'var(--color-accent-women)', color: 'white' }}
                onClick={() => handleBookNow('female')}
              >
                احجز خدمة سيدات
              </button>
            </div>

          </div>
        </div>
      </section>

      {/* How it Works Section */}
      <section style={{ padding: '4rem 1.5rem', background: '#121212', position: 'relative' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
            <h3 style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>كيف تعمل المنصة؟</h3>
            <p style={{ color: 'var(--color-text-secondary)' }}>ثلاث خطوات بسيطة للحصول على خدمتك</p>
          </div>

          <div className="steps-flex-container" style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'flex-start',
            gap: '2rem',
            position: 'relative',
            flexWrap: 'wrap'
          }}>
            
            {/* Step 1 */}
            <div style={{ flex: '1', minWidth: '240px', textAlign: 'center', zIndex: 2 }}>
              <div style={{ 
                width: '70px', 
                height: '70px', 
                borderRadius: '50%', 
                background: 'rgba(184, 134, 11, 0.15)', 
                color: 'var(--color-primary-light)', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                margin: '0 auto 1.5rem auto',
                fontSize: '1.5rem',
                fontWeight: 'bold',
                border: '2px solid var(--color-primary)'
              }}>
                1
              </div>
              <h4 style={{ fontSize: '1.2rem', marginBottom: '0.75rem' }}>اختر خدمتك</h4>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem', lineHeight: '1.5' }}>
                تصفح قائمة الخدمات المتوفرة للرجال أو السيدات واختر ما يناسبك مع التعديلات الإضافية.
              </p>
            </div>

            {/* Step 2 */}
            <div style={{ flex: '1', minWidth: '240px', textAlign: 'center', zIndex: 2 }}>
              <div style={{ 
                width: '70px', 
                height: '70px', 
                borderRadius: '50%', 
                background: 'rgba(184, 134, 11, 0.15)', 
                color: 'var(--color-primary-light)', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                margin: '0 auto 1.5rem auto',
                fontSize: '1.5rem',
                fontWeight: 'bold',
                border: '2px solid var(--color-primary)'
              }}>
                2
              </div>
              <h4 style={{ fontSize: '1.2rem', marginBottom: '0.75rem' }}>حدد موعدك وموقعك</h4>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem', lineHeight: '1.5' }}>
                اختر الوقت والتاريخ المناسبين لك، وحدد موقع منزلك بدقة عبر الخريطة التفاعلية.
              </p>
            </div>

            {/* Step 3 */}
            <div style={{ flex: '1', minWidth: '240px', textAlign: 'center', zIndex: 2 }}>
              <div style={{ 
                width: '70px', 
                height: '70px', 
                borderRadius: '50%', 
                background: 'rgba(184, 134, 11, 0.15)', 
                color: 'var(--color-primary-light)', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                margin: '0 auto 1.5rem auto',
                fontSize: '1.5rem',
                fontWeight: 'bold',
                border: '2px solid var(--color-primary)'
              }}>
                3
              </div>
              <h4 style={{ fontSize: '1.2rem', marginBottom: '0.75rem' }}>استقبل حلاقك</h4>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem', lineHeight: '1.5' }}>
                تتبع حلاقك مباشرة على الخريطة حتى وصوله لباب منزلك لتقديم تجربة حلاقة ملكية.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* Services Section with Toggle */}
      <section style={{ padding: '4rem 1.5rem', background: '#0D0D0D' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <h3 style={{ fontSize: '2rem', marginBottom: '1.5rem' }}>تصفح قائمة خدماتنا</h3>
            
            {/* Toggle switch */}
            <div style={{ 
              display: 'inline-flex', 
              background: 'var(--color-bg-surface)', 
              padding: '0.35rem', 
              borderRadius: '30px',
              border: '1px solid var(--color-border)'
            }}>
              <button 
                onClick={() => setActiveGenderTab('men')}
                style={{
                  background: activeGenderTab === 'men' ? 'var(--color-accent-men)' : 'transparent',
                  color: 'white',
                  border: 'none',
                  padding: '0.6rem 1.8rem',
                  borderRadius: '25px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  fontFamily: 'var(--font-display)',
                  transition: 'var(--transition-fast)'
                }}
              >
                👨 خدمات الرجال
              </button>
              <button 
                onClick={() => setActiveGenderTab('women')}
                style={{
                  background: activeGenderTab === 'women' ? 'var(--color-accent-women)' : 'transparent',
                  color: 'white',
                  border: 'none',
                  padding: '0.6rem 1.8rem',
                  borderRadius: '25px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  fontFamily: 'var(--font-display)',
                  transition: 'var(--transition-fast)'
                }}
              >
                👩 خدمات السيدات
              </button>
            </div>
          </div>

          {/* Services Grid */}
          <div className="grid services-grid" style={{ gap: '1.5rem' }}>
            {(activeGenderTab === 'men' ? servicesMen : servicesWomen).map((service, idx) => (
              <div key={idx} className="card card-gold" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '100%' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <span style={{ fontSize: '2rem' }}>{service.emoji}</span>
                    <span className="badge badge-warning">{service.price}</span>
                  </div>
                  <h4 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>{service.title}</h4>
                </div>
                <button 
                  className="btn btn-outline-gold w-full"
                  onClick={() => handleBookNow(activeGenderTab === 'men' ? 'male' : 'female')}
                >
                  احجز الآن
                </button>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* Trust & Safety Section */}
      <section style={{ padding: '4rem 1.5rem', background: '#121212' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <h3 style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>الأمان والموثوقية أولويتنا</h3>
            <p style={{ color: 'var(--color-text-secondary)' }}>نحرص على تقديم خدمة راقية بسلامة تامة</p>
          </div>

          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', 
            gap: '2rem' 
          }}>
            
            <div className="card" style={{ textAlign: 'center' }}>
              <div style={{ color: 'var(--color-primary)', display: 'inline-block', marginBottom: '1rem' }}>
                <ShieldCheck size={40} />
              </div>
              <h4 style={{ fontSize: '1.1rem', marginBottom: '0.75rem' }}>حلاقون موثوقون</h4>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.85rem', lineHeight: '1.5' }}>
                كل حلاق معتمد بشهادة كفاءة مهنية ويمتلك وسيلة تنقل خاصة لضمان السرعة.
              </p>
            </div>

            <div className="card" style={{ textAlign: 'center' }}>
              <div style={{ color: 'var(--color-primary)', display: 'inline-block', marginBottom: '1rem' }}>
                <CheckCircle size={40} />
              </div>
              <h4 style={{ fontSize: '1.1rem', marginBottom: '0.75rem' }}>هوية مؤكدة</h4>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.85rem', lineHeight: '1.5' }}>
                التحقق من بطاقة التعريف الوطنية والصور الشخصية قبل تفعيل حساب أي حلاق.
              </p>
            </div>

            <div className="card" style={{ textAlign: 'center' }}>
              <div style={{ color: 'var(--color-primary)', display: 'inline-block', marginBottom: '1rem' }}>
                <MapPin size={40} />
              </div>
              <h4 style={{ fontSize: '1.1rem', marginBottom: '0.75rem' }}>تتبع مباشر</h4>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.85rem', lineHeight: '1.5' }}>
                اعرف مكان حلاقك والمسافة المتبقية لوصوله إليك في الوقت الفعلي على الخريطة.
              </p>
            </div>

            <div className="card" style={{ textAlign: 'center' }}>
              <div style={{ color: 'var(--color-primary)', display: 'inline-block', marginBottom: '1rem' }}>
                <DollarSign size={40} />
              </div>
              <h4 style={{ fontSize: '1.1rem', marginBottom: '0.75rem' }}>دفع آمن</h4>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.85rem', lineHeight: '1.5' }}>
                ادفع نقداً عند اكتمال الخدمة أو عبر بطاقتك البنكية CIB / الذهبية أو Barid Pay بكل سهولة.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* Agent/Barber Recruitment Section */}
      <section style={{ padding: '5rem 1.5rem', background: '#0D0D0D', borderTop: '1px solid var(--color-border)' }}>
        <div className="container">
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', 
            gap: '3rem',
            alignItems: 'center'
          }}>
            
            {/* Description Column */}
            <div>
              <div style={{ 
                display: 'inline-block', 
                background: 'rgba(184, 134, 11, 0.15)', 
                color: 'var(--color-primary-light)', 
                padding: '0.4rem 1rem', 
                borderRadius: '20px', 
                fontSize: '0.85rem',
                fontWeight: 'bold',
                marginBottom: '1.25rem' 
              }}>
                انضم كشريك نجاح حلاق ✂️
              </div>
              <h3 style={{ fontSize: '2.25rem', fontWeight: '800', marginBottom: '1.5rem', lineHeight: '1.3' }}>
                هل أنت حلاق محترف؟ <br/>
                <span style={{ background: 'linear-gradient(90deg, #F5D97A 0%, #B8860B 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                  ابدأ بجني أرباح إضافية الآن
                </span>
              </h3>
              <p style={{ color: 'var(--color-text-secondary)', lineHeight: '1.6', marginBottom: '2rem' }}>
                انضم إلى منصة "لو روا باربر" كحلاق مستقل. نحن نربطك بآلاف العملاء في منطقتك، مما يتيح لك بناء جدول أعمالك الخاص وزيادة دخلك اليومي بمرونة تامة وبأفضل العمولات في السوق.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                  <div style={{ color: 'var(--color-primary-light)', background: 'rgba(255,255,255,0.03)', padding: '0.5rem', borderRadius: '8px' }}>
                    <DollarSign size={20} />
                  </div>
                  <div>
                    <h5 style={{ fontSize: '1rem', marginBottom: '0.25rem', color: 'white' }}>عمولة مجزية (70%)</h5>
                    <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.85rem' }}>تحصل على النصيب الأكبر من قيمة الخدمة مع شفافية كاملة ودفع فوري.</p>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                  <div style={{ color: 'var(--color-primary-light)', background: 'rgba(255,255,255,0.03)', padding: '0.5rem', borderRadius: '8px' }}>
                    <Clock size={20} />
                  </div>
                  <div>
                    <h5 style={{ fontSize: '1rem', marginBottom: '0.25rem', color: 'white' }}>مرونة كاملة في المواعيد</h5>
                    <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.85rem' }}>حدد أوقات فراغك وساعات عملك بحرية تامة من خلال تطبيق الحلاقين.</p>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                  <div style={{ color: 'var(--color-primary-light)', background: 'rgba(255,255,255,0.03)', padding: '0.5rem', borderRadius: '8px' }}>
                    <MapPin size={20} />
                  </div>
                  <div>
                    <h5 style={{ fontSize: '1rem', marginBottom: '0.25rem', color: 'white' }}>العمل بالقرب من موقعك</h5>
                    <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.85rem' }}>استقبل طلبات الحلاقة القريبة منك فقط لتقليل وقت وتكلفة التنقل.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Application CTA Card */}
            <div className="card card-gold" style={{ 
              padding: '2.5rem', 
              background: 'linear-gradient(135deg, rgba(26, 26, 26, 0.95) 0%, rgba(18, 18, 18, 0.95) 100%)',
              border: '1px solid var(--color-border)',
              borderRadius: '20px',
              boxShadow: 'var(--shadow-gold)'
            }}>
              <h4 style={{ fontSize: '1.25rem', color: 'white', marginBottom: '1rem', textAlign: 'center' }}>شروط الانضمام للمنصة</h4>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem', marginBottom: '1.5rem', textAlign: 'center' }}>نقبل النخبة فقط لتقديم حلاقة تليق بعملائنا الملوك:</p>
              
              <ul style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', listStyle: 'none', padding: 0, marginBottom: '2rem', fontSize: '0.9rem' }}>
                <li style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <CheckCircle size={16} color="var(--color-primary-light)" />
                  <span>شهادة كفاءة مهنية في الحلاقة أو خبرة معتبرة.</span>
                </li>
                <li style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <CheckCircle size={16} color="var(--color-primary-light)" />
                  <span>وسيلة تنقل خاصة (دراجة نارية أو سيارة 🚗 / 🏍️).</span>
                </li>
                <li style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <CheckCircle size={16} color="var(--color-primary-light)" />
                  <span>حقيبة معدات متكاملة ومعقمة بالكامل.</span>
                </li>
                <li style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <CheckCircle size={16} color="var(--color-primary-light)" />
                  <span>الالتزام بالنظافة الشخصية والتعامل الراقي مع الزبون.</span>
                </li>
              </ul>

              <button 
                className="btn btn-primary w-full" 
                style={{ padding: '1rem', fontSize: '1rem', fontWeight: 'bold' }}
                onClick={handleJoinAsAgent}
              >
                <Scissors size={18} />
                قدم طلب انضمامك كحلاق الآن
              </button>
            </div>

          </div>
        </div>
      </section>

      {/* Stats Counter Section */}
      <section style={{ 
        padding: '5rem 1.5rem', 
        background: 'linear-gradient(180deg, #121212 0%, #050505 100%)',
        borderTop: '1px solid var(--color-border)',
        borderBottom: '1px solid var(--color-border)'
      }}>
        <div className="container">
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
            gap: '2.5rem',
            textAlign: 'center' 
          }}>
            {stats.map((stat, idx) => (
              <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div style={{ 
                  color: 'var(--color-primary)', 
                  marginBottom: '1rem',
                  background: 'rgba(184, 134, 11, 0.08)',
                  padding: '0.85rem',
                  borderRadius: '50%'
                }}>
                  <stat.icon size={28} />
                </div>
                <h4 style={{ 
                  fontSize: '2.5rem', 
                  fontWeight: '800', 
                  color: 'var(--color-primary-light)', 
                  marginBottom: '0.25rem',
                  fontFamily: 'var(--font-display)' 
                }}>
                  {stat.value}
                </h4>
                <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.95rem' }}>{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ 
        background: '#050505', 
        padding: '4rem 1.5rem 2rem 1.5rem',
        borderTop: '1px solid var(--color-border)',
        color: 'var(--color-text-secondary)',
        fontSize: '0.9rem'
      }}>
        <div className="container">
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
            gap: '3rem',
            marginBottom: '3rem'
          }}>
            
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
                <Crown size={24} color="var(--color-primary)" />
                <h4 style={{ color: 'var(--color-text-primary)', fontSize: '1.25rem' }}>لو روا باربر</h4>
              </div>
              <p style={{ lineHeight: '1.6', fontSize: '0.85rem' }}>
                منصة الحلاقة والتجميل المنزلية الأولى في الجزائر. الحلاقة الملكية تأتيك أينما كنت.
              </p>
            </div>

            <div>
              <h5 style={{ color: 'var(--color-text-primary)', fontSize: '1rem', marginBottom: '1.25rem' }}>روابط سريعة</h5>
              <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <li><a href="#" style={{ color: 'inherit', textDecoration: 'none' }} onClick={(e) => { e.preventDefault(); handleBookNow('male'); }}>احجز خدمة</a></li>
                <li><a href="#" style={{ color: 'inherit', textDecoration: 'none' }} onClick={(e) => { e.preventDefault(); handleJoinAsAgent(); }}>انضم كحلاق</a></li>
                <li><a href="#" style={{ color: 'inherit', textDecoration: 'none' }} onClick={(e) => { e.preventDefault(); alert('📄 سياسة الخصوصية والشروط والأحكام لـ لو روا باربر قيد المراجعة القانونية.'); }}>الشروط والأحكام</a></li>
              </ul>
            </div>

            <div>
              <h5 style={{ color: 'var(--color-text-primary)', fontSize: '1rem', marginBottom: '1.25rem' }}>تواصل معنا</h5>
              <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <li>واتساب: 213555123456+</li>
                <li>البريد: support@leroibarber.dz</li>
                <li>العنوان: حي الكروم، وهران، الجزائر</li>
              </ul>
            </div>

            <div>
              <h5 style={{ color: 'var(--color-text-primary)', fontSize: '1rem', marginBottom: '1.25rem' }}>تطبيقات الهاتف</h5>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ 
                  background: '#1A1A1A', 
                  border: '1px solid var(--color-border)', 
                  borderRadius: '8px', 
                  padding: '0.5rem 1rem', 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '0.5rem',
                  cursor: 'pointer'
                }}>
                  <Smartphone size={20} color="var(--color-primary-light)" />
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '0.7rem', color: 'var(--color-text-secondary)' }}>تحميل من</div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 'bold', color: 'white' }}>Google Play Store</div>
                  </div>
                </div>

                <div style={{ 
                  background: '#1A1A1A', 
                  border: '1px solid var(--color-border)', 
                  borderRadius: '8px', 
                  padding: '0.5rem 1rem', 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '0.5rem',
                  cursor: 'pointer'
                }}>
                  <Smartphone size={20} color="var(--color-primary-light)" />
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '0.7rem', color: 'var(--color-text-secondary)' }}>تحميل من</div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 'bold', color: 'white' }}>Apple App Store</div>
                  </div>
                </div>
              </div>
            </div>

          </div>

          <div style={{ 
            borderTop: '1px solid var(--color-border)', 
            paddingTop: '1.5rem', 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1rem',
            fontSize: '0.8rem'
          }}>
            <div>جميع الحقوق محفوظة © لو روا باربر 2026</div>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <a href="#" style={{ color: 'inherit' }}>فيسبوك</a>
              <a href="#" style={{ color: 'inherit' }}>إنستغرام</a>
              <a href="#" style={{ color: 'inherit' }}>واتساب</a>
            </div>
            {/* Quick access tabs for developer review */}
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button onClick={() => handleLogin('', '', 'client', 'male')} className="btn" style={{ padding: '0.2rem 0.5rem', fontSize: '0.7rem', background: 'var(--color-accent-men)', color: 'white' }}>دخول عميل 👨</button>
              <button onClick={() => handleLogin('', '', 'client', 'female')} className="btn" style={{ padding: '0.2rem 0.5rem', fontSize: '0.7rem', background: 'var(--color-accent-women)', color: 'white' }}>دخول عميل 👩</button>
              <button onClick={() => handleLogin('', '', 'agent')} className="btn" style={{ padding: '0.2rem 0.5rem', fontSize: '0.7rem', background: 'var(--color-bg-card)', color: 'var(--color-primary-light)' }}>دخول حلاق ✂️</button>
              <button onClick={() => handleLogin('', '', 'admin')} className="btn" style={{ padding: '0.2rem 0.5rem', fontSize: '0.7rem', background: 'var(--color-primary-dark)', color: 'white' }}>دخول مدير 🛡️</button>
            </div>
          </div>
        </div>
      </footer>

    </div>
  );
}
