import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import InteractiveMap from './InteractiveMap';
import { 
  Home, 
  Calendar, 
  Map, 
  MessageSquare, 
  User, 
  Wallet, 
  MapPin, 
  Bell, 
  Menu, 
  ChevronRight, 
  Star, 
  Clock, 
  Scissors, 
  DollarSign, 
  Sparkles, 
  Phone, 
  Plus, 
  Check, 
  Copy, 
  Share2, 
  LogOut,
  Crown
} from 'lucide-react';

export default function ClientSpace() {
  const { 
    currentUser, 
    handleLogout, 
    clientGender, setClientGender, 
    agents, 
    bookings, 
    servicesMen, 
    servicesWomen,
    createBooking,
    activeTrackerBooking, setActiveTrackerBooking,
    trackerStep, setTrackerStep,
    trackerLocation,
    walletPoints, setWalletPoints,
    notifications,
    rateBooking,
    updateBookingStatus,
    deleteNotification,
    setCurrentSpace
  } = useApp();

  // Active tab navigation
  const [activeTab, setActiveTab] = useState('home'); // home, bookings, track, support, profile, wallet
  
  // Custom alerts inside client app
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  // Booking Flow parameters
  const [bookingStep, setBookingStep] = useState(0); // 0: Home view, 1 to 7: booking steps
  const [selectedService, setSelectedService] = useState(null);
  const [serviceOptions, setServiceOptions] = useState({
    hairLength: 'قصير',
    cutStyle: 'عصري',
    extras: []
  });
  const [selectedAgent, setSelectedAgent] = useState(null);
  const [selectedDate, setSelectedDate] = useState('2026-06-01');
  const [selectedTime, setSelectedTime] = useState('12:00');
  const [bookingAddress, setBookingAddress] = useState('حي الكروم، بناية 12، الطابق الثالث، وهران');
  const [bookingCoords, setBookingCoords] = useState({ lat: 35.6987, lng: -0.6349 });
  const [additionalAddressDetails, setAdditionalAddressDetails] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [useLoyaltyPoints, setUseLoyaltyPoints] = useState(false);

  // Completed booking review modal
  const [reviewBooking, setReviewBooking] = useState(null);
  const [ratingStars, setRatingStars] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  // Active theme based on context
  const themeClass = clientGender === 'female' ? 'theme-women' : 'theme-men';
  
  // Available services list based on user gender
  const currentServicesList = clientGender === 'female' ? servicesWomen : servicesMen;

  // Track cancellation countdown (10 min)
  const [cancelTimer, setCancelTimer] = useState(600); // 10 minutes in seconds
  useEffect(() => {
    let interval;
    if (activeTrackerBooking && trackerStep < 2 && cancelTimer > 0) {
      interval = setInterval(() => {
        setCancelTimer(prev => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [activeTrackerBooking, trackerStep, cancelTimer]);

  // If there's an active tracking booking, auto route to the track tab
  useEffect(() => {
    if (activeTrackerBooking && activeTab !== 'track') {
      setActiveTab('track');
    }
  }, [activeTrackerBooking]);

  // Trigger review modal when active tracking booking transitions to completed on backend
  useEffect(() => {
    if (activeTrackerBooking) {
      const currentBooking = bookings.find(b => b.id === activeTrackerBooking.id);
      if (currentBooking) {
        if (currentBooking.status === 'completed') {
          setReviewBooking(currentBooking);
          setActiveTrackerBooking(null);
          setTrackerStep(0);
        } else if (currentBooking.status === 'cancelled') {
          alert('تم إلغاء الحجز من النظام.');
          setActiveTrackerBooking(null);
          setTrackerStep(0);
        }
      }
    }
  }, [bookings, activeTrackerBooking]);

  const handleStartBooking = (service) => {
    if (!service) {
      alert('الرجاء اختيار خدمة صالحة للمتابعة.');
      return;
    }
    setSelectedService(service);
    // Preset default options
    setServiceOptions({
      hairLength: 'قصير',
      cutStyle: 'عصري',
      extras: []
    });
    setBookingStep(1); // Start configuration flow
  };

  const calculateTotalPrice = () => {
    if (!selectedService) return 0;
    let basePrice = selectedService.priceMin;
    if (serviceOptions.hairLength === 'طويل') basePrice += 500;
    if (serviceOptions.hairLength === 'طويل جداً') basePrice += 1000;
    
    // Add-on extras
    serviceOptions.extras.forEach(extra => {
      if (extra === 'beard') basePrice += 1000;
      if (extra === 'massage') basePrice += 500;
      if (extra === 'mask') basePrice += 800;
      if (extra === 'heat') basePrice += 1200;
    });

    return basePrice;
  };

  const executeCheckout = async () => {
    const finalPrice = calculateTotalPrice() - (useLoyaltyPoints ? 1200 : 0) + 200; // Price - loyalty + transport fee (200DZD)
    const newBooking = await createBooking({
      serviceName: selectedService.name + (serviceOptions.extras.length > 0 ? ' + إضافات' : ''),
      price: finalPrice,
      agent: selectedAgent || agents.find(a => a.status === 'active' && a.isAvailable) || agents[0],
      date: selectedDate,
      time: selectedTime,
      address: bookingAddress,
      paymentMethod,
      usePoints: useLoyaltyPoints,
      coords: bookingCoords
    });
    
    if (newBooking) {
      if (paymentMethod === 'card') {
        localStorage.setItem('last_booking_id', newBooking.id);
        setCurrentSpace('slickpay-checkout');
      } else {
        setCancelTimer(600);
        setBookingStep(7); // Show confirmation page
      }
    }
  };

  const submitReview = async () => {
    if (reviewBooking) {
      await rateBooking(reviewBooking.id, ratingStars, reviewComment);
      alert('تم إرسال تقييمك بنجاح! شكراً لك على تقييم حلاقك الملكي ⭐');
      setReviewBooking(null);
      setRatingStars(5);
      setReviewComment('');
    }
  };

  const shareReferralCode = () => {
    alert('تم نسخ رابط الإحالة لـ WhatsApp! أرسله لأصدقائك للحصول على خصومات.');
  };

  return (
    <div className={`main-wrapper ${themeClass}`} style={{ background: 'var(--color-bg-dark)', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      
      {/* Top Header bar */}
      <header style={{ 
        background: 'var(--glass-bg)', 
        borderBottom: '1px solid var(--color-border)', 
        padding: '1rem 1.5rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        position: 'sticky',
        top: 0,
        zIndex: 500
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ 
            background: 'var(--color-accent-bg)', 
            padding: '0.4rem', 
            borderRadius: '8px',
            border: '1px solid var(--color-accent)'
          }}>
            <Crown size={18} color="var(--color-accent)" />
          </div>
          <span style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>مرحباً، {currentUser?.fullName || 'أحمد'} 👑</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {/* Gender switch helper */}
          <select 
            value={clientGender} 
            onChange={(e) => setClientGender(e.target.value)}
            style={{
              background: 'rgba(255,255,255,0.05)',
              color: 'var(--color-text-primary)',
              border: '1px solid var(--color-border)',
              borderRadius: '8px',
              padding: '0.35rem 0.65rem',
              fontSize: '0.8rem',
              outline: 'none',
              cursor: 'pointer'
            }}
          >
            <option value="male">قسم الرجال 👨</option>
            <option value="female">قسم السيدات 👩</option>
          </select>

          <button 
            style={{ background: 'none', border: 'none', color: 'var(--color-text-primary)', cursor: 'pointer', position: 'relative' }}
            onClick={() => setNotificationsOpen(!notificationsOpen)}
          >
            <Bell size={20} />
            {notifications && notifications.length > 0 && (
              <span style={{ 
                position: 'absolute', 
                top: '-6px', 
                left: '-6px', 
                background: 'var(--color-danger)', 
                color: 'white',
                fontSize: '0.65rem',
                fontWeight: 'bold',
                minWidth: '16px',
                height: '16px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '0 3px'
              }}>
                {notifications.length}
              </span>
            )}
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>
            <MapPin size={16} />
            <span>وهران 🇩🇿</span>
          </div>
        </div>
      </header>

      {/* Notifications Drawer */}
      {notificationsOpen && (
        <div className="card" style={{ 
          position: 'absolute', 
          top: '65px', 
          left: '1.5rem', 
          width: '320px', 
          zIndex: 800, 
          border: '1.5px solid var(--color-primary)',
          boxShadow: 'var(--shadow-lg)'
        }}>
          <h4 style={{ marginBottom: '1rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.5rem' }}>الإشعارات والتنبيهات 🔔</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '250px', overflowY: 'auto' }}>
            {notifications && notifications.length > 0 ? (
              notifications.map((notif, idx) => (
                <div key={notif.id || idx} style={{ padding: '0.6rem 0.75rem', background: 'rgba(255,255,255,0.03)', borderRadius: '8px', fontSize: '0.85rem', borderRight: `3px solid ${notif.type === 'success' ? 'var(--color-success)' : notif.type === 'warning' ? '#F5D97A' : notif.type === 'danger' ? 'var(--color-danger)' : '#29B6F6'}` }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 'bold', marginBottom: '0.15rem' }}>
                    <span>{notif.title}</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <span style={{ fontSize: '0.7rem', color: 'var(--color-text-secondary)', fontWeight: 'normal' }}>{notif.time || 'الآن'}</span>
                      <button 
                        onClick={() => deleteNotification(notif.id)}
                        style={{ background: 'none', border: 'none', color: 'var(--color-danger)', cursor: 'pointer', fontSize: '1rem', padding: '0 2px', display: 'flex', alignItems: 'center' }}
                        title="حذف"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                  <p style={{ color: 'var(--color-text-secondary)', lineHeight: '1.2' }}>{notif.body}</p>
                </div>
              ))
            ) : (
              <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.85rem', textAlign: 'center', padding: '1rem' }}>لا توجد إشعارات حالياً</p>
            )}
          </div>
          <button className="btn btn-secondary w-full" style={{ padding: '0.4rem', marginTop: '1rem', fontSize: '0.8rem' }} onClick={() => setNotificationsOpen(false)}>إغلاق</button>
        </div>
      )}

      {/* Core Main Area */}
      <main style={{ flex: 1, padding: '1.5rem', paddingBottom: '90px', width: '100%', maxWidth: '960px', margin: '0 auto' }}>
        
        {/* CLIENT BOOKING FLOW WORKSPACE */}
        {bookingStep > 0 && (
          <div className="card card-gold animate-slideup" style={{ marginBottom: '2rem' }}>
            
            {/* Step progress indicators */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <button 
                  onClick={() => setBookingStep(prev => prev > 1 ? prev - 1 : 0)} 
                  style={{ background: 'none', border: 'none', color: 'var(--color-text-secondary)', cursor: 'pointer' }}
                >
                  <ChevronRight size={20} />
                </button>
                <h3 style={{ fontSize: '1.2rem' }}>
                  {bookingStep === 1 && 'الخطوة 1: تفاصيل الخدمة'}
                  {bookingStep === 2 && 'الخطوة 2: خيارات الخدمة'}
                  {bookingStep === 3 && 'الخطوة 3: اختيار الحلاق'}
                  {bookingStep === 4 && 'الخطوة 4: تاريخ وموعد الحجز'}
                  {bookingStep === 5 && 'الخطوة 5: تأكيد العنوان'}
                  {bookingStep === 6 && 'الخطوة 6: تفاصيل الدفع'}
                  {bookingStep === 7 && 'تم الحجز بنجاح!'}
                </h3>
              </div>
              <span style={{ fontSize: '0.85rem', color: 'var(--color-primary-light)' }}>الخطوة {bookingStep} من 6</span>
            </div>

            {/* Step 1: Select Category Service catalog (redundant verification) */}
            {bookingStep === 1 && (
              <div>
                <p style={{ color: 'var(--color-text-secondary)', marginBottom: '1rem' }}>تأكيد الخدمة المطلوبة:</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', background: 'rgba(255,255,255,0.03)', borderRadius: '12px', border: '1px solid var(--color-border)', marginBottom: '2rem' }}>
                  <span style={{ fontSize: '2.5rem' }}>{selectedService?.icon}</span>
                  <div>
                    <h4 style={{ fontSize: '1.1rem' }}>{selectedService?.name}</h4>
                    <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.85rem' }}>المدة المقدرة: {selectedService?.duration} دقيقة</p>
                  </div>
                  <div style={{ marginRight: 'auto', textAlign: 'left' }}>
                    <span className="badge badge-warning">{selectedService?.priceMin} - {selectedService?.priceMax} دج</span>
                  </div>
                </div>
                <button className="btn btn-accent w-full" onClick={() => setBookingStep(2)}>متابعة</button>
              </div>
            )}

            {/* Step 2: Configure options & Add-ons (Dynamic Price adjustment!) */}
            {bookingStep === 2 && (
              <div>
                <h4 style={{ fontSize: '1rem', marginBottom: '1rem', color: 'var(--color-text-primary)' }}>خيارات التخصيص والخدمات الإضافية:</h4>
                
                {/* Hair Length options */}
                <div className="form-group">
                  <label className="form-label">طول الشعر</label>
                  <div className="radio-group">
                    <label className="radio-btn">
                      <input 
                        type="radio" 
                        name="hairLength" 
                        value="قصير"
                        checked={serviceOptions.hairLength === 'قصير'}
                        onChange={() => setServiceOptions({ ...serviceOptions, hairLength: 'قصير' })}
                      />
                      قصير
                    </label>
                    <label className="radio-btn">
                      <input 
                        type="radio" 
                        name="hairLength" 
                        value="متوسط"
                        checked={serviceOptions.hairLength === 'متوسط'}
                        onChange={() => setServiceOptions({ ...serviceOptions, hairLength: 'متوسط' })}
                      />
                      متوسط
                    </label>
                    <label className="radio-btn">
                      <input 
                        type="radio" 
                        name="hairLength" 
                        value="طويل"
                        checked={serviceOptions.hairLength === 'طويل'}
                        onChange={() => setServiceOptions({ ...serviceOptions, hairLength: 'طويل' })}
                      />
                      طويل (+500 دج)
                    </label>
                  </div>
                </div>

                {/* Cut style selection */}
                <div className="form-group">
                  <label className="form-label">نوع القص والتسريحة</label>
                  <div className="radio-group">
                    <label className="radio-btn">
                      <input 
                        type="radio" 
                        name="cutStyle" 
                        value="عصري"
                        checked={serviceOptions.cutStyle === 'عصري'}
                        onChange={() => setServiceOptions({ ...serviceOptions, cutStyle: 'عصري' })}
                      />
                      عصري / فيد
                    </label>
                    <label className="radio-btn">
                      <input 
                        type="radio" 
                        name="cutStyle" 
                        value="كلاسيكي"
                        checked={serviceOptions.cutStyle === 'كلاسيكي'}
                        onChange={() => setServiceOptions({ ...serviceOptions, cutStyle: 'كلاسيكي' })}
                      />
                      كلاسيكي
                    </label>
                  </div>
                </div>

                {/* Add-ons checkbox options */}
                <div className="form-group" style={{ marginTop: '1.5rem' }}>
                  <label className="form-label">إضافات وتدليل (اختر ما تريد):</label>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.5rem' }}>
                    
                    {clientGender === 'male' ? (
                      <>
                        <label className="checkbox-btn">
                          <input 
                            type="checkbox" 
                            checked={serviceOptions.extras.includes('beard')}
                            onChange={(e) => {
                              const extras = e.target.checked 
                                ? [...serviceOptions.extras, 'beard'] 
                                : serviceOptions.extras.filter(x => x !== 'beard');
                              setServiceOptions({ ...serviceOptions, extras });
                            }}
                          />
                          🪒 لحية وتحديد بالخيط (+1000 دج)
                        </label>
                        <label className="checkbox-btn">
                          <input 
                            type="checkbox" 
                            checked={serviceOptions.extras.includes('massage')}
                            onChange={(e) => {
                              const extras = e.target.checked 
                                ? [...serviceOptions.extras, 'massage'] 
                                : serviceOptions.extras.filter(x => x !== 'massage');
                              setServiceOptions({ ...serviceOptions, extras });
                            }}
                          />
                          💆 مساج استرخائي للرأس والرقبة (+500 دج)
                        </label>
                      </>
                    ) : (
                      <>
                        <label className="checkbox-btn">
                          <input 
                            type="checkbox" 
                            checked={serviceOptions.extras.includes('mask')}
                            onChange={(e) => {
                              const extras = e.target.checked 
                                ? [...serviceOptions.extras, 'mask'] 
                                : serviceOptions.extras.filter(x => x !== 'mask');
                              setServiceOptions({ ...serviceOptions, extras });
                            }}
                          />
                          💆 ماسك مغذي للشعر الكيراتين (+800 دج)
                        </label>
                        <label className="checkbox-btn">
                          <input 
                            type="checkbox" 
                            checked={serviceOptions.extras.includes('heat')}
                            onChange={(e) => {
                              const extras = e.target.checked 
                                ? [...serviceOptions.extras, 'heat'] 
                                : serviceOptions.extras.filter(x => x !== 'heat');
                              setServiceOptions({ ...serviceOptions, extras });
                            }}
                          />
                          ✨ قناع حراري لحماية الشعر (+1200 دج)
                        </label>
                      </>
                    )}
                  </div>
                </div>

                {/* Simulated Live Updated Total */}
                <div style={{ 
                  background: 'rgba(184, 134, 11, 0.08)', 
                  border: '1px solid var(--glass-border)', 
                  padding: '1rem', 
                  borderRadius: '12px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginTop: '2rem',
                  marginBottom: '1.5rem'
                }}>
                  <span style={{ fontWeight: 'bold' }}>السعر التقريبي المحدث للخدمة:</span>
                  <span style={{ fontSize: '1.4rem', fontWeight: 'bold', color: 'var(--color-primary-light)' }}>{calculateTotalPrice()} دج</span>
                </div>

                <button className="btn btn-accent w-full" onClick={() => setBookingStep(3)}>اختر الحلاق التالي</button>
              </div>
            )}

            {/* Step 3: Choose Agent */}
            {bookingStep === 3 && (
              <div>
                <p style={{ color: 'var(--color-text-secondary)', marginBottom: '1.5rem' }}>اختر حلاقك المفضل من المتوفرين بالقرب منك:</p>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
                  
                  {/* Select any available option */}
                  <div 
                    className="card" 
                    style={{ 
                      cursor: 'pointer', 
                      background: selectedAgent === null ? 'rgba(184, 134, 11, 0.1)' : 'rgba(255,255,255,0.03)',
                      borderColor: selectedAgent === null ? 'var(--color-primary)' : 'var(--color-border)' 
                    }}
                    onClick={() => setSelectedAgent(null)}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <div style={{ width: '45px', height: '45px', borderRadius: '50%', background: 'linear-gradient(135deg, #B8860B, #F5D97A)', display: 'flex', alignItems: 'center', justifyCenter: 'center', fontSize: '1.25rem', color: '#000', fontWeight: 'bold', justifyContent: 'center' }}>
                        👑
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <h4 style={{ fontSize: '1.05rem' }}>حلاق ملكي متاح عشوائي</h4>
                        <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.8rem' }}>الحصول على أول حلاق يقبل طلبك بسرعة</p>
                      </div>
                    </div>
                  </div>

                  {/* Agents list based on gender filter */}
                  {agents
                    .filter(a => a.status === 'active' && a.isAvailable && (a.speciality === 'كلاهما' || a.speciality === (clientGender === 'male' ? 'رجال' : 'سيدات')))
                    .map((agent) => (
                      <div 
                        key={agent.id}
                        className="card" 
                        style={{ 
                          cursor: 'pointer', 
                          background: selectedAgent?.id === agent.id ? 'rgba(184, 134, 11, 0.1)' : 'rgba(255,255,255,0.03)',
                          borderColor: selectedAgent?.id === agent.id ? 'var(--color-primary)' : 'var(--color-border)' 
                        }}
                        onClick={() => setSelectedAgent(agent)}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                          <img 
                            src={agent.id === 'agent-1' 
                              ? 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100' 
                              : (agent.id === 'agent-2' ? 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100' : 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=100')} 
                            alt={agent.name} 
                            style={{ width: '50px', height: '50px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--color-primary)' }}
                          />
                          <div style={{ textAlign: 'right' }}>
                            <h4 style={{ fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                              {agent.name}
                              <span style={{ fontSize: '0.8rem', color: '#FFD700', display: 'inline-flex', alignItems: 'center' }}>
                                <Star size={12} fill="#FFD700" style={{ marginLeft: '2px' }} />
                                {agent.rating}
                              </span>
                            </h4>
                            <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.8rem' }}>
                              متخصص: {agent.speciality} | وسيلة: {agent.vehicle}
                            </p>
                            <p style={{ color: 'var(--color-success)', fontSize: '0.75rem', marginTop: '0.2rem' }}>
                              ✅ متاح الآن (على بعد 2.3 كم)
                            </p>
                          </div>
                        </div>
                      </div>
                    ))
                  }

                </div>
                <button className="btn btn-accent w-full" onClick={() => setBookingStep(4)}>تحديد الموعد</button>
              </div>
            )}

            {/* Step 4: Date & Time */}
            {bookingStep === 4 && (
              <div>
                <p style={{ color: 'var(--color-text-secondary)', marginBottom: '1.25rem' }}>اختر موعد زيارة الحلاق:</p>
                
                {/* Calendar simulation */}
                <div style={{ marginBottom: '1.5rem' }}>
                  <label className="form-label">اختر اليوم</label>
                  <div style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto', paddingBottom: '0.5rem', marginTop: '0.5rem' }}>
                    {[
                      { day: 'الاثنين', num: '1', date: '2026-06-01' },
                      { day: 'الثلاثاء', num: '2', date: '2026-06-02' },
                      { day: 'الأربعاء', num: '3', date: '2026-06-03' },
                      { day: 'الخميس', num: '4', date: '2026-06-04' },
                      { day: 'الجمعة', num: '5', date: '2026-06-05' }
                    ].map((d, idx) => (
                      <div 
                        key={idx}
                        onClick={() => setSelectedDate(d.date)}
                        style={{
                          background: selectedDate === d.date ? 'var(--color-accent)' : 'rgba(255,255,255,0.03)',
                          border: '1px solid var(--color-border)',
                          padding: '0.75rem 1rem',
                          borderRadius: '12px',
                          textAlign: 'center',
                          cursor: 'pointer',
                          minWidth: '75px',
                          transition: 'var(--transition-fast)'
                        }}
                      >
                        <div style={{ fontSize: '0.8rem', color: selectedDate === d.date ? 'white' : 'var(--color-text-secondary)' }}>{d.day}</div>
                        <div style={{ fontSize: '1.2rem', fontWeight: 'bold', marginTop: '0.2rem' }}>{d.num}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Time Slots (Gold = active, Gray = inactive) */}
                <div style={{ marginBottom: '2rem' }}>
                  <label className="form-label">المواعيد المتاحة اليوم</label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.5rem', marginTop: '0.5rem' }}>
                    {[
                      { time: '09:00', active: true },
                      { time: '10:30', active: false },
                      { time: '12:00', active: true },
                      { time: '13:30', active: true },
                      { time: '15:00', active: false },
                      { time: '16:30', active: true },
                      { time: '18:00', active: true },
                      { time: '19:30', active: false }
                    ].map((t, idx) => (
                      <button 
                        key={idx}
                        disabled={!t.active}
                        onClick={() => setSelectedTime(t.time)}
                        style={{
                          background: selectedTime === t.time ? 'var(--color-accent)' : (t.active ? 'rgba(184, 134, 11, 0.08)' : 'rgba(255,255,255,0.01)'),
                          color: selectedTime === t.time ? 'white' : (t.active ? 'var(--color-primary-light)' : 'rgba(255,255,255,0.15)'),
                          border: `1px solid ${selectedTime === t.time ? 'var(--color-accent)' : (t.active ? 'rgba(184, 134, 11, 0.2)' : 'var(--color-border)')}`,
                          padding: '0.6rem 0',
                          borderRadius: '8px',
                          cursor: t.active ? 'pointer' : 'not-allowed',
                          fontFamily: 'var(--font-body)',
                          fontWeight: 'bold',
                          fontSize: '0.85rem'
                        }}
                      >
                        {t.time}
                      </button>
                    ))}
                  </div>
                </div>

                <button className="btn btn-accent w-full" onClick={() => setBookingStep(5)}>متابعة وتأكيد العنوان</button>
              </div>
            )}

            {/* Step 5: Address confirmation */}
            {bookingStep === 5 && (
              <div>
                <p style={{ color: 'var(--color-text-secondary)', marginBottom: '1.25rem' }}>تأكيد موقعك في وهران لتوصيل الخدمة:</p>
                
                {/* Interactive Leaflet Map for location selection */}
                <div style={{ height: '280px', width: '100%', marginBottom: '1.5rem', position: 'relative' }}>
                  <InteractiveMap 
                    mode="select"
                    markerPosition={[bookingCoords.lat, bookingCoords.lng]}
                    onChange={(coords) => setBookingCoords(coords)}
                  />
                  <span style={{ 
                    position: 'absolute', 
                    bottom: '10px', 
                    right: '10px', 
                    background: 'rgba(0,0,0,0.85)', 
                    padding: '0.3rem 0.6rem', 
                    borderRadius: '4px', 
                    fontSize: '0.75rem',
                    color: 'white',
                    zIndex: 1000,
                    border: '1px solid var(--color-border)'
                  }}>
                    📍 الإحداثيات: {bookingCoords.lat.toFixed(4)}, {bookingCoords.lng.toFixed(4)} (اسحب الدبوس لتغيير موقعك)
                  </span>
                </div>

                <div className="form-group">
                  <label className="form-label">العنوان التفصيلي</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    value={bookingAddress}
                    onChange={(e) => setBookingAddress(e.target.value)}
                    placeholder="الشارع، البناية، الطابق"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">تعليمات إضافية للحلاق (اختياري)</label>
                  <textarea 
                    className="form-textarea" 
                    value={additionalAddressDetails}
                    onChange={(e) => setAdditionalAddressDetails(e.target.value)}
                    placeholder="رقم الشقة، الجرس، علامة مميزة بالقرب من المنزل..."
                    rows={2}
                  />
                </div>

                <button className="btn btn-accent w-full" onClick={() => setBookingStep(6)}>متابعة لملخص الدفع</button>
              </div>
            )}

            {/* Step 6: Checkout Summary & Payment Selection */}
            {bookingStep === 6 && (
              <div>
                <h4 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>ملخص طلب الحجز الملكي:</h4>
                
                <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--color-border)', borderRadius: '12px', padding: '1rem', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
                  <div style={{ display: 'flex', justifyBetween: 'space-between', marginBottom: '0.5rem', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--color-text-secondary)' }}>الخدمة الأساسية:</span>
                    <span>{selectedService?.name}</span>
                  </div>
                  <div style={{ display: 'flex', justifyBetween: 'space-between', marginBottom: '0.5rem', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--color-text-secondary)' }}>الحلاق المختص:</span>
                    <span>{selectedAgent ? selectedAgent.name : 'أول حلاق ملكي متاح'}</span>
                  </div>
                  <div style={{ display: 'flex', justifyBetween: 'space-between', marginBottom: '0.5rem', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--color-text-secondary)' }}>تاريخ الموعد:</span>
                    <span>{selectedDate} — الساعة {selectedTime}</span>
                  </div>
                  <div style={{ display: 'flex', justifyBetween: 'space-between', marginBottom: '0.5rem', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--color-text-secondary)' }}>العنوان:</span>
                    <span>{bookingAddress}</span>
                  </div>
                  
                  <hr style={{ borderColor: 'var(--color-border)', margin: '0.75rem 0' }} />

                  <div style={{ display: 'flex', justifyBetween: 'space-between', marginBottom: '0.5rem', justifyContent: 'space-between' }}>
                    <span>سعر الخدمة:</span>
                    <span>{calculateTotalPrice()} دج</span>
                  </div>
                  <div style={{ display: 'flex', justifyBetween: 'space-between', marginBottom: '0.5rem', justifyContent: 'space-between' }}>
                    <span>رسوم تنقل الحلاق:</span>
                    <span>200 دج</span>
                  </div>
                  
                  {walletPoints >= 1200 && (
                    <div style={{ margin: '0.75rem 0 0.5rem 0' }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-primary-light)', cursor: 'pointer' }}>
                        <input 
                          type="checkbox" 
                          checked={useLoyaltyPoints} 
                          onChange={() => setUseLoyaltyPoints(!useLoyaltyPoints)}
                          style={{ accentColor: 'var(--color-primary)' }}
                        />
                        استخدام نقاط الولاء (-1200 دج خصم)
                      </label>
                    </div>
                  )}

                  <hr style={{ borderColor: 'var(--color-border)', margin: '0.75rem 0' }} />

                  <div style={{ display: 'flex', justifyBetween: 'space-between', fontWeight: 'bold', fontSize: '1.1rem', justifyContent: 'space-between', color: 'var(--color-primary-light)' }}>
                    <span>المجموع النهائي:</span>
                    <span>{calculateTotalPrice() - (useLoyaltyPoints ? 1200 : 0) + 200} دج</span>
                  </div>
                </div>

                {/* Payment Methods */}
                <div className="form-group" style={{ marginBottom: '2rem' }}>
                  <label className="form-label">طريقة الدفع</label>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.5rem' }}>
                    <label className="card" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.85rem', cursor: 'pointer', background: paymentMethod === 'cash' ? 'rgba(184,134,11,0.08)' : 'rgba(255,255,255,0.01)', borderColor: paymentMethod === 'cash' ? 'var(--color-primary)' : 'var(--color-border)' }}>
                      <input type="radio" name="payment" value="cash" checked={paymentMethod === 'cash'} onChange={() => setPaymentMethod('cash')} style={{ accentColor: 'var(--color-primary)' }} />
                      <span>💵 دفع نقداً عند الوصول للمنزل (Cash)</span>
                    </label>

                    <label className="card" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.85rem', cursor: 'pointer', background: paymentMethod === 'card' ? 'rgba(184,134,11,0.08)' : 'rgba(255,255,255,0.01)', borderColor: paymentMethod === 'card' ? 'var(--color-primary)' : 'var(--color-border)' }}>
                      <input type="radio" name="payment" value="card" checked={paymentMethod === 'card'} onChange={() => setPaymentMethod('card')} style={{ accentColor: 'var(--color-primary)' }} />
                      <span>💳 دفع إلكتروني بالبطاقة البنكية CIB / الذهبية (عبر Slickpay) 💳</span>
                    </label>

                    <label className="card" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.85rem', cursor: 'pointer', background: paymentMethod === 'barid' ? 'rgba(184,134,11,0.08)' : 'rgba(255,255,255,0.01)', borderColor: paymentMethod === 'barid' ? 'var(--color-primary)' : 'var(--color-border)' }}>
                      <input type="radio" name="payment" value="barid" checked={paymentMethod === 'barid'} onChange={() => setPaymentMethod('barid')} style={{ accentColor: 'var(--color-primary)' }} />
                      <span>📬 Barid Pay (بريد باي)</span>
                    </label>
                  </div>
                </div>

                <button className="btn btn-primary w-full" onClick={executeCheckout}>
                  ✅ تأكيد الحجز والطلب
                </button>
              </div>
            )}

            {/* Step 7: Confirmation Screen */}
            {bookingStep === 7 && (
              <div style={{ textAlign: 'center', padding: '2rem 1rem' }}>
                <div style={{ 
                  width: '80px', 
                  height: '80px', 
                  borderRadius: '50%', 
                  background: 'rgba(46, 125, 82, 0.1)', 
                  border: '3px solid var(--color-success)', 
                  display: 'inline-flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  marginBottom: '1.5rem',
                  color: 'var(--color-success)'
                }}>
                  <Check size={44} strokeWidth={3} />
                </div>
                
                <h3 style={{ fontSize: '1.8rem', color: 'white', marginBottom: '0.5rem' }}>تم الحجز بنجاح! 🎉</h3>
                <p style={{ color: 'var(--color-text-secondary)', marginBottom: '2rem' }}>لقد أرسلنا طلبك. حلاقك الملكي في طريقه إليك الآن.</p>

                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                  <button 
                    className="btn btn-primary"
                    onClick={() => {
                      setBookingStep(0);
                      setActiveTab('track');
                    }}
                  >
                    📍 تتبع الحلاق مباشرة
                  </button>
                  <button 
                    className="btn btn-secondary"
                    onClick={() => setBookingStep(0)}
                  >
                    العودة للرئيسية
                  </button>
                </div>
              </div>
            )}

          </div>
        )}

        {/* TAB 1: CLIENT HOME */}
        {activeTab === 'home' && bookingStep === 0 && (
          <div className="animate-slideup">
            
            {/* Gender aware promo banner */}
            <div className="card" style={{ 
              background: clientGender === 'female' 
                ? 'linear-gradient(135deg, var(--color-accent-women) 0%, #151515 100%)' 
                : 'linear-gradient(135deg, var(--color-accent-men) 0%, #151515 100%)',
              border: '1.5px solid var(--color-primary)',
              borderRadius: '20px',
              padding: '2.5rem 2rem',
              marginBottom: '2rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '1.5rem'
            }}>
              <div>
                <span className="badge badge-warning" style={{ marginBottom: '0.75rem' }}>🔥 عرض ملكي لفترة محدودة</span>
                <h3 style={{ fontSize: '1.8rem', marginBottom: '0.5rem' }}>
                  {clientGender === 'female' ? '💇 خدمات السيدات — حلاقتك في بيتك' : '✂️ خدمات الرجال — احجز حلاقك الآن'}
                </h3>
                <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.95rem' }}>احجز حلاقك المعتمد الآن. أول تنقل وتوصيل مجاني بالكامل!</p>
              </div>
              <button 
                className="btn btn-primary" 
                onClick={() => handleStartBooking(currentServicesList[0])}
                style={{ fontSize: '1rem', padding: '0.9rem 2rem' }}
              >
                حجز فوري سريع
              </button>
            </div>

            {/* Quick service horizontal scroll */}
            <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>الخدمات الأكثر طلباً</h3>
            <div style={{ 
              display: 'flex', 
              gap: '1rem', 
              overflowX: 'auto', 
              paddingBottom: '1rem',
              marginBottom: '2.5rem'
            }}>
              {currentServicesList.map((service) => (
                <div 
                  key={service.id}
                  onClick={() => handleStartBooking(service)}
                  className="card card-gold" 
                  style={{ 
                    minWidth: '150px', 
                    textAlign: 'center', 
                    padding: '1.25rem 1rem',
                    cursor: 'pointer',
                    flexShrink: 0
                  }}
                >
                  <span style={{ fontSize: '2.5rem', display: 'block', marginBottom: '0.5rem' }}>{service.icon}</span>
                  <span style={{ fontWeight: 'bold', fontSize: '0.95rem', display: 'block', marginBottom: '0.25rem' }}>{service.name}</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{service.priceMin} دج</span>
                </div>
              ))}
            </div>

            {/* Simulated static app promo banner */}
            <div className="card" style={{ background: 'linear-gradient(90deg, #1f1d1a 0%, #121212 100%)', border: '1px solid var(--color-border)', padding: '1.25rem', borderRadius: '14px', marginBottom: '2.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ background: 'var(--color-primary-dark)', padding: '0.5rem', borderRadius: '8px', color: '#000' }}>
                <Sparkles size={20} />
              </div>
              <div>
                <strong style={{ fontSize: '0.95rem', color: 'white' }}>🎉 كود الإحالة الترويجي</strong>
                <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.8rem', marginTop: '0.15rem' }}>شارك كود الإحالة الخاص بك مع أصدقائك للحصول على خصم 200 دج لك ولهما في الحجز القادم!</p>
              </div>
            </div>

            {/* Horizontal list of agents */}
            <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>حلاقون موثوقون بالقرب منك</h3>
            <div className="grid services-grid" style={{ gap: '1.5rem' }}>
              {agents
                .filter(a => a.status === 'active' && a.isAvailable && (a.speciality === 'كلاهما' || a.speciality === (clientGender === 'male' ? 'رجال' : 'سيدات')))
                .map((agent) => (
                  <div key={agent.id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '1.25rem' }}>
                      <img 
                        src={agent.id === 'agent-1' 
                          ? 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100' 
                          : (agent.id === 'agent-2' ? 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100' : 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=100')} 
                        style={{ width: '60px', height: '60px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--color-primary)' }}
                        alt={agent.name}
                      />
                      <div>
                        <h4 style={{ fontSize: '1.1rem' }}>{agent.name}</h4>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.8rem', color: '#FFD700', marginTop: '0.15rem' }}>
                          <Star size={12} fill="#FFD700" />
                          <span>{agent.rating} ({agent.services} خدمة)</span>
                        </div>
                      </div>
                    </div>
                    
                    <div style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', display: 'flex', flexDirection: 'column', gap: '0.25rem', marginBottom: '1.25rem' }}>
                      <span>🛵 وسيلة النقل: {agent.vehicle}</span>
                      <span>📍 نطاق التغطية: وهران (على بعد 2.3 كم)</span>
                    </div>

                    <button className="btn btn-outline-gold w-full" onClick={() => handleStartBooking(currentServicesList[0])}>
                      احجز الآن
                    </button>
                  </div>
                ))
              }
            </div>

          </div>
        )}

        {/* TAB 2: CLIENT BOOKINGS HISTORY */}
        {activeTab === 'bookings' && (
          <div className="animate-slideup">
            <h3 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>تاريخ حجوزاتي</h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {bookings.map((booking) => (
                <div key={booking.id} className="card" style={{ padding: '1.25rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                    <div>
                      <span style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)', display: 'block', marginBottom: '0.25rem' }}>رقم الحجز: {booking.id}</span>
                      <h4 style={{ fontSize: '1.1rem' }}>{booking.serviceName}</h4>
                      <span style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', display: 'flex', alignItems: 'center', gap: '0.25rem', marginTop: '0.25rem' }}>
                        <Clock size={14} />
                        {booking.scheduledAt}
                      </span>
                    </div>
                    
                    <div>
                      {booking.status === 'completed' && <span className="badge badge-success">✓ مكتملة</span>}
                      {booking.status === 'cancelled' && <span className="badge badge-danger">✕ ملغاة</span>}
                      {booking.status === 'confirmed' && <span className="badge badge-warning">● مؤكدة (قادمة)</span>}
                      {booking.status === 'in_progress' && <span className="badge badge-info">● جارية الآن</span>}
                    </div>
                  </div>

                  <hr style={{ borderColor: 'var(--color-border)', marginBottom: '1rem' }} />

                  <div style={{ display: 'flex', justifyBetween: 'space-between', alignItems: 'center', fontSize: '0.9rem', justifyContent: 'space-between' }}>
                    <div>
                      <span style={{ color: 'var(--color-text-secondary)' }}>الحلاق: </span>
                      <strong>{booking.agentName}</strong>
                    </div>
                    <div>
                      <span style={{ color: 'var(--color-text-secondary)' }}>المبلغ: </span>
                      <strong style={{ color: 'var(--color-primary-light)' }}>{booking.price} دج</strong>
                    </div>
                  </div>

                  {/* Actions based on status */}
                  <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1.25rem', justifyContent: 'flex-end' }}>
                    {booking.status === 'completed' && !booking.clientRating && (
                      <button 
                        className="btn btn-primary" 
                        style={{ padding: '0.4rem 1rem', fontSize: '0.8rem' }}
                        onClick={() => {
                          setReviewBooking(booking);
                          setRatingStars(5);
                        }}
                      >
                        ⭐ قيم الخدمة
                      </button>
                    )}
                    {booking.status === 'completed' && (
                      <button 
                        className="btn btn-outline-gold" 
                        style={{ padding: '0.4rem 1rem', fontSize: '0.8rem' }}
                        onClick={() => handleStartBooking(currentServicesList[0])}
                      >
                        إعادة الحجز
                      </button>
                    )}
                    {booking.status === 'confirmed' && (
                      <button 
                        className="btn btn-danger" 
                        style={{ padding: '0.4rem 1rem', fontSize: '0.8rem' }}
                        onClick={() => {
                          alert('تم إلغاء الحجز بنجاح وسيتم إرجاع المبلغ إذا تم الدفع إلكترونياً.');
                          booking.status = 'cancelled';
                          // Force state update
                          setActiveTrackerBooking(null);
                        }}
                      >
                        إلغاء الحجز
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Star Rating modal */}
            {reviewBooking && (
              <div className="card" style={{ 
                position: 'fixed', 
                top: '50%', 
                left: '50%', 
                transform: 'translate(-50%, -50%)', 
                zIndex: 999, 
                width: '90%', 
                maxWidth: '400px',
                boxShadow: '0 0 30px rgba(0,0,0,0.8)',
                border: '1px solid var(--color-primary)'
              }}>
                <h4 style={{ fontSize: '1.2rem', marginBottom: '1rem', textAlign: 'center' }}>
                  كيف كانت تجربتك مع {reviewBooking.agentName}؟
                </h4>

                <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center', marginBottom: '1.5rem' }}>
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button 
                      key={s}
                      onClick={() => setRatingStars(s)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                    >
                      <Star size={32} fill={s <= ratingStars ? '#FFD700' : 'none'} color={s <= ratingStars ? '#FFD700' : 'var(--color-border)'} />
                    </button>
                  ))}
                </div>

                <div className="form-group">
                  <label className="form-label">أضف تعليقك...</label>
                  <textarea 
                    className="form-textarea"
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="اكتب رأيك بصراحة لمساعدة الآخرين..."
                    rows={3}
                  />
                </div>

                <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
                  <button className="btn btn-primary w-full" onClick={submitReview}>إرسال التقييم</button>
                  <button className="btn btn-secondary w-full" onClick={() => setReviewBooking(null)}>إلغاء</button>
                </div>
              </div>
            )}

          </div>
        )}

        {/* TAB 3: LIVE TRACKING SYSTEM */}
        {activeTab === 'track' && (
          <div className="animate-slideup">
            <h3 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>تتبع حلاقك مباشرة 📍</h3>
            
            {activeTrackerBooking ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                
                {/* Real Leaflet Live Map */}
                <div style={{ height: '320px', width: '100%', position: 'relative', marginBottom: '1rem' }}>
                  <InteractiveMap 
                    mode="track"
                    clientPosition={[activeTrackerBooking.coords?.lat || 35.6987, activeTrackerBooking.coords?.lng || -0.6349]}
                    barberPosition={[trackerLocation.lat, trackerLocation.lng]}
                  />
                  <span style={{ 
                    position: 'absolute', 
                    bottom: '10px', 
                    right: '10px', 
                    background: 'rgba(0,0,0,0.85)', 
                    padding: '0.3rem 0.6rem', 
                    borderRadius: '4px', 
                    fontSize: '0.75rem',
                    color: 'white',
                    zIndex: 1000,
                    border: '1px solid var(--color-border)'
                  }}>
                    📍 موقع الحلاق الحالي: {trackerLocation.lat.toFixed(4)}, {trackerLocation.lng.toFixed(4)}
                  </span>
                </div>

                {/* Tracker details card */}
                <div className="card">
                  <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '1.25rem' }}>
                    <img 
                      src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100" 
                      style={{ width: '50px', height: '50px', borderRadius: '50%', objectFit: 'cover' }}
                      alt={activeTrackerBooking.agentName}
                    />
                    <div>
                      <h4 style={{ fontSize: '1.1rem' }}>{activeTrackerBooking.agentName}</h4>
                      <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.8rem' }}>على متن دراجة نارية 🏍️ | متخصص رجال</p>
                    </div>
                    <a 
                      href={`tel:${activeTrackerBooking.agentPhone}`} 
                      className="btn"
                      style={{ marginRight: 'auto', background: 'var(--color-success)', color: 'white', padding: '0.5rem 0.75rem', borderRadius: '8px' }}
                    >
                      <Phone size={18} />
                    </a>
                  </div>

                  {/* Timeline */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', paddingRight: '1rem', borderRight: '2px solid var(--color-border)', position: 'relative' }}>
                    
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', position: 'relative' }}>
                      <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: 'var(--color-success)', position: 'absolute', right: '-17px' }}></div>
                      <span style={{ fontWeight: trackerStep === 0 ? 'bold' : 'normal', color: trackerStep >= 0 ? 'white' : 'var(--color-text-secondary)' }}>تم تأكيد الحجز من الإدارة ✓</span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', position: 'relative' }}>
                      <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: trackerStep >= 1 ? 'var(--color-success)' : 'var(--color-border)', position: 'absolute', right: '-17px' }}></div>
                      <span style={{ fontWeight: trackerStep === 1 ? 'bold' : 'normal', color: trackerStep >= 1 ? 'white' : 'var(--color-text-secondary)' }}>
                        الحلاق في الطريق (ETA: {trackerStep === 1 ? '23 دقيقة' : 'وصل'}) 🏍️
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', position: 'relative' }}>
                      <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: trackerStep >= 2 ? 'var(--color-success)' : 'var(--color-border)', position: 'absolute', right: '-17px' }}></div>
                      <span style={{ fontWeight: trackerStep === 2 ? 'bold' : 'normal', color: trackerStep >= 2 ? 'white' : 'var(--color-text-secondary)' }}>الحلاق وصل للمنزل 🔔</span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', position: 'relative' }}>
                      <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: trackerStep >= 3 ? 'var(--color-success)' : 'var(--color-border)', position: 'absolute', right: '-17px' }}></div>
                      <span style={{ fontWeight: trackerStep === 3 ? 'bold' : 'normal', color: trackerStep >= 3 ? 'white' : 'var(--color-text-secondary)' }}>الخدمة جارية الآن ✂️</span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', position: 'relative' }}>
                      <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: trackerStep >= 4 ? 'var(--color-success)' : 'var(--color-border)', position: 'absolute', right: '-17px' }}></div>
                      <span style={{ fontWeight: trackerStep === 4 ? 'bold' : 'normal', color: trackerStep >= 4 ? 'white' : 'var(--color-text-secondary)' }}>اكتملت الخدمة بنجاح 🎉</span>
                    </div>

                  </div>

                  {/* Cancel rules */}
                  {trackerStep < 2 && (
                    <div style={{ marginTop: '2rem', textAlign: 'center' }}>
                      {cancelTimer > 0 ? (
                        <div>
                          <p style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)', marginBottom: '0.75rem' }}>
                            يمكنك إلغاء الحجز مجاناً خلال: <strong>{Math.floor(cancelTimer / 60)}:{(cancelTimer % 60).toString().padStart(2, '0')}</strong> دقيقة
                          </p>
                          <button 
                            className="btn btn-danger w-full"
                            onClick={async () => {
                              await updateBookingStatus(activeTrackerBooking.id, 'cancelled');
                              alert('تم إلغاء الحجز بنجاح.');
                              setActiveTrackerBooking(null);
                            }}
                          >
                            إلغاء الحجز
                          </button>
                        </div>
                      ) : (
                        <p style={{ fontSize: '0.8rem', color: 'var(--color-danger)' }}>
                          ⚠️ مضى أكثر من 10 دقائق على الحجز. لا يمكنك الإلغاء الآن إلا بالتواصل مع الإدارة.
                        </p>
                      )}
                    </div>
                  )}

                  {/* Dev buttons to step transition of map dot */}
                  <div style={{ display: 'flex', gap: '0.25rem', marginTop: '1.5rem', justifyContent: 'center', borderTop: '1px solid var(--color-border)', paddingTop: '1rem' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', alignSelf: 'center', marginLeft: '0.5rem' }}>محاكاة حالة الحلاق:</span>
                    <button onClick={() => setTrackerStep(1)} className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.7rem' }}>طريق 🏍️</button>
                    <button onClick={() => { setTrackerStep(2); alert('الحلاق وصل للموقع وبانتظار العميل.'); }} className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.7rem' }}>وصل 🔔</button>
                    <button onClick={() => setTrackerStep(3)} className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.7rem' }}>حلاقة ✂️</button>
                    <button onClick={() => {
                      setTrackerStep(4);
                      alert('اكتملت الخدمة! تم إضافة 200 نقطة ولاء لمحفظتك.');
                      setWalletPoints(prev => prev + 200);
                    }} className="btn btn-success" style={{ padding: '0.2rem 0.5rem', fontSize: '0.7rem' }}>أكمل 🎉</button>
                  </div>

                </div>

              </div>
            ) : (
              <div className="card" style={{ textAlign: 'center', padding: '3rem 1rem' }}>
                <p style={{ color: 'var(--color-text-secondary)', marginBottom: '1.5rem' }}>لا يوجد حجز نشط حالياً لتتبعه.</p>
                <button className="btn btn-primary" onClick={() => handleStartBooking(currentServicesList[0])}>
                  احجز خدمتك الآن
                </button>
              </div>
            )}

          </div>
        )}

        {/* TAB 4: SUPPORT (WhatsApp Link) */}
        {activeTab === 'support' && (
          <div className="animate-slideup" style={{ textAlign: 'center' }}>
            <h3 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>💬 مركز الدعم والمساعدة</h3>
            
            <div className="card card-gold" style={{ maxWidth: '500px', margin: '0 auto', padding: '2.5rem' }}>
              <span style={{ fontSize: '4rem', display: 'block', marginBottom: '1rem' }}>👑</span>
              <h4 style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>هل تحتاج لمساعدة؟</h4>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.95rem', lineHeight: '1.6', marginBottom: '2rem' }}>
                نحن متواجدون لخدمتك على مدار الساعة. تواصل مباشرة مع فريق خدمة العملاء لو روا باربر لحل أي مشكلة أو للاستفسار.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <a 
                  href="https://wa.me/213555123456" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="btn btn-success"
                  style={{ fontSize: '1.05rem', padding: '0.9rem' }}
                >
                  💬 تواصل عبر واتساب (WhatsApp)
                </a>

                <a 
                  href="tel:+213555123456" 
                  className="btn btn-secondary"
                  style={{ fontSize: '1.05rem', padding: '0.9rem' }}
                >
                  📞 اتصل هاتفياً بالدعم الفني
                </a>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: CLIENT PROFILE */}
        {activeTab === 'profile' && (
          <div className="animate-slideup">
            <h3 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>حسابي الشخصي 👤</h3>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem' }}>
              
              {/* Profile Card Summary */}
              <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
                <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'var(--color-accent-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', border: '2px solid var(--color-accent)' }}>
                  👤
                </div>
                <div>
                  <h4 style={{ fontSize: '1.3rem' }}>{currentUser?.fullName}</h4>
                  <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.85rem', marginTop: '0.2rem' }}>عضو منذ: ماي 2026 | رقم الهاتف: {currentUser?.phone}</p>
                  <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                    <span className="badge badge-warning">عميل VIP 👑</span>
                    <span className="badge badge-info">{bookings.filter(b => b.status === 'completed').length} خدمات منجزة</span>
                  </div>
                </div>
              </div>

              {/* Edit Information Form */}
              <div className="card card-gold">
                <h4 style={{ fontSize: '1.1rem', marginBottom: '1.25rem' }}>تعديل المعلومات الشخصية</h4>
                <div className="form-group">
                  <label className="form-label">الاسم الكامل</label>
                  <input type="text" className="form-input" defaultValue={currentUser?.fullName} />
                </div>
                <div className="form-group">
                  <label className="form-label">رقم الهاتف</label>
                  <input type="text" className="form-input" defaultValue={currentUser?.phone} style={{ direction: 'ltr', textAlign: 'right' }} disabled />
                </div>
                <div className="form-group">
                  <label className="form-label">العنوان الافتراضي المحفوظ</label>
                  <input type="text" className="form-input" defaultValue={bookingAddress} />
                </div>
                <button className="btn btn-primary" onClick={() => alert('تم حفظ التعديلات بنجاح!')}>حفظ التعديلات</button>
              </div>

              {/* Security section */}
              <div className="card">
                <h4 style={{ fontSize: '1.1rem', marginBottom: '1.25rem' }}>الأمان وكلمة المرور</h4>
                <div className="form-group">
                  <label className="form-label">كلمة المرور الحالية</label>
                  <input type="password" className="form-input" placeholder="••••••••" />
                </div>
                <div className="form-group">
                  <label className="form-label">كلمة المرور الجديدة</label>
                  <input type="password" className="form-input" placeholder="••••••••" />
                </div>
                <button className="btn btn-secondary" onClick={() => alert('تم تغيير كلمة المرور بنجاح!')}>تغيير كلمة المرور</button>
              </div>

              {/* Technical Support Link */}
              <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                  <h4 style={{ fontSize: '1.1rem' }}>مركز الدعم والمساعدة 💬</h4>
                  <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.85rem', marginTop: '0.2rem' }}>تواصل مع خدمة العملاء لحل أي مشاكل أو استفسارات</p>
                </div>
                <button className="btn btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }} onClick={() => setActiveTab('support')}>تواصل معنا</button>
              </div>

              {/* Signout button */}
              <button 
                className="btn btn-danger w-full"
                onClick={handleLogout}
                style={{ gap: '0.5rem' }}
              >
                <LogOut size={18} />
                تسجيل الخروج من الحساب
              </button>

            </div>
          </div>
        )}

        {/* TAB 6: WALLET & LOYALTY */}
        {activeTab === 'wallet' && (
          <div className="animate-slideup">
            <h3 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>محفظتي ونقاط الولاء 💰</h3>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem' }}>
              
              {/* Balance card */}
              <div className="card" style={{ 
                background: 'linear-gradient(135deg, var(--color-primary-dark) 0%, var(--color-bg-card) 100%)',
                border: '1.5px solid var(--color-primary)',
                padding: '2.5rem 2rem',
                textAlign: 'center'
              }}>
                <span style={{ fontSize: '1rem', color: 'var(--color-text-secondary)', display: 'block', marginBottom: '0.5rem' }}>رصيدك الحالي من نقاط الولاء</span>
                <h4 style={{ fontSize: '3rem', fontWeight: '800', color: 'var(--color-primary-light)', marginBottom: '0.5rem', fontFamily: 'var(--font-display)' }}>
                  {walletPoints} نقطة
                </h4>
                <p style={{ color: 'white', fontWeight: 'bold' }}>
                  = {walletPoints} دج خصم تلقائي متاح لحجزك القادم!
                </p>
              </div>

              {/* Referral code section */}
              <div className="card card-gold">
                <h4 style={{ fontSize: '1.1rem', marginBottom: '0.75rem' }}>اربح المزيد من النقاط 🎁</h4>
                <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.85rem', lineHeight: '1.5', marginBottom: '1.5rem' }}>
                  أرسل كود الإحالة الخاص بك لأصدقائك. عند قيامهم بأول حجز، ستحصل أنت على 200 نقطة (خصم 200 دج) وسيحصلون هم أيضاً على خصم ترحيبي!
                </p>

                <div style={{ 
                  display: 'flex', 
                  background: 'var(--color-bg-surface)', 
                  border: '1px solid var(--color-border)', 
                  borderRadius: '12px', 
                  padding: '0.75rem 1rem', 
                  alignItems: 'center', 
                  justifyContent: 'space-between',
                  marginBottom: '1rem'
                }}>
                  <strong style={{ fontSize: '1.25rem', letterSpacing: '2px', color: 'var(--color-primary-light)' }}>ROI-BARBER-2026</strong>
                  
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button 
                      onClick={() => {
                        navigator.clipboard.writeText('ROI-BARBER-2026');
                        alert('تم نسخ كود الإحالة!');
                      }}
                      className="btn btn-secondary"
                      style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                    >
                      <Copy size={16} />
                    </button>
                    <button 
                      onClick={shareReferralCode}
                      className="btn btn-success"
                      style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                    >
                      <Share2 size={16} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Points history table */}
              <div className="card">
                <h4 style={{ fontSize: '1.1rem', marginBottom: '1.25rem' }}>سجل حركات النقاط</h4>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'right', fontSize: '0.85rem' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid var(--color-border)', color: 'var(--color-text-secondary)' }}>
                        <th style={{ padding: '0.75rem 0.5rem' }}>التاريخ</th>
                        <th style={{ padding: '0.75rem 0.5rem' }}>العملية</th>
                        <th style={{ padding: '0.75rem 0.5rem' }}>النقاط</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                        <td style={{ padding: '0.75rem 0.5rem' }}>2026-05-30</td>
                        <td>نقاط حجز منجز (B-1002)</td>
                        <td style={{ color: 'var(--color-success)', fontWeight: 'bold' }}>+200 نقطة</td>
                      </tr>
                      <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                        <td style={{ padding: '0.75rem 0.5rem' }}>2026-05-20</td>
                        <td>خصم ترحيبي عند التسجيل</td>
                        <td style={{ color: 'var(--color-success)', fontWeight: 'bold' }}>+1000 نقطة</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          </div>
        )}

      </main>

      {/* Bottom Mobile Navigation Bar */}
      <nav className="mobile-nav">
        <button 
          className={`mobile-nav-item ${activeTab === 'home' ? 'active' : ''}`}
          onClick={() => { setActiveTab('home'); setBookingStep(0); }}
        >
          <Home size={22} />
          <span>الرئيسية</span>
        </button>

        <button 
          className={`mobile-nav-item ${activeTab === 'bookings' ? 'active' : ''}`}
          onClick={() => { setActiveTab('bookings'); setBookingStep(0); }}
        >
          <Calendar size={22} />
          <span>حجوزاتي</span>
        </button>

        <button 
          className={`mobile-nav-item ${activeTab === 'track' ? 'active' : ''}`}
          onClick={() => { setActiveTab('track'); setBookingStep(0); }}
        >
          <Map size={22} />
          <span>التتبع</span>
        </button>

        <button 
          className={`mobile-nav-item ${activeTab === 'wallet' ? 'active' : ''}`}
          onClick={() => { setActiveTab('wallet'); setBookingStep(0); }}
        >
          <Wallet size={22} />
          <span>المحفظة</span>
        </button>

        <button 
          className={`mobile-nav-item ${activeTab === 'profile' ? 'active' : ''}`}
          onClick={() => { setActiveTab('profile'); setBookingStep(0); }}
        >
          <User size={22} />
          <span>حسابي</span>
        </button>
      </nav>

    </div>
  );
}
