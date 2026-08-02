/* ===========================================================
   Champions Courier — Mock Data Layer
   Simulates the backend described in champions-courier-erd.md
   (towns, shipments, drivers, users, payments, proof_of_delivery)
   Persists lightweight state (auth, new bookings) to localStorage
   so the demo feels alive across page loads.
=========================================================== */
(function(global){
  const LS_KEY = 'cc_state_v1';

  const TOWNS = ['Kapsabet','Nandi Hills','Eldoret','Kisumu','Kabiyet','Kaptumo','Mosoriot','Kobujoi'];

  const DRIVERS = [
    {id:'DRV-101', name:'Kevin Chirchir', phone:'+254 712 334 501', email:'kevin.c@championscourier.co.ke', vehicle:'Motorbike — Boxer BM150', plate:'KMFC 221B', licenseStatus:'valid', rating:4.9, base:'Kapsabet', online:true, photo:'KC'},
    {id:'DRV-102', name:'Faith Jepkosgei', phone:'+254 733 190 442', email:'faith.j@championscourier.co.ke', vehicle:'Van — Toyota Probox', plate:'KDD 884L', licenseStatus:'valid', rating:4.8, base:'Eldoret', online:true, photo:'FJ'},
    {id:'DRV-103', name:'Brian Kiplagat', phone:'+254 700 552 118', email:'brian.k@championscourier.co.ke', vehicle:'Motorbike — TVK 150', plate:'KMEG 730C', licenseStatus:'expiring', rating:4.6, base:'Nandi Hills', online:false, photo:'BK'},
    {id:'DRV-104', name:'Mercy Chebet', phone:'+254 721 664 903', email:'mercy.c@championscourier.co.ke', vehicle:'Van — Nissan NV200', plate:'KCP 119F', licenseStatus:'valid', rating:5.0, base:'Kisumu', online:true, photo:'MC'}
  ];

  const CUSTOMERS = [
    {id:'CUS-2201', name:'Alice Wanjiru', email:'alice.wanjiru@gmail.com', phone:'+254 722 448 190', company:null, joined:'2025-11-02'},
    {id:'CUS-2202', name:'Nandi Fresh Produce Ltd', email:'ops@nandifresh.co.ke', phone:'+254 733 210 774', company:'Nandi Fresh Produce Ltd', joined:'2025-09-14'},
    {id:'CUS-2203', name:'Samuel Kiptoo', email:'sam.kiptoo@outlook.com', phone:'+254 711 902 663', company:null, joined:'2026-01-20'}
  ];

  const VEHICLE_MULTIPLIER = {motorbike:1, tuktuk:1.15, van:1.6, truck:2.4};
  const SPEED_MULTIPLIER = {standard:1, express:1.4, sameday:1.8};

  function seedShipments(){
    const now = Date.now();
    const mk = (o)=>Object.assign({
      events:[], createdAt:new Date(now - o.ageHours*3600*1000).toISOString()
    }, o);
    return [
      mk({id:'CC-8823401', trackingCode:'CC-8823401', status:'in_transit', pickup:'Kapsabet', dropoff:'Eldoret', customerId:'CUS-2201', driverId:'DRV-101', packageType:'Documents', weightKg:0.5, price:350, speed:'express', ageHours:2, notes:'Fragile — handle with care', deadline:'Today, 5:30 PM'}),
      mk({id:'CC-8823402', trackingCode:'CC-8823402', status:'delivered', pickup:'Eldoret', dropoff:'Kisumu', customerId:'CUS-2202', driverId:'DRV-104', packageType:'Produce crate (12kg)', weightKg:12, price:1200, speed:'sameday', ageHours:26, notes:'Leave at gate if no answer', deadline:'Yesterday, 4:00 PM'}),
      mk({id:'CC-8823403', trackingCode:'CC-8823403', status:'booked', pickup:'Nandi Hills', dropoff:'Kapsabet', customerId:'CUS-2203', driverId:null, packageType:'Electronics', weightKg:2.1, price:450, speed:'standard', ageHours:0.5, notes:'Call before arrival', deadline:'Tomorrow, 12:00 PM'}),
      mk({id:'CC-8823404', trackingCode:'CC-8823404', status:'picked_up', pickup:'Kisumu', dropoff:'Kapsabet', customerId:'CUS-2201', driverId:'DRV-104', packageType:'Parcel — clothing', weightKg:3, price:600, speed:'express', ageHours:1, notes:'', deadline:'Today, 6:00 PM'}),
      mk({id:'CC-8823405', trackingCode:'CC-8823405', status:'delivered', pickup:'Kapsabet', dropoff:'Mosoriot', customerId:'CUS-2202', driverId:'DRV-101', packageType:'Farm supplies', weightKg:18, price:900, speed:'standard', ageHours:50, notes:'', deadline:'2 days ago'}),
      mk({id:'CC-8823406', trackingCode:'CC-8823406', status:'cancelled', pickup:'Eldoret', dropoff:'Kapsabet', customerId:'CUS-2203', driverId:null, packageType:'Documents', weightKg:0.3, price:300, speed:'standard', ageHours:70, notes:'Customer cancelled', deadline:'—'}),
      mk({id:'CC-8823407', trackingCode:'CC-8823407', status:'in_transit', pickup:'Kaptumo', dropoff:'Kapsabet', customerId:'CUS-2201', driverId:'DRV-103', packageType:'Parcel', weightKg:4.5, price:500, speed:'standard', ageHours:0.3, notes:'', deadline:'Today, 7:00 PM'}),
      mk({id:'CC-8823408', trackingCode:'CC-8823408', status:'delivered', pickup:'Kapsabet', dropoff:'Kobujoi', customerId:'CUS-2202', driverId:'DRV-101', packageType:'Documents', weightKg:0.2, price:250, speed:'sameday', ageHours:96, notes:'', deadline:'4 days ago'})
    ];
  }

  const STATUS_STEPS = ['booked','picked_up','in_transit','delivered'];
  function buildEvents(shipment){
    const labels = {booked:'Order booked', picked_up:'Picked up by driver', in_transit:'In transit', delivered:'Delivered', cancelled:'Order cancelled'};
    const idx = STATUS_STEPS.indexOf(shipment.status);
    const steps = shipment.status === 'cancelled' ? ['booked','cancelled'] : STATUS_STEPS.slice(0, idx+1);
    const base = new Date(shipment.createdAt).getTime();
    return steps.map((s,i)=>({
      status:s, label:labels[s],
      occurredAt:new Date(base + i*45*60*1000).toISOString(),
      town: i===0? shipment.pickup : (i===steps.length-1 && s==='delivered'? shipment.dropoff : shipment.pickup)
    }));
  }

  const SHIPMENTS = seedShipments().map(s=>({...s, events:buildEvents(s)}));

  const NOTIFICATIONS = [
    {id:'N1', role:'customer', title:'Your parcel is in transit', body:'CC-8823401 left Kapsabet hub and is on its way to Eldoret.', time:'12 min ago', unread:true, type:'order'},
    {id:'N2', role:'customer', title:'Payment received', body:'KES 600 confirmed for order CC-8823404.', time:'3 hrs ago', unread:true, type:'payment'},
    {id:'N3', role:'customer', title:'Delivered ✔', body:'CC-8823405 was delivered and signed for by S. Kiptoo.', time:'Yesterday', unread:false, type:'order'},
    {id:'N4', role:'driver', title:'New delivery assigned', body:'Job CC-8823407 — Kaptumo → Kapsabet. Deadline 7:00 PM.', time:'18 min ago', unread:true, type:'job'},
    {id:'N5', role:'driver', title:'Payment received', body:'Weekly payout of KES 8,450 has been processed.', time:'1 day ago', unread:false, type:'payment'},
    {id:'N6', role:'driver', title:'Announcement', body:'Fuel reimbursement forms are now available in Settings.', time:'2 days ago', unread:false, type:'announcement'}
  ];

  function quote({distanceKm, speed, vehicle, weightKg}){
    const base = 150;
    const perKm = 22;
    const weightFee = Math.max(0, weightKg-3) * 15;
    const raw = base + distanceKm*perKm + weightFee;
    const total = raw * (SPEED_MULTIPLIER[speed]||1) * (VEHICLE_MULTIPLIER[vehicle]||1);
    return Math.round(total/10)*10;
  }

  function distanceBetween(a,b){
    if(a===b) return 3;
    const idx = Math.abs(TOWNS.indexOf(a)-TOWNS.indexOf(b));
    return 8 + idx*11;
  }

  function genTrackingCode(){
    return 'CC-' + Math.floor(8900000 + Math.random()*99999);
  }

  function load(){
    try{ return JSON.parse(localStorage.getItem(LS_KEY)) || {}; }catch(e){ return {}; }
  }
  function save(state){
    localStorage.setItem(LS_KEY, JSON.stringify(state));
  }
  function getExtraShipments(){ return load().extraShipments || []; }
  function addShipment(s){
    const st = load();
    st.extraShipments = st.extraShipments || [];
    st.extraShipments.unshift(s);
    save(st);
  }
  function allShipments(){ return [...getExtraShipments(), ...SHIPMENTS]; }
  function findShipment(code){
    return allShipments().find(s=> s.trackingCode.toLowerCase() === String(code).trim().toLowerCase());
  }

  function getSession(){ return load().session || null; }
  function setSession(sess){ const st = load(); st.session = sess; save(st); }
  function clearSession(){ const st = load(); delete st.session; save(st); }

  function getDriverAvailability(id){
    const st = load();
    if(st.driverOnline && (id in st.driverOnline)) return st.driverOnline[id];
    const d = DRIVERS.find(x=>x.id===id);
    return d ? d.online : true;
  }
  function setDriverAvailability(id, val){
    const st = load(); st.driverOnline = st.driverOnline || {}; st.driverOnline[id] = val; save(st);
  }

  function getPodRecords(){ return load().pod || {}; }
  function savePod(shipmentId, record){
    const st = load(); st.pod = st.pod || {}; st.pod[shipmentId] = record; save(st);
  }

  global.CC = {
    TOWNS, DRIVERS, CUSTOMERS, VEHICLE_MULTIPLIER, SPEED_MULTIPLIER, NOTIFICATIONS,
    quote, distanceBetween, genTrackingCode,
    allShipments, findShipment, addShipment, buildEvents,
    getSession, setSession, clearSession,
    getDriverAvailability, setDriverAvailability,
    getPodRecords, savePod
  };
})(window);
