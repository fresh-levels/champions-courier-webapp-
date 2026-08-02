/* ===========================================================
   Champions Courier — Shared App Behaviours
=========================================================== */
(function(){
  // ---------- Theme ----------
  function initTheme(){
    const saved = localStorage.getItem('cc_theme');
    if(saved === 'dark') document.documentElement.setAttribute('data-theme','dark');
    document.querySelectorAll('[data-theme-toggle]').forEach(btn=>{
      syncThemeIcon(btn);
      btn.addEventListener('click', ()=>{
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        if(isDark){ document.documentElement.removeAttribute('data-theme'); localStorage.setItem('cc_theme','light'); }
        else{ document.documentElement.setAttribute('data-theme','dark'); localStorage.setItem('cc_theme','dark'); }
        document.querySelectorAll('[data-theme-toggle]').forEach(syncThemeIcon);
      });
    });
  }
  function syncThemeIcon(btn){
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    btn.innerHTML = isDark ? '<i data-lucide="sun"></i>' : '<i data-lucide="moon"></i>';
    if(window.lucide) lucide.createIcons();
  }

  // ---------- Toasts ----------
  function ensureToastStack(){
    let stack = document.querySelector('.toast-stack');
    if(!stack){
      stack = document.createElement('div');
      stack.className = 'toast-stack';
      document.body.appendChild(stack);
    }
    return stack;
  }
  function toast(msg, type){
    type = type || 'info';
    const icons = {success:'check-circle-2', error:'alert-circle', info:'bell'};
    const stack = ensureToastStack();
    const el = document.createElement('div');
    el.className = 'toast ' + type;
    el.innerHTML = '<i data-lucide="'+(icons[type]||'bell')+'"></i><span>'+msg+'</span>';
    stack.appendChild(el);
    if(window.lucide) lucide.createIcons();
    setTimeout(()=>{ el.style.opacity='0'; el.style.transform='translateX(16px)'; el.style.transition='all .25s ease'; setTimeout(()=>el.remove(),260); }, 3600);
  }

  // ---------- Mobile sidebar ----------
  function initSidebarToggle(){
    const sidebar = document.querySelector('.app-sidebar');
    const toggles = document.querySelectorAll('[data-sidebar-toggle]');
    if(!sidebar || !toggles.length) return;
    let scrim = document.querySelector('.sidebar-scrim');
    if(!scrim){ scrim = document.createElement('div'); scrim.className='sidebar-scrim'; document.body.appendChild(scrim); }
    function open(){ sidebar.classList.add('open'); scrim.classList.add('open'); }
    function close(){ sidebar.classList.remove('open'); scrim.classList.remove('open'); }
    toggles.forEach(t=>t.addEventListener('click', ()=> sidebar.classList.contains('open') ? close() : open()));
    scrim.addEventListener('click', close);
  }

  // ---------- Mobile public nav ----------
  function initPublicNav(){
    const toggle = document.querySelector('[data-nav-toggle]');
    const menu = document.querySelector('[data-nav-menu]');
    if(!toggle || !menu) return;
    toggle.addEventListener('click', ()=> menu.classList.toggle('open'));
    const header = document.querySelector('header.site-header');
    if(header){
      const onScroll = ()=> header.classList.toggle('scrolled', window.scrollY > 30);
      onScroll(); window.addEventListener('scroll', onScroll);
    }
  }

  // ---------- Form validation ----------
  function validateForm(form){
    let valid = true;
    form.querySelectorAll('[required]').forEach(input=>{
      const field = input.closest('.field') || input.parentElement;
      let ok = true;
      if(input.type === 'checkbox') ok = input.checked;
      else ok = input.value && input.value.trim().length > 0;
      if(input.type === 'email' && ok){ ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value); }
      if(input.dataset.minlength && ok){ ok = input.value.length >= parseInt(input.dataset.minlength,10); }
      if(input.dataset.match && ok){ const other = form.querySelector(input.dataset.match); ok = other && other.value === input.value; }
      if(!ok) valid = false;
      if(field && field.classList) field.classList.toggle('has-error', !ok);
    });
    return valid;
  }
  function initForms(){
    document.querySelectorAll('form[data-validate]').forEach(form=>{
      form.addEventListener('submit', function(e){
        e.preventDefault();
        if(!validateForm(form)){
          toast('Please fix the highlighted fields', 'error');
          return;
        }
        const btn = form.querySelector('[type="submit"]');
        if(btn){ btn.classList.add('loading'); btn.disabled = true; }
        setTimeout(()=>{
          if(btn){ btn.classList.remove('loading'); btn.disabled = false; }
          const successMsg = form.dataset.success || 'Saved successfully';
          toast(successMsg, 'success');
          if(form.dataset.redirect){ setTimeout(()=> window.location.href = form.dataset.redirect, 500); }
          if(form.dataset.reset === 'true') form.reset();
          form.dispatchEvent(new CustomEvent('cc:submitted'));
        }, 900);
      });
    });
    // live-clear error state on input
    document.querySelectorAll('.field input, .field select, .field textarea').forEach(inp=>{
      inp.addEventListener('input', ()=> inp.closest('.field').classList.remove('has-error'));
    });
    // password visibility toggles
    document.querySelectorAll('.toggle-visibility').forEach(btn=>{
      btn.addEventListener('click', ()=>{
        const input = btn.parentElement.querySelector('input');
        const showing = input.type === 'text';
        input.type = showing ? 'password' : 'text';
        btn.innerHTML = showing ? '<i data-lucide="eye"></i>' : '<i data-lucide="eye-off"></i>';
        if(window.lucide) lucide.createIcons();
      });
    });
  }

  // ---------- Modals ----------
  function initModals(){
    document.querySelectorAll('[data-open-modal]').forEach(btn=>{
      btn.addEventListener('click', ()=>{
        const modal = document.querySelector(btn.getAttribute('data-open-modal'));
        const overlay = document.querySelector('.overlay');
        if(modal) modal.classList.add('open');
        if(overlay) overlay.classList.add('open');
      });
    });
    document.querySelectorAll('[data-close-modal]').forEach(btn=>{
      btn.addEventListener('click', ()=>{
        document.querySelectorAll('.modal.open').forEach(m=>m.classList.remove('open'));
        const overlay = document.querySelector('.overlay');
        if(overlay) overlay.classList.remove('open');
      });
    });
  }

  // ---------- Dropdown menus ----------
  function initDropdowns(){
    document.querySelectorAll('[data-dropdown-toggle]').forEach(btn=>{
      const menu = document.querySelector(btn.getAttribute('data-dropdown-toggle'));
      if(!menu) return;
      btn.addEventListener('click', (e)=>{ e.stopPropagation(); document.querySelectorAll('.dropdown-menu.open').forEach(m=> m!==menu && m.classList.remove('open')); menu.classList.toggle('open'); });
    });
    document.addEventListener('click', ()=> document.querySelectorAll('.dropdown-menu.open').forEach(m=>m.classList.remove('open')));
  }

  // ---------- Footer year ----------
  function initYear(){ document.querySelectorAll('[data-year]').forEach(el=> el.textContent = new Date().getFullYear()); }

  document.addEventListener('DOMContentLoaded', function(){
    initTheme(); initSidebarToggle(); initPublicNav(); initForms(); initModals(); initDropdowns(); initYear();
    if(window.lucide) lucide.createIcons();
  });

  window.CCApp = { toast, validateForm };
})();
