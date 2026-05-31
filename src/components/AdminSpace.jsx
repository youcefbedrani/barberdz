import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import InteractiveMap from './InteractiveMap';
import { 
  LayoutDashboard, 
  Users, 
  Scissors, 
  Calendar, 
  DollarSign, 
  MapPin, 
  Star, 
  Bell, 
  Settings, 
  LogOut, 
  ShieldAlert, 
  Check, 
  X, 
  Edit, 
  Plus, 
  TrendingUp, 
  ArrowLeft, 
  Eye, 
  Lock, 
  FileText,
  Crown
} from 'lucide-react';

export default function AdminSpace() {
  const { 
    currentUser, 
    handleLogout, 
    agents, setAgents, 
    bookings, setBookings,
    servicesMen, setServicesMen,
    servicesWomen, setServicesWomen,
    pendingAgents, setPendingAgents,
    WILAYAS,
    addNotification,
    approveAgent,
    rejectAgent,
    addService,
    updateServicePrice,
    toggleAgentStatus: toggleAgentStatusApi,
    sendPushNotification: sendPushNotificationApi,
    notifications,
    deleteNotification,
    refreshData
  } = useApp();

  const [activeTab, setActiveTab] = useState('dashboard'); // dashboard, clients, agents, bookings, finance, services, reviews, notifications, settings
  const [statsPeriod, setStatsPeriod] = useState('day'); // day, week, month
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  // Form states for adding new service
  const [newServiceModalOpen, setNewServiceModalOpen] = useState(false);
  const [newServiceName, setNewServiceName] = useState('');
  const [newServiceGender, setNewServiceGender] = useState('men'); // men, women
  const [newServiceMinPrice, setNewServiceMinPrice] = useState(1500);
  const [newServiceMaxPrice, setNewServiceMaxPrice] = useState(2500);
  const [newServiceDuration, setNewServiceDuration] = useState(30);
  const [newServiceDesc, setNewServiceDesc] = useState('');
  const [newServiceEmoji, setNewServiceEmoji] = useState('✂️');

  // Push notifications variables
  const [pushTarget, setPushTarget] = useState('all');
  const [pushTitle, setPushTitle] = useState('');
  const [pushBody, setPushBody] = useState('');

  // Platform financial configuration states
  const [commissionRate, setCommissionRate] = useState(30); // 30%
  const [transportFee, setTransportFee] = useState(200); // 200 DZD

  // Dispute resolution states
  const [disputeOrder, setDisputeOrder] = useState(null);

  // Detail views for Agents/Clients
  const [selectedInspectAgent, setSelectedInspectAgent] = useState(null);

  // Mock list of clients for CRM
  const [clients, setClients] = useState([
    { id: 'client-1', fullName: 'أحمد مرابط', phone: '+213 555 12 34 56', wilaya: 'وهران', gender: 'ذكر 👨', bookingsCount: 12, lastActive: 'اليوم', status: 'active' },
    { id: 'client-2', fullName: 'أمينة بوزيدي', phone: '+213 662 44 55 66', wilaya: 'الجزائر العاصمة', gender: 'أنثى 👩', bookingsCount: 8, lastActive: 'منذ يومين', status: 'active' },
    { id: 'client-3', fullName: 'ياسين بن طوبال', phone: '+213 770 11 22 33', wilaya: 'قسنطينة', gender: 'ذكر 👨', bookingsCount: 4, lastActive: 'منذ أسبوع', status: 'suspended' }
  ]);

  // Handle agent approvals (Delegated to AppContext API methods)

  const toggleAgentStatus = async (agentId) => {
    await toggleAgentStatusApi(agentId);
    alert('تم تغيير حالة الحلاق بنجاح!');
  };

  const toggleClientStatus = (clientId) => {
    setClients(prev => prev.map(c => {
      if (c.id === clientId) {
        const newStatus = c.status === 'active' ? 'suspended' : 'active';
        alert(`تم تغيير حالة العميل إلى: ${newStatus === 'active' ? 'نشط' : 'موقوف'}`);
        return { ...c, status: newStatus };
      }
      return c;
    }));
  };

  const addNewServiceSubmit = async (e) => {
    e.preventDefault();
    if (!newServiceName) return;
    
    await addService({
      name: newServiceName,
      priceMin: Number(newServiceMinPrice),
      priceMax: Number(newServiceMaxPrice),
      duration: Number(newServiceDuration),
      icon: newServiceEmoji,
      desc: newServiceDesc,
      gender: newServiceGender
    });

    setNewServiceName('');
    setNewServiceDesc('');
    setNewServiceModalOpen(false);
    alert('تم إضافة الخدمة الجديدة بنجاح للمنصة!');
  };

  const sendPushNotification = async (e) => {
    e.preventDefault();
    if (!pushTitle || !pushBody) return;
    
    await sendPushNotificationApi(pushTitle, pushBody, pushTarget);
    alert(`تم إرسال الإشعار الجماعي بنجاح للمجموعة المستهدفة (${pushTarget})! 📣`);
    
    setPushTitle('');
    setPushBody('');
  };

  const resolveDispute = (decision) => {
    alert(`تم حل النزاع بنجاح بالقرار الإداري: ${decision}`);
    setBookings(prev => prev.map(b => {
      if (b.id === disputeOrder.id) {
        return { ...b, status: decision.includes('إرجاع') ? 'cancelled' : 'completed' };
      }
      return b;
    }));
    setDisputeOrder(null);
  };

  return (
    <div className="main-wrapper" style={{ minHeight: '100vh', background: 'var(--color-bg-dark)' }}>
      
      {/* Right Side Sidebar Navigation (RTL layout) */}
      <aside className="admin-sidebar">
        <div className="admin-sidebar-header">
          <div style={{ 
            background: 'linear-gradient(135deg, var(--color-primary-light), var(--color-primary))', 
            padding: '0.4rem', 
            borderRadius: '8px' 
          }}>
            <Crown size={22} color="#000" />
          </div>
          <span style={{ fontWeight: 'bold', fontSize: '1.2rem', color: 'white' }}>لو روا باربر 🛡️</span>
        </div>

        <nav className="admin-sidebar-menu">
          <button 
            className={`admin-sidebar-item ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            <LayoutDashboard size={20} />
            <span>لوحة التحكم الرئيسية</span>
          </button>

          <button 
            className={`admin-sidebar-item ${activeTab === 'agents' ? 'active' : ''}`}
            onClick={() => setActiveTab('agents')}
          >
            <Scissors size={20} />
            <span>إدارة الحلاقين</span>
          </button>

          <button 
            className={`admin-sidebar-item ${activeTab === 'clients' ? 'active' : ''}`}
            onClick={() => setActiveTab('clients')}
          >
            <Users size={20} />
            <span>إدارة العملاء</span>
          </button>

          <button 
            className={`admin-sidebar-item ${activeTab === 'bookings' ? 'active' : ''}`}
            onClick={() => setActiveTab('bookings')}
          >
            <Calendar size={20} />
            <span>إدارة الطلبات والنزاعات</span>
          </button>

          <button 
            className={`admin-sidebar-item ${activeTab === 'finance' ? 'active' : ''}`}
            onClick={() => setActiveTab('finance')}
          >
            <DollarSign size={20} />
            <span>المالية والمدفوعات</span>
          </button>

          <button 
            className={`admin-sidebar-item ${activeTab === 'services' ? 'active' : ''}`}
            onClick={() => setActiveTab('services')}
          >
            <MapPin size={20} />
            <span>المناطق والخدمات</span>
          </button>

          <button 
            className={`admin-sidebar-item ${activeTab === 'notifications' ? 'active' : ''}`}
            onClick={() => setActiveTab('notifications')}
          >
            <Bell size={20} />
            <span>مدير الإشعارات الترويجية</span>
          </button>

          <button 
            className={`admin-sidebar-item ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveTab('settings')}
          >
            <Settings size={20} />
            <span>إعدادات النظام</span>
          </button>

          <button 
            className="admin-sidebar-item"
            style={{ marginTop: 'auto', color: 'var(--color-danger)' }}
            onClick={handleLogout}
          >
            <LogOut size={20} />
            <span>تسجيل الخروج</span>
          </button>
        </nav>
      </aside>

      {/* Main content viewport */}
      <main className="admin-main">
        
        {/* TOP STATUS BAR */}
        <div style={{ display: 'flex', justifyBetween: 'space-between', alignItems: 'center', marginBottom: '2rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '1rem', flexWrap: 'wrap', gap: '1rem', justifyContent: 'space-between' }}>
          <div>
            <h2 style={{ fontSize: '1.5rem', color: 'white' }}>لوحة تحكم المدير العام</h2>
            <span style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>الولاية الحالية: وهران وكل القطر الجزائري 🇩🇿</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', position: 'relative' }}>
            
            {/* Reset Database to Demo Data */}
            <button 
              onClick={async () => {
                if (window.confirm('هل أنت متأكد من إعادة ضبط قاعدة البيانات إلى البيانات التجريبية الأصلية؟ سيفقد كل الحسابات والحجوزات الجديدة غير المحفوظة.')) {
                  try {
                    const res = await fetch('/api/admin/reset-db', { method: 'POST' });
                    const d = await res.json();
                    if (d.success) {
                      alert('تمت إعادة ضبط قاعدة البيانات بنجاح! سيتم تحديث الصفحة.');
                      refreshData();
                    }
                  } catch (e) {
                    alert('خطأ أثناء إعادة الضبط.');
                  }
                }
              }}
              style={{
                background: 'rgba(239, 68, 68, 0.08)',
                border: '1.5px dashed #EF4444',
                color: '#EF4444',
                padding: '0.45rem 0.9rem',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '0.8rem',
                fontWeight: 'bold',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                transition: '0.2s'
              }}
            >
              🔄 إعادة ضبط البيانات التجريبية
            </button>

            {/* Bell notification button for admin */}
            <button 
              style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--color-border)', padding: '0.5rem', borderRadius: '8px', color: 'white', cursor: 'pointer', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              onClick={() => setNotificationsOpen(!notificationsOpen)}
            >
              <Bell size={18} />
              {notifications && notifications.length > 0 && (
                <span style={{ 
                  position: 'absolute', 
                  top: '-5px', 
                  left: '-5px', 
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

            {/* Admin notifications dropdown */}
            {notificationsOpen && (
              <div className="card" style={{ 
                position: 'absolute', 
                top: '45px', 
                left: '0', 
                width: '320px', 
                zIndex: 999, 
                border: '1.5px solid var(--color-primary)',
                boxShadow: 'var(--shadow-lg)',
                textAlign: 'right'
              }}>
                <h4 style={{ marginBottom: '1rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.5rem', fontSize: '0.95rem' }}>إشعارات الإدارة 🛡️🔔</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '250px', overflowY: 'auto' }}>
                  {notifications && notifications.length > 0 ? (
                    notifications.map((notif, idx) => (
                      <div key={notif.id || idx} style={{ padding: '0.5rem 0.6rem', background: 'rgba(255,255,255,0.02)', borderRadius: '8px', fontSize: '0.8rem', borderRight: '3px solid var(--color-primary)' }}>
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

            <span className="badge badge-warning" style={{ padding: '0.5rem 1rem' }}>مشرف رئيسي 🛡️</span>
            <span style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>تاريخ اليوم: {new Date().toLocaleDateString('ar-DZ')}</span>
          </div>
        </div>

        {/* TAB 1: ADMIN MAIN DASHBOARD */}
        {activeTab === 'dashboard' && (() => {
          const trend = statsPeriod === 'day' ? {
            labels: ['09:00', '12:00', '15:00', '18:00', '21:00'],
            points: [15000, 32000, 48000, 62000, 82500],
            max: 100000
          } : statsPeriod === 'week' ? {
            labels: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],
            points: [65000, 78000, 92000, 85000, 110000, 125000, 585000],
            max: 650000
          } : {
            labels: ['الأسبوع 1', 'الأسبوع 2', 'الأسبوع 3', 'الأسبوع 4'],
            points: [450000, 680000, 1200000, 2520000],
            max: 3000000
          };

          const chartWidth = 400;
          const chartHeight = 120;
          const paddingX = 40;
          const paddingY = 20;

          const xStep = (chartWidth - paddingX * 2) / (trend.points.length - 1);
          const pointsCoords = trend.points.map((p, i) => {
            const x = paddingX + i * xStep;
            const y = chartHeight - paddingY - (p / trend.max) * (chartHeight - paddingY * 2);
            return { x, y, value: p };
          });

          const linePath = pointsCoords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x} ${c.y}`).join(' ');
          const areaPath = pointsCoords.length > 0 ? `${linePath} L ${pointsCoords[pointsCoords.length - 1].x} ${chartHeight - paddingY} L ${pointsCoords[0].x} ${chartHeight - paddingY} Z` : '';

          return (
            <div className="animate-slideup">
              
              {/* Period selector */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
                <h3 style={{ fontSize: '1.1rem', color: 'var(--color-text-secondary)' }}>تحليلات مؤشرات الأداء 📊</h3>
                <div style={{ display: 'flex', gap: '0.5rem', background: 'rgba(255,255,255,0.03)', padding: '0.25rem', borderRadius: '8px', border: '1px solid var(--color-border)' }}>
                  {[
                    { id: 'day', label: 'اليوم' },
                    { id: 'week', label: 'الأسبوع' },
                    { id: 'month', label: 'الشهر' }
                  ].map(p => (
                    <button 
                      key={p.id}
                      onClick={() => setStatsPeriod(p.id)}
                      className="btn"
                      style={{
                        padding: '0.35rem 0.85rem',
                        fontSize: '0.8rem',
                        borderRadius: '6px',
                        background: statsPeriod === p.id ? 'var(--color-primary)' : 'transparent',
                        color: statsPeriod === p.id ? 'black' : 'white',
                        border: 'none',
                        minHeight: 'auto',
                        fontWeight: statsPeriod === p.id ? 'bold' : 'normal'
                      }}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* KPI Cards Row 1 */}
              <div className="grid stats-grid" style={{ gap: '1rem', marginBottom: '1.5rem' }}>
                <div className="card card-gold" style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <span style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>
                    {statsPeriod === 'day' ? 'طلبات اليوم' : statsPeriod === 'week' ? 'طلبات الأسبوع' : 'طلبات الشهر'}
                  </span>
                  <strong style={{ fontSize: '2rem' }}>
                    {statsPeriod === 'day' ? '47 طلب' : statsPeriod === 'week' ? '329 طلب' : '1,420 طلب'}
                  </strong>
                </div>
                <div className="card card-gold" style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <span style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>
                    {statsPeriod === 'day' ? 'الإيرادات اليومية' : statsPeriod === 'week' ? 'إيرادات الأسبوع' : 'إيرادات الشهر'}
                  </span>
                  <strong style={{ fontSize: '2rem', color: 'var(--color-success)' }}>
                    {statsPeriod === 'day' ? '82,500 دج' : statsPeriod === 'week' ? '585,000 دج' : '2,520,000 دج'}
                  </strong>
                </div>
                <div className="card card-gold" style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <span style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>حلاقون نشطون بالشارع</span>
                  <strong style={{ fontSize: '2rem', color: 'var(--color-primary-light)' }}>
                    {statsPeriod === 'day' ? '34 حلاق' : statsPeriod === 'week' ? '58 حلاق' : '79 حلاق'}
                  </strong>
                </div>
                <div className="card card-gold" style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <span style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>
                    {statsPeriod === 'day' ? 'عملاء جدد اليوم' : statsPeriod === 'week' ? 'عملاء جدد الأسبوع' : 'عملاء جدد الشهر'}
                  </span>
                  <strong style={{ fontSize: '2rem' }}>
                    {statsPeriod === 'day' ? '12 عميل' : statsPeriod === 'week' ? '84 عميل' : '362 عميل'}
                  </strong>
                </div>
              </div>

              {/* KPI Cards Row 2 (Cumulative) */}
              <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem', color: 'var(--color-text-secondary)' }}>مؤشرات أداء تراكمية</h3>
              <div className="grid stats-grid" style={{ gap: '1rem', marginBottom: '2.5rem' }}>
                <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <span style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>إجمالي العملاء</span>
                  <strong style={{ fontSize: '1.8rem' }}>1,247 عميل</strong>
                </div>
                <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <span style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>إجمالي الحلاقين</span>
                  <strong style={{ fontSize: '1.8rem' }}>89 حلاق</strong>
                </div>
                <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <span style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>إجمالي الطلبات</span>
                  <strong style={{ fontSize: '1.8rem' }}>4,523 خدمة</strong>
                </div>
                <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <span style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>متوسط تقييم الخدمة</span>
                  <strong style={{ fontSize: '1.8rem', color: '#FFD700', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <Star size={20} fill="#FFD700" />
                    4.8
                  </strong>
                </div>
              </div>

              {/* Interactive live map & Chart simulator */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '2rem', marginBottom: '2.5rem' }}>
                
                {/* Map displaying hotspots */}
                <div className="card" style={{ flex: 1 }}>
                  <h4 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>الخريطة الحية لمدينة وهران 📍</h4>
                  <p style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)', marginBottom: '1rem' }}>تتبع تحركات الحلاقين ونطاقات الطلبات المعلقة في الوقت الفعلي.</p>
                  
                  <div style={{ height: '280px', width: '100%', position: 'relative' }}>
                    <InteractiveMap 
                      mode="admin"
                      hotspots={[
                        ...agents.map(a => ({
                          type: 'barber',
                          coords: [a.location?.lat || 35.6987, a.location?.lng || -0.6349],
                          popupText: `<b>الحلاق:</b> ${a.name}<br/><b>التخصص:</b> ${a.speciality}<br/><b>الحالة:</b> ${a.status === 'active' ? 'متاح' : 'غير نشط'}`
                        })),
                        ...bookings.filter(b => b.status === 'confirmed' || b.status === 'in_progress').map(b => ({
                          type: 'order',
                          coords: b.coords ? [b.coords.lat, b.coords.lng] : [35.6920 + (b.id.charCodeAt(b.id.length-1) % 5) * 0.008 - 0.016, -0.6310 + (b.id.charCodeAt(b.id.length-2) % 5) * 0.008 - 0.016],
                          popupText: `<b>حجز:</b> ${b.serviceName}<br/><b>الزبون:</b> ${b.clientName}<br/><b>القيمة:</b> ${b.price} دج`
                        }))
                      ]}
                    />
                  </div>
                </div>

                {/* SVG Area Graph */}
                <div className="card" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <h4 style={{ fontSize: '1.1rem' }}>منحنى الأرباح والنمو الأسبوعي 📈</h4>
                    <span style={{ fontSize: '0.75rem', background: 'rgba(46,125,82,0.1)', color: 'var(--color-success)', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>
                      {statsPeriod === 'day' ? '+15.2% عن أمس' : statsPeriod === 'week' ? '+18.4% عن الأسبوع الماضي' : '+22.1% عن الشهر الماضي'}
                    </span>
                  </div>
                  
                  {/* SVG Area Graph representation */}
                  <div style={{ position: 'relative', width: '100%', height: '180px', marginTop: 'auto', marginBottom: 'auto' }}>
                    <svg viewBox="0 0 400 120" style={{ width: '100%', height: '100%', overflow: 'visible' }}>
                      <defs>
                        <linearGradient id="gold-gradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="var(--color-primary-light)" stopOpacity="0.4"/>
                          <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0.0"/>
                        </linearGradient>
                      </defs>
                      
                      {/* Grid lines */}
                      <line x1="40" y1="20" x2="360" y2="20" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
                      <line x1="40" y1="60" x2="360" y2="60" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
                      <line x1="40" y1="100" x2="360" y2="100" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
                      
                      {/* Filled Area */}
                      <path d={areaPath} fill="url(#gold-gradient)" />
                      
                      {/* Trend Line */}
                      <path d={linePath} fill="none" stroke="var(--color-primary-light)" strokeWidth="2.5" strokeLinecap="round" />
                      
                      {/* Data dots */}
                      {pointsCoords.map((c, i) => (
                        <g key={i} className="chart-bar-interactive">
                          <circle cx={c.x} cy={c.y} r="4.5" fill="var(--color-bg-card)" stroke="var(--color-primary)" strokeWidth="2" />
                          <text x={c.x} y={c.y - 10} textAnchor="middle" fill="white" fontSize="7" fontWeight="bold">
                            {c.value.toLocaleString()}دج
                          </text>
                        </g>
                      ))}
                    </svg>
                  </div>
                  
                  {/* X Axis Labels */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0 40px', marginTop: '0.5rem', fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>
                    {trend.labels.map((l, i) => (
                      <span key={i}>{l}</span>
                    ))}
                  </div>
                </div>

              </div>

              {/* Recent activity feed */}
              <div className="card">
                <h4 style={{ fontSize: '1.1rem', marginBottom: '1.25rem' }}>سجل النشاط المباشر للمنصة</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div style={{ padding: '0.75rem', background: 'rgba(255,255,255,0.02)', borderRight: '3px solid var(--color-success)', borderRadius: '0 8px 8px 0', fontSize: '0.85rem' }}>
                    📢 طلب جديد من عميل <strong>أحمد مرابط</strong> — حلاق <strong>محمد بن عمر</strong> قبل الطلب وبدأ الرحلة 🏍️
                  </div>
                  <div style={{ padding: '0.75rem', background: 'rgba(255,255,255,0.02)', borderRight: '3px solid var(--color-primary)', borderRadius: '0 8px 8px 0', fontSize: '0.85rem' }}>
                    🔔 تم تفعيل حساب الشريك الجديد <strong>فاطمة زهراء</strong> بنجاح.
                  </div>
                </div>
              </div>

            </div>
          );
        })()}

        {/* TAB 2: MANAGE AGENTS & APPROVAL QUEUE */}
        {activeTab === 'agents' && (
          <div className="animate-slideup">
            
            {/* Approval queue pending approval */}
            {pendingAgents.length > 0 && (
              <div className="card" style={{ border: '1.5px solid var(--color-primary)', marginBottom: '2.5rem' }}>
                <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem', color: 'var(--color-primary-light)' }}>
                  ⏳ طلبات تسجيل الحلاقين الجدد قيد المراجعة والموافقة ({pendingAgents.length})
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginTop: '1rem' }}>
                  {pendingAgents.map((pending) => (
                    <div key={pending.id} className="card card-gold" style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem', padding: '1.5rem' }}>
                      <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
                        
                        {/* Files display mockup */}
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <div style={{ textAlign: 'center' }}>
                            <span style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', display: 'block', marginBottom: '0.25rem' }}>بطاقة التعريف الوطنية</span>
                            <img src={pending.idPhotoUrl} style={{ width: '100px', height: '70px', objectFit: 'cover', borderRadius: '8px', border: '1px solid var(--color-border)' }} alt="ID Card" />
                          </div>
                          <div style={{ textAlign: 'center' }}>
                            <span style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', display: 'block', marginBottom: '0.25rem' }}>شهادة الكفاءة/الدبلوم</span>
                            <img src={pending.diplomaUrl} style={{ width: '100px', height: '70px', objectFit: 'cover', borderRadius: '8px', border: '1px solid var(--color-border)' }} alt="Diploma" />
                          </div>
                        </div>

                        {/* Details */}
                        <div style={{ textAlign: 'right', flex: 1 }}>
                          <h4 style={{ fontSize: '1.15rem' }}>الاسم: {pending.fullName}</h4>
                          <div style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', display: 'flex', flexDirection: 'column', gap: '0.25rem', marginTop: '0.5rem' }}>
                            <span>📞 الهاتف: {pending.phone} | الولاية: {pending.wilaya}</span>
                            <span>🛵 وسيلة النقل: {pending.vehicleType}</span>
                            <span>💈 التخصص: {pending.speciality} | سنوات الخبرة: {pending.experienceYears}</span>
                          </div>
                        </div>

                      </div>

                      {/* Approval buttons */}
                      <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', borderTop: '1px solid var(--color-border)', paddingTop: '1rem' }}>
                        <button className="btn btn-success" onClick={() => approveAgent(pending)}>
                          <Check size={16} />
                          الموافقة وتفعيل الحساب
                        </button>
                        <button className="btn btn-danger" onClick={() => rejectAgent(pending.id)}>
                          <X size={16} />
                          رفض الطلب
                        </button>
                      </div>

                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Active Agents CRM Table */}
            <div className="card">
              <h3 style={{ fontSize: '1.2rem', marginBottom: '1.25rem' }}>قاعدة بيانات الحلاقين النشطين</h3>
              
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'right', fontSize: '0.9rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--color-border)', color: 'var(--color-text-secondary)' }}>
                      <th style={{ padding: '0.75rem 0.5rem' }}>الحلاق</th>
                      <th style={{ padding: '0.75rem 0.5rem' }}>التخصص</th>
                      <th style={{ padding: '0.75rem 0.5rem' }}>الهاتف</th>
                      <th style={{ padding: '0.75rem 0.5rem' }}>الخدمات</th>
                      <th style={{ padding: '0.75rem 0.5rem' }}>التقييم</th>
                      <th style={{ padding: '0.75rem 0.5rem' }}>الحالة</th>
                      <th style={{ padding: '0.75rem 0.5rem' }}>إجراءات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {agents.map((agent) => (
                      <tr key={agent.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                        <td style={{ padding: '0.75rem 0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <img 
                            src={agent.id === 'agent-1' 
                              ? 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=50' 
                              : (agent.id === 'agent-2' ? 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=50' : 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=50')} 
                            style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }}
                            alt={agent.name}
                          />
                          <span>{agent.name}</span>
                        </td>
                        <td>{agent.speciality}</td>
                        <td style={{ direction: 'ltr', textAlign: 'left' }}>{agent.phone}</td>
                        <td>{agent.services} خدمة</td>
                        <td style={{ color: '#FFD700', fontWeight: 'bold' }}>⭐{agent.rating}</td>
                        <td>
                          {agent.status === 'active' ? (
                            <span className="badge badge-success">نشط</span>
                          ) : (
                            <span className="badge badge-danger">موقوف</span>
                          )}
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '0.25rem' }}>
                            <button 
                              onClick={() => toggleAgentStatus(agent.id)}
                              className="btn btn-secondary" 
                              style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }}
                            >
                              {agent.status === 'active' ? 'تعليق ⚠️' : 'تفعيل'}
                            </button>
                            <button 
                              onClick={() => {
                                setSelectedInspectAgent(agent);
                              }}
                              className="btn btn-secondary" 
                              style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }}
                            >
                              تفاصيل
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Inspect Agent Detail Overlay Modal */}
            {selectedInspectAgent && (
              <div className="card" style={{ 
                position: 'fixed', 
                top: '50%', 
                left: '50%', 
                transform: 'translate(-50%, -50%)', 
                zIndex: 999, 
                width: '90%', 
                maxWidth: '500px',
                border: '1.5px solid var(--color-primary)'
              }}>
                <h4 style={{ fontSize: '1.25rem', marginBottom: '1.25rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.5rem' }}>
                  الملف التفصيلي للحلاق: {selectedInspectAgent.name}
                </h4>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', fontSize: '0.9rem' }}>
                  <div style={{ display: 'flex', justifyBetween: 'space-between', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--color-text-secondary)' }}>رقم المعرف:</span>
                    <span>{selectedInspectAgent.id}</span>
                  </div>
                  <div style={{ display: 'flex', justifyBetween: 'space-between', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--color-text-secondary)' }}>الهاتف:</span>
                    <span style={{ direction: 'ltr' }}>{selectedInspectAgent.phone}</span>
                  </div>
                  <div style={{ display: 'flex', justifyBetween: 'space-between', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--color-text-secondary)' }}>التنقل والمكاسب:</span>
                    <span>{selectedInspectAgent.vehicle} | نسبة العمولة للمنصة: 30%</span>
                  </div>
                  <div style={{ display: 'flex', justifyBetween: 'space-between', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--color-text-secondary)' }}>الخبرة المهنية:</span>
                    <span>{selectedInspectAgent.experience || '5-10 سنوات'}</span>
                  </div>
                  <div style={{ display: 'flex', justifyBetween: 'space-between', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--color-text-secondary)' }}>حالة المتاحية الفورية:</span>
                    <span className="badge badge-success">{selectedInspectAgent.isAvailable ? 'متاح للعمل' : 'غير متصل'}</span>
                  </div>

                  <hr style={{ borderColor: 'var(--color-border)' }} />
                  
                  <div style={{ display: 'flex', gap: '1rem' }}>
                    <button className="btn btn-danger w-full" onClick={() => {
                      setAgents(prev => prev.filter(a => a.id !== selectedInspectAgent.id));
                      setSelectedInspectAgent(null);
                      alert('تم حذف الحلاق نهائياً من النظام.');
                    }}>
                      حذف نهائي للحلاق
                    </button>
                    <button className="btn btn-secondary w-full" onClick={() => setSelectedInspectAgent(null)}>
                      إغلاق النافذة
                    </button>
                  </div>
                </div>
              </div>
            )}

          </div>
        )}

        {/* TAB 3: MANAGE CLIENTS */}
        {activeTab === 'clients' && (
          <div className="animate-slideup">
            
            <div className="card">
              <h3 style={{ fontSize: '1.2rem', marginBottom: '1.25rem' }}>إدارة العملاء والزبائن</h3>
              
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'right', fontSize: '0.9rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--color-border)', color: 'var(--color-text-secondary)' }}>
                      <th style={{ padding: '0.75rem 0.5rem' }}>الزبون</th>
                      <th style={{ padding: '0.75rem 0.5rem' }}>الجنس</th>
                      <th style={{ padding: '0.75rem 0.5rem' }}>الهاتف</th>
                      <th style={{ padding: '0.75rem 0.5rem' }}>الولاية</th>
                      <th style={{ padding: '0.75rem 0.5rem' }}>إجمالي الحجوزات</th>
                      <th style={{ padding: '0.75rem 0.5rem' }}>آخر نشاط</th>
                      <th style={{ padding: '0.75rem 0.5rem' }}>الحالة</th>
                      <th style={{ padding: '0.75rem 0.5rem' }}>إجراءات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {clients.map((client) => (
                      <tr key={client.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                        <td style={{ padding: '0.75rem 0.5rem' }}>{client.fullName}</td>
                        <td>{client.gender}</td>
                        <td style={{ direction: 'ltr', textAlign: 'left' }}>{client.phone}</td>
                        <td>{client.wilaya}</td>
                        <td>{client.bookingsCount} حجوزات</td>
                        <td>{client.lastActive}</td>
                        <td>
                          {client.status === 'active' ? (
                            <span className="badge badge-success">نشط</span>
                          ) : (
                            <span className="badge badge-danger">موقوف</span>
                          )}
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '0.25rem' }}>
                            <button 
                              onClick={() => toggleClientStatus(client.id)}
                              className="btn btn-secondary" 
                              style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }}
                            >
                              {client.status === 'active' ? 'تجميد الحساب ✕' : 'تفعيل'}
                            </button>
                            <button 
                              onClick={() => alert(`إرسال رسالة ترويجية للعميل ${client.fullName}: ` + prompt('اكتب نص الرسالة:'))}
                              className="btn btn-secondary" 
                              style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }}
                            >
                              رسالة 💬
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

        {/* TAB 4: MANAGE ORDERS & DISPUTE RESOLUTION */}
        {activeTab === 'bookings' && (
          <div className="animate-slideup">
            
            {/* Disputes Management Banner */}
            <div className="card" style={{ border: '1.5px solid var(--color-danger)', marginBottom: '2.5rem' }}>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem', color: '#EF9A9A', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <ShieldAlert size={20} />
                نزاعات وشكاوى قيد المتابعة والحل الإداري
              </h3>
              
              <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.85rem', marginBottom: '1.25rem' }}>
                الطلبات التالية تم التبليغ عنها بسبب تأخر الحلاق أو شكوى حول جودة الحلاقة أو خلل في الحساب المالي.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div className="card card-gold" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                  <div>
                    <strong>حجز رقم: B-1002 | العميل: أحمد مرابط | الحلاق: محمد بن عمر</strong>
                    <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.8rem', marginTop: '0.25rem' }}>
                      الشكوى: "تأخر الحلاق عن موعده لأكثر من 30 دقيقة وأريد إلغاء واسترداد المبلغ."
                    </p>
                  </div>
                  <button className="btn btn-danger" onClick={() => setDisputeOrder({ id: 'B-1002', type: 'refund' })}>
                    إدارة النزاع وحله
                  </button>
                </div>
              </div>
            </div>

            {/* Dispute Resolution modal overlay */}
            {disputeOrder && (
              <div className="card" style={{ 
                position: 'fixed', 
                top: '50%', 
                left: '50%', 
                transform: 'translate(-50%, -50%)', 
                zIndex: 999, 
                width: '90%', 
                maxWidth: '450px',
                border: '2px solid var(--color-danger)'
              }}>
                <h4 style={{ fontSize: '1.2rem', marginBottom: '1rem', color: '#EF9A9A' }}>حل النزاع الإداري للحجز {disputeOrder.id}</h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', marginBottom: '1.5rem' }}>
                  اختر القرار المناسب بناء على تواصلك الهاتفي مع الطرفين:
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <button className="btn btn-success" onClick={() => resolveDispute('إرجاع كامل للمبلغ للعميل')}>
                    💵 إرجاع كامل للمبلغ للعميل وحظر الحلاق مؤقتاً
                  </button>
                  <button className="btn btn-accent" onClick={() => resolveDispute('إرجاع جزئي 50%')}>
                    ⚖️ تعويض جزئي للعميل (50% خصم)
                  </button>
                  <button className="btn btn-secondary" onClick={() => resolveDispute('رفض الشكوى وتسوية لصالح الحلاق')}>
                    ✕ رفض الشكوى وتحويل الأرباح بالكامل للحلاق
                  </button>
                  <button className="btn btn-secondary" onClick={() => setDisputeOrder(null)} style={{ marginTop: '1rem' }}>
                    إلغاء النافذة
                  </button>
                </div>
              </div>
            )}

            {/* Active Bookings CRM Table */}
            <div className="card">
              <h3 style={{ fontSize: '1.2rem', marginBottom: '1.25rem' }}>سجل كافة الحجوزات على المنصة</h3>
              
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'right', fontSize: '0.9rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--color-border)', color: 'var(--color-text-secondary)' }}>
                      <th style={{ padding: '0.75rem 0.5rem' }}>المعرف</th>
                      <th style={{ padding: '0.75rem 0.5rem' }}>الزبون</th>
                      <th style={{ padding: '0.75rem 0.5rem' }}>الحلاق</th>
                      <th style={{ padding: '0.75rem 0.5rem' }}>الخدمة</th>
                      <th style={{ padding: '0.75rem 0.5rem' }}>الموعد</th>
                      <th style={{ padding: '0.75rem 0.5rem' }}>المبلغ</th>
                      <th style={{ padding: '0.75rem 0.5rem' }}>الحالة</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.map((booking) => (
                      <tr key={booking.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                        <td style={{ padding: '0.75rem 0.5rem' }}>{booking.id}</td>
                        <td>{booking.clientName}</td>
                        <td>{booking.agentName}</td>
                        <td>{booking.serviceName}</td>
                        <td>{booking.scheduledAt}</td>
                        <td style={{ fontWeight: 'bold' }}>{booking.price} دج</td>
                        <td>
                          {booking.status === 'completed' && <span className="badge badge-success">مكتملة</span>}
                          {booking.status === 'cancelled' && <span className="badge badge-danger">ملغاة</span>}
                          {booking.status === 'confirmed' && <span className="badge badge-warning">مؤكدة</span>}
                          {booking.status === 'on_the_way' && <span className="badge badge-info">في الطريق 🏍️</span>}
                          {booking.status === 'arrived' && <span className="badge badge-info">وصل الموقع 📍</span>}
                          {booking.status === 'in_progress' && <span className="badge badge-info">جارية</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

        {/* TAB 5: FINANCIAL DASHBOARD & PAYOUTS */}
        {activeTab === 'finance' && (
          <div className="animate-slideup">
            <h3 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>المالية، الإيرادات وعمولات المنصة</h3>
            
            {/* Financial Overview grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '2rem' }}>
              <div className="card" style={{ textAlign: 'center' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>إجمالي الخدمات</span>
                <h4 style={{ fontSize: '1.5rem', color: 'white', marginTop: '0.25rem' }}>145,000دج</h4>
              </div>
              <div className="card" style={{ textAlign: 'center' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>صافي أرباح المنصة (30%)</span>
                <h4 style={{ fontSize: '1.5rem', color: 'var(--color-primary-light)', marginTop: '0.25rem' }}>43,500دج</h4>
              </div>
              <div className="card" style={{ textAlign: 'center' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>مستحقات الحلاقين (70%)</span>
                <h4 style={{ fontSize: '1.5rem', color: 'var(--color-success)', marginTop: '0.25rem' }}>101,500دج</h4>
              </div>
              <div className="card" style={{ textAlign: 'center' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>رسوم التوصيل المجمعة</span>
                <h4 style={{ fontSize: '1.5rem', color: 'white', marginTop: '0.25rem' }}>12,400دج</h4>
              </div>
            </div>

            {/* Payout approval list */}
            <div className="card card-gold" style={{ marginBottom: '2rem' }}>
              <h4 style={{ fontSize: '1.1rem', marginBottom: '1.25rem' }}>💸 طلبات سحب أرباح الحلاقين المعلقة (CCP)</h4>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', flexWrap: 'wrap', gap: '1rem' }}>
                  <div>
                    <strong>الحلاق: محمد بن عمر | رصيد السحب المطلق: 12,500 دج</strong>
                    <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.8rem', marginTop: '0.25rem' }}>حساب الجاري CCP: RIP-00799999012345678</p>
                  </div>
                  <button className="btn btn-success" onClick={() => alert('تم الموافقة على سحب الأرباح وسيتم تحويل 12,500 دج للحساب البريدي للحلاق.')}>
                    الموافقة وإثبات التحويل ✓
                  </button>
                </div>
              </div>
            </div>

            {/* Export options */}
            <div style={{ display: 'flex', gap: '1rem' }}>
              <button className="btn btn-secondary" onClick={() => alert('محاكاة: تصدير سجل المعاملات المالية كملف Excel/CSV.')}>تصدير Excel/CSV</button>
              <button className="btn btn-secondary" onClick={() => alert('محاكاة: تصدير التقرير المالي كملف PDF.')}>تحميل تقرير PDF</button>
            </div>

          </div>
        )}

        {/* TAB 6: SERVICES & PRICING MANAGEMENT */}
        {activeTab === 'services' && (
          <div className="animate-slideup">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ fontSize: '1.5rem' }}>إدارة الخدمات والأسعار وعمولة المنصة</h3>
              <button className="btn btn-primary" onClick={() => setNewServiceModalOpen(true)}>
                <Plus size={16} />
                إضافة خدمة جديدة
              </button>
            </div>

            {/* Platform rules adjustments */}
            <div className="card card-gold" style={{ marginBottom: '2rem' }}>
              <h4 style={{ fontSize: '1.1rem', marginBottom: '1.25rem' }}>قوانين التسعير والعمولات الرئيسية</h4>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                
                <div className="form-group">
                  <label className="form-label">نسبة عمولة المنصة (%)</label>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <input type="number" className="form-input" value={commissionRate} onChange={(e) => setCommissionRate(Number(e.target.value))} />
                    <button className="btn btn-secondary" onClick={() => alert('تم تعديل النسبة بنجاح')}>تعديل</button>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">رسوم تنقل الحلاق الثابتة (دج)</label>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <input type="number" className="form-input" value={transportFee} onChange={(e) => setTransportFee(Number(e.target.value))} />
                    <button className="btn btn-secondary" onClick={() => alert('تم تعديل الرسوم الثابتة بنجاح')}>تعديل</button>
                  </div>
                </div>

              </div>
            </div>

            {/* Men services editor */}
            <div className="card" style={{ marginBottom: '2rem' }}>
              <h4 style={{ fontSize: '1.1rem', marginBottom: '1.25rem', color: 'var(--color-accent-men)' }}>قائمة خدمات الرجال 👨</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {servicesMen.map((service) => (
                  <div key={service.id} style={{ display: 'flex', justifyBetween: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: '0.75rem', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ fontSize: '1.5rem' }}>{service.icon}</span>
                      <div>
                        <strong>{service.name}</strong>
                        <p style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{service.desc || 'خدمة حلاقة ملكية راقية'}</p>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <span>السعر: {service.priceMin} - {service.priceMax} دج</span>
                      <button className="btn btn-secondary" style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem' }} onClick={async () => {
                        const newPrice = prompt('أدخل السعر الأدنى الجديد:');
                        if (newPrice) {
                          await updateServicePrice(service.id, Number(newPrice), service.priceMax);
                          alert('تم تحديث السعر بنجاح!');
                        }
                      }}>
                        <Edit size={12} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Women services editor */}
            <div className="card">
              <h4 style={{ fontSize: '1.1rem', marginBottom: '1.25rem', color: 'var(--color-accent-women)' }}>قائمة خدمات السيدات 👩</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {servicesWomen.map((service) => (
                  <div key={service.id} style={{ display: 'flex', justifyBetween: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: '0.75rem', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ fontSize: '1.5rem' }}>{service.icon}</span>
                      <div>
                        <strong>{service.name}</strong>
                        <p style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{service.desc || 'تصفيف تجميل منزلي للسيدات'}</p>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <span>السعر: {service.priceMin} - {service.priceMax} دج</span>
                      <button className="btn btn-secondary" style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem' }} onClick={async () => {
                        const newPrice = prompt('أدخل السعر الأدنى الجديد:');
                        if (newPrice) {
                          await updateServicePrice(service.id, Number(newPrice), service.priceMax);
                          alert('تم تحديث السعر بنجاح!');
                        }
                      }}>
                        <Edit size={12} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* New service modal overlay */}
            {newServiceModalOpen && (
              <div className="card" style={{ 
                position: 'fixed', 
                top: '50%', 
                left: '50%', 
                transform: 'translate(-50%, -50%)', 
                zIndex: 999, 
                width: '90%', 
                maxWidth: '450px',
                border: '1.5px solid var(--color-primary)'
              }}>
                <h4 style={{ fontSize: '1.2rem', marginBottom: '1.25rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.5rem' }}>إضافة خدمة جديدة للنظام</h4>
                
                <form onSubmit={addNewServiceSubmit}>
                  <div className="form-group">
                    <label className="form-label">اسم الخدمة (بالعربية)</label>
                    <input type="text" className="form-input" placeholder="اسم الخدمة" value={newServiceName} onChange={(e) => setNewServiceName(e.target.value)} required />
                  </div>

                  <div className="form-group">
                    <label className="form-label">الفئة المستهدفة</label>
                    <div className="radio-group">
                      <label className="radio-btn">
                        <input type="radio" name="targetGender" checked={newServiceGender === 'men'} onChange={() => setNewServiceGender('men')} />
                        خدمات الرجال 👨
                      </label>
                      <label className="radio-btn">
                        <input type="radio" name="targetGender" checked={newServiceGender === 'women'} onChange={() => setNewServiceGender('women')} />
                        خدمات السيدات 👩
                      </label>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div className="form-group">
                      <label className="form-label">السعر الأدنى (دج)</label>
                      <input type="number" className="form-input" value={newServiceMinPrice} onChange={(e) => setNewServiceMinPrice(Number(e.target.value))} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">السعر الأقصى (دج)</label>
                      <input type="number" className="form-input" value={newServiceMaxPrice} onChange={(e) => setNewServiceMaxPrice(Number(e.target.value))} required />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div className="form-group">
                      <label className="form-label">المدة التقديرية (دقيقة)</label>
                      <input type="number" className="form-input" value={newServiceDuration} onChange={(e) => setNewServiceDuration(Number(e.target.value))} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">أيقونة تعبيرية (Emoji)</label>
                      <input type="text" className="form-input" value={newServiceEmoji} onChange={(e) => setNewServiceEmoji(e.target.value)} required />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">وصف الخدمة</label>
                    <textarea className="form-textarea" placeholder="اكتب وصف الخدمة..." value={newServiceDesc} onChange={(e) => setNewServiceDesc(e.target.value)} rows={2} />
                  </div>

                  <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                    <button type="submit" className="btn btn-primary w-full">حفظ وإضافة الخدمة</button>
                    <button type="button" className="btn btn-secondary w-full" onClick={() => setNewServiceModalOpen(false)}>إلغاء</button>
                  </div>
                </form>
              </div>
            )}

          </div>
        )}

        {/* TAB 7: NOTIFICATIONS SENDER */}
        {activeTab === 'notifications' && (
          <div className="animate-slideup">
            <h3 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>مدير الإشعارات والرسائل الجماعية</h3>
            
            <div className="card card-gold" style={{ maxWidth: '600px', margin: '0 auto' }}>
              <h4 style={{ fontSize: '1.1rem', marginBottom: '1.25rem' }}>إرسال تنبيه فوري للهواتف (FCM)</h4>

              <form onSubmit={sendPushNotification}>
                <div className="form-group">
                  <label className="form-label">المجموعة المستهدفة بالبث</label>
                  <select className="form-select" value={pushTarget} onChange={(e) => setPushTarget(e.target.value)}>
                    <option value="all">الكل (العملاء والحلاقين)</option>
                    <option value="clients">العملاء والزبائن فقط</option>
                    <option value="agents">الحلاقين والشركاء فقط</option>
                    <option value="oran">منطقة وهران وضواحيها فقط</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">عنوان التنبيه (Title)</label>
                  <input type="text" className="form-input" placeholder="عنوان الرسالة" value={pushTitle} onChange={(e) => setPushTitle(e.target.value)} required />
                </div>

                <div className="form-group">
                  <label className="form-label">نص الرسالة الإشعاري (Body)</label>
                  <textarea className="form-textarea" placeholder="نص التنبيه المراد إرساله..." value={pushBody} onChange={(e) => setPushBody(e.target.value)} rows={4} required />
                </div>

                <button type="submit" className="btn btn-primary w-full">إرسال البث الآن 📣</button>
              </form>
            </div>
          </div>
        )}

        {/* TAB 8: SYSTEM SETTINGS */}
        {activeTab === 'settings' && (
          <div className="animate-slideup">
            <h3 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>إعدادات النظام والمنصة</h3>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem' }}>
              
              {/* Active Wilayas */}
              <div className="card">
                <h4 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>الولايات الجزائرية النشطة بالمشروع</h4>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                  {WILAYAS.map((w, idx) => (
                    <span key={idx} className="badge badge-info" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}>
                      {w} ✓
                    </span>
                  ))}
                </div>
                <button className="btn btn-secondary" onClick={() => alert('محاكاة: إضافة ولاية جديدة للتغطية')}>إضافة ولاية جديدة للتغطية</button>
              </div>

              {/* Payment methods togglers */}
              <div className="card card-gold">
                <h4 style={{ fontSize: '1.1rem', marginBottom: '1.25rem' }}>بوابات الدفع الإلكتروني المفعلة</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.5rem' }}>
                    <span>الدفع نقداً عند الوصول للمنزل 💵</span>
                    <span className="badge badge-success">نشط دائماً</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.5rem' }}>
                    <span>البطاقات البنكية CIB / الذهبية 💳</span>
                    <span className="badge badge-success">نشط بوابة ساتيم</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.5rem' }}>
                    <span>Barid Pay (CCP بريد الجزائر) 📬</span>
                    <span className="badge badge-success">نشط تلقائي</span>
                  </div>
                </div>
              </div>

              {/* Backup */}
              <div className="card">
                <h4 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>النسخ الاحتياطي والأمن</h4>
                <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.85rem', marginBottom: '1.25rem' }}>أخذ نسخة احتياطية من قاعدة بيانات PostgreSQL (Supabase) والمرفقات.</p>
                <button className="btn btn-secondary" onClick={() => alert('تم تصدير نسخة احتياطية كاملة للمنصة بنجاح!')}>نسخ احتياطي فوري</button>
              </div>

            </div>
          </div>
        )}

      </main>

    </div>
  );
}
