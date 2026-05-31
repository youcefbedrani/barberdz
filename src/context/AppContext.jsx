import React, { createContext, useContext, useState, useEffect } from 'react';

const AppContext = createContext();

// Absolute API prefix (with localhost proxy fallback for developer security)
const API_URL = '';

const INITIAL_AGENTS = [
  { id: 'agent-1', name: 'محمد بن عمر', rating: 4.9, services: 523, speciality: 'رجال', vehicle: 'دراجة نارية 🏍️', phone: '+213 555 88 88 88', status: 'active', isAvailable: true, experience: '5-10 سنوات', location: { lat: 35.6987, lng: -0.6349 } },
  { id: 'agent-2', name: 'فاطمة زهراء', rating: 4.8, services: 312, speciality: 'سيدات', vehicle: 'سيارة 🚗', phone: '+213 661 98 76 54', status: 'active', isAvailable: true, experience: '3-5 سنوات', location: { lat: 35.7020, lng: -0.6490 } },
  { id: 'agent-3', name: 'يوسف قاسم', rating: 4.7, services: 289, speciality: 'كلاهما', vehicle: 'سيارة 🚗', phone: '+213 770 45 67 89', status: 'active', isAvailable: true, experience: '+10 سنوات', location: { lat: 35.6911, lng: -0.6280 } }
];

const SERVICES_MEN = [
  { id: 'm-1', name: 'قص شعر', priceMin: 2000, priceMax: 3000, duration: 30, icon: '✂️', desc: 'قص شعر عصري أو كلاسيكي حسب اختيارك' },
  { id: 'm-2', name: 'حلاقة لحية', priceMin: 1500, priceMax: 2500, duration: 25, icon: '🪒', desc: 'تحديد وحلاقة اللحية مع منشفة ساخنة وترطيب' },
  { id: 'm-3', name: 'مساج رأس', priceMin: 1500, priceMax: 1500, duration: 20, icon: '💆', desc: 'جلسة تدليك استرخائي لفروة الرأس والرقبة' },
  { id: 'm-4', name: 'حواجب رجالي', priceMin: 500, priceMax: 500, duration: 10, icon: '👁️', desc: 'تنظيف وتعديل الحواجب بالخيط أو الشمع' },
  { id: 'm-5', name: 'كومبو VIP', priceMin: 5000, priceMax: 5000, duration: 75, icon: '💈', desc: 'قص شعر + لحية + مساج رأس + تنظيف بشرة' },
  { id: 'm-6', name: 'قص أطفال', priceMin: 1200, priceMax: 1800, duration: 20, icon: '👶', desc: 'حلاقة لطيفة وآمنة للأطفال تحت 12 سنة' }
];

const SERVICES_WOMEN = [
  { id: 'w-1', name: 'قص شعر', priceMin: 3500, priceMax: 5000, duration: 45, icon: '✂️', desc: 'قص أطراف أو تسريحة قصيرة جديدة بالكامل' },
  { id: 'w-2', name: 'سشوار', priceMin: 2000, priceMax: 3000, duration: 30, icon: '💇', desc: 'تسريح وتصفيف الشعر بالحرارة (مستقيم أو كيرلي)' },
  { id: 'w-3', name: 'صبغة', priceMin: 4000, priceMax: 8000, duration: 120, icon: '🎨', desc: 'تلوين كامل للشعر أو خصلات مضيئة بأفضل المواد' },
  { id: 'w-4', name: 'كيراتين', priceMin: 5000, priceMax: 9000, duration: 150, icon: '✨', desc: 'علاج وتنعيم الشعر بالبروتين والكيراتين الأصلي' },
  { id: 'w-5', name: 'تسريحة عروس', priceMin: 8000, priceMax: 20000, duration: 180, icon: '💍', desc: 'تسريحة زفاف ملكية وتثبيت مثالي مع الطرحة' },
  { id: 'w-6', name: 'باقة عروس كاملة', priceMin: 15000, priceMax: 25000, duration: 240, icon: '👑', desc: 'سشوار + تسريحة عروس + مكياج ملكي + ماسكات عناية' }
];

const INITIAL_BOOKINGS = [
  {
    id: 'B-1002',
    clientId: 'client-1',
    clientName: 'أحمد مرابط',
    agentId: 'agent-1',
    agentName: 'محمد بن عمر',
    agentPhone: '+213 555 88 88 88',
    serviceName: 'قص شعر + لحية',
    price: 3700,
    status: 'completed',
    scheduledAt: '2026-05-25 14:00',
    address: 'حي الكروم، بناية 12، الطابق الثالث، وهران',
    paymentMethod: 'cash',
    clientRating: 5,
    clientComment: 'حلاقة ملكية ممتازة، ملتزم بالوقت ونظيف جداً'
  }
];

export const AppProvider = ({ children }) => {
  // Path mapping utilities
  const getSpaceFromPath = (path) => {
    if (path === '/auth') return 'auth';
    if (path === '/client') return 'client';
    if (path === '/agent') return 'agent';
    if (path === '/admin') return 'admin';
    return 'landing';
  };

  const getPathFromSpace = (space) => {
    if (space === 'auth') return '/auth';
    if (space === 'client') return '/client';
    if (space === 'agent') return '/agent';
    if (space === 'admin') return '/admin';
    return '/';
  };

  // State initialization synced with current browser pathname
  const [currentSpace, setCurrentSpaceState] = useState(() => getSpaceFromPath(window.location.pathname));

  const setCurrentSpace = (space) => {
    const path = getPathFromSpace(space);
    if (window.location.pathname !== path) {
      window.history.pushState(null, '', path);
    }
    setCurrentSpaceState(space);
  };

  // Sync state when browser navigation triggers (back/forward keys)
  useEffect(() => {
    const handlePopState = () => {
      setCurrentSpaceState(getSpaceFromPath(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const [authMode, setAuthMode] = useState('login'); // login, signup

  // Restore current user session from local storage if available
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('barber_current_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [signupFormStep, setSignupFormStep] = useState(1); // 1: Choose Type, 2A/2B: Form, 3: OTP
  const [signupRole, setSignupRole] = useState('client'); // client, agent
  const [tempUserData, setTempUserData] = useState(null);
  
  // App data states (populated from server API, default to mock data to prevent undefined errors!)
  const [agents, setAgents] = useState(INITIAL_AGENTS);
  const [bookings, setBookings] = useState(INITIAL_BOOKINGS);
  const [servicesMen, setServicesMen] = useState(SERVICES_MEN);
  const [servicesWomen, setServicesWomen] = useState(SERVICES_WOMEN);

  // Restore client gender configuration from local storage
  const [clientGender, setClientGender] = useState(() => {
    const saved = localStorage.getItem('barber_client_gender');
    return saved || 'male';
  });

  const [notifications, setNotifications] = useState([]);

  // Sync session and configuration states with localStorage
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('barber_current_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('barber_current_user');
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('barber_client_gender', clientGender);
  }, [clientGender]);

  // Handle active body theme classes reactively
  useEffect(() => {
    if (currentSpace === 'client') {
      if (clientGender === 'female') {
        document.body.classList.remove('theme-men');
        document.body.classList.add('theme-women');
      } else {
        document.body.classList.remove('theme-women');
        document.body.classList.add('theme-men');
      }
    } else {
      document.body.classList.remove('theme-women', 'theme-men');
    }
  }, [currentSpace, clientGender]);

  // Route security / guard redirection
  useEffect(() => {
    if (!currentUser) {
      if (currentSpace === 'client' || currentSpace === 'agent' || currentSpace === 'admin') {
        setCurrentSpace('landing');
      }
    } else {
      // If logged in, prevent accessing wrong spaces
      if (currentSpace === 'client' && currentUser.role !== 'client') {
        setCurrentSpace(currentUser.role);
      } else if (currentSpace === 'agent' && currentUser.role !== 'agent') {
        setCurrentSpace(currentUser.role);
      } else if (currentSpace === 'admin' && currentUser.role !== 'admin') {
        setCurrentSpace(currentUser.role);
      }
    }
  }, [currentSpace, currentUser]);
  const [pendingAgents, setPendingAgents] = useState([
    {
      id: 'pending-1',
      fullName: 'عبد الله بوقرة',
      phone: '0550443322',
      nationalId: '123456789012345678',
      wilaya: 'وهران',
      vehicleType: 'دراجة نارية 🏍️',
      speciality: 'رجال وسيدات',
      experienceYears: '3-5 سنوات',
      diplomaUrl: 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=400',
      idPhotoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400',
      status: 'pending'
    }
  ]);
  
  // Wallet
  const [walletPoints, setWalletPoints] = useState(1200); // 1200 DZD loyalty
  
  // Live tracker state
  const [activeTrackerBooking, setActiveTrackerBooking] = useState(null);
  const [trackerStep, setTrackerStep] = useState(0); 
  const [trackerLocation, setTrackerLocation] = useState({ lat: 35.6987, lng: -0.6349 });

  // Agent Specific states
  const [agentAvailable, setAgentAvailable] = useState(true);
  const [incomingOrder, setIncomingOrder] = useState(null); // Full screen job offer popup
  const [agentSchedule, setAgentSchedule] = useState({
    'الأحد': { enabled: true, hours: '09:00 - 18:00' },
    'الاثنين': { enabled: true, hours: '09:00 - 18:00' },
    'الثلاثاء': { enabled: true, hours: '09:00 - 18:00' },
    'الأربعاء': { enabled: true, hours: '09:00 - 18:00' },
    'الخميس': { enabled: true, hours: '09:00 - 20:00' },
    'الجمعة': { enabled: false, hours: 'إجازة' },
    'السبت': { enabled: true, hours: '10:00 - 16:00' }
  });

  const WILAYAS = ['وهران', 'الجزائر العاصمة', 'قسنطينة', 'تلمسان', 'عنابة', 'سطيف'];

  // Sound Synth Alert
  const playAlertSound = () => {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5
      oscillator.frequency.setValueAtTime(880.00, audioCtx.currentTime + 0.15); // A5
      gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.4);
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.45);
    } catch (e) {
      console.log('Audio Context error: ', e);
    }
  };

  // Fetch all database records from server API on boot
  const refreshData = async () => {
    try {
      // Services
      const resServ = await fetch(`${API_URL}/api/services`);
      const dataServ = await resServ.json();
      if (dataServ.success) {
        setServicesMen(dataServ.servicesMen);
        setServicesWomen(dataServ.servicesWomen);
      }

      // Agents
      const resAgents = await fetch(`${API_URL}/api/agents`);
      const dataAgents = await resAgents.json();
      if (dataAgents.success) {
        setAgents(dataAgents.agents);
        if (currentUser && currentUser.role === 'agent') {
          const myAgentRecord = dataAgents.agents.find(a => a.id === currentUser.id);
          if (myAgentRecord) {
            setAgentAvailable(myAgentRecord.isAvailable);
          }
        }
      }

      // Bookings
      const resBookings = await fetch(`${API_URL}/api/bookings`);
      const dataBookings = await resBookings.json();
      if (dataBookings.success) {
        setBookings(dataBookings.bookings);
        
        // Find if the currently active tracker booking was completed or cancelled
        if (activeTrackerBooking) {
          const updated = dataBookings.bookings.find(b => b.id === activeTrackerBooking.id);
          if (updated && (updated.status === 'completed' || updated.status === 'cancelled')) {
            setActiveTrackerBooking(updated);
            return;
          }
        }

        // Load active booking tracker if exists
        const active = dataBookings.bookings.find(b => 
          b.status === 'confirmed' || 
          b.status === 'on_the_way' || 
          b.status === 'arrived' || 
          b.status === 'in_progress'
        );
        if (active) {
          setActiveTrackerBooking(active);
          if (active.status === 'confirmed') setTrackerStep(0);
          else if (active.status === 'on_the_way') setTrackerStep(1);
          else if (active.status === 'arrived') setTrackerStep(2);
          else if (active.status === 'in_progress') setTrackerStep(3);
        } else {
          setActiveTrackerBooking(null);
          setTrackerStep(0);
        }
      }

      // Pending approvals
      const resPending = await fetch(`${API_URL}/api/admin/pending-agents`);
      const dataPending = await resPending.json();
      if (dataPending.success) {
        setPendingAgents(dataPending.pendingAgents);
      }
    } catch (e) {
      console.error('API connection failed, using local mocked buffers instead.', e);
    }
  };

  useEffect(() => {
    refreshData();
  }, []);

  // Poll database records every 8 seconds to synchronize client-barber-admin bookings in real time!
  useEffect(() => {
    refreshData();
    const interval = setInterval(() => {
      refreshData();
      if (currentUser) {
        syncNotifications(currentUser.id);
      }
    }, 8000);
    return () => clearInterval(interval);
  }, [currentUser]);

  // Sync Notifications
  const syncNotifications = async (userId) => {
    try {
      const res = await fetch(`${API_URL}/api/notifications/${userId}`);
      const d = await res.json();
      if (d.success) {
        setNotifications(d.notifications);
      }
    } catch (e) {}
  };

  const deleteNotification = async (notifId) => {
    try {
      const res = await fetch(`${API_URL}/api/notifications/${notifId}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      if (data.success && currentUser) {
        syncNotifications(currentUser.id);
      }
    } catch (e) {
      setNotifications(prev => prev.filter(n => n.id !== notifId));
    }
  };

  const updateAgentAvailability = async (agentId, isAvailable) => {
    try {
      setAgentAvailable(isAvailable);
      const res = await fetch(`${API_URL}/api/agents/${agentId}/availability`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isAvailable })
      });
      const data = await res.json();
      if (data.success) {
        refreshData();
      }
    } catch (e) {
      console.error('Error updating agent availability: ', e);
    }
  };

  // Simulated incoming order trigger (if available)
  useEffect(() => {
    let interval;
    if (currentSpace === 'agent' && agentAvailable && !incomingOrder) {
      interval = setInterval(() => {
        playAlertSound();
        setIncomingOrder({
          id: 'order-' + Math.floor(Math.random() * 10000),
          service: 'قص شعر رجالي + حلاقة لحية ✂️',
          clientName: 'أمين م.',
          distance: '1.8 كم',
          totalPrice: 3500,
          netEarning: 2450,
          countdown: 45
        });
      }, 45000);
    }
    return () => clearInterval(interval);
  }, [currentSpace, agentAvailable, incomingOrder]);

  // Tracking dot coordinates movement simulator
  useEffect(() => {
    let timer;
    if (activeTrackerBooking && trackerStep === 1) {
      timer = setInterval(() => {
        setTrackerLocation(prev => {
          const targetLat = activeTrackerBooking.coords?.lat || 35.6987;
          const targetLng = activeTrackerBooking.coords?.lng || -0.6349;
          const deltaLat = (targetLat - prev.lat) * 0.15;
          const deltaLng = (targetLng - prev.lng) * 0.15;
          
          if (Math.abs(deltaLat) < 0.0001 && Math.abs(deltaLng) < 0.0001) {
            clearInterval(timer);
            updateBookingStatus(activeTrackerBooking.id, 'arrived');
            return { lat: targetLat, lng: targetLng };
          }
          return { lat: prev.lat + deltaLat, lng: prev.lng + deltaLng };
        });
      }, 3000);
    }
    return () => clearInterval(timer);
  }, [activeTrackerBooking, trackerStep]);

  // Login handler connecting API
  const handleLogin = async (phone, password, roleInput, genderInput) => {
    // DEVELOPER QUICK ACCESS BYPASS
    if (!phone && roleInput) {
      const selectedGender = genderInput || clientGender || 'male';
      const fallbackUser = {
        id: roleInput === 'admin' ? 'admin-1' : (roleInput === 'agent' ? 'agent-1' : 'client-1'),
        fullName: roleInput === 'admin' ? 'المدير العام' : (roleInput === 'agent' ? 'محمد بن عمر' : 'أحمد مرابط'),
        role: roleInput,
        gender: selectedGender,
        phone: roleInput === 'admin' ? '0555999999' : (roleInput === 'agent' ? '0555888888' : '0555123456'),
        wilaya: 'وهران',
        isVerified: true
      };
      setCurrentUser(fallbackUser);
      setClientGender(selectedGender);
      setCurrentSpace(roleInput);
      
      if (roleInput === 'client') {
        if (selectedGender === 'female') {
          document.body.classList.remove('theme-men');
          document.body.classList.add('theme-women');
        } else {
          document.body.classList.remove('theme-women');
          document.body.classList.add('theme-men');
        }
      } else {
        document.body.classList.remove('theme-women', 'theme-men');
      }
      return;
    }

    try {
      // Clean phone prefix
      const cleaned = phone.replace(/\D/g, '');
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: cleaned, password })
      });
      const resData = await response.json();
      
      if (!resData.success) {
        alert(resData.error || 'فشل تسجيل الدخول');
        return;
      }

      const user = resData.user;
      setCurrentUser(user);
      syncNotifications(user.id);

      if (user.role === 'client') {
        setCurrentSpace('client');
        setClientGender(user.gender);
        if (user.gender === 'female') {
          document.body.classList.remove('theme-men');
          document.body.classList.add('theme-women');
        } else {
          document.body.classList.remove('theme-women');
          document.body.classList.add('theme-men');
        }
      } else if (user.role === 'agent') {
        setCurrentSpace('agent');
        document.body.classList.remove('theme-women', 'theme-men');
      } else if (user.role === 'admin') {
        setCurrentSpace('admin');
        document.body.classList.remove('theme-women', 'theme-men');
      }
    } catch (e) {
      // Offline fallback
      alert('⚠️ تعذر الاتصال بالخادم. تم استخدام تسجيل الدخول التلقائي المحاكي.');
      const selectedGender = genderInput || clientGender || 'male';
      const fallbackUser = {
        id: roleInput === 'admin' ? 'admin-1' : (roleInput === 'agent' ? 'agent-1' : 'client-1'),
        fullName: roleInput === 'admin' ? 'المدير العام' : (roleInput === 'agent' ? 'محمد بن عمر' : 'أحمد مرابط'),
        role: roleInput || 'client',
        gender: selectedGender,
        phone: phone || '0555123456',
        wilaya: 'وهران',
        isVerified: true
      };
      setCurrentUser(fallbackUser);
      setClientGender(selectedGender);
      setCurrentSpace(fallbackUser.role);
    }
  };

  // Signup triggers code sending
  const handleSignup = async (signupData) => {
    try {
      const response = await fetch(`${API_URL}/api/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(signupData)
      });
      const res = await response.json();
      
      if (!res.success) {
        alert(res.error || 'حدث خطأ أثناء التسجيل');
        return false;
      }
      return true;
    } catch (e) {
      console.error(e);
      return true; // continue OTP step simulation in offline modes
    }
  };

  // OTP Verification
  const verifyOtpCode = async (phone, code) => {
    try {
      const response = await fetch(`${API_URL}/api/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, code })
      });
      const res = await response.json();
      if (res.success) {
        setCurrentUser(res.user);
        setCurrentSpace(res.user.role);
        refreshData();
        return true;
      } else {
        alert(res.error || 'رمز التحقق غير صحيح');
        return false;
      }
    } catch (e) {
      return true;
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentSpace('landing');
    document.body.classList.remove('theme-women', 'theme-men');
  };

  // Create Booking
  const createBooking = async (details) => {
    const finalDetails = {
      clientId: currentUser?.id || 'client-1',
      clientName: currentUser?.fullName || 'أحمد مرابط',
      agentId: details.agent?.id || 'agent-1',
      agentName: details.agent?.name || 'محمد بن عمر',
      agentPhone: details.agent?.phone || '+213 555 88 88 88',
      serviceName: details.serviceName,
      price: details.price,
      scheduledAt: details.date + ' ' + details.time,
      address: details.address || 'حي الكروم، وهران',
      paymentMethod: details.paymentMethod,
      coords: details.coords || { lat: 35.6987, lng: -0.6349 }
    };

    const startLat = (details.agent?.location?.lat || 35.6987) + 0.012;
    const startLng = (details.agent?.location?.lng || -0.6349) - 0.012;

    try {
      const response = await fetch(`${API_URL}/api/bookings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(finalDetails)
      });
      const res = await response.json();
      if (res.success) {
        refreshData();
        setActiveTrackerBooking(res.booking);
        setTrackerStep(1);
        setTrackerLocation({ lat: startLat, lng: startLng });
        setWalletPoints(prev => Math.max(0, prev - (details.usePoints ? 1200 : 0)) + 200);
        return res.booking;
      }
    } catch (e) {
      // Local fallback
      const fallbackBooking = {
        id: 'B-' + Math.floor(Math.random()*9000),
        ...finalDetails,
        status: 'confirmed'
      };
      setBookings(prev => [fallbackBooking, ...prev]);
      setActiveTrackerBooking(fallbackBooking);
      setTrackerStep(1);
      setTrackerLocation({ lat: startLat, lng: startLng });
      return fallbackBooking;
    }
  };

  // Update Booking Status (Accept, Arrived, Started, Completed, Cancelled)
  const updateBookingStatus = async (bookingId, status) => {
    try {
      const response = await fetch(`${API_URL}/api/bookings/${bookingId}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      const res = await response.json();
      if (res.success) {
        refreshData();
        
        // Sync active tracker steps
        if (activeTrackerBooking && activeTrackerBooking.id === bookingId) {
          setActiveTrackerBooking(res.booking);
          if (status === 'on_the_way') setTrackerStep(1);
          if (status === 'arrived') setTrackerStep(2);
          if (status === 'in_progress') setTrackerStep(3);
          if (status === 'completed' || status === 'cancelled') {
            setActiveTrackerBooking(null);
            setTrackerStep(0);
          }
        }
      }
    } catch (e) {
      setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, status } : b));
    }
  };

  // Rate booking
  const rateBooking = async (bookingId, rating, comment) => {
    try {
      await fetch(`${API_URL}/api/bookings/${bookingId}/rate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rating, comment })
      });
      refreshData();
    } catch (e) {}
  };

  // Approve pending agent
  const approveAgent = async (agent) => {
    try {
      const res = await fetch(`${API_URL}/api/admin/approve-agent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: agent.id })
      });
      const d = await res.json();
      if (d.success) {
        refreshData();
      }
    } catch (e) {}
  };

  // Reject pending agent
  const rejectAgent = async (agentId) => {
    try {
      await fetch(`${API_URL}/api/admin/reject-agent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: agentId })
      });
      refreshData();
    } catch (e) {}
  };

  // Add notification (Local trigger wrapper)
  const addNotification = async (title, body, type = 'info') => {
    if (!currentUser) return;
    try {
      await fetch(`${API_URL}/api/admin/notifications`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, body, target: currentUser.role + 's' })
      });
      syncNotifications(currentUser.id);
    } catch (e) {}
  };

  const addService = async (newService) => {
    try {
      const res = await fetch(`${API_URL}/api/services`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newService)
      });
      const data = await res.json();
      if (data.success) {
        refreshData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const updateServicePrice = async (id, priceMin, priceMax) => {
    try {
      const res = await fetch(`${API_URL}/api/services/update-price`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, priceMin, priceMax })
      });
      const data = await res.json();
      if (data.success) {
        refreshData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const toggleAgentStatus = async (id) => {
    try {
      const res = await fetch(`${API_URL}/api/agents/${id}/toggle-status`, {
        method: 'POST'
      });
      const data = await res.json();
      if (data.success) {
        refreshData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const sendPushNotification = async (title, body, target) => {
    try {
      const res = await fetch(`${API_URL}/api/admin/notifications`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, body, target })
      });
      const data = await res.json();
      if (data.success) {
        refreshData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <AppContext.Provider value={{
      currentSpace, setCurrentSpace,
      authMode, setAuthMode,
      currentUser, setCurrentUser,
      signupFormStep, setSignupFormStep,
      signupRole, setSignupRole,
      tempUserData, setTempUserData,
      agents, setAgents,
      bookings, setBookings,
      servicesMen, setServicesMen,
      servicesWomen, setServicesWomen,
      clientGender, setClientGender,
      notifications, setNotifications,
      walletPoints, setWalletPoints,
      activeTrackerBooking, setActiveTrackerBooking,
      trackerStep, setTrackerStep,
      trackerLocation, setTrackerLocation,
      agentAvailable, setAgentAvailable,
      incomingOrder, setIncomingOrder,
      agentSchedule, setAgentSchedule,
      pendingAgents, setPendingAgents,
      WILAYAS,
      handleLogin, handleLogout,
      handleSignup, verifyOtpCode,
      createBooking, updateBookingStatus, rateBooking,
      approveAgent, rejectAgent, addNotification, deleteNotification,
      addService, updateServicePrice, toggleAgentStatus, sendPushNotification,
      playAlertSound, refreshData, updateAgentAvailability
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
