(() => {
  const language = new URLSearchParams(location.search).get('lang');
  document.documentElement.lang = language === 'ko' ? 'ko' : 'en';
})();
