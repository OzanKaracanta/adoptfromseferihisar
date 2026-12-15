'use strict';

// The browser prepares a draft. No contact information is sent to the site.
function applicationSpec(kind, pet) {
  const name = pet?.name || '';
  const textField = (key,label,props = {}) => ({key,label,...props});
  const frequency = textField('frequency', t('Destek sıklığı','How often'), {
    options: { week:t('Her hafta','Weekly'), month:t('Her ay','Monthly'), three:t('Üç ayda bir','Every three months') }
  });
  const start = textField('start', t('Başlangıç tarihi','Start date'), {type:'date'});
  const specs = {
    adopt: {
      title: t('Sahiplenme başvurusu','Adoption enquiry'),
      intro: t(`${name} için kalıcı bir yuva sunmak istiyorsunuz. Gönüllülerimiz tanışma sürecini sizinle planlar.`,
        `You would like to offer ${name} a permanent home. Our volunteers will help you plan an introduction.`),
      fields: [
        textField('town', t('Yaşadığınız ilçe','Your town or district')),
        textField('pets', t('Evinizde başka hayvan var mı?','Do you have other pets?'),{options:{
          no:t('Yok','No'),yes:t('Var','Yes')
        }}),
        textField('routine', t('Günlük bakım düzeniniz nasıl olacak?','How would you care for your pet each day?'),{type:'textarea'})
      ]
    },
    care: {
      title: t('Koruyucu aile başvurusu','Sponsorship enquiry'),
      intro: t(`${name} bulunduğu yerde kalır. Bakımını düzenli üstlenmek için hangi ihtiyacı karşılayabileceğinizi belirtin.`,
        `${name} will stay where they are. Tell us which needs you can cover on a regular basis.`),
      fields: [textField('need',t('Üstlenebileceğiniz ihtiyaç','What you can provide'), {placeholder:pet?.need?.[locale]}),frequency,start]
    },
    food: {
      title: t('Düzenli mama desteği','Regular food support'),
      intro: t('Gönüllülerimiz hangi mamaya ihtiyaç olduğunu ve teslim noktasını sizinle teyit eder.',
        'Our volunteers will confirm which food is needed and where to deliver it.'),
      fields: [textField('food',t('Mama türü','Food type'),{options:{
        dog:t('Köpek maması','Dog food'),cat:t('Kedi maması','Cat food'),both:t('İkisi de','Both')
      }}),textField('amount',t('Miktar','Amount'),{placeholder:t('Örn. 5 kg','e.g. 5 kg')}),frequency,start]
    },
    medicine: {
      title: t('Düzenli ilaç desteği','Regular medicine support'),
      intro: t('Derneğimiz veteriner hekimin doğruladığı ihtiyaçlar ve destek yöntemi için sizinle iletişime geçer.',
        'Our team will contact you about needs confirmed by a vet and the ways you can support them.'),
      fields: [frequency,start]
    }
  };
  const spec = specs[kind];
  spec.fields = [
    textField('name',t('Adınız ve soyadınız','Full name'),{autocomplete:'name'}),
    textField('contact',t('Telefon veya e-posta','Phone or email')),
    ...spec.fields
  ];
  return spec;
}

function fieldMarkup(field) {
  const {key,options,type = 'text',label,placeholder,autocomplete} = field;
  const problem = draft.errors[key];
  const error = problem === 'required' ? t('Bu alanı doldurun.','Please complete this field.') :
    t('Geçerli bir e-posta veya telefon girin.','Enter a valid email address or phone number.');
  const props = `id="field-${key}" name="${key}" required ${problem ? `aria-invalid="true" aria-describedby="error-${key}"` : ''}`;
  let control;
  if (options) {
    control = `<select ${props}>
      <option value="">${t('Seçin','Choose')}</option>
      ${Object.entries(options).map(([value, label]) => `<option value="${value}">${label}</option>`).join('')}
    </select>`;
  } else if (type === 'textarea') {
    control = `<textarea ${props} rows="3" maxlength="350"></textarea>`;
  } else {
    control = `<input ${props} type="${type}" maxlength="90" autocomplete="${autocomplete || 'off'}" placeholder="${safe(placeholder || '')}">`;
  }
  return `<label class="field ${type === 'textarea' ? 'wide' : ''}" for="field-${key}">
    <span>${label}</span>${control}
    ${problem ? `<small role="alert" id="error-${key}">${error}</small>` : ''}
  </label>`;
}

function applicationView(kind,pet) {
  const spec = applicationSpec(kind,pet);
  const subject = [spec.title,pet?.name].filter(Boolean).join(' · ');
  const preview = pet?.sample
    ? t('Bu bir örnek ilandır. Göndermeden önce güncel durumu dernekle teyit edin.', 'This is a sample profile. Confirm availability with the association before sending.')
    : '';
  if (draft.review) {
    const lines = spec.fields.map(field => {
      const value = draft.fields[field.key];
      const rendered = field.options ? field.options[value] :
        field.type === 'date' ? new Date(value+'T12:00:00').toLocaleDateString(locale === 'en' ? 'en-GB' : 'tr-TR') : value;
      return `${field.label} — ${rendered}`;
    });
    const body = [t('Merhaba SEHAYDER,','Hello SEHAYDER,'),'',subject,
      ...(pet?.sample ? [t('Örnek ilan için bilgi almak istiyorum.', 'I would like to enquire about a sample profile.')] : []),
      '',...lines].join('\n');
    return `<h2 id="dialog-title">${t('E-posta taslağınız','Your email draft')}</h2>
      <p>${t('Henüz gönderilmedi. E-posta uygulamanızda son kontrolü yapıp gönderin veya metni kopyalayıp aşağıdaki adrese iletin.',
        'Nothing has been sent. Review and send the draft from your email app, or copy it and email it to the address below.')}</p>
      <strong>${email}</strong>
      <pre id="draft-copy">${safe(body)}</pre>
      <div class="actions">
        <a class="button primary" href="mailto:${email}?subject=${encodeURIComponent(subject)}&amp;body=${encodeURIComponent(body)}">${icon('mail')} ${t('E-postayı aç','Open email app')}</a>
        <button type="button" class="button outlined" id="copy-draft">${icon('copy')} ${t('Metni kopyala','Copy text')}</button>
        <button type="button" class="text-link" id="edit">${t('Düzenle','Edit')}</button>
      </div>`;
  }
  return `<h2 id="dialog-title">${safe(subject)}</h2>
    <p>${safe(spec.intro)}</p>
    ${preview ? `<p class="sample-label">${preview}</p>` : ''}
    <form id="application" novalidate>
      <div class="fields">${spec.fields.map(fieldMarkup).join('')}</div>
      <p class="fine">${t('Bu bilgiler sitede kaydedilmez. Sonraki adımda, derneğe gönderebileceğiniz e-postayı gözden geçireceksiniz.',
        'The site does not save these details. Next, you can review the email before sending it to the association.')}</p>
      <button class="button primary" type="submit">${icon('mail')} ${t('E-posta taslağı hazırla','Prepare email draft')}</button>
    </form>`;
}

function setupApplication(kind,pet) {
  if (draft.review) {
    $('#copy-draft').onclick = () => copy($('#draft-copy').textContent);
    $('#edit').onclick = () => {
      draft.review = false;
      renderRoute();
      $('#field-name').focus();
    };
    return;
  }
  const form = $('#application');
  for (const [name,value] of Object.entries(draft.fields)) form.elements[name].value = value;
  const save = () => { draft.fields = Object.fromEntries(new FormData(form)); };
  form.addEventListener('input', save);
  form.addEventListener('change', save);
  form.addEventListener('submit', e => {
    e.preventDefault();
    save();
    draft.errors = {};
    for (const [name,value] of Object.entries(draft.fields)) {
      const cleaned = value.trim();
      if (!cleaned) draft.errors[name] = 'required';
      else if (name === 'contact' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned) &&
          !/^\+?\d{7,15}$/.test(cleaned.replace(/[ ()-]/g,''))) draft.errors[name] = 'contact';
    }
    draft.review = !Object.keys(draft.errors).length;
    renderRoute();
    if (!draft.review) $('#application [aria-invalid=true]').focus();
  });
}
