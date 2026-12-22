const $ = (id) => document.getElementById(id);

window.aboutApi.onInfo((info) => {
  const s = info.strings;
  document.title = info.name;
  $('name').textContent = info.name;
  $('version').textContent = `v${info.version}`;
  if (info.icon) { $('icon').src = info.icon; $('icon').hidden = false; }

  $('tagline').textContent = s.tagline;
  $('disclaimer').textContent = s.disclaimer;
  $('license').textContent = s.license;
  $('licenseLink').href = info.licenseUrl;
  $('copyright').textContent = info.copyright;
  $('source').textContent = s.source;
  $('source').href = info.homepage;
  $('creditsTitle').textContent = s.credits;
  $('iconCredit').textContent = s.iconCredit;
  $('builtWith').textContent = s.builtWith;
  $('licenses').textContent = s.licenses;
});

$('licenses').addEventListener('click', () => window.aboutApi.openLicenses());
window.addEventListener('keydown', (e) => { if (e.key === 'Escape') window.close(); });
