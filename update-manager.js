// Remote Update Manager
class UpdateManager {
    constructor() {
        this.currentVersion = '2.4.1';
        this.updateHistory = [
            { version: '2.4.1', date: '2025-11-28 14:32', status: 'current' },
            { version: '2.4.0', date: '2025-11-20 09:15', status: 'completed' }
        ];

        this.setupControls();
    }

    setupControls() {
        const uploadBtn = document.getElementById('uploadUpdate');
        const fileInput = document.getElementById('updateFile');

        uploadBtn.addEventListener('click', () => {
            const file = fileInput.files[0];
            if (!file) {
                alert('Please select a firmware file first!');
                return;
            }

            this.uploadFirmware(file);
        });
    }

    uploadFirmware(file) {
        const uploadBtn = document.getElementById('uploadUpdate');
        uploadBtn.disabled = true;
        uploadBtn.innerHTML = '<span class="loading"></span> Uploading...';

        // Simulate upload progress
        let progress = 0;
        const interval = setInterval(() => {
            progress += Math.random() * 20;

            if (progress >= 100) {
                clearInterval(interval);
                this.installUpdate(file.name);
            }
        }, 300);
    }

    installUpdate(filename) {
        const uploadBtn = document.getElementById('uploadUpdate');
        uploadBtn.innerHTML = '<span class="loading"></span> Installing...';

        // Simulate installation
        setTimeout(() => {
            // Extract version from filename (e.g., "firmware-v2.5.0.bin")
            const versionMatch = filename.match(/v?(\d+\.\d+\.\d+)/);
            const newVersion = versionMatch ? versionMatch[1] : this.incrementVersion();

            this.applyUpdate(newVersion);

            uploadBtn.disabled = false;
            uploadBtn.innerHTML = '📤 Upload Update';

            // Clear file input
            document.getElementById('updateFile').value = '';

            alert(`✓ Firmware updated successfully to v${newVersion}!\n\nThe robot will restart to apply changes.`);
        }, 2000);
    }

    applyUpdate(newVersion) {
        // Update to new version
        this.currentVersion = newVersion;

        // Add to history
        const now = new Date();
        const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

        // Mark previous current version as completed
        this.updateHistory.forEach(item => {
            if (item.status === 'current') {
                item.status = 'completed';
            }
        });

        this.updateHistory.unshift({
            version: newVersion,
            date: dateStr,
            status: 'current'
        });

        // Update display
        document.getElementById('firmwareVersion').textContent = `v${this.currentVersion}`;
        this.renderUpdateHistory();
    }

    incrementVersion() {
        const parts = this.currentVersion.split('.').map(Number);
        parts[2]++; // Increment patch version
        return parts.join('.');
    }

    renderUpdateHistory() {
        const historyList = document.getElementById('updateHistoryList');
        historyList.innerHTML = '';

        this.updateHistory.forEach(update => {
            const item = document.createElement('div');
            item.className = 'update-item';

            const versionText = update.status === 'current' ? `v${update.version} - Current` : `v${update.version}`;

            item.innerHTML = `
        <div style="font-size: 0.875rem; font-weight: 600;">${versionText}</div>
        <div style="font-size: 0.75rem; color: var(--color-text-muted);">${update.date}</div>
      `;

            historyList.appendChild(item);
        });
    }

    checkForUpdates() {
        // Simulate checking for updates
        console.log('Checking for updates...');

        // In a real implementation, this would query a server
        return {
            available: false,
            latestVersion: this.currentVersion,
            message: 'You are running the latest firmware version.'
        };
    }

    rollbackUpdate() {
        if (this.updateHistory.length < 2) {
            alert('No previous version available for rollback.');
            return;
        }

        const previousVersion = this.updateHistory[1];

        if (confirm(`Rollback to v${previousVersion.version}?\n\nThis will revert all changes from the current version.`)) {
            this.applyUpdate(previousVersion.version);
            alert(`✓ Rolled back to v${previousVersion.version}`);
        }
    }
}
