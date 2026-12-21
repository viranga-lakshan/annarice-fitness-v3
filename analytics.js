/* Google Analytics 4 for Rice Fitness. Off until a Measurement ID is put in <meta name="ga-measurement-id">.
   - Consent Mode: analytics storage is denied until the visitor accepts the small notice.
   - Events carry only non-personal values (button, program, link type). Names, emails and phone numbers are never sent.
   - A "lead" is counted only after the details were handed over successfully (see trainer.js). The Google Calendar booking itself happens on
     Google's page, so the site cannot confirm a finished booking: "calendar_booked_self_reported" means the visitor pressed "I booked my time". */
(function () {
  var m = document.querySelector('meta[name="ga-measurement-id"]'), ID = m ? (m.getAttribute('content') || '').trim() : '';
  if (!/^G-[A-Z0-9]{6,14}$/.test(ID)) return;
  // count only the real website, so previews, test copies and local checks never mix into the numbers
  if (!/^(www\.)?ricefitness\.org$/.test(location.hostname)) return;
  var KEY = 'rf_analytics_consent';
  window.dataLayer = window.dataLayer || [];
  function gtag() { dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;
  var saved = null; try { saved = localStorage.getItem(KEY); } catch (e) {}
  gtag('consent', 'default', { analytics_storage: saved === 'granted' ? 'granted' : 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
  gtag('js', new Date());
  gtag('config', ID, { anonymize_ip: true, allow_google_signals: false, allow_ad_personalization_signals: false });
  var s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(ID); document.head.appendChild(s);

  function ev(name, p) { gtag('event', name, p || {}); }
  function txt(el) { return (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60); }
  function where(el) { var s = el.closest('section,header,footer,nav,dialog'); return s ? (s.id || s.className.split(' ')[0] || s.tagName.toLowerCase()) : 'page'; }

  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('a,button') : null; if (!t) return;
    if (t.hasAttribute('data-book')) {
      var prog = t.getAttribute('data-book');
      ev('program_select', { program_name: prog, link_location: where(t) });
      ev('booking_button_click', { button_name: txt(t), program_name: prog, link_location: where(t) });
    } else if (t.hasAttribute('data-cta')) {
      ev('coaching_cta_click', { button_name: txt(t), link_location: where(t) });
    }
    if (t.classList.contains('bk-full')) ev('calendar_booking_click', { link_type: 'calendar_full_screen' });
    if (t.tagName === 'A' && /instagram\.com/.test(t.href)) ev('instagram_click', { link_location: where(t), link_type: 'social' });
  });
  document.addEventListener('rf:lead', function (e) { ev('generate_lead', { form_name: 'booking_details', program_name: e.detail.program }); ev('calendar_open', { link_type: 'calendar_embedded', program_name: e.detail.program }); });
  document.addEventListener('rf:selfbooked', function (e) { ev('calendar_booked_self_reported', { program_name: e.detail.program }); });

  // small consent notice (only shown when analytics is on and the visitor has not chosen yet)
  if (saved) return;
  var box = document.createElement('div'); box.className = 'rf-consent'; box.setAttribute('role', 'region'); box.setAttribute('aria-label', 'Analytics choice');
  box.innerHTML = '<p>We use Google Analytics to count visits and see which buttons are used. It does not receive your name, email or phone number.</p><div><button type="button" class="rf-c-no">Decline</button><button type="button" class="rf-c-yes">Accept</button></div>';
  function choose(v) { try { localStorage.setItem(KEY, v); } catch (x) {} gtag('consent', 'update', { analytics_storage: v }); box.remove(); }
  box.querySelector('.rf-c-yes').addEventListener('click', function () { choose('granted'); });
  box.querySelector('.rf-c-no').addEventListener('click', function () { choose('denied'); });
  document.body.appendChild(box);
})();
