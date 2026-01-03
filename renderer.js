const { ipcRenderer } = require('electron');

const statusText = document.getElementById('status-text');
const subStatus = document.getElementById('sub-status');
const statusIcon = document.getElementById('status-icon');
const progressBar = document.getElementById('progress-bar');
const progressContainer = document.getElementById('progress-container');

ipcRenderer.on('status', (event, data) => {
    statusText.textContent = data.message;

    if (data.type === 'error') {
        statusIcon.className = 'error-icon';
        statusText.style.color = '#f44336';
        progressBar.style.backgroundColor = '#f44336';
        progressBar.style.width = '100%';
        subStatus.textContent = '';
    } else if (data.type === 'success') {
        statusIcon.className = 'success-icon';
        statusText.style.color = '#4caf50';
        progressBar.style.backgroundColor = '#4caf50';
        progressBar.style.width = '100%';
        subStatus.textContent = '';
    } else if (data.type === 'info') {
        statusIcon.className = 'spinner';
        statusText.style.color = '#cccccc';
        // Pulse effect or indeterminate could go here
    }
});

ipcRenderer.on('progress', (event, data) => {
    if (data.message) {
        subStatus.textContent = data.message;
    }
    if (data.percent) {
        progressBar.style.width = `${data.percent}%`;
    } else {
        // Indeterminate loading style handling if needed
        // For now just keep it moving or full
        progressBar.style.width = '100%'; // defaulting since dir upload doesn't give neat percent
    }
});
