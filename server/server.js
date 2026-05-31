import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import * as db from './db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5176;

// Initialize database at boot time
db.readData();

app.use(cors());
app.use(express.json());

// Security Headers & Content Security Policy (CSP) Configuration
app.use((req, res, next) => {
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; " +
    "script-src 'self' https://unpkg.com; " +
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://unpkg.com; " +
    "font-src 'self' https://fonts.gstatic.com; " +
    "img-src 'self' data: https://images.unsplash.com https://plus.unsplash.com https://*.tile.openstreetmap.org https://unpkg.com; " +
    "connect-src 'self';"
  );
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// API ROUTES

// Auth Login
app.post('/api/auth/login', (req, res) => {
  const { phone, password } = req.body;
  const cleanedPhone = phone.replace(/\D/g, ''); // strip spaces, symbols
  
  const data = db.readData();
  const user = data.users.find(u => u.phone.endsWith(cleanedPhone) && u.passwordHash === password);
  
  if (!user) {
    return res.status(401).json({ success: false, error: 'رقم الهاتف أو كلمة المرور غير صحيحة' });
  }
  
  res.json({ success: true, user });
});

// Auth Signup
app.post('/api/auth/signup', (req, res) => {
  const { fullName, phone, password, role, gender, wilaya, district, nationalId, vehicleType, speciality, experienceYears } = req.body;
  const cleanedPhone = phone.replace(/\D/g, '');
  
  const data = db.readData();
  const exists = data.users.some(u => u.phone.endsWith(cleanedPhone));
  
  if (exists) {
    return res.status(400).json({ success: false, error: 'رقم الهاتف هذا مسجل بالفعل' });
  }

  // Client signup
  if (role === 'client') {
    const newUser = {
      id: 'client-' + Date.now(),
      fullName,
      phone: cleanedPhone,
      passwordHash: password,
      role: 'client',
      gender: gender || 'male',
      wilaya: wilaya || 'وهران',
      district: district || '',
      isVerified: false // Needs OTP verification
    };
    
    data.users.push(newUser);
    db.writeData(data);
    
    return res.json({ success: true, message: 'OTP Sent', phone: cleanedPhone });
  }
  
  // Agent signup (Step 2B)
  if (role === 'agent') {
    const pendingAgent = {
      id: 'pending-' + Date.now(),
      fullName,
      phone: cleanedPhone,
      passwordHash: password,
      nationalId,
      wilaya,
      vehicleType,
      speciality,
      experienceYears,
      diplomaUrl: 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=400',
      idPhotoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400',
      status: 'pending'
    };
    
    data.pendingAgents.push(pendingAgent);
    db.writeData(data);
    
    return res.json({ success: true, message: 'OTP Sent', phone: cleanedPhone, mode: 'agent' });
  }

  res.status(400).json({ success: false, error: 'نوع حساب غير صالح' });
});

// Verify OTP Simulator
app.post('/api/auth/verify-otp', (req, res) => {
  const { phone, code } = req.body;
  const cleanedPhone = phone.replace(/\D/g, '');
  
  const data = db.readData();
  // Find pending or unverified user
  const user = data.users.find(u => u.phone.endsWith(cleanedPhone));
  
  if (user) {
    user.isVerified = true;
    db.writeData(data);
    return res.json({ success: true, user });
  }

  // If agent pending signup check
  const pendingAgent = data.pendingAgents.find(a => a.phone.endsWith(cleanedPhone));
  if (pendingAgent) {
    // Create unverified agent user
    const newUser = {
      id: 'agent-' + Date.now(),
      fullName: pendingAgent.fullName,
      phone: pendingAgent.phone,
      passwordHash: pendingAgent.passwordHash,
      role: 'agent',
      gender: 'male',
      wilaya: pendingAgent.wilaya,
      district: 'حي الكروم',
      isVerified: true
    };
    
    data.users.push(newUser);
    
    // Add profile
    const newProfile = {
      id: newUser.id,
      name: pendingAgent.fullName,
      rating: 5.0,
      services: 0,
      speciality: pendingAgent.speciality,
      vehicle: pendingAgent.vehicleType,
      phone: '+213 ' + pendingAgent.phone,
      status: 'active',
      isAvailable: true,
      experience: pendingAgent.experienceYears,
      location: { lat: 35.6987, lng: -0.6349 }
    };
    data.agents.push(newProfile);
    
    // Remove from pending since approved or verified
    data.pendingAgents = data.pendingAgents.filter(a => a.phone !== pendingAgent.phone);
    
    db.writeData(data);
    return res.json({ success: true, user: newUser });
  }

  res.status(400).json({ success: false, error: 'كود أو هاتف غير صالح' });
});

// Fetch Services list
app.get('/api/services', (req, res) => {
  const data = db.readData();
  res.json({ success: true, servicesMen: data.servicesMen, servicesWomen: data.servicesWomen });
});

// Add new service (Admin)
app.post('/api/services', (req, res) => {
  const { name, priceMin, priceMax, duration, icon, desc, gender } = req.body;
  const data = db.readData();
  
  const newServ = {
    id: (gender === 'men' ? 'm-' : 'w-') + Date.now(),
    name,
    priceMin: Number(priceMin),
    priceMax: Number(priceMax),
    duration: Number(duration),
    icon,
    desc
  };

  if (gender === 'men') {
    data.servicesMen.push(newServ);
  } else {
    data.servicesWomen.push(newServ);
  }
  
  db.writeData(data);
  res.json({ success: true, service: newServ });
});

// Update Service Price (Admin)
app.post('/api/services/update-price', (req, res) => {
  const { id, priceMin, priceMax } = req.body;
  const data = db.readData();
  
  let found = false;
  
  data.servicesMen = data.servicesMen.map(s => {
    if (s.id === id) {
      found = true;
      return { ...s, priceMin: Number(priceMin), priceMax: Number(priceMax || priceMin) };
    }
    return s;
  });

  if (!found) {
    data.servicesWomen = data.servicesWomen.map(s => {
      if (s.id === id) {
        found = true;
        return { ...s, priceMin: Number(priceMin), priceMax: Number(priceMax || priceMin) };
      }
      return s;
    });
  }

  db.writeData(data);
  res.json({ success: found });
});

// Fetch Agents list
app.get('/api/agents', (req, res) => {
  const data = db.readData();
  res.json({ success: true, agents: data.agents });
});

// Update agent availability
app.post('/api/agents/:id/availability', (req, res) => {
  const { id } = req.params;
  const { isAvailable } = req.body;
  const data = db.readData();
  
  const agent = data.agents.find(a => a.id === id);
  if (agent) {
    agent.isAvailable = isAvailable;
    db.writeData(data);
    return res.json({ success: true, agent });
  }
  
  res.status(404).json({ success: false, error: 'الحلاق غير موجود' });
});

// Toggle agent status (Admin - Suspend/Activate)
app.post('/api/agents/:id/toggle-status', (req, res) => {
  const { id } = req.params;
  const data = db.readData();
  
  const agent = data.agents.find(a => a.id === id);
  if (agent) {
    agent.status = agent.status === 'active' ? 'suspended' : 'active';
    db.writeData(data);
    return res.json({ success: true, agent });
  }
  res.status(404).json({ success: false });
});

// Delete Agent (Admin)
app.delete('/api/agents/:id', (req, res) => {
  const { id } = req.params;
  const data = db.readData();
  data.agents = data.agents.filter(a => a.id !== id);
  db.writeData(data);
  res.json({ success: true });
});

// Fetch Bookings list
app.get('/api/bookings', (req, res) => {
  const data = db.readData();
  res.json({ success: true, bookings: data.bookings });
});

// Create a booking
app.post('/api/bookings', (req, res) => {
  const { clientId, clientName, agentId, agentName, agentPhone, serviceName, price, scheduledAt, address, paymentMethod, coords } = req.body;
  const data = db.readData();
  
  const isSlickpay = paymentMethod === 'card';
  const initialStatus = isSlickpay ? 'pending_payment' : 'confirmed';

  const newBooking = {
    id: 'B-' + Math.floor(1000 + Math.random() * 9000),
    clientId,
    clientName,
    agentId,
    agentName,
    agentPhone,
    serviceName,
    price,
    status: initialStatus,
    paymentStatus: isSlickpay ? 'unpaid' : 'cash_on_delivery',
    scheduledAt,
    address,
    paymentMethod,
    coords: coords || { lat: 35.6987, lng: -0.6349 },
    created_at: new Date().toISOString()
  };
  
  data.bookings.push(newBooking);

  if (!isSlickpay) {
    // Send notification to agent (only if cash, otherwise sent after payment success)
    const agentNotification = {
      id: Date.now(),
      userId: agentId,
      title: 'طلب حجز مؤكد جديد 🗓️',
      body: `لديك موعد جديد لـ ${serviceName} مع العميل ${clientName}.`,
      type: 'warning',
      isRead: false,
      time: 'الآن'
    };
    data.notifications.push(agentNotification);
  }
  
  db.writeData(data);
  res.json({ success: true, booking: newBooking });
});

// Create Slickpay Payment request
app.post('/api/payment/slickpay/create', (req, res) => {
  const { bookingId, amount, customerName } = req.body;
  const paymentId = 'SP-' + Math.floor(100000 + Math.random() * 900000);
  const paymentUrl = `/slickpay-checkout?bookingId=${bookingId}&amount=${amount}&paymentId=${paymentId}`;
  res.json({
    success: true,
    paymentId,
    paymentUrl
  });
});

// Verify Slickpay Payment
app.post('/api/payment/slickpay/verify', (req, res) => {
  const { bookingId, paymentId } = req.body;
  const data = db.readData();
  
  const booking = data.bookings.find(b => b.id === bookingId);
  if (!booking) {
    return res.status(404).json({ success: false, error: 'الحجز غير موجود' });
  }
  
  booking.status = 'confirmed';
  booking.paymentStatus = 'paid';
  
  // Create notifications
  // 1. Client notification
  data.notifications.push({
    id: Date.now(),
    userId: booking.clientId,
    title: 'تم الدفع بنجاح 💳',
    body: `تم تأكيد دفع مبلغ ${booking.price} دج بنجاح لطلبك رقم ${booking.id}.`,
    type: 'success',
    isRead: false,
    time: 'الآن'
  });

  // 2. Agent notification
  data.notifications.push({
    id: Date.now() + 1,
    userId: booking.agentId,
    title: 'طلب حجز مدفوع جديد 💳🗓️',
    body: `لديك موعد جديد لـ ${booking.serviceName} مع العميل ${booking.clientName}. تم الدفع إلكترونياً.`,
    type: 'warning',
    isRead: false,
    time: 'الآن'
  });

  db.writeData(data);
  res.json({ success: true, booking });
});

// Reset Database to Initial Demo Data
app.post('/api/admin/reset-db', (req, res) => {
  const resetData = db.resetToInitialData();
  res.json({ success: true, message: 'تم إعادة تهيئة قاعدة البيانات بنجاح!', data: resetData });
});


// Update booking status (Checklist & Track synchronization!)
app.post('/api/bookings/:id/status', (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const data = db.readData();
  
  const booking = data.bookings.find(b => b.id === id);
  if (booking) {
    booking.status = status;
    
    // Add notification depending on status
    const notifyClient = {
      id: Date.now() + 1,
      userId: booking.clientId,
      title: status === 'in_progress' ? 'بدء الخدمة ✂️' : (status === 'completed' ? 'اكتملت الخدمة 🎉' : 'تحديث الحجز'),
      body: status === 'in_progress' ? 'الحلاق بدأ العمل الآن.' : (status === 'completed' ? 'شكراً لتعاملك معنا. نرجو تقييم الخدمة.' : `تغيرت حالة حجزك إلى: ${status}`),
      type: 'info',
      isRead: false,
      time: 'الآن'
    };
    data.notifications.push(notifyClient);

    db.writeData(data);
    return res.json({ success: true, booking });
  }
  res.status(404).json({ success: false, error: 'الحجز غير موجود' });
});

// Rate booking
app.post('/api/bookings/:id/rate', (req, res) => {
  const { id } = req.params;
  const { rating, comment } = req.body;
  const data = db.readData();
  
  const booking = data.bookings.find(b => b.id === id);
  if (booking) {
    booking.clientRating = Number(rating);
    booking.clientComment = comment;
    db.writeData(data);
    return res.json({ success: true, booking });
  }
  res.status(404).json({ success: false });
});

// Fetch pending agents queue (Admin)
app.get('/api/admin/pending-agents', (req, res) => {
  const data = db.readData();
  res.json({ success: true, pendingAgents: data.pendingAgents });
});

// Approve Pending Agent (Admin)
app.post('/api/admin/approve-agent', (req, res) => {
  const { id } = req.body;
  const data = db.readData();
  
  const pending = data.pendingAgents.find(a => a.id === id);
  if (!pending) {
    return res.status(404).json({ success: false, error: 'الطلب غير موجود' });
  }
  
  // Create user
  const newUser = {
    id: 'agent-' + Date.now(),
    fullName: pending.fullName,
    phone: pending.phone,
    passwordHash: pending.passwordHash,
    role: 'agent',
    gender: 'male',
    wilaya: pending.wilaya,
    district: 'حي الكروم',
    isVerified: true
  };
  
  data.users.push(newUser);
  
  // Create Profile
  const newProfile = {
    id: newUser.id,
    name: pending.fullName,
    rating: 5.0,
    services: 0,
    speciality: pending.speciality,
    vehicle: pending.vehicleType,
    phone: '+213 ' + pending.phone,
    status: 'active',
    isAvailable: true,
    experience: pending.experienceYears,
    location: { lat: 35.6987, lng: -0.6349 }
  };
  data.agents.push(newProfile);
  
  // Remove from pending
  data.pendingAgents = data.pendingAgents.filter(a => a.id !== id);
  
  db.writeData(data);
  res.json({ success: true, agent: newProfile });
});

// Reject pending agent (Admin)
app.post('/api/admin/reject-agent', (req, res) => {
  const { id } = req.body;
  const data = db.readData();
  
  data.pendingAgents = data.pendingAgents.filter(a => a.id !== id);
  db.writeData(data);
  res.json({ success: true });
});

// Push notification administrator
app.post('/api/admin/notifications', (req, res) => {
  const { title, body, target } = req.body;
  const data = db.readData();
  
  // Dispatch push to users matching criteria
  data.users.forEach(user => {
    if (target === 'all' || (target === 'clients' && user.role === 'client') || (target === 'agents' && user.role === 'agent')) {
      data.notifications.push({
        id: Date.now() + Math.random(),
        userId: user.id,
        title,
        body,
        type: 'info',
        isRead: false,
        time: 'الآن'
      });
    }
  });

  db.writeData(data);
  res.json({ success: true });
});

// Fetch Notifications for specific user
app.get('/api/notifications/:userId', (req, res) => {
  const { userId } = req.params;
  const data = db.readData();
  const list = data.notifications.filter(n => n.userId === userId);
  res.json({ success: true, notifications: list });
});

// Delete specific notification
app.delete('/api/notifications/:id', (req, res) => {
  const { id } = req.params;
  const data = db.readData();
  const initialLength = data.notifications.length;
  data.notifications = data.notifications.filter(n => String(n.id) !== String(id));
  
  if (data.notifications.length < initialLength) {
    db.writeData(data);
    return res.json({ success: true });
  }
  res.status(404).json({ success: false, error: 'التنبيه غير موجود' });
});

// Serve frontend build files in production mode
const distPath = path.join(__dirname, '../dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath, { index: false }));
  app.get('*', (req, res) => {
    // If it's a request for a static file/asset that static middleware didn't find, return a 404
    if (req.path.includes('.') || req.path.startsWith('/assets/')) {
      return res.status(404).send('Not Found');
    }
    // Set no-cache headers for the entrypoint HTML to ensure client retrieves new bundle hashes on load
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

// Start Server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
