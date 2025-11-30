// Network Diagnostics & Cloud Metrics
class NetworkDiagnostics {
    constructor() {
        this.metrics = {
            latency: 0,              // ms
            jitter: 0,               // ms
            packetLoss: 0,           // %
            bandwidth: 0,            // Mbps
            apiResponseTime: 0,      // ms
            connectionQuality: 100,  // 0-100 score
            uploadSpeed: 0,          // Mbps
            downloadSpeed: 0         // Mbps
        };

        this.history = {
            latency: [],
            bandwidth: [],
            packetLoss: []
        };

        this.maxHistoryLength = 60; // Keep 60 seconds

        this.apiCallLog = [];
        this.maxLogEntries = 100;

        this.isOnline = true;

        this.startMonitoring();
    }

    startMonitoring() {
        // Monitor latency every 2 seconds
        setInterval(() => {
            this.measureLatency();
        }, 2000);

        // Monitor bandwidth every 5 seconds
        setInterval(() => {
            this.simulateBandwidth();
        }, 5000);

        // Update display every second
        setInterval(() => {
            this.updateDisplay();
        }, 1000);

        // Simulate occasional network issues
        setInterval(() => {
            this.simulateNetworkVariability();
        }, 10000);
    }

    async measureLatency() {
        try {
            const start = performance.now();

            // Ping a fast CDN endpoint
            const response = await fetch('https://www.google.com/favicon.ico', {
                method: 'HEAD',
                cache: 'no-cache'
            });

            const end = performance.now();
            const latency = end - start;

            this.metrics.latency = Math.round(latency);
            this.history.latency.push(latency);

            // Calculate jitter (variance in latency)
            if (this.history.latency.length >= 2) {
                const recent = this.history.latency.slice(-10);
                const avg = recent.reduce((a, b) => a + b) / recent.length;
                const variance = recent.reduce((sum, val) => sum + Math.abs(val - avg), 0) / recent.length;
                this.metrics.jitter = Math.round(variance);
            }

            this.isOnline = true;

        } catch (error) {
            this.metrics.latency = 9999;
            this.metrics.connectionQuality = 0;
            this.isOnline = false;
        }

        // Trim history
        if (this.history.latency.length > this.maxHistoryLength) {
            this.history.latency.shift();
        }

        this.calculateConnectionQuality();
    }

    simulateBandwidth() {
        // Simulate bandwidth based on connection quality
        const baseDownload = 100; // Mbps
        const baseUpload = 50;    // Mbps

        const quality = this.metrics.connectionQuality / 100;

        this.metrics.downloadSpeed = baseDownload * quality * (0.8 + Math.random() * 0.4);
        this.metrics.uploadSpeed = baseUpload * quality * (0.8 + Math.random() * 0.4);
        this.metrics.bandwidth = this.metrics.downloadSpeed;

        this.history.bandwidth.push(this.metrics.bandwidth);
        if (this.history.bandwidth.length > this.maxHistoryLength) {
            this.history.bandwidth.shift();
        }
    }

    simulateNetworkVariability() {
        // Randomly introduce network issues
        const rand = Math.random();

        if (rand < 0.1) {
            // 10% chance of packet loss spike
            this.metrics.packetLoss = 5 + Math.random() * 10;
            this.metrics.connectionQuality -= 20;
        } else if (rand < 0.2) {
            // 10% chance of latency spike
            this.metrics.latency += 100 + Math.random() * 200;
            this.metrics.connectionQuality -= 15;
        } else {
            // Normal operation - recover connection quality
            this.metrics.packetLoss = Math.max(0, this.metrics.packetLoss * 0.5);
            this.metrics.connectionQuality = Math.min(100, this.metrics.connectionQuality + 5);
        }

        this.history.packetLoss.push(this.metrics.packetLoss);
        if (this.history.packetLoss.length > this.maxHistoryLength) {
            this.history.packetLoss.shift();
        }
    }

    calculateConnectionQuality() {
        let quality = 100;

        // Penalize high latency
        if (this.metrics.latency > 200) quality -= 30;
        else if (this.metrics.latency > 100) quality -= 15;
        else if (this.metrics.latency > 50) quality -= 5;

        // Penalize jitter
        if (this.metrics.jitter > 50) quality -= 20;
        else if (this.metrics.jitter > 20) quality -= 10;

        // Penalize packet loss
        quality -= this.metrics.packetLoss * 2;

        this.metrics.connectionQuality = Math.max(0, Math.min(100, quality));
    }

    trackAPICall(endpoint, duration, status) {
        const logEntry = {
            endpoint,
            duration,
            status,
            timestamp: Date.now()
        };

        this.apiCallLog.unshift(logEntry);
        if (this.apiCallLog.length > this.maxLogEntries) {
            this.apiCallLog.pop();
        }

        // Update average API response time
        const recentCalls = this.apiCallLog.slice(0, 10);
        this.metrics.apiResponseTime = Math.round(
            recentCalls.reduce((sum, call) => sum + call.duration, 0) / recentCalls.length
        );
    }

    simulateAPICall(endpoint) {
        const start = performance.now();

        return new Promise((resolve) => {
            // Simulate API delay based on connection quality
            const baseDelay = 50;
            const qualityFactor = (100 - this.metrics.connectionQuality) / 100;
            const delay = baseDelay * (1 + qualityFactor * 5);

            setTimeout(() => {
                const duration = performance.now() - start;
                const status = this.metrics.connectionQuality > 20 ? 200 : 503;

                this.trackAPICall(endpoint, duration, status);
                resolve({ status, duration });
            }, delay);
        });
    }

    updateDisplay() {
        document.getElementById('netLatency').textContent = `${this.metrics.latency} ms`;
        document.getElementById('netJitter').textContent = `${this.metrics.jitter} ms`;
        document.getElementById('netPacketLoss').textContent = `${this.metrics.packetLoss.toFixed(1)}%`;
        document.getElementById('netBandwidth').textContent = `${this.metrics.bandwidth.toFixed(1)} Mbps`;
        document.getElementById('netDownload').textContent = `${this.metrics.downloadSpeed.toFixed(1)} Mbps`;
        document.getElementById('netUpload').textContent = `${this.metrics.uploadSpeed.toFixed(1)} Mbps`;
        document.getElementById('netQuality').textContent = `${Math.round(this.metrics.connectionQuality)}%`;
        document.getElementById('netAPIResponse').textContent = `${this.metrics.apiResponseTime} ms`;

        // Update quality indicator color
        const qualityEl = document.getElementById('netQuality');
        if (this.metrics.connectionQuality >= 80) {
            qualityEl.style.color = 'var(--color-accent-success)';
        } else if (this.metrics.connectionQuality >= 50) {
            qualityEl.style.color = 'var(--color-accent-warning)';
        } else {
            qualityEl.style.color = 'var(--color-accent-danger)';
        }

        // Update status
        const statusEl = document.getElementById('netStatus');
        if (statusEl) {
            statusEl.textContent = this.isOnline ? 'Online' : 'Offline';
            statusEl.style.color = this.isOnline ? 'var(--color-accent-success)' : 'var(--color-accent-danger)';
        }
    }

    getMetrics() {
        return {
            ...this.metrics,
            history: { ...this.history },
            timestamp: Date.now()
        };
    }

    exportData() {
        const data = {
            currentMetrics: this.metrics,
            history: this.history,
            apiCallLog: this.apiCallLog,
            timestamp: new Date().toISOString()
        };

        const dataStr = JSON.stringify(data, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);

        const link = document.createElement('a');
        link.href = url;
        link.download = `network-diagnostics-${Date.now()}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }
}
