'use strict';

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const root = document.documentElement;
const isCatalog = root.classList.contains('catalog');
const overlay = $('#overlay');
const filters = $('#filters');
const screenBody = $('#screen');
const email = 'sehayder@hotmail.com';
const params = new URLSearchParams(location.search);
const speciesOptions = isCatalog ? ['all', 'dog', 'cat'] : ['dog', 'cat'];
let species = speciesOptions.includes(params.get('type')) ? params.get('type') : speciesOptions[0];
let locale = params.get('lang');
if (!['tr', 'en'].includes(locale)) {
  try { locale = localStorage.getItem('sehayder.lang'); } catch {}
  locale = locale === 'en' ? 'en' : 'tr';
}

const t = (tr, en) => locale === 'en' ? en : tr;
const icon = name => `<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
const photo = pet => `assets/photos/${pet.id}.webp`;
const safe = text => String(text).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);
const profiles = new Map(listings.map(pet => [pet.id, pet]));

function locationName(pet) {
  return {
    shelter: t('Belediye bakımevi', 'Municipal dog shelter'),
    neighbourhood: t('Seferihisar · Mahalle', 'Seferihisar · Neighbourhood'),
    foster: t('Seferihisar · Geçici yuva', 'Seferihisar · Foster home')
  }[pet.place];
}

function ageLabel(months) {
  if (months < 12) return t(`${months} aylık`, `${months} ${months === 1 ? 'month' : 'months'} old`);
  const years = Math.floor(months / 12);
  return t(`${years} yaşında`, `${years} ${years === 1 ? 'year' : 'years'} old`);
}

function attributes(pet) {
  const gender = pet.sex === 'female' ? t('Dişi', 'Female') : t('Erkek', 'Male');
  const size = {small: t('Küçük','Small'), medium: t('Orta','Medium'), large: t('Büyük','Large')};
  return [ageLabel(pet.ageMonths), gender, size[pet.size]].join(' · ');
}

function petCard(pet) {
  return `<a class="pet" href="#/pet/${pet.id}" style="--pos:${pet.position}">
    <div class="cover"><img src="${photo(pet)}" loading="lazy" alt="${safe(pet.alt[locale])}"></div>
    <div class="pet-copy">
      <div class="pet-title"><h3>${safe(pet.name)}</h3>
        <small>${t('Profili gör','View profile')}</small>
      </div>
      <p>${attributes(pet)}</p>
      <div class="place">${icon('map-pin')} ${locationName(pet)}</div>
    </div>
  </a>`;
}

function currentFilters() {
  return Object.fromEntries(new FormData(filters));
}

function urlForPage(all, withFilters = false) {
  const url = new URL(location.href);
  url.hash = '';
  url.search = '';
  if (all) url.searchParams.set('view', 'all');
  if (locale === 'en' || params.has('lang')) url.searchParams.set('lang', locale);
  if (withFilters) {
    if (species !== (all ? 'all' : 'dog')) url.searchParams.set('type', species);
    for (const [key,value] of Object.entries(currentFilters())) {
      if (value) url.searchParams.set(key, value);
    }
  }
  return url;
}

function syncURL() {
  if (location.protocol === 'file:') return;
  const url = urlForPage(isCatalog, true);
  url.hash = location.hash;
  history.replaceState(history.state, '', url);
}

function showFilters(show) {
  filters.hidden = !show;
  $('.filter-toggle').setAttribute('aria-expanded', String(show));
}

function renderListings() {
  const choices = currentFilters();
  const pets = filterPets(species, choices);
  const matches = Object.values(choices).filter(Boolean).length;
  for (const tab of $$('[data-species]')) {
    const selected = tab.dataset.species === species;
    tab.tabIndex = selected ? 0 : -1;
    tab.setAttribute('aria-selected', String(selected));
  }
  $('#applied').hidden = !matches;
  $('#applied').textContent = ` (${matches})`;
  $('#result-count').textContent = t(`${pets.length} ilan bulundu`, `${pets.length} ${pets.length === 1 ? 'pet' : 'pets'} found`);
  $('#animals').setAttribute('aria-labelledby', 'tab-' + species);
  $('#animals').innerHTML = pets.length ? pets.slice(0, isCatalog ? undefined : 3).map(petCard).join('') :
    `<div class="empty">${icon('paw-print')}
      <h3>${t('Bu seçimle eşleşen ilan yok','No matching pets')}</h3>
      <p>${t('Farklı bir yaş, boyut veya cinsiyet seçebilirsiniz.','Try a different age, size or sex.')}</p>
      <button type="button" class="button outlined reset">${t('Filtreleri temizle','Clear filters')}</button></div>`;
  $('#demo-note').hidden = !pets.some(pet => pet.sample);
  $('.more').href = urlForPage(true, matches > 0);
}

function selectSpecies(type) {
  species = type;
  renderListings();
  syncURL();
}

for (const field of filters.querySelectorAll('select')) {
  const choice = params.get(field.name);
  if ([...field.options].some(option => option.value === choice)) field.value = choice;
}
showFilters(isCatalog || Object.values(currentFilters()).some(Boolean));
$('.filter-toggle').addEventListener('click', () => showFilters(filters.hidden));
filters.addEventListener('change', () => {
  renderListings();
  syncURL();
});
$('.tabs').addEventListener('keydown', event => {
  const index = speciesOptions.indexOf(species);
  const count = speciesOptions.length;
  const next = {ArrowLeft: (index + count - 1) % count, ArrowRight: (index + 1) % count, Home: 0, End: count - 1}[event.key];
  if (next === undefined) return;
  event.preventDefault();
  selectSpecies(speciesOptions[next]);
  $('#tab-' + species).focus();
});

// Home and list pages share the same markup. Keep Turkish source text alongside its translation.
$('#dialog-language').append($('.tools .languages').cloneNode(true));
const localizable = ['data-en', 'data-en-alt', 'data-en-label'];
const localNodes = localizable.flatMap((attr, i) => $$(`[${attr}]`).map(element => {
  const key = [null, 'alt', 'aria-label'][i];
  const tr = key ? element.getAttribute(key) : element.textContent;
  return { element, key, tr, en: element.getAttribute(attr) };
}));

if (isCatalog) {
  const title = document.createElement('h1');
  title.id = 'listings-title';
  $('#listings-title').replaceWith(title);
  $('.hero').remove();
  $('.about-band').remove();
  $('.more').hidden = true;
}

function translatePage() {
  root.lang = locale;
  for (const {element,key,tr,en} of localNodes) {
    if (key) element.setAttribute(key,t(tr,en));
    else element.textContent = t(tr,en);
  }
  for (const button of $$('[data-lang]')) {
    button.setAttribute('aria-pressed', String(button.dataset.lang === locale));
  }
  if (isCatalog) $('#listings-title').textContent = t('Tüm ilanlar','All pets');
  for (const a of $$('.brand, .to-home')) a.href = urlForPage(false) + '#top';
  for (const a of $$('.navigation a:first-child, .intro .primary')) a.href = urlForPage(true);
  $('meta[name="description"]').content = t(
    'Seferihisar’da yuva arayan köpek ve kedilerle tanışın. SEHAYDER aracılığıyla sahiplenin, koruyucu aile olun veya düzenli destek verin.',
    'Meet the dogs and cats looking for homes in Seferihisar. Adopt a pet, sponsor their care or support SEHAYDER.'
  );
  renderListings();
  renderRoute();
}

function setLanguage(next) {
  if (next === locale) return;
  locale = next;
  try { localStorage.setItem('sehayder.lang',locale); } catch {}
  params.set('lang',locale);
  syncURL();
  const offset = overlay.scrollTop;
  translatePage();
  overlay.scrollTop = offset;
}

function petView(pet) {
  if (pet.adopted) return `<h2 id="dialog-title">${safe(pet.name)} ${t('yuvasını buldu!','has found a home!')}</h2>
     <a class="button primary" href="${urlForPage(true)}">${t('Diğer ilanlara bak','Meet other pets')}</a>`;
  return `<div class="pet-detail">
    <a class="picture" href="#/photo/${pet.id}" aria-label="${t('Fotoğrafı büyüt','Enlarge photo')}" style="--pos:${pet.position}">
      <img src="${photo(pet)}" alt="${safe(pet.alt[locale])}">
      <span class="circle">${icon('zoom-in')}</span>
    </a>
    <div class="bio">
      <div class="pet-title">
        <h2 id="dialog-title">${safe(pet.name)}</h2>
        <button class="circle" id="share" type="button" aria-label="${t('İlan bağlantısını kopyala','Copy profile link')}">${icon('share-2')}</button>
      </div>
      <strong>${attributes(pet)}</strong>
      <div class="place">${icon('map-pin')} ${locationName(pet)}</div>
      ${pet.sample ? `<div class="sample-label">${t('Örnek ilan · Bilgiler teyit edilmelidir.','Sample profile · Details need confirmation.')}</div>` : ''}
      <p>${safe(pet.story[locale])}</p>
      <h3>${t('Nasıl bir yuva arıyor?','A good home would be…')}</h3>
      <p>${safe(pet.home[locale])}</p>
      <div class="profile-actions">
        <a class="button primary" href="#/adopt/${pet.id}">${icon('house-heart')} ${t('Sahiplenmek istiyorum','I’d like to adopt')}</a>
        ${pet.canVisit && pet.place === 'shelter' && pet.species === 'dog'
          ? `<a class="text-link" href="#/visit/${pet.id}">${t('Ziyaret bilgileri','Plan a visit')}</a>` : ''}
      </div>
      <div class="sponsorship">
        ${pet.needsSponsor ?
        `<p>${t('Düzenli destek ihtiyacı','Regular support needed')} · <b>${safe(pet.need[locale])}</b></p>
         <a class="button outlined" href="#/care/${pet.id}">${icon('heart')} ${t('Koruyucu ailesi ol','Sponsor this pet')}</a>` :
        `<p>${t('Koruyucu ailesi var. Kalıcı yuvasını hâlâ arıyor.','Already sponsored and still looking for a permanent home.')}</p>`}
      </div>
    </div>
  </div>`;
}

function sponsorView() {
  const available = listings.filter(pet => pet.needsSponsor && !pet.adopted);
  return `<h2 id="dialog-title">${t('Koruyucu aile ol','Sponsor a pet')}</h2>
    <p>${t('Seçtiğiniz kedi veya köpek yaşadığı yerde kalır. Siz düzenli bakımını üstlenirsiniz. Gönüllülerimizle ihtiyaçları ve ne sıklıkta destek olabileceğinizi belirlersiniz. Kalıcı yuva arayışı devam eder.', 'The pet stays where they are while you support their care. Our volunteers will help you agree on what to provide and how often. We keep looking for a permanent home.')}</p>
    <h3>${t('Koruyucu aile arayanlar','Pets looking for sponsors')}</h3>
    <div class="sponsor-list">${available.map(pet =>
    `<a class="sponsor-item" href="#/pet/${pet.id}">
       <img class="thumb" style="--pos:${pet.position}" alt="" src="${photo(pet)}">
       <span><b>${safe(pet.name)}</b><span>${safe(pet.need[locale])}</span></span>
    </a>`).join('') || t('Şu anda yeni talep yok.', 'There are no open requests at the moment.')}</div>
    <a class="text-link" href="#/needs">${t('Ortak ihtiyaçlara destek ver','Support shared needs')}</a>`;
}

function visitView(pet) {
  const subject = t('Bakımevi ziyareti','Shelter visit') + (pet ? ' · ' + pet.name : '');
  return `<h2 id="dialog-title">${pet ? t(`${safe(pet.name)} ile tanışın`, `Meet ${safe(pet.name)}`) : t('Bakımevini ziyaret et','Visit the dog shelter')}</h2>
    <img class="visit-photo" src="assets/photos/ziyaret.webp" alt="${t('Beyaz bir köpekle tanışan gönüllü','A volunteer meeting a white dog')}">
    <h3>${t('Seferihisar Belediyesi Köpek Bakımevi','Seferihisar Municipal Dog Shelter')}</h3>
    <p>Kavakdere Cd. No. 35, Tepecik, 35460 Seferihisar, İzmir</p>
    <p>${t('Gelmeden önce ziyaret gününü, saatini ve tanışabileceğiniz köpekleri SEHAYDER ile teyit edin. Belirli bir köpeği görmek istiyorsanız mesajınıza adını ekleyin.', 'Before coming, please check visiting days, hours and which dogs you can meet with SEHAYDER. Include the dog’s name if you have one in mind.')}</p>
    <div class="actions">
      <a class="button primary" href="mailto:${email}?subject=${encodeURIComponent(subject)}">${icon('mail')} ${t('Ziyaret saatlerini sor','Ask about visiting hours')}</a>
      <a class="button outlined" href="https://www.google.com/maps/search/?api=1&amp;query=Kavakdere+Cd.+No+35+Tepecik+Seferihisar+Izmir" target="_blank" rel="noopener">${icon('map')} ${t('Haritada aç','Open map')}</a>
    </div>`;
}

function needsView() {
  return `<h2 id="dialog-title">${t('Ortak ihtiyaçlar','Shared needs')}</h2>
    <p>${t('Tek bir hayvan seçmeden de düzenli destek olabilirsiniz. Gönüllülerimiz güncel ihtiyacı ve teslim yöntemini sizinle teyit eder.', 'You can help regularly without choosing a specific pet. Our volunteers will confirm current needs and delivery arrangements with you.')}</p>
    <div class="need">
      <h3>${icon('soup')} ${t('Mama desteği','Pet food')}</h3>
      <p>${t('Kediler ve köpekler için kuru veya yaş mama desteği sunabilirsiniz.', 'Help provide dry or wet food for cats and dogs.')}</p>
      <a class="button primary" href="#/food">${t('Mama desteği planla','Plan food support')}</a>
    </div>
    <div class="need">
      <h3>${icon('pill')} ${t('İlaç desteği','Veterinary medicine')}</h3>
      <p>${t('Veteriner hekimin belirlediği ilaç ihtiyaçlarına dernek aracılığıyla katkı sunun.', 'Work with the association to support medicine costs confirmed by a veterinarian.')}</p>
      <a class="button outlined" href="#/medicine">${t('İlaç desteği planla','Plan medicine support')}</a>
    </div>`;
}

function privacyView() {
  return `<h2 id="dialog-title">${t('Gizlilik ve fotoğraf kaynakları','Privacy and photo credits')}</h2>
    <p>${t('Dil tercihiniz bu tarayıcıda saklanır. Form bilgileri yalnızca sayfa açıkken bellekte tutulur. Formu kapattığınızda silinir. E-posta uygulamanızı açmayı seçerseniz taslak bu uygulamaya aktarılır. Mesajınızı gönderdiğinizde alıcı SEHAYDER’dir.', 'Your preferred language is saved on this browser. Form data stays in memory until you close the form. If you choose to open your email app, your draft is passed to it. When you send your message, it goes to SEHAYDER.')}</p>
    <a class="text-link" href="mailto:${email}">${email}</a>
    <h3>${t('Fotoğraflar','Photography')}</h3>
    <p>${t('Fotoğraflar proje için paylaşılmıştır. İki örnek kedi ilanında Unsplash fotoğrafları kullanılmıştır.', 'Photos were supplied for this project. Two sample cat profiles use images from Unsplash.')}</p>
    <p><a class="text-link" href="https://unsplash.com/photos/LFCeo1tEn8Q" target="_blank" rel="noopener">Stefan Szankowski</a> ·
    <a class="text-link" href="https://unsplash.com/photos/NkMaVfSHSho" target="_blank" rel="noopener">Omar Sabra</a></p>`;
}

const formTypes = ['adopt','care','food','medicine'];
const draft = {key: '', fields: {}, errors: {}, review: false};
let previousFocus;
let toastTimeout;

function switchMenu(open) {
  $('.menu-toggle').setAttribute('aria-expanded', String(open));
  $('.menu-toggle use').setAttribute('href',open ? '#i-x' : '#i-menu');
  $('.navigation').classList.toggle('open',open);
}

function announce(message) {
  clearTimeout(toastTimeout);
  $('#toast').textContent = message;
  toastTimeout = setTimeout(() => { $('#toast').textContent = ''; }, 3000);
}

async function copy(value) {
  try {
    await navigator.clipboard.writeText(value);
    announce(t('Kopyalandı','Copied'));
  } catch {
    window.prompt(t('Kopyalamak için metni seçin','Select the text to copy'), value);
  }
}

function renderRoute() {
  const [,route,id] = location.hash.split('/');
  const pet = profiles.get(id);
  const form = formTypes.includes(route);
  const baseTitle = isCatalog ? t('Tüm ilanlar','All pets') : t('Seferihisar’da yuva arayanlar','Pets in Seferihisar');
  document.title = `SEHAYDER · ${baseTitle}`;
  const newKey = form ? location.hash : '';
  if (draft.key !== newKey) Object.assign(draft,{key:newKey, fields:{}, errors:{}, review:false});
  $('#toast').textContent = '';

  let content;
  let layout = 'info';
  if (route === 'pet' && pet) {
    layout = pet.adopted ? 'info' : 'detail';
    content = petView(pet);
  } else if (route === 'photo' && pet) {
    layout = 'zoom';
    content = `<h2 class="visually-hidden" id="dialog-title">${safe(pet.name)}</h2><img src="${photo(pet)}" alt="${safe(pet.alt[locale])}">`;
  } else if (route === 'sponsor') content = sponsorView();
  else if (route === 'visit') content = visitView(pet?.canVisit ? pet : null);
  else if (route === 'needs') content = needsView();
  else if (route === 'privacy') content = privacyView();
  else if (form && (['food','medicine'].includes(route) ||
    (pet && !pet.adopted && (route === 'adopt' || pet.needsSponsor)))) {
    content = applicationView(route, pet);
  } else if (location.hash.startsWith('#/')) {
    content = `<h2 id="dialog-title">${t('Bu ilan artık yayında değil.','This listing is no longer available.')}</h2>
      <a class="button primary" href="${urlForPage(true)}">${t('Tüm ilanlar','View all pets')}</a>`;
  } else {
    if (overlay.open) overlay.close();
    screenBody.replaceChildren();
    if (previousFocus) {
      (previousFocus.isConnected ? previousFocus : $('#tab-'+species)).focus({preventScroll:true});
      previousFocus = null;
    }
    return;
  }
  const fresh = !overlay.open;
  if (fresh) previousFocus = document.activeElement;
  const keepFocus = overlay.open && overlay.contains(document.activeElement) && !screenBody.contains(document.activeElement);
  overlay.dataset.layout = layout;
  $('#back').hidden = !history.state?.sehayderDepth;
  screenBody.innerHTML = content;
  if (form) setupApplication(route,pet);
  document.title = $('#dialog-title').textContent + ' · SEHAYDER';
  if (fresh) overlay.showModal();
  if (!keepFocus) $('#close').focus({preventScroll:true});
  overlay.scrollTop = 0;
}

function closeDialog() {
  if (history.state?.sehayderDepth) history.go(-history.state.sehayderDepth);
  else {
    history.replaceState(null,'',location.href.split('#')[0]);
    renderRoute();
  }
}

$('#back').addEventListener('click', () => history.back());
$('#close').addEventListener('click',closeDialog);
overlay.addEventListener('cancel', e => { e.preventDefault(); closeDialog(); });
overlay.addEventListener('click', e => { if (e.target === overlay) closeDialog(); });
$('.menu-toggle').addEventListener('click', () => switchMenu(!$('.navigation').classList.contains('open')));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && $('.navigation').classList.contains('open')) {
    switchMenu(false);
    $('.menu-toggle').focus();
  }
});
document.addEventListener('click', e => {
  const lang = e.target.closest('[data-lang]');
  const tab = e.target.closest('[data-species]');
  if (!e.target.closest('.menu-toggle')) switchMenu(false);
  if (lang) setLanguage(lang.dataset.lang);
  if (tab) selectSpecies(tab.dataset.species);
  if (e.target.closest('.reset')) {
    filters.reset();
    renderListings();
    syncURL();
    if (!e.target.isConnected) filters.elements.sex.focus();
  }
  if (e.target.closest('#share')) copy(location.href);
  const trigger = e.target.closest('a[href^="#/"]');
  if (trigger && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) {
    e.preventDefault();
    const depth = history.state?.sehayderDepth || 0;
    history.pushState({ sehayderDepth: depth + 1 }, '', trigger.hash);
    renderRoute();
  }
});
window.addEventListener('popstate', () => {
  syncURL();
  renderRoute();
});
window.addEventListener('pageshow', e => {
  if (!e.persisted) return;
  try {
    const preferred = localStorage.getItem('sehayder.lang');
    if (preferred === 'en' || preferred === 'tr') setLanguage(preferred);
  } catch {}
  renderListings();
});
translatePage();

