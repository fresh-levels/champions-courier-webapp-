/* ===========================================================
   Champions Courier — Layout Injector
   Renders sidebar / topbar markup for the three portals so it
   isn't hand-duplicated across every page.
=========================================================== */
(function(global){

  function logoMark(base){ return '<img src="'+base+'/assets/img/logo-mark.png" alt="Champions Courier" style="width:100%;height:100%;object-fit:contain;">'; }

  function icon(name){ return '<i data-lucide="'+name+'"></i>'; }

  function customerNav(){
    return [
      {group:'Overview'},
      {href:'dashboard/index.html', icon:'layout-dashboard', label:'Dashboard', key:'overview'},
      {href:'dashboard/bookings.html', icon:'calendar-plus', label:'Bookings', key:'bookings'},
      {href:'dashboard/orders.html', icon:'package', label:'Orders & Tracking', key:'orders'},
      {href:'dashboard/notifications.html', icon:'bell', label:'Notifications', key:'notifications', badge:2},
      {group:'Billing'},
      {href:'dashboard/wallet.html', icon:'wallet', label:'Wallet & Payments', key:'wallet'},
      {href:'dashboard/invoices.html', icon:'file-text', label:'Invoices', key:'invoices'},
      {group:'Account'},
      {href:'dashboard/profile.html', icon:'user', label:'Profile', key:'profile'},
      {href:'dashboard/settings.html', icon:'settings', label:'Settings', key:'settings'},
      {href:'dashboard/support.html', icon:'life-buoy', label:'Support', key:'support'}
    ];
  }
  function driverNav(){
    return [
      {group:'Work'},
      {href:'driver/index.html', icon:'layout-dashboard', label:'Dashboard', key:'overview'},
      {href:'driver/jobs.html', icon:'briefcase', label:"Today's Jobs", key:'jobs', badge:3},
      {href:'driver/earnings.html', icon:'banknote', label:'Earnings', key:'earnings'},
      {href:'driver/notifications.html', icon:'bell', label:'Notifications', key:'notifications', badge:1},
      {group:'Account'},
      {href:'driver/profile.html', icon:'user', label:'Profile', key:'profile'},
      {href:'driver/settings.html', icon:'settings', label:'Settings', key:'settings'}
    ];
  }
  function adminNav(){
    return [
      {group:'Overview'},
      {href:'admin/index.html', icon:'layout-dashboard', label:'Analytics', key:'overview'},
      {group:'Operations'},
      {href:'admin/orders.html', icon:'package', label:'Orders', key:'orders'},
      {href:'admin/drivers.html', icon:'truck', label:'Drivers', key:'drivers'},
      {href:'admin/customers.html', icon:'users', label:'Customers', key:'customers'},
      {href:'admin/payments.html', icon:'credit-card', label:'Payments', key:'payments'},
      {group:'System'},
      {href:'admin/settings.html', icon:'settings', label:'Settings', key:'settings'}
    ];
  }

  function renderSidebar(role, active, base, scopeLabel, userLine){
    const navs = {customer: customerNav(), driver: driverNav(), admin: adminNav()}[role];
    let items = '';
    navs.forEach(n=>{
      if(n.group){ items += '<div class="side-group-label">'+n.group+'</div>'; return; }
      items += '<a class="side-link'+(n.key===active?' active':'')+'" href="'+base+'/'+n.href+'">'+icon(n.icon)+'<span>'+n.label+'</span>'+(n.badge?'<span class="count">'+n.badge+'</span>':'')+'</a>';
    });
    return (
    '<aside class="app-sidebar">'+
      '<a href="'+base+'/index.html" class="side-logo"><span class="logo-mark">'+logoMark(base)+'</span><span>Champions<br>Courier</span></a>'+
      '<div class="side-scope">'+scopeLabel+'</div>'+
      '<nav class="side-nav">'+items+'</nav>'+
      '<div class="side-foot">'+
        '<div class="side-user"><span class="avatar">'+(userLine.initials||'CC')+'</span><div><div class="name">'+userLine.name+'</div><div class="role">'+userLine.role+'</div></div></div>'+
        '<a href="'+base+'/index.html" class="side-logout" id="cc-logout">'+icon('log-out')+'<span>Log out</span></a>'+
      '</div>'+
    '</aside>'
    );
  }

  function renderTopbar(opts){
    return (
    '<header class="app-topbar">'+
      '<div class="flex items-center gap-12">'+
        '<button class="menu-toggle" data-sidebar-toggle aria-label="Open menu">'+icon('menu')+'</button>'+
        '<div class="topbar-search">'+icon('search')+'<input type="text" placeholder="'+(opts.searchPlaceholder||'Search...')+'"></div>'+
      '</div>'+
      '<div class="topbar-actions">'+
        '<button class="icon-btn" data-theme-toggle aria-label="Toggle dark mode">'+icon('moon')+'</button>'+
        '<button class="icon-btn" aria-label="Notifications" onclick="location.href=\''+opts.notifHref+'\'">'+icon('bell')+'<span class="dot"></span></button>'+
        '<span class="avatar hide-mobile">'+(opts.initials||'CC')+'</span>'+
      '</div>'+
    '</header>'
    );
  }

  function mountShell(role, active, opts){
    opts = opts || {};
    const base = '..';
    const sess = (global.CC && CC.getSession()) || null;
    const labels = {
      customer:{scope:'CUSTOMER PORTAL', name: sess && sess.role==='customer' ? sess.name : 'Alice Wanjiru', roleLabel:'Customer', notif:'notifications.html'},
      driver:{scope:'DRIVER PORTAL', name: sess && sess.role==='driver' ? sess.name : 'Kevin Chirchir', roleLabel:'Driver', notif:'notifications.html'},
      admin:{scope:'ADMIN CONSOLE', name: sess && sess.role==='admin' ? sess.name : 'Admin User', roleLabel:'Administrator', notif:null}
    }[role];
    const initials = labels.name.split(' ').map(w=>w[0]).slice(0,2).join('').toUpperCase();

    const sideSlot = document.getElementById('sidebar-slot');
    const topSlot = document.getElementById('topbar-slot');
    if(sideSlot) sideSlot.outerHTML = renderSidebar(role, active, base, labels.scope, {name:labels.name, role:labels.roleLabel, initials:initials});
    if(topSlot) topSlot.outerHTML = renderTopbar({initials:initials, searchPlaceholder: opts.searchPlaceholder, notifHref: labels.notif ? base+'/'+role+'/'+labels.notif : '#'});

    const logout = document.getElementById('cc-logout');
    if(logout) logout.addEventListener('click', function(e){ e.preventDefault(); if(global.CC) CC.clearSession(); window.location.href = base+'/index.html'; });

    if(window.lucide) lucide.createIcons();
  }

  // ---------- Public site nav / footer ----------
  function publicNav(base, transparent){
    return (
    '<header class="site-header'+(transparent?'':' scrolled')+'">'+
      '<div class="wrap nav-wrap">'+
        '<a href="'+base+'/index.html" class="logo"><span class="logo-mark">'+logoMark(base)+'</span>Champions Courier</a>'+
        '<nav class="nav-links" data-nav-menu>'+
          '<a href="'+base+'/index.html">Home</a>'+
          '<a href="'+base+'/how-it-works.html">How it Works</a>'+
          '<a href="'+base+'/pricing.html">Pricing</a>'+
          '<a href="'+base+'/features.html">Features</a>'+
          '<a href="'+base+'/faq.html">FAQ</a>'+
          '<a href="'+base+'/contact.html">Contact</a>'+
          '<div class="nav-cta show-mobile">'+
            '<a href="'+base+'/auth/login.html" class="btn btn-outline btn-sm btn-block">Log in</a>'+
            '<a href="'+base+'/book.html" class="btn btn-primary btn-sm btn-block">Book a delivery</a>'+
          '</div>'+
        '</nav>'+
        '<div class="nav-cta hide-mobile">'+
          '<a href="'+base+'/auth/login.html" class="btn btn-outline btn-sm">Log in</a>'+
          '<a href="'+base+'/book.html" class="btn btn-primary btn-sm">Book a delivery</a>'+
        '</div>'+
        '<button class="nav-toggle show-mobile" data-nav-toggle aria-label="Menu">'+icon('menu')+'</button>'+
      '</div>'+
    '</header>'
    );
  }

  function publicFooter(base){
    return (
    '<footer class="site-footer">'+
      '<div class="wrap footer-grid">'+
        '<div class="footer-brand">'+
          '<a href="'+base+'/index.html" class="logo"><span class="logo-mark">'+logoMark(base)+'</span>Champions Courier</a>'+
          '<p>Fast, secure delivery across Nandi County, Eldoret and Kisumu.</p>'+
        '</div>'+
        '<div><h4>Company</h4><ul><li><a href="'+base+'/about.html">About</a></li><li><a href="'+base+'/features.html">Features</a></li><li><a href="'+base+'/contact.html">Contact</a></li></ul></div>'+
        '<div><h4>Product</h4><ul><li><a href="'+base+'/book.html">Book a delivery</a></li><li><a href="'+base+'/track.html">Track a parcel</a></li><li><a href="'+base+'/pricing.html">Pricing</a></li></ul></div>'+
        '<div><h4>Support</h4><ul><li><a href="'+base+'/faq.html">FAQ</a></li><li><a href="'+base+'/privacy.html">Privacy Policy</a></li><li><a href="'+base+'/terms.html">Terms of Service</a></li></ul></div>'+
      '</div>'+
      '<div class="wrap footer-bottom"><span class="mono">Kapsabet · Nandi Hills · Eldoret · Kisumu</span></div>'+
      '<div class="wrap footer-legal">'+
        '<span>© <span data-year></span> Champions Courier. All Rights Reserved.</span>'+
        '<span class="legal-links"><a href="'+base+'/privacy.html">Privacy Policy</a><span aria-hidden="true"> | </span><a href="'+base+'/terms.html">Terms and Conditions</a><span aria-hidden="true"> | </span><a href="'+base+'/accessibility.html">Accessibility Statement</a></span>'+
        '<span>Designed with ❤️ by <a href="tel:+254700509740">Fresh Levels</a></span>'+
      '</div>'+
    '</footer>'
    );
  }

  function mountPublic(opts){
    opts = opts || {};
    const base = opts.base || '.';
    const navSlot = document.getElementById('nav-slot');
    const footSlot = document.getElementById('footer-slot');
    if(navSlot) navSlot.outerHTML = publicNav(base, opts.transparent);
    if(footSlot) footSlot.outerHTML = publicFooter(base);
    if(window.lucide) lucide.createIcons();
    if(document.querySelectorAll) document.querySelectorAll('[data-year]').forEach(el=> el.textContent = new Date().getFullYear());
  }

  global.CCLayout = { mountShell, mountPublic };
})(window);
