(() => {
  const welcome = document.getElementById('welcomeScreen');
  const campaigns = document.getElementById('campaignScreen');
  const enter = document.getElementById('welcomeEnter');
  if (!welcome || !campaigns || !enter) return;

  enter.addEventListener('click', () => {
    welcome.classList.add('hidden');
    campaigns.classList.remove('hidden');
  });
})();
