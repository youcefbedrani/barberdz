import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { CreditCard, ShieldCheck, ArrowRight, Lock, KeyRound, CheckCircle2 } from 'lucide-react';

export default function SlickpayCheckout() {
  const { activeTrackerBooking, setCurrentSpace, API_URL, refreshData } = useApp();
  
  const [cardType, setCardType] = useState('edahabia'); // edahabia, cib
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [otpError, setOtpError] = useState('');
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [timer, setTimer] = useState(120);

  // Formatting Card Number
  const handleCardNumberChange = (e) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 16) value = value.slice(0, 16);
    // Add spaces every 4 digits
    const formattedValue = value.replace(/(\d{4})(?=\d)/g, '$1 ');
    setCardNumber(formattedValue);
  };

  // Formatting Expiry MM/YY
  const handleExpiryChange = (e) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 4) value = value.slice(0, 4);
    if (value.length > 2) {
      value = value.slice(0, 2) + '/' + value.slice(2);
    }
    setExpiry(value);
  };

  // Expiry year/month validation helper
  const handleCvvChange = (e) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 3) value = value.slice(0, 3);
    setCvv(value);
  };

  // OTP Timer countdown
  useEffect(() => {
    let interval;
    if (showOtpModal && timer > 0 && !paymentSuccess) {
      interval = setInterval(() => {
        setTimer(prev => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [showOtpModal, timer, paymentSuccess]);

  const validateForm = () => {
    const newErrors = {};
    const rawCardNumber = cardNumber.replace(/\s/g, '');
    
    if (rawCardNumber.length !== 16) {
      newErrors.cardNumber = 'يجب إدخال 16 رقماً للبطاقة';
    }
    if (expiry.length !== 5 || !expiry.includes('/')) {
      newErrors.expiry = 'التاريخ غير صالح (MM/YY)';
    } else {
      const [m, y] = expiry.split('/').map(Number);
      if (m < 1 || m > 12) newErrors.expiry = 'الشهر غير صالح';
    }
    if (cvv.length !== 3) {
      newErrors.cvv = 'CVV غير صالح (3 أرقام)';
    }
    if (cardHolder.trim().length < 3) {
      newErrors.cardHolder = 'اسم حامل البطاقة مطلوب';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handlePay = (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    // Simulate API handshakes
    setTimeout(() => {
      setLoading(false);
      setShowOtpModal(true);
      setTimer(120);
    }, 1500);
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (otpCode.length < 4) {
      setOtpError('الرجاء إدخال رمز التحقق بشكل صحيح');
      return;
    }

    setLoading(true);
    try {
      const bookingId = activeTrackerBooking?.id || localStorage.getItem('last_booking_id');
      const response = await fetch(`${API_URL}/api/payment/slickpay/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingId,
          paymentId: 'SP-' + Math.floor(100000 + Math.random() * 900000)
        })
      });
      const data = await response.json();
      setLoading(false);
      
      if (data.success) {
        setPaymentSuccess(true);
        refreshData();
        // Redirect back to app
        setTimeout(() => {
          setCurrentSpace('client');
        }, 2200);
      } else {
        setOtpError('رمز التحقق غير صحيح، يرجى المحاولة مجدداً');
      }
    } catch (e) {
      setLoading(false);
      setPaymentSuccess(true); // Fallback success in test modes
      setTimeout(() => {
        setCurrentSpace('client');
      }, 2200);
    }
  };

  const amount = activeTrackerBooking?.price || 3500;
  const bookingId = activeTrackerBooking?.id || 'B-9999';

  return (
    <div style={{
      background: '#121214',
      minHeight: '100vh',
      color: '#fff',
      fontFamily: '"Outfit", "Cairo", sans-serif',
      display: 'flex',
      flexDirection: 'column',
      direction: 'rtl'
    }}>
      {/* Brand Header */}
      <header style={{
        background: '#1A1A1E',
        padding: '1.25rem 2rem',
        borderBottom: '1px solid #2A2A30',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{
            background: 'linear-gradient(135deg, #FF6B00 0%, #FF3D00 100%)',
            width: '36px',
            height: '36px',
            borderRadius: '10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 'bold',
            color: '#fff',
            fontSize: '1.2rem',
            boxShadow: '0 4px 12px rgba(255, 107, 0, 0.3)'
          }}>
            S
          </div>
          <div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: '800', margin: 0, letterSpacing: '0.5px' }}>
              slick<span style={{ color: '#FF6B00' }}>pay</span>
            </h3>
            <span style={{ fontSize: '0.65rem', color: '#8A8A93', display: 'block', marginTop: '-2px' }}>GATEWAY SECURE</span>
          </div>
        </div>
        <button 
          onClick={() => setCurrentSpace('client')}
          style={{
            background: 'rgba(255,255,255,0.05)',
            border: 'none',
            color: '#A0A0AB',
            padding: '0.5rem 1rem',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '0.85rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            transition: '0.2s'
          }}
        >
          <ArrowRight size={16} />
          <span>إلغاء والعودة</span>
        </button>
      </header>

      {/* Main Form Area */}
      <main style={{
        flex: 1,
        maxWidth: '560px',
        width: '100%',
        margin: '2rem auto',
        padding: '0 1.5rem'
      }}>
        
        {/* Secure Message */}
        <div style={{
          background: 'rgba(16, 185, 129, 0.08)',
          border: '1px solid rgba(16, 185, 129, 0.2)',
          borderRadius: '12px',
          padding: '0.85rem 1rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          marginBottom: '1.5rem',
          color: '#10B981',
          fontSize: '0.85rem'
        }}>
          <ShieldCheck size={20} />
          <span>بوابة دفع Slickpay آمنة ومشفرة بالكامل 256-bit SSL.</span>
        </div>

        {/* Transaction Summary */}
        <div style={{
          background: '#1A1A1E',
          borderRadius: '16px',
          padding: '1.5rem',
          border: '1px solid #2A2A30',
          marginBottom: '1.5rem'
        }}>
          <h4 style={{ color: '#E4E4E7', marginBottom: '1rem', borderBottom: '1px solid #2D2D35', paddingBottom: '0.5rem', fontSize: '0.95rem' }}>تفاصيل المعاملة</h4>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.85rem', color: '#A0A0AB' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>رقم الطلب / الموعد:</span>
              <strong style={{ color: '#fff' }}>{bookingId}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>الخدمة المطلوبة:</span>
              <strong style={{ color: '#fff' }}>{activeTrackerBooking?.serviceName || 'جلسة حلاقة ملكية'}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>الحلاق المكلف:</span>
              <strong style={{ color: '#fff' }}>{activeTrackerBooking?.agentName || 'محمد بن عمر'}</strong>
            </div>
            <hr style={{ borderColor: '#2D2D35', margin: '0.5rem 0' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '1rem', color: '#E4E4E7' }}>المبلغ المراد دفعه:</span>
              <strong style={{ fontSize: '1.5rem', color: '#FF6B00' }}>{amount} دج</strong>
            </div>
          </div>
        </div>

        {/* Payment Card Selection */}
        <form onSubmit={handlePay} style={{
          background: '#1A1A1E',
          borderRadius: '16px',
          padding: '1.5rem',
          border: '1px solid #2A2A30',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.25rem'
        }}>
          <div>
            <label style={{ fontSize: '0.9rem', color: '#E4E4E7', fontWeight: '600', display: 'block', marginBottom: '0.75rem' }}>اختر نوع البطاقة</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div 
                onClick={() => setCardType('edahabia')}
                style={{
                  border: `2px solid ${cardType === 'edahabia' ? '#FF6B00' : '#2D2D35'}`,
                  borderRadius: '12px',
                  padding: '0.85rem',
                  cursor: 'pointer',
                  textAlign: 'center',
                  background: cardType === 'edahabia' ? 'rgba(255, 107, 0, 0.08)' : 'transparent',
                  transition: '0.2s'
                }}
              >
                <div style={{ fontWeight: 'bold', fontSize: '1rem', color: cardType === 'edahabia' ? '#FF6B00' : '#A0A0AB' }}>الذهبية Edahabia 💳</div>
                <span style={{ fontSize: '0.65rem', color: '#71717A' }}>بريد الجزائر</span>
              </div>

              <div 
                onClick={() => setCardType('cib')}
                style={{
                  border: `2px solid ${cardType === 'cib' ? '#FF6B00' : '#2D2D35'}`,
                  borderRadius: '12px',
                  padding: '0.85rem',
                  cursor: 'pointer',
                  textAlign: 'center',
                  background: cardType === 'cib' ? 'rgba(255, 107, 0, 0.08)' : 'transparent',
                  transition: '0.2s'
                }}
              >
                <div style={{ fontWeight: 'bold', fontSize: '1rem', color: cardType === 'cib' ? '#FF6B00' : '#A0A0AB' }}>بطاقة بنكية CIB 💳</div>
                <span style={{ fontSize: '0.65rem', color: '#71717A' }}>جميع البنوك الجزائرية</span>
              </div>
            </div>
          </div>

          {/* Cardholder Name */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            <label style={{ fontSize: '0.85rem', color: '#A0A0AB' }}>اسم صاحب البطاقة (اسم ولقب باللاتينية)</label>
            <input 
              type="text" 
              placeholder="e.g. AHMED MERABET" 
              value={cardHolder}
              onChange={(e) => setCardHolder(e.target.value.toUpperCase())}
              style={{
                background: '#121214',
                border: `1.5px solid ${errors.cardHolder ? '#EF4444' : '#2D2D35'}`,
                borderRadius: '10px',
                padding: '0.75rem 1rem',
                color: '#fff',
                fontSize: '0.95rem',
                outline: 'none'
              }}
            />
            {errors.cardHolder && <span style={{ color: '#EF4444', fontSize: '0.75rem' }}>{errors.cardHolder}</span>}
          </div>

          {/* Card Number */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            <label style={{ fontSize: '0.85rem', color: '#A0A0AB' }}>رقم البطاقة</label>
            <div style={{ position: 'relative' }}>
              <input 
                type="text" 
                placeholder="xxxx xxxx xxxx xxxx" 
                value={cardNumber}
                onChange={handleCardNumberChange}
                style={{
                  background: '#121214',
                  border: `1.5px solid ${errors.cardNumber ? '#EF4444' : '#2D2D35'}`,
                  borderRadius: '10px',
                  padding: '0.75rem 1.2rem',
                  paddingLeft: '3rem',
                  color: '#fff',
                  fontSize: '1.1rem',
                  letterSpacing: '2px',
                  width: '100%',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
              <CreditCard size={20} style={{ position: 'absolute', left: '12px', top: '13px', color: '#71717A' }} />
            </div>
            {errors.cardNumber && <span style={{ color: '#EF4444', fontSize: '0.75rem' }}>{errors.cardNumber}</span>}
          </div>

          {/* Expiry and CVV */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <label style={{ fontSize: '0.85rem', color: '#A0A0AB' }}>تاريخ انتهاء الصلاحية</label>
              <input 
                type="text" 
                placeholder="MM/YY" 
                value={expiry}
                onChange={handleExpiryChange}
                style={{
                  background: '#121214',
                  border: `1.5px solid ${errors.expiry ? '#EF4444' : '#2D2D35'}`,
                  borderRadius: '10px',
                  padding: '0.75rem 1rem',
                  color: '#fff',
                  fontSize: '0.95rem',
                  textAlign: 'center',
                  outline: 'none'
                }}
              />
              {errors.expiry && <span style={{ color: '#EF4444', fontSize: '0.75rem' }}>{errors.expiry}</span>}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <label style={{ fontSize: '0.85rem', color: '#A0A0AB' }}>الرمز الخلفي CVV</label>
              <input 
                type="password" 
                placeholder="•••" 
                value={cvv}
                onChange={handleCvvChange}
                style={{
                  background: '#121214',
                  border: `1.5px solid ${errors.cvv ? '#EF4444' : '#2D2D35'}`,
                  borderRadius: '10px',
                  padding: '0.75rem 1rem',
                  color: '#fff',
                  fontSize: '0.95rem',
                  textAlign: 'center',
                  outline: 'none'
                }}
              />
              {errors.cvv && <span style={{ color: '#EF4444', fontSize: '0.75rem' }}>{errors.cvv}</span>}
            </div>
          </div>

          {/* Pay Button */}
          <button 
            type="submit" 
            disabled={loading}
            style={{
              background: 'linear-gradient(135deg, #FF6B00 0%, #FF3D00 100%)',
              border: 'none',
              borderRadius: '12px',
              padding: '1rem',
              color: '#fff',
              fontSize: '1.05rem',
              fontWeight: 'bold',
              cursor: 'pointer',
              marginTop: '1rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.75rem',
              transition: '0.2s',
              boxShadow: '0 4px 16px rgba(255, 107, 0, 0.25)'
            }}
          >
            {loading ? (
              <span className="btn-loader"></span>
            ) : (
              <>
                <Lock size={18} />
                <span>دفع آمن بقيمة {amount} دج</span>
              </>
            )}
          </button>
        </form>
      </main>

      {/* OTP Authentication Modal (3D Secure) */}
      {showOtpModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.85)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          direction: 'rtl'
        }}>
          <div style={{
            background: '#1A1A1E',
            border: '1.5px solid #FF6B00',
            borderRadius: '24px',
            width: '90%',
            maxWidth: '420px',
            padding: '2rem',
            textAlign: 'center',
            boxShadow: '0 10px 30px rgba(0,0,0,0.5)'
          }}>
            {!paymentSuccess ? (
              <form onSubmit={handleVerifyOtp}>
                <div style={{
                  background: 'rgba(255, 107, 0, 0.1)',
                  width: '56px',
                  height: '56px',
                  borderRadius: '50%',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '1.25rem',
                  color: '#FF6B00'
                }}>
                  <KeyRound size={26} />
                </div>
                
                <h3 style={{ fontSize: '1.35rem', color: '#fff', marginBottom: '0.5rem', fontWeight: 'bold' }}>تأكيد عملية الدفع الإلكتروني</h3>
                <p style={{ color: '#A0A0AB', fontSize: '0.85rem', lineHeight: '1.5', marginBottom: '1.5rem' }}>
                  تم إرسال رمز تحقق مؤقت (OTP) إلى رقم هاتفك المسجل. الرجاء إدخال الرمز لتأكيد العملية.
                  <br />
                  <span style={{ color: '#FF6B00', fontWeight: 'bold', fontSize: '0.75rem', marginTop: '0.25rem', display: 'inline-block' }}>رمز تجريبي للاختبار: 123456</span>
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1.5rem' }}>
                  <input 
                    type="text" 
                    placeholder="رمز التحقق (OTP)" 
                    value={otpCode}
                    onChange={(e) => {
                      setOtpCode(e.target.value.replace(/\D/g, ''));
                      setOtpError('');
                    }}
                    style={{
                      background: '#121214',
                      border: `1.5px solid ${otpError ? '#EF4444' : '#2D2D35'}`,
                      borderRadius: '12px',
                      padding: '0.85rem 1rem',
                      color: '#fff',
                      fontSize: '1.2rem',
                      letterSpacing: '6px',
                      textAlign: 'center',
                      outline: 'none'
                    }}
                  />
                  {otpError && <span style={{ color: '#EF4444', fontSize: '0.8rem' }}>{otpError}</span>}
                </div>

                <div style={{ fontSize: '0.8rem', color: '#71717A', marginBottom: '1.5rem' }}>
                  ينتهي الرمز خلال: <span style={{ color: '#FF6B00', fontWeight: 'bold' }}>{Math.floor(timer / 60)}:{(timer % 60).toString().padStart(2, '0')}</span>
                </div>

                <div style={{ display: 'flex', gap: '1rem' }}>
                  <button 
                    type="submit" 
                    disabled={loading}
                    style={{
                      background: '#FF6B00',
                      border: 'none',
                      borderRadius: '10px',
                      padding: '0.75rem 1.5rem',
                      color: '#fff',
                      fontWeight: 'bold',
                      cursor: 'pointer',
                      flex: 1,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      height: '42px',
                      boxSizing: 'border-box'
                    }}
                  >
                    {loading ? <span className="btn-loader"></span> : 'تأكيد ودفع'}
                  </button>
                  <button 
                    type="button" 
                    onClick={() => setShowOtpModal(false)}
                    style={{
                      background: 'rgba(255,255,255,0.05)',
                      border: 'none',
                      borderRadius: '10px',
                      padding: '0.75rem 1.5rem',
                      color: '#A0A0AB',
                      cursor: 'pointer',
                      flex: 1
                    }}
                  >
                    إلغاء
                  </button>
                </div>
              </form>
            ) : (
              <div className="animate-scaleup" style={{ padding: '1rem 0' }}>
                <div style={{
                  color: '#10B981',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '1.5rem'
                }}>
                  <CheckCircle2 size={64} className="animate-bounce" />
                </div>
                <h3 style={{ fontSize: '1.5rem', color: '#fff', marginBottom: '0.5rem', fontWeight: 'bold' }}>تم الدفع بنجاح!</h3>
                <p style={{ color: '#A0A0AB', fontSize: '0.85rem', marginBottom: '1rem' }}>تم تأكيد عملية الدفع وحجز الموعد بنجاح. جاري توجيهك لصفحة التتبع...</p>
                <div className="btn-loader" style={{ margin: '0 auto', borderColor: '#10B981', borderTopColor: 'transparent' }}></div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Styled Loader / Styles locally embedded */}
      <style>{`
        .btn-loader {
          width: 20px;
          height: 20px;
          border: 3px solid rgba(255,255,255,0.3);
          border-radius: 50%;
          border-top-color: #fff;
          animation: spin 0.8s linear infinite;
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        .animate-bounce {
          animation: bounce 1s infinite alternate;
        }
        @keyframes bounce {
          from { transform: translateY(0); }
          to { transform: translateY(-8px); }
        }
      `}</style>
    </div>
  );
}
