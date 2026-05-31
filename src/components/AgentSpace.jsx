import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import InteractiveMap from './InteractiveMap';
import { 
  Home, 
  Calendar, 
  DollarSign, 
  Bell, 
  User, 
  Phone, 
  MapPin, 
  CheckSquare, 
  Clock, 
  Star, 
  Briefcase, 
  Sliders, 
  Award, 
  Map,
  FileText,
  LogOut
} from 'lucide-react';

export default function AgentSpace() {
  const { 
    currentUser, 
    handleLogout, 
    agentAvailable, setAgentAvailable, 
    incomingOrder, setIncomingOrder, 
    playAlertSound,
    bookings, setBookings,
    addNotification,
    updateBookingStatus,
    agentSchedule, setAgentSchedule,
    notifications,
    deleteNotification,
    updateAgentAvailability
  } = useApp();

  const [activeTab, setActiveTab] = useState('home'); // home, schedule, earnings, notifications, profile
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [earningsPeriod, setEarningsPeriod] = useState('day'); // day, week, month
  
  // Simulated active job details
  const [activeJob, setActiveJob] = useState(null);
  const [jobSteps, setJobSteps] = useState({
    arrived: false,
    started: false,
    completed: false
  });

  // Earnings history tabs
  const [earningsTab, setEarningsTab] = useState('month'); // today, week, month, all

  // Agent specialties tags
  const [specialties, setSpecialties] = useState(['قص رجالي', 'حلاقة لحية', 'مساج رأس', 'قص أطفال']);
  const [newTagText, setNewTagText] = useState('');

  // Handle incoming order countdown timer
  useEffect(() => {
    let interval;
    if (incomingOrder && incomingOrder.countdown > 0) {
      interval = setInterval(() => {
        setIncomingOrder(prev => {
          if (!prev) return null;
          if (prev.countdown <= 1) {
            // Dismiss automatically if time expires
            return null;
          }
          return { ...prev, countdown: prev.countdown - 1 };
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [incomingOrder]);

  // Synchronize active job from bookings database on mount/refresh
  useEffect(() => {
    if (currentUser && bookings) {
      if (!activeJob) {
        const ongoingBooking = bookings.find(b => 
          b.agentId === currentUser.id && 
          (b.status === 'on_the_way' || b.status === 'arrived' || b.status === 'in_progress')
        );
        if (ongoingBooking) {
          setActiveJob({
            id: ongoingBooking.id,
            clientName: ongoingBooking.clientName,
            service: ongoingBooking.serviceName,
            price: ongoingBooking.price,
            net: Math.round(ongoingBooking.price * 0.7),
            address: ongoingBooking.address,
            phone: ongoingBooking.agentPhone || '+213 555 99 88 77',
            distance: '2.5 كم',
            coords: ongoingBooking.coords
          });
          setJobSteps({
            arrived: ongoingBooking.status === 'arrived' || ongoingBooking.status === 'in_progress',
            started: ongoingBooking.status === 'in_progress',
            completed: false
          });
        }
      } else {
        const dbBooking = bookings.find(b => b.id === activeJob.id);
        if (dbBooking) {
          if (dbBooking.status === 'completed' || dbBooking.status === 'cancelled') {
            setActiveJob(null);
            setJobSteps({ arrived: false, started: false, completed: false });
          } else {
            setJobSteps(prev => {
              const nextArrived = dbBooking.status === 'arrived' || dbBooking.status === 'in_progress';
              const nextStarted = dbBooking.status === 'in_progress';
              if (prev.arrived !== nextArrived || prev.started !== nextStarted) {
                return {
                  arrived: nextArrived,
                  started: nextStarted,
                  completed: false
                };
              }
              return prev;
            });
          }
        }
      }
    }
  }, [bookings, currentUser, activeJob]);

  const acceptOrder = () => {
    // Convert incoming order to active job
    setActiveJob({
      id: incomingOrder.id,
      clientName: incomingOrder.clientName,
      service: incomingOrder.service,
      price: incomingOrder.totalPrice,
      net: incomingOrder.netEarning,
      address: 'حي الكروم، بناية 8، الطابق الأول، وهران',
      phone: '+213 555 99 88 77',
      distance: incomingOrder.distance
    });
    setIncomingOrder(null);
    setJobSteps({ arrived: false, started: false, completed: false });
    addNotification('تم قبول الطلب بنجاح', 'انطلق الآن للعميل لتقديم الخدمة.', 'success');
  };

  const declineOrder = () => {
    setIncomingOrder(null);
  };

  const completeJobStep = (step) => {
    setJobSteps(prev => {
      const updated = { ...prev, [step]: true };
      
      if (step === 'arrived') {
        updateBookingStatus(activeJob.id, 'arrived');
        addNotification('الحلاق وصل!', 'أخبرنا العميل بوصولك للموقع.', 'info');
      } else if (step === 'started') {
        updateBookingStatus(activeJob.id, 'in_progress');
        addNotification('بدء الخدمة', 'الخدمة جارية الآن بنجاح.', 'info');
      } else if (step === 'completed') {
        updateBookingStatus(activeJob.id, 'completed');
        addNotification('اكتملت الخدمة', `مبروك! ربحت ${activeJob.net} دج من هذه الخدمة. 💰`, 'success');
        
        // Clear active job
        alert(`تم إنهاء الخدمة بنجاح! تم تحصيل ${activeJob.price} دج نقداً.`);
        setActiveJob(null);
      }
      
      return updated;
    });
  };

  const addNewSpecialty = () => {
    if (!newTagText.trim()) return;
    setSpecialties(prev => [...prev, newTagText.trim()]);
    setNewTagText('');
  };

  const removeSpecialty = (tag) => {
    setSpecialties(prev => prev.filter(t => t !== tag));
  };

  return (
    <div style={{ background: 'var(--color-bg-dark)', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      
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
            background: 'rgba(184, 134, 11, 0.1)', 
            padding: '0.4rem', 
            borderRadius: '8px',
            border: '1px solid var(--color-primary)'
          }}>
            <Sliders size={18} color="var(--color-primary)" />
          </div>
          <span style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>مرحباً، {currentUser?.fullName || 'محمد'} ✂️</span>
        </div>

        {/* Status Toggle Button (Prominent in top header) */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div className="card" style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '0.75rem', 
            padding: '0.35rem 0.85rem', 
            borderRadius: '20px',
            background: agentAvailable ? 'rgba(46, 125, 82, 0.15)' : 'rgba(192, 57, 43, 0.15)',
            borderColor: agentAvailable ? 'var(--color-success)' : 'var(--color-danger)',
            borderWidth: '1px',
            borderStyle: 'solid'
          }}>
            <span style={{ 
              width: '8px', 
              height: '8px', 
              borderRadius: '50%', 
              background: agentAvailable ? 'var(--color-success)' : 'var(--color-danger)',
              display: 'inline-block'
            }}></span>
            <span style={{ 
              fontSize: '0.85rem', 
              fontWeight: 'bold',
              color: agentAvailable ? '#A5D6A7' : '#EF9A9A'
            }}>
              {agentAvailable ? 'متاح للعمل' : 'غير متاح حالياً'}
            </span>
            <label className="switch" style={{ width: '40px', height: '22px' }}>
              <input 
                type="checkbox" 
                checked={agentAvailable} 
                onChange={() => {
                  const newStatus = !agentAvailable;
                  updateAgentAvailability(currentUser.id, newStatus);
                  addNotification(
                    newStatus ? 'أنت متاح الآن للعمل' : 'أنت غير متاح للعمل', 
                    newStatus ? 'ستتلقى إشعارات بالطلبات القريبة في وهران.' : 'لن تتلقى أي طلبات جديدة حتى تقوم بالتفعيل.', 
                    newStatus ? 'success' : 'info'
                  );
                }} 
              />
              <span className="slider" style={{ borderRadius: '22px' }}></span>
            </label>
          </div>

          {/* Bell notification button for Agent */}
          <div style={{ position: 'relative' }}>
            <button 
              style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--color-border)', padding: '0.45rem', borderRadius: '50%', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              onClick={() => setNotificationsOpen(!notificationsOpen)}
            >
              <Bell size={18} />
              {notifications && notifications.length > 0 && (
                <span style={{ 
                  position: 'absolute', 
                  top: '-4px', 
                  left: '-4px', 
                  background: 'var(--color-danger)', 
                  color: 'white',
                  fontSize: '0.6rem',
                  fontWeight: 'bold',
                  minWidth: '15px',
                  height: '15px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '0 2px'
                }}>
                  {notifications.length}
                </span>
              )}
            </button>

            {/* Agent notifications dropdown drawer */}
            {notificationsOpen && (
              <div className="card" style={{ 
                position: 'absolute', 
                top: '40px', 
                left: '0', 
                width: '300px', 
                zIndex: 999, 
                border: '1.5px solid var(--color-primary)',
                boxShadow: 'var(--shadow-lg)',
                textAlign: 'right'
              }}>
                <h4 style={{ marginBottom: '1rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.5rem', fontSize: '0.95rem' }}>تنبيهات العمل 🏍️🔔</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '250px', overflowY: 'auto' }}>
                  {notifications && notifications.length > 0 ? (
                    notifications.map((notif, idx) => (
                      <div key={notif.id || idx} style={{ padding: '0.5rem 0.6rem', background: 'rgba(255,255,255,0.02)', borderRadius: '8px', fontSize: '0.8rem', borderRight: '3px solid var(--color-success)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 'bold' }}>
                          <span>{notif.title}</span>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                            <span style={{ fontSize: '0.65rem', color: 'var(--color-text-secondary)' }}>{notif.time || 'الآن'}</span>
                            <button 
                              onClick={() => deleteNotification(notif.id)}
                              style={{ background: 'none', border: 'none', color: 'var(--color-danger)', cursor: 'pointer', fontSize: '0.9rem', padding: '0 2px', display: 'flex', alignItems: 'center' }}
                              title="حذف"
                            >
                              ×
                            </button>
                          </div>
                        </div>
                        <p style={{ color: 'var(--color-text-secondary)', marginTop: '0.15rem', lineHeight: '1.2' }}>{notif.body}</p>
                      </div>
                    ))
                  ) : (
                    <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.8rem', textAlign: 'center', padding: '1rem' }}>لا توجد إشعارات حالياً</p>
                  )}
                </div>
              </div>
            )}
          </div>

        </div>
      </header>

      {/* CORE WRAPPER */}
      <main style={{ flex: 1, padding: '1.5rem', paddingBottom: '90px', width: '100%', maxWidth: '800px', margin: '0 auto' }}>
        
        {/* FULL SCREEN INCOMING ORDER ALERT SIMULATOR */}
        {incomingOrder && (
          <div style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.95)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.5rem'
          }}>
            <div className="card card-gold animate-slideup" style={{ width: '100%', maxWidth: '440px', textAlign: 'center', padding: '2.5rem 2rem', border: '2px solid var(--color-primary)' }}>
              
              <div style={{ 
                width: '70px', 
                height: '70px', 
                borderRadius: '50%', 
                background: 'rgba(184, 134, 11, 0.1)', 
                border: '2px solid var(--color-primary)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--color-primary-light)',
                marginBottom: '1.5rem',
                animation: 'pulse-gold 1.5s infinite'
              }}>
                <Bell size={32} className="animate-pulse" />
              </div>

              <h3 style={{ fontSize: '1.6rem', color: 'white', marginBottom: '0.5rem' }}>طلب حلاقة جديد! 🔔</h3>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
                طلب حلاقة منزلية عاجل بالقرب منك في وهران
              </p>

              <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--color-border)', borderRadius: '12px', padding: '1rem', marginBottom: '2rem', fontSize: '0.95rem', textAlign: 'right' }}>
                <div style={{ marginBottom: '0.5rem' }}>
                  <span style={{ color: 'var(--color-text-secondary)' }}>الخدمة المطلوبة: </span>
                  <strong>{incomingOrder.service}</strong>
                </div>
                <div style={{ marginBottom: '0.5rem' }}>
                  <span style={{ color: 'var(--color-text-secondary)' }}>العميل: </span>
                  <strong>{incomingOrder.clientName}</strong>
                </div>
                <div style={{ marginBottom: '0.5rem' }}>
                  <span style={{ color: 'var(--color-text-secondary)' }}>المسافة المتبقية: </span>
                  <strong style={{ color: 'var(--color-primary-light)' }}>{incomingOrder.distance}</strong>
                </div>
                <hr style={{ borderColor: 'var(--color-border)', margin: '0.5rem 0' }} />
                <div style={{ display: 'flex', justifyBetween: 'space-between', justifyContent: 'space-between' }}>
                  <span>سعر الخدمة: <strong>{incomingOrder.totalPrice} دج</strong></span>
                  <span style={{ color: 'var(--color-success)' }}>عمولتك (70%): <strong>{incomingOrder.netEarning} دج</strong></span>
                </div>
              </div>

              {/* Countdown circle */}
              <div style={{ marginBottom: '2rem' }}>
                <div style={{ 
                  width: '60px', 
                  height: '60px', 
                  borderRadius: '50%', 
                  border: '3px solid var(--color-primary-light)', 
                  display: 'inline-flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  fontSize: '1.25rem',
                  fontWeight: 'bold',
                  color: 'var(--color-primary-light)'
                }}>
                  {incomingOrder.countdown}ث
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem' }}>
                <button className="btn btn-success w-full" onClick={acceptOrder} style={{ fontSize: '1.1rem', padding: '1rem' }}>
                  ✅ قبول الطلب
                </button>
                <button className="btn btn-danger w-full" onClick={declineOrder} style={{ fontSize: '1.1rem', padding: '1rem' }}>
                  ❌ رفض
                </button>
              </div>

            </div>
          </div>
        )}

        {/* ACTIVE JOB DETAILS (CHECKLIST WORKFLOW) */}
        {activeJob && (
          <div className="card card-gold animate-slideup" style={{ border: '1.5px solid var(--color-success)', marginBottom: '2rem' }}>
            <div style={{ display: 'flex', justifyBetween: 'space-between', alignItems: 'center', marginBottom: '1rem', justifyContent: 'space-between' }}>
              <span className="badge badge-success">● المهمة الحالية جارية</span>
              <span style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>مسافة التنقل: {activeJob.distance}</span>
            </div>

            <h4 style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>{activeJob.service}</h4>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.25rem', marginBottom: '1rem' }}>
              <MapPin size={16} />
              {activeJob.address}
            </p>

            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', background: 'rgba(255,255,255,0.03)', padding: '0.75rem 1rem', borderRadius: '8px', marginBottom: '1.5rem' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyCenter: 'center', fontSize: '1.2rem', color: '#000', fontWeight: 'bold', justifyContent: 'center' }}>
                {activeJob.clientName.charAt(0)}
              </div>
              <div>
                <h5 style={{ fontSize: '0.95rem' }}>العميل: {activeJob.clientName}</h5>
                <span style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>الدفع: نقداً عند الاستلام</span>
              </div>
              <a 
                href={`tel:${activeJob.phone}`} 
                className="btn btn-secondary" 
                style={{ marginRight: 'auto', padding: '0.4rem 0.6rem', borderRadius: '8px' }}
              >
                <Phone size={16} />
              </a>
            </div>

            {/* Checklist Workflow */}
            <h5 style={{ fontSize: '0.95rem', marginBottom: '0.75rem', color: 'var(--color-text-secondary)' }}>خطوات تقديم الخدمة الملكية:</h5>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem' }}>
              
              <button 
                disabled={jobSteps.arrived}
                onClick={() => completeJobStep('arrived')}
                className="btn w-full"
                style={{
                  background: jobSteps.arrived ? 'rgba(46,125,82,0.1)' : 'var(--color-bg-surface)',
                  color: jobSteps.arrived ? 'var(--color-success)' : 'white',
                  border: `1px solid ${jobSteps.arrived ? 'var(--color-success)' : 'var(--color-border)'}`,
                  justifyContent: 'flex-start',
                  padding: '0.75rem 1rem'
                }}
              >
                <CheckSquare size={18} style={{ opacity: jobSteps.arrived ? 1 : 0.4 }} />
                <span>1. وصلت لموقع العميل 📍</span>
              </button>

              <button 
                disabled={!jobSteps.arrived || jobSteps.started}
                onClick={() => completeJobStep('started')}
                className="btn w-full"
                style={{
                  background: jobSteps.started ? 'rgba(46,125,82,0.1)' : (jobSteps.arrived ? 'var(--color-bg-surface)' : 'rgba(255,255,255,0.01)'),
                  color: jobSteps.started ? 'var(--color-success)' : (jobSteps.arrived ? 'white' : 'rgba(255,255,255,0.2)'),
                  border: `1px solid ${jobSteps.started ? 'var(--color-success)' : 'var(--color-border)'}`,
                  justifyContent: 'flex-start',
                  padding: '0.75rem 1rem',
                  cursor: jobSteps.arrived ? 'pointer' : 'not-allowed'
                }}
              >
                <CheckSquare size={18} style={{ opacity: jobSteps.started ? 1 : 0.4 }} />
                <span>2. بدأت الخدمة والحلاقة ✂️</span>
              </button>

              <button 
                disabled={!jobSteps.started || jobSteps.completed}
                onClick={() => completeJobStep('completed')}
                className="btn w-full"
                style={{
                  background: jobSteps.completed ? 'rgba(46,125,82,0.1)' : (jobSteps.started ? 'var(--color-accent)' : 'rgba(255,255,255,0.01)'),
                  color: jobSteps.completed ? 'var(--color-success)' : (jobSteps.started ? 'white' : 'rgba(255,255,255,0.2)'),
                  border: `1px solid ${jobSteps.completed ? 'var(--color-success)' : 'var(--color-border)'}`,
                  justifyContent: 'flex-start',
                  padding: '0.75rem 1rem',
                  cursor: jobSteps.started ? 'pointer' : 'not-allowed'
                }}
              >
                <CheckSquare size={18} style={{ opacity: jobSteps.completed ? 1 : 0.4 }} />
                <span>3. اكتملت الخدمة واستلمت المبلغ 🎉</span>
              </button>

            </div>

            {/* Real Interactive Map for client address */}
            <div style={{ height: '200px', width: '100%', marginBottom: '1.25rem', position: 'relative', borderRadius: '12px', overflow: 'hidden' }}>
              <InteractiveMap 
                mode="select"
                center={[activeJob.coords?.lat || 35.6987, activeJob.coords?.lng || -0.6349]}
                markerPosition={[activeJob.coords?.lat || 35.6987, activeJob.coords?.lng || -0.6349]}
              />
            </div>

            <a 
              href={`https://www.google.com/maps/search/?api=1&query=${activeJob.coords?.lat || 35.6987},${activeJob.coords?.lng || -0.6349}`} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="btn btn-outline-gold w-full"
              style={{ marginBottom: '1rem' }}
            >
              <Map size={16} />
              فتح الموقع في خرائط Google
            </a>

          </div>
        )}

        {/* TAB 1: AGENT DASHBOARD HOME */}
        {activeTab === 'home' && (
          <div className="animate-slideup">
            
            {/* Quick stats grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '2rem' }}>
              <div className="card" style={{ textAlign: 'center', padding: '1rem 0.5rem' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>طلبات اليوم</span>
                <h4 style={{ fontSize: '1.8rem', color: 'var(--color-primary-light)', marginTop: '0.25rem' }}>3</h4>
              </div>
              <div className="card" style={{ textAlign: 'center', padding: '1rem 0.5rem' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>أرباح اليوم</span>
                <h4 style={{ fontSize: '1.8rem', color: 'var(--color-success)', marginTop: '0.25rem' }}>4,500 دج</h4>
              </div>
              <div className="card" style={{ textAlign: 'center', padding: '1rem 0.5rem' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>تقييمك</span>
                <h4 style={{ fontSize: '1.8rem', color: '#FFD700', marginTop: '0.25rem', display: 'flex', alignItems: 'center', justifyCenter: 'center', gap: '0.25rem', justifyContent: 'center' }}>
                  <Star size={18} fill="#FFD700" />
                  4.9
                </h4>
              </div>
            </div>

            {/* Test alert trigger for design testing */}
            <div className="card card-gold" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
              <div>
                <h4 style={{ fontSize: '1rem' }}>محاكي الطلبات العاجلة ⚡</h4>
                <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.8rem', marginTop: '0.2rem' }}>اضغط على الزر لمحاكاة وصول طلب حلاقة فوري لتجربة شاشة القبول.</p>
              </div>
              <button 
                className="btn btn-primary"
                style={{ padding: '0.4rem 1rem', fontSize: '0.8rem' }}
                onClick={() => {
                  playAlertSound();
                  setIncomingOrder({
                    id: 'order-' + Math.floor(Math.random() * 10000),
                    service: 'قص شعر رجالي + لحية ✂️',
                    clientName: 'أمين م.',
                    distance: '1.8 كم',
                    totalPrice: 3500,
                    netEarning: 2450,
                    countdown: 45
                  });
                }}
              >
                تنشيط منبه 🔔
              </button>
            </div>

            {/* Upcoming schedules today */}
            <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>المهام القادمة اليوم (قاعدة البيانات)</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {bookings.filter(b => b.status === 'confirmed' || b.status === 'in_progress').length > 0 ? (
                bookings.filter(b => b.status === 'confirmed' || b.status === 'in_progress').map(b => (
                  <div key={b.id} className="card" style={{ padding: '1rem 1.25rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', alignItems: 'center' }}>
                      <h4 style={{ fontSize: '1.05rem' }}>{b.serviceName}</h4>
                      <span className="badge badge-warning">{b.scheduledAt}</span>
                    </div>
                    <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.85rem', marginBottom: '0.75rem' }}>العميل: {b.clientName} | {b.address}</p>
                    
                    {!activeJob && b.status === 'confirmed' && (
                      <button 
                        className="btn btn-primary" 
                        style={{ padding: '0.4rem 1rem', fontSize: '0.8rem' }}
                        onClick={() => {
                          setActiveJob({
                            id: b.id,
                            clientName: b.clientName,
                            service: b.serviceName,
                            price: b.price,
                            net: Math.round(b.price * 0.7),
                            address: b.address,
                            phone: b.agentPhone || '+213 555 12 34 56',
                            distance: '2.5 كم'
                          });
                          setJobSteps({ arrived: false, started: false, completed: false });
                          updateBookingStatus(b.id, 'on_the_way');
                        }}
                      >
                        🏍️ بدء الرحلة والانطلاق للعميل
                      </button>
                    )}
                  </div>
                ))
              ) : (
                <div className="card" style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>
                  لا توجد مهام قادمة مؤكدة حالياً. بانتظار حجوزات الزبائن...
                </div>
              )}
            </div>

          </div>
        )}

        {/* TAB 2: AGENT WEEKLY SCHEDULE */}
        {activeTab === 'schedule' && (
          <div className="animate-slideup">
            <h3 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>جدول العمل الأسبوعي</h3>
            
            <div className="card card-gold" style={{ marginBottom: '1.5rem' }}>
              <h4 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>وضع الإجازة 🌴</h4>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.85rem', marginBottom: '1.25rem' }}>قم بتعطيل حسابك مؤقتاً لتجنب استقبال طلبات في حال كنت في عطلة.</p>
              <button className="btn btn-secondary" onClick={() => alert('تم تفعيل وضع العطلة بنجاح.')}>تفعيل إجازة مؤقتة</button>
            </div>

            <div className="card">
              <h4 style={{ fontSize: '1.1rem', marginBottom: '1.25rem' }}>تحديد ساعات المتاحية الأسبوعية</h4>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {Object.keys(agentSchedule).map((day) => (
                  <div key={day} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.75rem' }}>
                    <div style={{ fontWeight: 'bold' }}>{day}</div>
                    
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                      <span style={{ fontSize: '0.85rem', color: agentSchedule[day].enabled ? 'var(--color-success)' : 'var(--color-text-secondary)' }}>
                        {agentSchedule[day].hours}
                      </span>
                      
                      <label className="switch" style={{ width: '40px', height: '22px' }}>
                        <input 
                          type="checkbox" 
                          checked={agentSchedule[day].enabled} 
                          onChange={() => {
                            setAgentSchedule({
                              ...agentSchedule,
                              [day]: { 
                                ...agentSchedule[day], 
                                enabled: !agentSchedule[day].enabled,
                                hours: !agentSchedule[day].enabled ? '09:00 - 18:00' : 'إجازة'
                              }
                            });
                          }} 
                        />
                        <span className="slider" style={{ borderRadius: '22px' }}></span>
                      </label>
                    </div>
                  </div>
                ))}
              </div>
              
              <button className="btn btn-primary w-full" style={{ marginTop: '2rem' }} onClick={() => alert('تم حفظ تفاصيل ساعات العمل بنجاح!')}>
                حفظ تفاصيل ساعات العمل
              </button>
            </div>
          </div>
        )}

        {/* TAB 3: AGENT EARNINGS */}
        {activeTab === 'earnings' && (() => {
          const monthlyGoal = 50000;
          const currentEarnings = 45200;
          const progressPercent = Math.min(100, Math.round((currentEarnings / monthlyGoal) * 100));
          const strokeDashoffset = 314.16 * (1 - progressPercent / 100);

          const barData = earningsPeriod === 'day' ? [
            { label: '26 ماي', val: '50%', amt: '3500دج' },
            { label: '27 ماي', val: '80%', amt: '5000دج' },
            { label: '28 ماي', val: '40%', amt: '2500دج' },
            { label: '29 ماي', val: '95%', amt: '6500دج' },
            { label: '30 ماي', val: '65%', amt: '4500دج' }
          ] : earningsPeriod === 'week' ? [
            { label: 'الأسبوع 1', val: '70%', amt: '11200دج' },
            { label: 'الأسبوع 2', val: '85%', amt: '13600دج' },
            { label: 'الأسبوع 3', val: '60%', amt: '9600دج' },
            { label: 'الأسبوع 4', val: '90%', amt: '14400دج' }
          ] : [
            { label: 'مارس', val: '75%', amt: '38000دج' },
            { label: 'أفريل', val: '90%', amt: '45000دج' },
            { label: 'ماي', val: '95%', amt: '48000دج' }
          ];

          return (
            <div className="animate-slideup">
              <h3 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>محاسبة الأرباح والتحويلات</h3>
              
              {/* Earnings header and Goal gauge */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', marginBottom: '1.5rem' }}>
                
                <div className="card" style={{ 
                  background: 'linear-gradient(135deg, var(--color-success) 0%, var(--color-bg-card) 100%)',
                  border: '1px solid var(--color-success)',
                  padding: '2rem',
                  textAlign: 'center',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center'
                }}>
                  <span style={{ fontSize: '0.9rem', color: '#C8E6C9', display: 'block', marginBottom: '0.5rem' }}>أرباحك الصافية (هذا الشهر)</span>
                  <h4 style={{ fontSize: '2.8rem', fontWeight: '800', color: 'white', marginBottom: '0.25rem', fontFamily: 'var(--font-display)' }}>
                    45,200 دج
                  </h4>
                  <p style={{ fontSize: '0.85rem', color: '#E8F5E9' }}>قبل خصم عمولة المنصة: 64,571 دج</p>
                </div>

                <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', justifyContent: 'space-around' }}>
                  <div>
                    <h4 style={{ fontSize: '1rem', marginBottom: '0.25rem' }}>هدف الشهر الحالي 🎯</h4>
                    <strong style={{ fontSize: '1.4rem', color: 'var(--color-primary-light)' }}>{progressPercent}% مكتمل</strong>
                    <p style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginTop: '0.25rem' }}>المستهدف: 50,000 دج CCP</p>
                  </div>
                  <div className="gauge-container">
                    <svg className="gauge-svg">
                      <circle className="gauge-circle-bg" cx="60" cy="60" r="50" />
                      <circle 
                        className="gauge-circle-val" 
                        cx="60" 
                        cy="60" 
                        r="50" 
                        strokeDasharray="314.16"
                        strokeDashoffset={strokeDashoffset}
                      />
                    </svg>
                    <div style={{ position: 'absolute', fontSize: '1.1rem', fontWeight: 'bold' }}>
                      {progressPercent}%
                    </div>
                  </div>
                </div>

              </div>

              {/* Payout requests card */}
              <div className="card card-gold" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                  <h4 style={{ fontSize: '1rem' }}>الرصيد المعلق بانتظار التحويل</h4>
                  <h5 style={{ fontSize: '1.4rem', color: 'var(--color-primary-light)', marginTop: '0.25rem' }}>12,500 دج</h5>
                  <span style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>موعد التحويل القادم: الأحد القادم</span>
                </div>
                <button className="btn btn-primary" onClick={() => alert('تم إرسال طلب سحب أرباح عاجل للحساب البريدي CCP بنجاح.')}>
                  طلب تحويل CCP عاجل
                </button>
              </div>

              {/* Simulated bar chart via HTML / CSS */}
              <div className="card" style={{ marginBottom: '2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                  <h4 style={{ fontSize: '1.1rem' }}>تحليل الأرباح وتطور الدخل 📊</h4>
                  
                  {/* Selector tab buttons */}
                  <div style={{ display: 'flex', gap: '0.25rem', background: 'rgba(255,255,255,0.03)', padding: '0.2rem', borderRadius: '6px', border: '1px solid var(--color-border)' }}>
                    {[
                      { id: 'day', label: 'الأيام' },
                      { id: 'week', label: 'الأسابيع' },
                      { id: 'month', label: 'الشهور' }
                    ].map(p => (
                      <button 
                        key={p.id}
                        onClick={() => setEarningsPeriod(p.id)}
                        className="btn"
                        style={{
                          padding: '0.25rem 0.65rem',
                          fontSize: '0.75rem',
                          borderRadius: '4px',
                          background: earningsPeriod === p.id ? 'var(--color-primary)' : 'transparent',
                          color: earningsPeriod === p.id ? 'black' : 'white',
                          border: 'none',
                          minHeight: 'auto',
                          fontWeight: earningsPeriod === p.id ? 'bold' : 'normal'
                        }}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'flex-end', height: '150px', paddingTop: '1rem', borderBottom: '2px solid var(--color-border)', marginBottom: '1rem' }}>
                  {barData.map((bar, idx) => (
                    <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '60px' }}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginBottom: '0.5rem' }}>{bar.amt}</span>
                      <div 
                        className="chart-bar-interactive"
                        style={{ 
                          height: bar.val, 
                          width: '22px', 
                          background: 'linear-gradient(to top, var(--color-primary-dark), var(--color-primary-light))', 
                          borderRadius: '4px 4px 0 0',
                          boxShadow: 'var(--shadow-gold)'
                        }}
                      ></div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginTop: '0.5rem' }}>{bar.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Transactions lists */}
              <div className="card">
                <h4 style={{ fontSize: '1.1rem', marginBottom: '1.25rem' }}>سجل الخدمات المنفذة</h4>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {[
                    { name: 'أحمد م.', service: 'قص شعر + لحية', date: 'اليوم، 14:00', net: '2590 دج', fee: '1110 دج' },
                    { name: 'ياسين ق.', service: 'كومبو VIP', date: 'أمس، 17:30', net: '3500 دج', fee: '1500 دج' },
                    { name: 'فريد ب.', service: 'حلاقة لحية + مساج', date: '28 ماي 11:00', net: '2100 دج', fee: '900 دج' }
                  ].map((t, idx) => (
                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: '0.75rem' }}>
                      <div>
                        <h5 style={{ fontSize: '0.95rem' }}>{t.service}</h5>
                        <span style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>العميل: {t.name} | {t.date}</span>
                      </div>
                      <div style={{ textAlign: 'left' }}>
                        <strong style={{ color: 'var(--color-success)', display: 'block' }}>+{t.net}</strong>
                        <span style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>المنصة: {t.fee}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          );
        })()}

        {/* TAB 4: AGENT PROFILE & DOCUMENT STATUS */}
        {activeTab === 'profile' && (
          <div className="animate-slideup">
            <h3 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>الملف المهني للحلاق 👤</h3>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem' }}>
              
              {/* Profile completion bar */}
              <div className="card card-gold">
                <div style={{ display: 'flex', justifyBetween: 'space-between', marginBottom: '0.5rem', justifyContent: 'space-between' }}>
                  <span>نسبة اكتمال ملفك المهني</span>
                  <strong>85%</strong>
                </div>
                <div style={{ height: '8px', background: 'var(--color-border)', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', background: 'linear-gradient(90deg, var(--color-primary-dark), var(--color-primary-light))', width: '85%' }}></div>
                </div>
              </div>

              {/* Photo Showcase */}
              <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
                <img 
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120" 
                  alt="Avatar" 
                  style={{ width: '80px', height: '80px', borderRadius: '50%', objectFit: 'cover', border: '3px solid var(--color-primary)' }}
                />
                <div>
                  <h4 style={{ fontSize: '1.25rem' }}>{currentUser?.fullName}</h4>
                  <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.85rem' }}>رقم العضوية: AR-523 | عضو نشط منذ 8 أشهر</p>
                  <p style={{ color: 'var(--color-primary-light)', fontSize: '0.8rem', fontWeight: 'bold', marginTop: '0.2rem' }}>⭐ تقييم عام: 4.9 من 523 خدمة منجزة</p>
                </div>
              </div>

              {/* Specialties tags manager */}
              <div className="card">
                <h4 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>تعديل مجالات تخصصك</h4>
                
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
                  {specialties.map((tag, idx) => (
                    <span 
                      key={idx} 
                      style={{ 
                        background: 'rgba(184, 134, 11, 0.1)', 
                        border: '1.5px solid var(--glass-border)', 
                        color: 'var(--color-primary-light)',
                        padding: '0.35rem 0.75rem',
                        borderRadius: '20px',
                        fontSize: '0.85rem',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.25rem'
                      }}
                    >
                      {tag}
                      <button 
                        onClick={() => removeSpecialty(tag)}
                        style={{ background: 'none', border: 'none', color: 'var(--color-danger)', cursor: 'pointer', fontSize: '0.85rem', display: 'flex', alignItems: 'center' }}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="أضف تخصص جديد (مثال: صبغة شعر)" 
                    value={newTagText}
                    onChange={(e) => setNewTagText(e.target.value)}
                  />
                  <button className="btn btn-primary" onClick={addNewSpecialty}>إضافة</button>
                </div>
              </div>

              {/* Document validations statuses checklist */}
              <div className="card">
                <h4 style={{ fontSize: '1.1rem', marginBottom: '1.25rem' }}>تراخيص ووثائق الحساب</h4>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  
                  <div style={{ display: 'flex', justifyBetween: 'space-between', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <FileText size={18} color="var(--color-success)" />
                      <span>بطاقة التعريف الوطنية</span>
                    </div>
                    <span className="badge badge-success">موثقة معتمد ✓</span>
                  </div>

                  <div style={{ display: 'flex', justifyBetween: 'space-between', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Award size={18} color="var(--color-success)" />
                      <span>شهادة الكفاءة المهنية / دبلوم حلاقة</span>
                    </div>
                    <span className="badge badge-success">موثقة معتمد ✓</span>
                  </div>

                  <div style={{ display: 'flex', justifyBetween: 'space-between', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Sliders size={18} color="var(--color-success)" />
                      <span>رخصة السياقة الجزائرية</span>
                    </div>
                    <span className="badge badge-success">موثقة معتمد ✓</span>
                  </div>

                  <div style={{ display: 'flex', justifyBetween: 'space-between', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <User size={18} color="var(--color-primary-light)" />
                      <span>الصورة الشخصية للملف</span>
                    </div>
                    <span className="badge badge-warning">⚠️ يرجى التحديث</span>
                  </div>

                </div>
              </div>

              {/* Signout */}
              <button className="btn btn-danger w-full" onClick={handleLogout}>
                <LogOut size={18} style={{ marginLeft: '0.25rem' }} />
                تسجيل الخروج
              </button>

            </div>
          </div>
        )}

      </main>

      {/* Bottom Navigation for Agent */}
      <nav className="mobile-nav">
        <button 
          className={`mobile-nav-item ${activeTab === 'home' ? 'active' : ''}`}
          onClick={() => setActiveTab('home')}
        >
          <Home size={22} />
          <span>الرئيسية</span>
        </button>

        <button 
          className={`mobile-nav-item ${activeTab === 'schedule' ? 'active' : ''}`}
          onClick={() => setActiveTab('schedule')}
        >
          <Calendar size={22} />
          <span>جدولي</span>
        </button>

        <button 
          className={`mobile-nav-item ${activeTab === 'earnings' ? 'active' : ''}`}
          onClick={() => setActiveTab('earnings')}
        >
          <DollarSign size={22} />
          <span>أرباحي</span>
        </button>

        <button 
          className={`mobile-nav-item ${activeTab === 'profile' ? 'active' : ''}`}
          onClick={() => setActiveTab('profile')}
        >
          <User size={22} />
          <span>حسابي</span>
        </button>
      </nav>

    </div>
  );
}
