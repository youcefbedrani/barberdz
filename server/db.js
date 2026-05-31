import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_FILE = path.join(__dirname, 'data.json');

// Default initial data to populate if data.json is missing or reset
const INITIAL_DATA = {
  users: [
    {
      id: 'client-1',
      fullName: 'أحمد مرابط',
      phone: '0555123456',
      passwordHash: '123456', // Simulated simple hashing/comparison
      role: 'client',
      gender: 'male',
      wilaya: 'وهران',
      district: 'حي الكروم',
      isVerified: true
    },
    {
      id: 'client-2',
      fullName: 'سامية علوي',
      phone: '0555234567',
      passwordHash: '123456',
      role: 'client',
      gender: 'female',
      wilaya: 'وهران',
      district: 'حي الصنوبر',
      isVerified: true
    },
    {
      id: 'client-3',
      fullName: 'خالد منصوري',
      phone: '0555345678',
      passwordHash: '123456',
      role: 'client',
      gender: 'male',
      wilaya: 'وهران',
      district: 'حي العقيد لطفي',
      isVerified: true
    },
    {
      id: 'agent-1',
      fullName: 'محمد بن عمر',
      phone: '0555888888', // Starts with 88 for easy login detection
      passwordHash: '123456',
      role: 'agent',
      gender: 'male',
      wilaya: 'وهران',
      district: 'حي الكروم',
      isVerified: true
    },
    {
      id: 'agent-2',
      fullName: 'فاطمة زهراء',
      phone: '0661987654',
      passwordHash: '123456',
      role: 'agent',
      gender: 'female',
      wilaya: 'وهران',
      district: 'حي الصنوبر',
      isVerified: true
    },
    {
      id: 'agent-3',
      fullName: 'يوسف قاسم',
      phone: '0770456789',
      passwordHash: '123456',
      role: 'agent',
      gender: 'male',
      wilaya: 'وهران',
      district: 'حي العقيد لطفي',
      isVerified: true
    },
    {
      id: 'admin-1',
      fullName: 'المدير العام للمنصة',
      phone: '0555999999', // Starts with 99
      passwordHash: '123456',
      role: 'admin',
      gender: 'male',
      wilaya: 'وهران',
      district: 'حي الكروم',
      isVerified: true
    }
  ],
  agents: [
    {
      id: 'agent-1',
      name: 'محمد بن عمر',
      rating: 4.9,
      services: 523,
      speciality: 'رجال',
      vehicle: 'دراجة نارية 🏍️',
      phone: '+213 555 88 88 88',
      status: 'active',
      isAvailable: true,
      experience: '5-10 سنوات',
      location: { lat: 35.6987, lng: -0.6349 }
    },
    {
      id: 'agent-2',
      name: 'فاطمة زهراء',
      rating: 4.8,
      services: 312,
      speciality: 'سيدات',
      vehicle: 'سيارة 🚗',
      phone: '+213 661 98 76 54',
      status: 'active',
      isAvailable: true,
      experience: '3-5 سنوات',
      location: { lat: 35.7020, lng: -0.6490 }
    },
    {
      id: 'agent-3',
      name: 'يوسف قاسم',
      rating: 4.7,
      services: 289,
      speciality: 'كلاهما',
      vehicle: 'سيارة 🚗',
      phone: '+213 770 45 67 89',
      status: 'active',
      isAvailable: true,
      experience: '+10 سنوات',
      location: { lat: 35.6911, lng: -0.6280 }
    }
  ],
  servicesMen: [
    { id: 'm-1', name: 'قص شعر', priceMin: 2000, priceMax: 3000, duration: 30, icon: '✂️', desc: 'قص شعر عصري أو كلاسيكي حسب اختيارك' },
    { id: 'm-2', name: 'حلاقة لحية', priceMin: 1500, priceMax: 2500, duration: 25, icon: '🪒', desc: 'تحديد وحلاقة اللحية مع منشفة ساخنة وترطيب' },
    { id: 'm-3', name: 'مساج رأس', priceMin: 1500, priceMax: 1500, duration: 20, icon: '💆', desc: 'جلسة تدليك استرخائي لفروة الرأس والرقبة' },
    { id: 'm-4', name: 'حواجب رجالي', priceMin: 500, priceMax: 500, duration: 10, icon: '👁️', desc: 'تنظيف وتعديل الحواجب بالخيط أو الشمع' },
    { id: 'm-5', name: 'كومبو VIP', priceMin: 5000, priceMax: 5000, duration: 75, icon: '💈', desc: 'قص شعر + لحية + مساج رأس + تنظيف بشرة' },
    { id: 'm-6', name: 'قص أطفال', priceMin: 1200, priceMax: 1800, duration: 20, icon: '👶', desc: 'حلاقة لطيفة وآمنة للأطفال تحت 12 سنة' }
  ],
  servicesWomen: [
    { id: 'w-1', name: 'قص شعر', priceMin: 3500, priceMax: 5000, duration: 45, icon: '✂️', desc: 'قص أطراف أو تسريحة قصيرة جديدة بالكامل' },
    { id: 'w-2', name: 'سشوار', priceMin: 2000, priceMax: 3000, duration: 30, icon: '💇', desc: 'تسريح وتصفيف الشعر بالحرارة (مستقيم أو كيرلي)' },
    { id: 'w-3', name: 'صبغة', priceMin: 4000, priceMax: 8000, duration: 120, icon: '🎨', desc: 'تلوين كامل للشعر أو خصلات مضيئة بأفضل المواد' },
    { id: 'w-4', name: 'كيراتين', priceMin: 5000, priceMax: 9000, duration: 150, icon: '✨', desc: 'علاج وتنعيم الشعر بالبروتين والكيراتين الأصلي' },
    { id: 'w-5', name: 'تسريحة عروس', priceMin: 8000, priceMax: 20000, duration: 180, icon: '💍', desc: 'تسريحة زفاف ملكية وتثبيت مثالي مع الطرحة' },
    { id: 'w-6', name: 'باقة عروس كاملة', priceMin: 15000, priceMax: 25000, duration: 240, icon: '👑', desc: 'سشوار + تسريحة عروس + مكياج ملكي + ماسكات عناية' }
  ],
  bookings: [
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
      paymentStatus: 'cash_on_delivery',
      clientRating: 5,
      clientComment: 'حلاقة ملكية ممتازة، ملتزم بالوقت ونظيف جداً'
    },
    {
      id: 'B-1003',
      clientId: 'client-1',
      clientName: 'أحمد مرابط',
      agentId: 'agent-1',
      agentName: 'محمد بن عمر',
      agentPhone: '+213 555 88 88 88',
      serviceName: 'مساج رأس + حواجب رجالي',
      price: 2000,
      status: 'completed',
      scheduledAt: '2026-05-26 18:30',
      address: 'حي الكروم، بناية 12، الطابق الثالث، وهران',
      paymentMethod: 'card',
      paymentStatus: 'paid',
      clientRating: 4,
      clientComment: 'خدمة ممتازة، حلاق خلوق جداً ومحترف.'
    },
    {
      id: 'B-1004',
      clientId: 'client-2',
      clientName: 'سامية علوي',
      agentId: 'agent-2',
      agentName: 'فاطمة زهراء',
      agentPhone: '+213 661 98 76 54',
      serviceName: 'سشوار + صبغة شعر 🎨',
      price: 10500,
      status: 'completed',
      scheduledAt: '2026-05-28 10:15',
      address: 'حي الصنوبر، فيلا 5، الطابق الأرضي، وهران',
      paymentMethod: 'card',
      paymentStatus: 'paid',
      clientRating: 5,
      clientComment: 'خدمة غاية في الروعة، سريعة والصبغة ممتازة ومطابقة لما طلبت!'
    },
    {
      id: 'B-1005',
      clientId: 'client-3',
      clientName: 'خالد منصوري',
      agentId: 'agent-3',
      agentName: 'يوسف قاسم',
      agentPhone: '+213 770 45 67 89',
      serviceName: 'كومبو VIP 💈',
      price: 5200,
      status: 'completed',
      scheduledAt: '2026-05-29 16:00',
      address: 'حي العقيد لطفي، عمارة B، وهران',
      paymentMethod: 'cash',
      paymentStatus: 'cash_on_delivery',
      clientRating: 4,
      clientComment: 'حلاقة نظيفة جداً مع تنظيف بشرة احترافي.'
    },
    {
      id: 'B-1006',
      clientId: 'client-1',
      clientName: 'أحمد مرابط',
      agentId: 'agent-1',
      agentName: 'محمد بن عمر',
      agentPhone: '+213 555 88 88 88',
      serviceName: 'قص شعر عصري ✂️',
      price: 2700,
      status: 'confirmed',
      scheduledAt: '2026-06-01 11:30',
      address: 'حي الكروم، بناية 12، الطابق الثالث، وهران',
      paymentMethod: 'cash',
      paymentStatus: 'cash_on_delivery'
    }
  ],
  pendingAgents: [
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
    },
    {
      id: 'pending-2',
      fullName: 'مريم بن عيسى',
      phone: '0665112233',
      nationalId: '987654321098765432',
      wilaya: 'وهران',
      vehicleType: 'سيارة 🚗',
      speciality: 'سيدات',
      experienceYears: '5-10 سنوات',
      diplomaUrl: 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=400',
      idPhotoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400',
      status: 'pending'
    }
  ],
  notifications: [
    {
      id: 1,
      userId: 'client-1',
      title: 'مرحباً بك في لو روا باربر 👑',
      body: 'تأكد من إكمال ملفك للحصول على حلاقة ملكية في منزلك.',
      type: 'info',
      isRead: false,
      time: 'منذ يوم'
    },
    {
      id: 2,
      userId: 'agent-1',
      title: 'تنبيه الأمان والخصوصية 🛡️',
      body: 'يرجى مراجعة إجراءات النظافة والتعقيم المعتمدة قبل كل زيارة منزلية.',
      type: 'warning',
      isRead: false,
      time: 'منذ يومين'
    }
  ]
};

export function readData() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      writeData(INITIAL_DATA);
      return INITIAL_DATA;
    }
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (e) {
    console.error('Error reading JSON DB file, returning defaults: ', e);
    return INITIAL_DATA;
  }
}

export function writeData(data) {
  try {
    const tempFile = DATA_FILE + '.tmp';
    fs.writeFileSync(tempFile, JSON.stringify(data, null, 2), 'utf8');
    fs.renameSync(tempFile, DATA_FILE);
  } catch (e) {
    console.error('Error writing JSON DB atomically: ', e);
  }
}

export function resetToInitialData() {
  try {
    writeData(INITIAL_DATA);
    return INITIAL_DATA;
  } catch (e) {
    console.error('Error resetting JSON DB to initial data: ', e);
    return INITIAL_DATA;
  }
}

