// Runs before first paint so the simulated desktop never flashes in the real widget
if (window.location.protocol === 'file:' || window.location.search.includes('widget')) {
  document.documentElement.classList.add('native-widget-mode');
  document.addEventListener('DOMContentLoaded', () => document.body.classList.add('native-widget-mode'));
}
