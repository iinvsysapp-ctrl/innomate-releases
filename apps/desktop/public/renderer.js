// Fetch IP address from main process and display it
window.electronAPI.fetchIp().then((ipAddresses) => {
    const ipElement = document.getElementById('ip');
    ipElement.textContent = `IP Address(es): ${ipAddresses.join(', ')}`;
  });
  