const languageButtons = document.querySelectorAll('[data-set-language]');
const filters = document.querySelector('.filter-bar');
const statusLine = document.querySelector('#filter-status');

function updateCount() {
  const count = document.querySelectorAll('.record:not([hidden])').length;
  statusLine.textContent = document.documentElement.lang === 'ko'
    ? '표시 중인 논문 ' + count + '편'
    : count + ' publications shown';
}

function displayLanguage(language) {
  document.documentElement.lang = language;
  for (const button of languageButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.setLanguage === language));
  }
  for (const image of document.querySelectorAll('img[data-alt-ko]')) {
    image.dataset.altEn ??= image.alt;
    image.alt = language === 'ko' ? image.dataset.altKo : image.dataset.altEn;
  }
  for (const link of document.querySelectorAll('a[href*=".html"]')) {
    const url = new URL(link.href);
    if (url.origin === location.origin && url.pathname.endsWith('.html')) {
      url.searchParams.set('lang', language);
      link.href = url.href;
    }
  }
  if (statusLine) updateCount();
}

displayLanguage(document.documentElement.lang);
for (const button of languageButtons) {
  button.addEventListener('click', () => {
    const language = button.dataset.setLanguage;
    displayLanguage(language);
    const url = new URL(location.href);
    url.searchParams.set('lang', language);
    try {
      history.replaceState(null, '', url);
    } catch { /* Some browsers restrict history changes on file URLs. */ }
  });
}

const viewer = document.querySelector('#image-viewer');
if (viewer && typeof viewer.showModal === 'function') {
  const image = viewer.querySelector('.viewer-image');
  const caption = viewer.querySelector('figcaption');
  document.addEventListener('click', event => {
    const link = event.target.closest('a[data-preview]');
    if (!link || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const title = link.closest('article')?.querySelector('h3');
    const label = link.querySelector('img')?.alt || title?.innerText || link.innerText;
    caption.textContent = label.trim();
    image.src = link.href;
    viewer.showModal();
  });
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener('close', () => image.removeAttribute('src'));
}

if (filters) {
  filters.hidden = false;
  filters.addEventListener('click', event => {
    const selected = event.target.closest('[data-filter]');
    if (!selected) return;
    for (const button of filters.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(button === selected));
    }
    for (const section of document.querySelectorAll('[data-year]')) {
      for (const record of section.querySelectorAll('.record')) {
        record.hidden = selected.dataset.filter !== 'all' && record.dataset.kind !== selected.dataset.filter;
      }
      section.hidden = !section.querySelector('.record:not([hidden])');
    }
    updateCount();
  });
}
