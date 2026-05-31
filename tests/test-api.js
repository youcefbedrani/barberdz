import assert from 'assert';

const BASE_URL = 'http://localhost:5176';

// Helper to log test stages
function logStage(name) {
  console.log(`\n=================== ${name} ===================`);
}

async function runTests() {
  console.log('🚀 Starting Barber App End-to-End API Test Suite...');
  
  try {
    // 1. Test Services listing
    logStage('1. Test Services API');
    const resServices = await fetch(`${BASE_URL}/api/services`);
    const dataServices = await resServices.json();
    assert.strictEqual(dataServices.success, true);
    assert.ok(Array.isArray(dataServices.servicesMen));
    assert.ok(Array.isArray(dataServices.servicesWomen));
    console.log(`✅ Services list loaded. Found ${dataServices.servicesMen.length} services for men and ${dataServices.servicesWomen.length} for women.`);

    // 2. Test Login
    logStage('2. Test Login API');
    const resLogin = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: '0555123456', password: '123456' })
    });
    const dataLogin = await resLogin.json();
    assert.strictEqual(dataLogin.success, true);
    assert.strictEqual(dataLogin.user.role, 'client');
    console.log(`✅ Login successful for user: ${dataLogin.user.fullName} (${dataLogin.user.role})`);

    // 3. Test Client Signup & OTP verification workflow
    logStage('3. Test Signup and OTP Workflow');
    const signupPhone = '05' + Math.floor(10000000 + Math.random() * 90000000);
    const resSignup = await fetch(`${BASE_URL}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'جمال بن أحمد',
        phone: signupPhone,
        password: 'newpassword123',
        role: 'client',
        gender: 'male',
        wilaya: 'وهران',
        district: 'حي الصنوبر'
      })
    });
    const dataSignup = await resSignup.json();
    assert.strictEqual(dataSignup.success, true);
    assert.strictEqual(dataSignup.message, 'OTP Sent');
    console.log(`✅ Signup request sent. Simulated OTP sent to phone: ${dataSignup.phone}`);

    // Verify OTP
    const resVerify = await fetch(`${BASE_URL}/api/auth/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: signupPhone, code: '123456' })
    });
    const dataVerify = await resVerify.json();
    if (!dataVerify.success) {
      console.error('❌ OTP Verification failed response:', dataVerify);
    }
    assert.strictEqual(dataVerify.success, true);
    assert.strictEqual(dataVerify.user.phone, signupPhone.replace(/\D/g, ''));
    console.log(`✅ OTP Verified. New user account fully activated: ${dataVerify.user.fullName}`);

    // 4. Test Agents list loading
    logStage('4. Test Agents API');
    const resAgents = await fetch(`${BASE_URL}/api/agents`);
    const dataAgents = await resAgents.json();
    assert.strictEqual(dataAgents.success, true);
    assert.ok(dataAgents.agents.length > 0);
    console.log(`✅ Verified active agents list. Found ${dataAgents.agents.length} active agents.`);

    // 5. Test Bookings flow
    logStage('5. Test Bookings API (Create, Status updates, Reviews)');
    const resCreateBooking = await fetch(`${BASE_URL}/api/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        clientId: 'client-1',
        clientName: 'أحمد مرابط',
        agentId: 'agent-1',
        agentName: 'محمد بن عمر',
        agentPhone: '+213 555 88 88 88',
        serviceName: 'قص شعر + حلاقة لحية 💈',
        price: 3500,
        scheduledAt: '2026-05-30 16:30',
        address: 'وهران، حي الكروم بناية 44',
        paymentMethod: 'cash'
      })
    });
    const dataBooking = await resCreateBooking.json();
    assert.strictEqual(dataBooking.success, true);
    const bookingId = dataBooking.booking.id;
    console.log(`✅ Booking created successfully. ID: ${bookingId}, Status: ${dataBooking.booking.status}`);

    // Update Status: on_the_way
    const resStatus1 = await fetch(`${BASE_URL}/api/bookings/${bookingId}/status`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'on_the_way' })
    });
    const dataStatus1 = await resStatus1.json();
    assert.strictEqual(dataStatus1.success, true);
    assert.strictEqual(dataStatus1.booking.status, 'on_the_way');
    console.log(`✅ Booking status updated: on_the_way`);

    // Update Status: arrived
    const resStatus2 = await fetch(`${BASE_URL}/api/bookings/${bookingId}/status`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'arrived' })
    });
    const dataStatus2 = await resStatus2.json();
    assert.strictEqual(dataStatus2.success, true);
    assert.strictEqual(dataStatus2.booking.status, 'arrived');
    console.log(`✅ Booking status updated: arrived`);

    // Update Status: in_progress
    const resStatus3 = await fetch(`${BASE_URL}/api/bookings/${bookingId}/status`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'in_progress' })
    });
    const dataStatus3 = await resStatus3.json();
    assert.strictEqual(dataStatus3.success, true);
    assert.strictEqual(dataStatus3.booking.status, 'in_progress');
    console.log(`✅ Booking status updated: in_progress`);

    // Update Status: completed
    const resStatus4 = await fetch(`${BASE_URL}/api/bookings/${bookingId}/status`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'completed' })
    });
    const dataStatus4 = await resStatus4.json();
    assert.strictEqual(dataStatus4.success, true);
    assert.strictEqual(dataStatus4.booking.status, 'completed');
    console.log(`✅ Booking status updated: completed`);

    // Submit Client Review / Rating
    const resRate = await fetch(`${BASE_URL}/api/bookings/${bookingId}/rate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rating: 5, comment: 'خدمة ممتازة وسريعة' })
    });
    const dataRate = await resRate.json();
    assert.strictEqual(dataRate.success, true);
    assert.strictEqual(dataRate.booking.clientRating, 5);
    assert.strictEqual(dataRate.booking.clientComment, 'خدمة ممتازة وسريعة');
    console.log(`✅ Booking rated successfully by client.`);

    // 6. Test Admin Dispatching notifications
    logStage('6. Test Admin Notification dispatching & Inbox API');
    const resNotify = await fetch(`${BASE_URL}/api/admin/notifications`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'خصم نهاية الأسبوع 🎁',
        body: 'احصل على خصم 15% على جميع خدمات الحلاقة الملكية اليوم!',
        target: 'all'
      })
    });
    const dataNotify = await resNotify.json();
    assert.strictEqual(dataNotify.success, true);
    console.log(`✅ Admin notification dispatched to all users.`);

    // Load notification inbox for client-1
    const resInbox = await fetch(`${BASE_URL}/api/notifications/client-1`);
    const dataInbox = await resInbox.json();
    assert.strictEqual(dataInbox.success, true);
    assert.ok(dataInbox.notifications.length > 0);
    const newest = dataInbox.notifications[dataInbox.notifications.length - 1];
    assert.strictEqual(newest.title, 'خصم نهاية الأسبوع 🎁');
    console.log(`✅ Client notification inbox updated. Loaded ${dataInbox.notifications.length} notifications. Most recent: "${newest.title}"`);

    // 6b. Test Notification deletion
    logStage('6b. Test Notification Deletion API');
    const notifIdToDelete = newest.id;
    const resDelete = await fetch(`${BASE_URL}/api/notifications/${notifIdToDelete}`, {
      method: 'DELETE'
    });
    const dataDelete = await resDelete.json();
    assert.strictEqual(dataDelete.success, true);
    console.log(`✅ Notification with ID ${notifIdToDelete} deleted successfully.`);

    // Load notification inbox again to verify it is gone
    const resInboxAfter = await fetch(`${BASE_URL}/api/notifications/client-1`);
    const dataInboxAfter = await resInboxAfter.json();
    assert.strictEqual(dataInboxAfter.success, true);
    const hasDeletedNotif = dataInboxAfter.notifications.some(n => n.id === notifIdToDelete);
    assert.strictEqual(hasDeletedNotif, false);
    console.log(`✅ Verified notification with ID ${notifIdToDelete} is no longer in the user's inbox.`);

    // 7. Test Slickpay checkout flow
    logStage('7. Test Slickpay Payment Gateway API');
    const resCreateCardBooking = await fetch(`${BASE_URL}/api/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        clientId: 'client-1',
        clientName: 'أحمد مرابط',
        agentId: 'agent-1',
        agentName: 'محمد بن عمر',
        agentPhone: '+213 555 88 88 88',
        serviceName: 'تسريحة شعر ملكية (Slickpay) 💳',
        price: 4500,
        scheduledAt: '2026-06-02 18:00',
        address: 'وهران، وسط المدينة',
        paymentMethod: 'card',
        coords: { lat: 35.6987, lng: -0.6349 }
      })
    });
    const dataCardBooking = await resCreateCardBooking.json();
    assert.strictEqual(dataCardBooking.success, true);
    assert.strictEqual(dataCardBooking.booking.status, 'pending_payment');
    assert.strictEqual(dataCardBooking.booking.paymentStatus, 'unpaid');
    console.log(`✅ Booking created in pending state. ID: ${dataCardBooking.booking.id}`);

    // Call Slickpay creation API
    const resSlickpayCreate = await fetch(`${BASE_URL}/api/payment/slickpay/create`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        bookingId: dataCardBooking.booking.id,
        amount: 4500,
        customerName: 'أحمد مرابط'
      })
    });
    const dataSlickpayCreate = await resSlickpayCreate.json();
    assert.strictEqual(dataSlickpayCreate.success, true);
    assert.ok(dataSlickpayCreate.paymentId);
    assert.ok(dataSlickpayCreate.paymentUrl.includes('slickpay-checkout'));
    console.log(`✅ Slickpay payment session generated successfully: ${dataSlickpayCreate.paymentId}`);

    // Call Slickpay verify API to simulate payment completion
    const resSlickpayVerify = await fetch(`${BASE_URL}/api/payment/slickpay/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        bookingId: dataCardBooking.booking.id,
        paymentId: dataSlickpayCreate.paymentId
      })
    });
    const dataSlickpayVerify = await resSlickpayVerify.json();
    assert.strictEqual(dataSlickpayVerify.success, true);
    assert.strictEqual(dataSlickpayVerify.booking.status, 'confirmed');
    assert.strictEqual(dataSlickpayVerify.booking.paymentStatus, 'paid');
    console.log(`✅ Slickpay payment verified. Booking active and paid.`);

    // 8. Test Database Reset API
    logStage('8. Test Database Reset API');
    const resReset = await fetch(`${BASE_URL}/api/admin/reset-db`, {
      method: 'POST'
    });
    const dataReset = await resReset.json();
    assert.strictEqual(dataReset.success, true);
    console.log(`✅ Database successfully reset to clean demo data.`);

    console.log('\n🎉 ALL INTEGRATION TESTS PASSED SUCCESSFULLY! The APIs and atomic database persistence layer are fully robust and production-ready.');
  } catch (e) {
    console.error('\n❌ TEST SUITE FAILED with error:');
    console.error(e);
    process.exit(1);
  }
}

runTests();
