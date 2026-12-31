(() => {
  if (!('serviceWorker' in navigator) || !window.isSecureContext) return;
  const registration = navigator.serviceWorker.register('/sw.js');
  registration.catch(()=>{});
  const control = document.getElementById('offline-access');
  if (!control) return;
  const status = document.getElementById('app-status');
  const refresh = document.getElementById('refresh-offline');
  async function command(action) {
    await registration;
    const worker = (await navigator.serviceWorker.ready).active;
    return new Promise((resolve,reject)=>{
      const channel = new MessageChannel();
      const timer = setTimeout(()=>{channel.port1.close();reject(Error('Timeout'));},12000);
      channel.port1.onmessage = e=>{clearTimeout(timer);channel.port1.close();e.data.ok?resolve(e.data.enabled):reject(Error('Failed'));};
      worker.postMessage({action},[channel.port2]);
    });
  }
  async function update(action) {
    control.disabled = refresh.disabled = true;
    try {
      control.checked = await command(action);
      status.textContent = control.checked ? 'Offline access enabled. A limited portfolio summary is stored on this device.' : 'Offline access disabled. No app snapshot is stored.';
      control.disabled = false;
      refresh.disabled = !control.checked;
    } catch (_) {
      status.textContent = 'Unable to verify offline settings. Reconnect or reload this page and try again.';
    }
  }
  control.addEventListener('change',()=>update(control.checked?'enable':'disable'));
  refresh.addEventListener('click',()=>update('enable'));
  update('status');
})();
