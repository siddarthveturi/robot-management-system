// Health Monitoring System
class HealthMonitor {
    constructor(simulator) {
        this.simulator = simulator;
        this.battery = 100;
        this.temperature = 45;
        this.voltage = 12.4;
        this.cycleCounter = 0;
        this.uptime = 0;
        this.motorStatus = 'operational';

        this.startTime = Date.now();
        this.batteryDrainRate = 0.5; // % per minute when active

        this.startMonitoring();
    }

    startMonitoring() {
        // Update health metrics every second
        setInterval(() => {
            this.updateMetrics();
            this.updateDisplay();
        }, 1000);
    }

    updateMetrics() {
        // Update uptime
        this.uptime = Math.floor((Date.now() - this.startTime) / 1000);

        // Battery drain based on robot activity
        const state = this.simulator.getState();
        const speed = Math.abs(state.velocity.linear);

        if (speed > 0.1) {
            // Drain battery when moving
            const drainRate = this.batteryDrainRate / 60; // per second
            this.battery = Math.max(0, this.battery - drainRate);
            this.cycleCounter++;

            // Temperature increases with activity
            this.temperature = Math.min(85, 45 + (speed / 2) * 20 + Math.random() * 2);
        } else {
            // Cool down when idle
            this.temperature = Math.max(45, this.temperature - 0.5);
        }

        // Voltage correlates with battery
        this.voltage = 11.0 + (this.battery / 100) * 1.6;

        // Motor status
        if (this.battery < 10) {
            this.motorStatus = 'low_power';
        } else if (this.temperature > 75) {
            this.motorStatus = 'overheating';
        } else {
            this.motorStatus = 'operational';
        }
    }

    updateDisplay() {
        // Battery
        document.getElementById('batteryLevel').textContent = `${this.battery.toFixed(1)}%`;
        const batteryProgress = document.getElementById('batteryProgress');
        batteryProgress.style.width = `${this.battery}%`;

        // Battery color coding
        batteryProgress.className = 'progress-fill';
        if (this.battery < 20) {
            batteryProgress.classList.add('danger');
        } else if (this.battery < 50) {
            batteryProgress.classList.add('warning');
        }

        // Temperature
        document.getElementById('temperature').textContent = `${this.temperature.toFixed(1)}°C`;

        // Voltage
        document.getElementById('voltage').textContent = `${this.voltage.toFixed(2)}V`;

        // Cycle counter
        document.getElementById('cycleCounter').textContent = this.cycleCounter.toLocaleString();

        // Uptime
        const hours = Math.floor(this.uptime / 3600);
        const minutes = Math.floor((this.uptime % 3600) / 60);
        const seconds = this.uptime % 60;
        document.getElementById('uptime').textContent =
            `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

        // Motor status
        const motorStatusEl = document.getElementById('motorStatus');
        switch (this.motorStatus) {
            case 'operational':
                motorStatusEl.textContent = '✓ Operational';
                motorStatusEl.style.color = 'var(--color-accent-success)';
                break;
            case 'low_power':
                motorStatusEl.textContent = '⚠ Low Power';
                motorStatusEl.style.color = 'var(--color-accent-warning)';
                break;
            case 'overheating':
                motorStatusEl.textContent = '🔥 Overheating';
                motorStatusEl.style.color = 'var(--color-accent-danger)';
                break;
        }
    }

    rechargeBattery() {
        // Simulate battery recharge
        const interval = setInterval(() => {
            this.battery = Math.min(100, this.battery + 1);
            if (this.battery >= 100) {
                clearInterval(interval);
            }
        }, 100);
    }

    getHealthStatus() {
        return {
            battery: this.battery,
            temperature: this.temperature,
            voltage: this.voltage,
            cycleCounter: this.cycleCounter,
            uptime: this.uptime,
            motorStatus: this.motorStatus
        };
    }
}
