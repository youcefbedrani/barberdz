import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Eye, EyeOff, Lock, Phone, User, MapPin, Briefcase, Award, CreditCard, ChevronRight, Check, Crown } from 'lucide-react';

export default function AuthPage() {
  const { 
    authMode, setAuthMode, 
    signupFormStep, setSignupFormStep, 
    signupRole, setSignupRole, 
    tempUserData, setTempUserData,
    WILAYAS, handleLogin, clientGender, setClientGender,
    handleSignup, verifyOtpCode
  } = useApp();

  // Form states
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // Registration Client states
  const [fullName, setFullName] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [wilaya, setWilaya] = useState('وهران');
  const [district, setDistrict] = useState('');
  const [gender, setGender] = useState('male'); // male (ذكر), female (أنثى)
  const [agreeTerms, setAgreeTerms] = useState(false);

  // Registration Agent states
  const [nationalId, setNationalId] = useState('');
  const [vehicleType, setVehicleType] = useState('🏍️ دراجة نارية');
  const [speciality, setSpeciality] = useState('رجال'); // رجال, سيدات, كلاهما
  const [experience, setExperience] = useState('3-5 سنوات');
  const [diplomaFile, setDiplomaFile] = useState(null);
  const [idFile, setIdFile] = useState(null);

  // OTP Simulator states
  const [otpCodes, setOtpCodes] = useState(['', '', '', '', '', '']);
  const [timerCount, setTimerCount] = useState(60);
  const [otpResent, setOtpResent] = useState(false);

  // Countdown timer for OTP
  useEffect(() => {
    let interval;
    if (signupFormStep === 3 && timerCount > 0) {
      interval = setInterval(() => {
        setTimerCount(prev => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [signupFormStep, timerCount]);

  // Handle submit steps
  const submitLogin = (e) => {
    e.preventDefault();
    if (!phone || !password) {
      alert('الرجاء إدخال رقم الهاتف وكلمة المرور');
      return;
    }
    // Guess role for offline fallback based on phone contents (88 for agent, 99 for admin, rest client)
    const guessedRole = phone.includes('99') ? 'admin' : (phone.includes('88') ? 'agent' : 'client');
    handleLogin(phone, password, guessedRole);
  };

  const handleChooseType = (role) => {
    setSignupRole(role);
    setSignupFormStep(role === 'client' ? 2 : 4); // 2: Client Form, 4: Agent Form (Step 2B)
  };

  const submitClientSignup = async (e) => {
    e.preventDefault();
    if (!fullName || !phone || !password || !confirmPassword || !district) {
      alert('الرجاء ملء جميع الحقول المطلوبة');
      return;
    }
    if (password !== confirmPassword) {
      alert('كلمتا المرور غير متطابقتين');
      return;
    }
    if (!agreeTerms) {
      alert('الرجاء الموافقة على الشروط والأحكام');
      return;
    }

    // Set client gender in context
    setClientGender(gender);

    const success = await handleSignup({
      fullName,
      phone,
      password,
      role: 'client',
      gender,
      wilaya,
      district
    });

    if (success) {
      setTempUserData({
        fullName,
        phone,
        password,
        wilaya,
        district,
        gender,
        role: 'client'
      });
      // Go to OTP verification step
      setTimerCount(60);
      setSignupFormStep(3);
    }
  };

  const submitAgentSignup = async (e) => {
    e.preventDefault();
    if (!fullName || !phone || !password || !nationalId || !wilaya) {
      alert('الرجاء ملء جميع الحقول المطلوبة');
      return;
    }
    if (nationalId.length !== 18) {
      alert('يجب أن يتكون رقم بطاقة التعريف الوطنية من 18 رقماً');
      return;
    }
    if (!agreeTerms) {
      alert('الرجاء الموافقة على الشروط');
      return;
    }

    const success = await handleSignup({
      fullName,
      phone,
      password,
      role: 'agent',
      nationalId,
      wilaya,
      vehicleType,
      speciality,
      experienceYears: experience,
      agreeTerms: true
    });

    if (success) {
      setTempUserData({
        fullName,
        phone,
        password,
        wilaya,
        nationalId,
        vehicleType,
        speciality,
        experience,
        role: 'agent'
      });
      setTimerCount(60);
      setSignupFormStep(3);
    }
  };

  const handleOtpChange = (index, value) => {
    if (isNaN(Number(value))) return;
    const newOtp = [...otpCodes];
    newOtp[index] = value.substring(value.length - 1);
    setOtpCodes(newOtp);

    // Move to next input box automatically
    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      if (nextInput) nextInput.focus();
    }
  };

  const verifyOtp = async () => {
    const code = otpCodes.join('');
    if (code.length < 6) {
      alert('الرجاء إدخال رمز التحقق المكون من 6 أرقام');
      return;
    }
    
    const success = await verifyOtpCode(tempUserData.phone, code);
    if (success) {
      alert('تم التحقق من الرمز بنجاح! تم إنشاء حسابك الملكي 🎉');
    }
  };

  const resendOtp = () => {
    setTimerCount(60);
    setOtpResent(true);
    setOtpCodes(['', '', '', '', '', '']);
    alert('تم إعادة إرسال الرمز بنجاح إلى هاتفك');
    setTimeout(() => setOtpResent(false), 3000);
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem 1.5rem',
      background: 'linear-gradient(135deg, #050505 0%, #121212 100%)',
      position: 'relative'
    }}>
      {/* Decorative back button */}
      <div className="quick-bypass-container">
        <button 
          onClick={() => {
            setSignupFormStep(1);
            setAuthMode('login');
            handleLogin('', '', 'client');
          }}
          style={{
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid var(--color-border)',
            color: 'var(--color-text-secondary)',
            borderRadius: '8px',
            padding: '0.4rem 0.8rem',
            fontSize: '0.8rem',
            cursor: 'pointer'
          }}
        >
          دخول سريع: زبون 👨
        </button>
        <button 
          onClick={() => {
            setSignupFormStep(1);
            setAuthMode('login');
            handleLogin('', '', 'agent');
          }}
          style={{
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid var(--color-border)',
            color: 'var(--color-text-secondary)',
            borderRadius: '8px',
            padding: '0.4rem 0.8rem',
            fontSize: '0.8rem',
            cursor: 'pointer'
          }}
        >
          دخول سريع: حلاق 🏍️
        </button>
        <button 
          onClick={() => {
            setSignupFormStep(1);
            setAuthMode('login');
            handleLogin('', '', 'admin');
          }}
          style={{
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid var(--color-border)',
            color: 'var(--color-text-secondary)',
            borderRadius: '8px',
            padding: '0.4rem 0.8rem',
            fontSize: '0.8rem',
            cursor: 'pointer'
          }}
        >
          دخول سريع: مدير 🛡️
        </button>
      </div>

      <div style={{ width: '100%', maxWidth: '480px' }}>
        
        {/* LOGO Header */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div 
            onClick={() => handleChooseType('client')}
            style={{ 
              display: 'inline-flex', 
              background: 'linear-gradient(135deg, #B8860B, #F5D97A)', 
              padding: '0.6rem', 
              borderRadius: '12px', 
              marginBottom: '0.75rem',
              cursor: 'pointer'
            }}
          >
            <Crown size={28} color="#000" />
          </div>
          <h2 style={{ fontSize: '1.8rem', fontWeight: '800' }}>لو روا باربر</h2>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem', marginTop: '0.25rem' }}>الحلاقة الملكية تأتيك أينما كنت</p>
        </div>

        {authMode === 'login' ? (
          /* LOGIN PANEL */
          <div className="card card-gold animate-slideup">
            <h3 style={{ fontSize: '1.4rem', marginBottom: '1.5rem', textAlign: 'center' }}>تسجيل الدخول</h3>
            
            <form onSubmit={submitLogin}>
              <div className="form-group">
                <label className="form-label">رقم الهاتف</label>
                <div style={{ position: 'relative' }}>
                  <input 
                    type="tel" 
                    className="form-input" 
                    placeholder="05XXXXXXXX" 
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    style={{ paddingRight: '2.5rem', textAlign: 'left', direction: 'ltr' }}
                    required
                  />
                  <Phone size={18} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-secondary)' }} />
                </div>
                <small style={{ color: 'var(--color-text-secondary)', fontSize: '0.75rem', textAlign: 'right' }}>
                  💡 أدخل أي رقم للهاتف. (استخدم رمز "88" لحساب حلاق، أو "99" لحساب مشرف).
                </small>
              </div>

              <div className="form-group">
                <label className="form-label">كلمة المرور</label>
                <div style={{ position: 'relative' }}>
                  <input 
                    type={showPassword ? 'text' : 'password'} 
                    className="form-input" 
                    placeholder="••••••••" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    style={{ paddingRight: '2.5rem' }}
                    required
                  />
                  <Lock size={18} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-secondary)' }} />
                  <button 
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--color-text-secondary)', cursor: 'pointer', padding: 0 }}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', fontSize: '0.85rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                  <input type="checkbox" checked={rememberMe} onChange={() => setRememberMe(!rememberMe)} style={{ accentColor: 'var(--color-primary)' }} />
                  تذكرني
                </label>
                <a href="#" onClick={(e) => { e.preventDefault(); alert('محاكاة: تواصل مع الدعم الفني عبر واتساب لاسترجاع كلمة المرور.'); }} style={{ color: 'var(--color-primary-light)', textDecoration: 'none' }}>نسيت كلمة المرور؟</a>
              </div>

              <button type="submit" className="btn btn-primary w-full" style={{ marginBottom: '1.25rem' }}>
                تسجيل الدخول
              </button>
            </form>

            <div style={{ textAlign: 'center', fontSize: '0.9rem', color: 'var(--color-text-secondary)' }}>
              ليس لديك حساب؟{' '}
              <a 
                href="#" 
                onClick={(e) => { e.preventDefault(); setAuthMode('signup'); setSignupFormStep(1); }} 
                style={{ color: 'var(--color-primary-light)', fontWeight: 'bold', textDecoration: 'none' }}
              >
                سجل الآن
              </a>
            </div>
          </div>
        ) : (
          /* SIGNUP PANEL */
          <div>
            {signupFormStep === 1 && (
              /* Step 1: Choose Account Type */
              <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <h3 style={{ fontSize: '1.3rem', marginBottom: '0.5rem', textAlign: 'center' }}>إنشاء حساب جديد</h3>
                <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem', textAlign: 'center', marginBottom: '1rem' }}>
                  اختر نوع الحساب المناسب لك للبدء
                </p>

                <div 
                  className="card" 
                  style={{ cursor: 'pointer', border: '1px solid var(--color-border)', transition: '0.2s', padding: '1.5rem' }}
                  onClick={() => handleChooseType('client')}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ background: 'rgba(184, 134, 11, 0.1)', padding: '0.75rem', borderRadius: '12px' }}>
                      <User size={24} color="var(--color-primary-light)" />
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <h4 style={{ fontSize: '1.1rem', marginBottom: '0.25rem' }}>👤 أنا عميل</h4>
                      <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.8rem' }}>أريد حجز خدمات حلاقة راقية في بيتي</p>
                    </div>
                  </div>
                </div>

                <div 
                  className="card" 
                  style={{ cursor: 'pointer', border: '1px solid var(--color-border)', transition: '0.2s', padding: '1.5rem' }}
                  onClick={() => handleChooseType('agent')}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ background: 'rgba(184, 134, 11, 0.1)', padding: '0.75rem', borderRadius: '12px' }}>
                      <Briefcase size={24} color="var(--color-primary-light)" />
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <h4 style={{ fontSize: '1.1rem', marginBottom: '0.25rem' }}>✂️ أنا حلاق محترف</h4>
                      <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.8rem' }}>أريد العمل وتوسيع قاعدة عملائي وزيادة مدخولي</p>
                    </div>
                  </div>
                </div>

                <button 
                  onClick={() => setAuthMode('login')} 
                  className="btn btn-secondary w-full"
                  style={{ marginTop: '1rem' }}
                >
                  العودة لتسجيل الدخول
                </button>
              </div>
            )}

            {signupFormStep === 2 && (
              /* Step 2A: Client Signup Form */
              <div className="card card-gold">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
                  <button 
                    onClick={() => setSignupFormStep(1)} 
                    style={{ background: 'none', border: 'none', color: 'var(--color-text-secondary)', cursor: 'pointer' }}
                  >
                    <ChevronRight size={24} />
                  </button>
                  <h3 style={{ fontSize: '1.25rem' }}>حساب عميل — البيانات الشخصية</h3>
                </div>

                <form onSubmit={submitClientSignup}>
                  <div className="form-group">
                    <label className="form-label">الاسم الكامل</label>
                    <div style={{ position: 'relative' }}>
                      <input 
                        type="text" 
                        className="form-input" 
                        placeholder="الاسم واللقب" 
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        required 
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">رقم الهاتف (الجزائر)</label>
                    <div style={{ position: 'relative' }}>
                      <input 
                        type="tel" 
                        className="form-input" 
                        placeholder="05XXXXXXXX" 
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        style={{ paddingRight: '2.5rem', textAlign: 'left', direction: 'ltr' }}
                        required 
                      />
                      <span style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-secondary)' }}>+213</span>
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">كلمة المرور</label>
                    <input 
                      type="password" 
                      className="form-input" 
                      placeholder="••••••••" 
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required 
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">تأكيد كلمة المرور</label>
                    <input 
                      type="password" 
                      className="form-input" 
                      placeholder="••••••••" 
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required 
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div className="form-group">
                      <label className="form-label">الولاية</label>
                      <select className="form-select" value={wilaya} onChange={(e) => setWilaya(e.target.value)}>
                        {WILAYAS.map((w, idx) => <option key={idx} value={w}>{w}</option>)}
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">الحي / المنطقة</label>
                      <input 
                        type="text" 
                        className="form-input" 
                        placeholder="مثال: حي الكروم" 
                        value={district}
                        onChange={(e) => setDistrict(e.target.value)}
                        required 
                      />
                    </div>
                  </div>

                  {/* Gender selection - Critical for services routing */}
                  <div className="form-group">
                    <label className="form-label">الجنس (هام لتحديد الخدمات)</label>
                    <div className="radio-group">
                      <label className="radio-btn">
                        <input 
                          type="radio" 
                          name="gender" 
                          value="male" 
                          checked={gender === 'male'} 
                          onChange={() => setGender('male')} 
                        />
                        ذكر 👨
                      </label>
                      <label className="radio-btn">
                        <input 
                          type="radio" 
                          name="gender" 
                          value="female" 
                          checked={gender === 'female'} 
                          onChange={() => setGender('female')} 
                        />
                        أنثى 👩
                      </label>
                    </div>
                  </div>

                  <div style={{ marginBottom: '1.5rem', fontSize: '0.85rem' }}>
                    <label style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', cursor: 'pointer' }}>
                      <input 
                        type="checkbox" 
                        checked={agreeTerms} 
                        onChange={() => setAgreeTerms(!agreeTerms)} 
                        style={{ accentColor: 'var(--color-primary)', marginTop: '3px' }} 
                      />
                      <span>أوافق على الشروط والأحكام وسياسة خصوصية الحلاقة المنزلية لو روا باربر.</span>
                    </label>
                  </div>

                  <button type="submit" className="btn btn-primary w-full">
                    إنشاء حساب عميل
                  </button>
                </form>
              </div>
            )}

            {signupFormStep === 4 && (
              /* Step 2B: Agent Signup Form */
              <div className="card card-gold">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
                  <button 
                    onClick={() => setSignupFormStep(1)} 
                    style={{ background: 'none', border: 'none', color: 'var(--color-text-secondary)', cursor: 'pointer' }}
                  >
                    <ChevronRight size={24} />
                  </button>
                  <h3 style={{ fontSize: '1.25rem' }}>تقديم طلب انضمام كحلاق محترف</h3>
                </div>

                <form onSubmit={submitAgentSignup}>
                  <div className="form-group">
                    <label className="form-label">الاسم الكامل (مطابق للهوية)</label>
                    <input 
                      type="text" 
                      className="form-input" 
                      placeholder="الاسم واللقب" 
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required 
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div className="form-group">
                      <label className="form-label">رقم الهاتف</label>
                      <input 
                        type="tel" 
                        className="form-input" 
                        placeholder="05XXXXXXXX" 
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        style={{ direction: 'ltr', textAlign: 'left' }}
                        required 
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">الولاية</label>
                      <select className="form-select" value={wilaya} onChange={(e) => setWilaya(e.target.value)}>
                        {WILAYAS.map((w, idx) => <option key={idx} value={w}>{w}</option>)}
                      </select>
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">رقم بطاقة التعريف الوطنية (18 رقم)</label>
                    <div style={{ position: 'relative' }}>
                      <input 
                        type="text" 
                        className="form-input" 
                        maxLength={18} 
                        placeholder="رقم بطاقة التعريف الوطنية" 
                        value={nationalId}
                        onChange={(e) => setNationalId(e.target.value)}
                        style={{ direction: 'ltr', paddingRight: '2.5rem' }}
                        required 
                      />
                      <CreditCard size={18} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-secondary)' }} />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">كلمة المرور</label>
                    <input 
                      type="password" 
                      className="form-input" 
                      placeholder="••••••••" 
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required 
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div className="form-group">
                      <label className="form-label">وسيلة التنقل</label>
                      <select className="form-select" value={vehicleType} onChange={(e) => setVehicleType(e.target.value)}>
                        <option value="🏍️ دراجة نارية">دراجة نارية 🏍️</option>
                        <option value="🚗 سيارة">سيارة 🚗</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">سنوات الخبرة</label>
                      <select className="form-select" value={experience} onChange={(e) => setExperience(e.target.value)}>
                        <option value="1-2 سنوات">1-2 سنوات</option>
                        <option value="3-5 سنوات">3-5 سنوات</option>
                        <option value="5-10 سنوات">5-10 سنوات</option>
                        <option value="+10 سنوات">+10 سنوات</option>
                      </select>
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">التخصص</label>
                    <div className="radio-group">
                      <label className="radio-btn">
                        <input 
                          type="radio" 
                          name="speciality" 
                          value="رجال" 
                          checked={speciality === 'رجال'} 
                          onChange={() => setSpeciality('رجال')} 
                        />
                        رجال 👨
                      </label>
                      <label className="radio-btn">
                        <input 
                          type="radio" 
                          name="speciality" 
                          value="سيدات" 
                          checked={speciality === 'سيدات'} 
                          onChange={() => setSpeciality('سيدات')} 
                        />
                        سيدات 👩
                      </label>
                      <label className="radio-btn">
                        <input 
                          type="radio" 
                          name="speciality" 
                          value="كلاهما" 
                          checked={speciality === 'كلاهما'} 
                          onChange={() => setSpeciality('كلاهما')} 
                        />
                        كلاهما 💈
                      </label>
                    </div>
                  </div>

                  {/* File Uploads (Mock files with green check indicator on pick) */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.25rem' }}>
                    <div className="form-group">
                      <label className="form-label">شهادة الحلاقة (PDF/صورة)</label>
                      <label style={{ 
                        border: '1px dashed var(--color-border)', 
                        borderRadius: '12px', 
                        padding: '1rem 0.5rem', 
                        textAlign: 'center', 
                        cursor: 'pointer',
                        background: diplomaFile ? 'rgba(46, 125, 82, 0.1)' : 'transparent',
                        borderColor: diplomaFile ? 'var(--color-success)' : 'var(--color-border)',
                        display: 'block'
                      }}>
                        <input 
                          type="file" 
                          style={{ display: 'none' }} 
                          onChange={(e) => setDiplomaFile(e.target.files[0] || { name: 'diploma.png' })} 
                        />
                        <Award size={20} style={{ margin: '0 auto 0.25rem auto', color: diplomaFile ? 'var(--color-success)' : 'var(--color-text-secondary)' }} />
                        <span style={{ fontSize: '0.75rem', display: 'block', color: diplomaFile ? 'var(--color-success)' : 'var(--color-text-secondary)' }}>
                          {diplomaFile ? 'تم الرفع ✓' : 'تحميل الشهادة'}
                        </span>
                      </label>
                    </div>

                    <div className="form-group">
                      <label className="form-label">صورة بطاقة التعريف</label>
                      <label style={{ 
                        border: '1px dashed var(--color-border)', 
                        borderRadius: '12px', 
                        padding: '1rem 0.5rem', 
                        textAlign: 'center', 
                        cursor: 'pointer',
                        background: idFile ? 'rgba(46, 125, 82, 0.1)' : 'transparent',
                        borderColor: idFile ? 'var(--color-success)' : 'var(--color-border)',
                        display: 'block'
                      }}>
                        <input 
                          type="file" 
                          style={{ display: 'none' }} 
                          onChange={(e) => setIdFile(e.target.files[0] || { name: 'id_card.png' })} 
                        />
                        <CreditCard size={20} style={{ margin: '0 auto 0.25rem auto', color: idFile ? 'var(--color-success)' : 'var(--color-text-secondary)' }} />
                        <span style={{ fontSize: '0.75rem', display: 'block', color: idFile ? 'var(--color-success)' : 'var(--color-text-secondary)' }}>
                          {idFile ? 'تم الرفع ✓' : 'تحميل الهوية'}
                        </span>
                      </label>
                    </div>
                  </div>

                  <div style={{ marginBottom: '1rem', fontSize: '0.85rem' }}>
                    <label style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', cursor: 'pointer' }}>
                      <input 
                        type="checkbox" 
                        checked={agreeTerms} 
                        onChange={() => setAgreeTerms(!agreeTerms)} 
                        style={{ accentColor: 'var(--color-primary)', marginTop: '3px' }} 
                      />
                      <span>أوافق على شروط الانضمام والعمل مع لو روا باربر كحلاق مستقل.</span>
                    </label>
                  </div>

                  <div style={{ 
                    background: 'rgba(184, 134, 11, 0.05)', 
                    padding: '0.75rem', 
                    borderRadius: '8px', 
                    fontSize: '0.8rem', 
                    color: 'var(--color-primary-light)', 
                    border: '1px solid var(--glass-border)',
                    marginBottom: '1.25rem',
                    textAlign: 'center'
                  }}>
                    🔔 سيتم مراجعة طلبك وثائقك من قبل الإدارة وتفعيل حسابك خلال 24-48 ساعة.
                  </div>

                  <button type="submit" className="btn btn-primary w-full">
                    تقديم طلب الانضمام
                  </button>
                </form>
              </div>
            )}

            {signupFormStep === 3 && (
              /* Step 3: OTP Verification Screen */
              <div className="card card-gold" style={{ textAlign: 'center' }}>
                <h3 style={{ fontSize: '1.4rem', marginBottom: '1rem' }}>رمز التحقق OTP</h3>
                <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem', marginBottom: '2rem' }}>
                  أدخل رمز التحقق المكون من 6 أرقام المرسل إلى رقم هاتفك{' '}
                  <strong style={{ direction: 'ltr', display: 'inline-block', color: 'var(--color-text-primary)' }}>
                    {tempUserData?.phone}
                  </strong>
                </p>

                {/* Individual styled OTP input boxes */}
                <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center', marginBottom: '2rem', direction: 'ltr' }}>
                  {otpCodes.map((val, idx) => (
                    <input 
                      key={idx}
                      id={`otp-${idx}`}
                      type="text"
                      className="form-input"
                      maxLength={1}
                      value={val}
                      onChange={(e) => handleOtpChange(idx, e.target.value)}
                      style={{
                        width: '45px',
                        height: '50px',
                        fontSize: '1.5rem',
                        fontWeight: 'bold',
                        textAlign: 'center',
                        padding: 0
                      }}
                    />
                  ))}
                </div>

                <div style={{ marginBottom: '2rem', fontSize: '0.9rem' }}>
                  {timerCount > 0 ? (
                    <span style={{ color: 'var(--color-text-secondary)' }}>
                      إعادة إرسال الرمز خلال{' '}
                      <strong style={{ color: 'var(--color-primary-light)' }}>{timerCount}</strong> ثانية
                    </span>
                  ) : (
                    <button 
                      onClick={resendOtp} 
                      style={{ background: 'none', border: 'none', color: 'var(--color-primary-light)', fontWeight: 'bold', cursor: 'pointer', fontSize: '0.9rem', textDecoration: 'underline' }}
                    >
                      إعادة إرسال رمز التحقق
                    </button>
                  )}
                </div>

                <button onClick={verifyOtp} className="btn btn-primary w-full" style={{ marginBottom: '1.5rem' }}>
                  تحقق وتأكيد الحساب
                </button>

                <button 
                  onClick={() => setSignupFormStep(signupRole === 'client' ? 2 : 4)} 
                  className="btn btn-secondary w-full"
                >
                  العودة لتعديل البيانات
                </button>
              </div>
            )}

            {/* General bottom toggles */}
            {signupFormStep !== 3 && (
              <div style={{ textAlign: 'center', fontSize: '0.9rem', color: 'var(--color-text-secondary)', marginTop: '1.5rem' }}>
                لديك حساب بالفعل؟{' '}
                <a 
                  href="#" 
                  onClick={(e) => { e.preventDefault(); setAuthMode('login'); }} 
                  style={{ color: 'var(--color-primary-light)', fontWeight: 'bold', textDecoration: 'none' }}
                >
                  سجل دخول
                </a>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
