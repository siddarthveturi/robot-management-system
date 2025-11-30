// Advanced Analytics Dashboard
class AnalyticsDashboard {
    constructor(simulator, monitor) {
        this.simulator = simulator;
        this.monitor = monitor;

        // Data storage
        this.batteryHistory = [];
        this.temperatureHistory = [];
        this.speedHistory = [];
        this.efficiencyHistory = [];
        this.maxDataPoints = 60; // Keep last 60 seconds

        // Performance metrics
        this.totalEnergyConsumed = 0;
        this.avgSpeed = 0;
        this.maxSpeed = 0;
        this.distancePerCharge = 0;
        this.efficiencyScore = 100;

        // Predictive maintenance
        this.maintenanceAlerts = [];
        this.predictedBatteryLife = 0;

        this.charts = {};
        this.init();
    }

    init() {
        this.createCharts();
        this.startDataCollection();
        this.startPredictiveAnalysis();
    }

    createCharts() {
        // Battery & Temperature Trend Chart
        const trendCtx = document.getElementById('trendChart').getContext('2d');
        this.charts.trend = new Chart(trendCtx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [
                    {
                        label: 'Battery %',
                        data: [],
                        borderColor: '#00d9ff',
                        backgroundColor: 'rgba(0, 217, 255, 0.1)',
                        borderWidth: 2,
                        tension: 0.4,
                        fill: true,
                        yAxisID: 'y'
                    },
                    {
                        label: 'Temperature °C',
                        data: [],
                        borderColor: '#f59e0b',
                        backgroundColor: 'rgba(245, 158, 11, 0.1)',
                        borderWidth: 2,
                        tension: 0.4,
                        fill: true,
                        yAxisID: 'y1'
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: {
                    mode: 'index',
                    intersect: false
                },
                plugins: {
                    legend: {
                        labels: {
                            color: '#f8fafc',
                            font: { size: 12 }
                        }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(30, 35, 55, 0.9)',
                        titleColor: '#f8fafc',
                        bodyColor: '#94a3b8'
                    }
                },
                scales: {
                    x: {
                        display: true,
                        grid: { color: 'rgba(51, 65, 85, 0.3)' },
                        ticks: { color: '#94a3b8', maxTicksLimit: 6 }
                    },
                    y: {
                        type: 'linear',
                        display: true,
                        position: 'left',
                        min: 0,
                        max: 100,
                        grid: { color: 'rgba(51, 65, 85, 0.3)' },
                        ticks: { color: '#00d9ff' },
                        title: {
                            display: true,
                            text: 'Battery %',
                            color: '#00d9ff'
                        }
                    },
                    y1: {
                        type: 'linear',
                        display: true,
                        position: 'right',
                        min: 0,
                        max: 100,
                        grid: { drawOnChartArea: false },
                        ticks: { color: '#f59e0b' },
                        title: {
                            display: true,
                            text: 'Temperature °C',
                            color: '#f59e0b'
                        }
                    }
                }
            }
        });

        // Speed Chart
        const speedCtx = document.getElementById('speedChart').getContext('2d');
        this.charts.speed = new Chart(speedCtx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label: 'Speed (m/s)',
                    data: [],
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.2)',
                    borderWidth: 2,
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        labels: {
                            color: '#f8fafc',
                            font: { size: 12 }
                        }
                    }
                },
                scales: {
                    x: {
                        display: true,
                        grid: { color: 'rgba(51, 65, 85, 0.3)' },
                        ticks: { color: '#94a3b8', maxTicksLimit: 6 }
                    },
                    y: {
                        min: 0,
                        max: 3,
                        grid: { color: 'rgba(51, 65, 85, 0.3)' },
                        ticks: { color: '#10b981' }
                    }
                }
            }
        });

        // Efficiency Score (Doughnut)
        const efficiencyCtx = document.getElementById('efficiencyChart').getContext('2d');
        this.charts.efficiency = new Chart(efficiencyCtx, {
            type: 'doughnut',
            data: {
                labels: ['Efficiency', 'Loss'],
                datasets: [{
                    data: [100, 0],
                    backgroundColor: ['#10b981', 'rgba(51, 65, 85, 0.5)'],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '75%',
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: (context) => `${context.label}: ${context.parsed}%`
                        }
                    }
                }
            }
        });
    }

    startDataCollection() {
        setInterval(() => {
            this.collectData();
            this.updateCharts();
            this.calculateMetrics();
        }, 1000); // Update every second
    }

    collectData() {
        const health = this.monitor.getHealthStatus();
        const state = this.simulator.getState();
        const speed = Math.abs(state.velocity.linear);

        const timestamp = new Date().toLocaleTimeString();

        // Add data points
        this.batteryHistory.push(health.battery);
        this.temperatureHistory.push(health.temperature);
        this.speedHistory.push(speed);

        // Trim old data
        if (this.batteryHistory.length > this.maxDataPoints) {
            this.batteryHistory.shift();
            this.temperatureHistory.shift();
            this.speedHistory.shift();
        }

        // Update max speed
        if (speed > this.maxSpeed) {
            this.maxSpeed = speed;
        }
    }

    updateCharts() {
        const timestamps = Array.from({ length: this.batteryHistory.length }, (_, i) => {
            if (i % 10 === 0 || i === this.batteryHistory.length - 1) {
                const seconds = this.batteryHistory.length - i;
                return `-${seconds}s`;
            }
            return '';
        });

        // Trend chart
        this.charts.trend.data.labels = timestamps;
        this.charts.trend.data.datasets[0].data = this.batteryHistory;
        this.charts.trend.data.datasets[1].data = this.temperatureHistory;
        this.charts.trend.update('none');

        // Speed chart
        this.charts.speed.data.labels = timestamps;
        this.charts.speed.data.datasets[0].data = this.speedHistory;
        this.charts.speed.update('none');

        // Efficiency chart
        this.charts.efficiency.data.datasets[0].data = [this.efficiencyScore, 100 - this.efficiencyScore];
        this.charts.efficiency.update('none');
    }

    calculateMetrics() {
        // Average speed
        if (this.speedHistory.length > 0) {
            this.avgSpeed = this.speedHistory.reduce((a, b) => a + b, 0) / this.speedHistory.length;
        }

        // Energy consumption
        const health = this.monitor.getHealthStatus();
        const prevBattery = this.batteryHistory[this.batteryHistory.length - 2] || 100;
        const batteryDrop = prevBattery - health.battery;
        if (batteryDrop > 0) {
            this.totalEnergyConsumed += batteryDrop;
        }

        // Efficiency score (based on energy-to-distance ratio)
        const state = this.simulator.getState();
        const distance = Math.sqrt(state.position.x ** 2 + state.position.z ** 2);

        if (this.totalEnergyConsumed > 0 && distance > 0) {
            this.efficiencyScore = Math.max(0, Math.min(100,
                100 - (this.totalEnergyConsumed / distance) * 10
            ));
        }

        // Update display
        this.updateMetricsDisplay();
    }

    updateMetricsDisplay() {
        document.getElementById('avgSpeed').textContent = `${this.avgSpeed.toFixed(2)} m/s`;
        document.getElementById('maxSpeed').textContent = `${this.maxSpeed.toFixed(2)} m/s`;
        document.getElementById('energyConsumed').textContent = `${this.totalEnergyConsumed.toFixed(1)}%`;
        document.getElementById('efficiencyScore').textContent = `${this.efficiencyScore.toFixed(0)}%`;

        // Efficiency score in center of doughnut chart
        const efficiencyText = document.getElementById('efficiencyText');
        if (efficiencyText) {
            efficiencyText.textContent = `${this.efficiencyScore.toFixed(0)}%`;
        }
    }

    startPredictiveAnalysis() {
        setInterval(() => {
            this.analyzePredictiveMaintenance();
        }, 5000); // Check every 5 seconds
    }

    analyzePredictiveMaintenance() {
        const health = this.monitor.getHealthStatus();
        this.maintenanceAlerts = [];

        // Battery low prediction
        if (health.battery < 20 && health.battery > 10) {
            this.maintenanceAlerts.push({
                type: 'warning',
                message: 'Battery approaching critical level',
                action: 'Return to charging station soon'
            });
        }

        // Temperature warning
        if (health.temperature > 70) {
            this.maintenanceAlerts.push({
                type: 'warning',
                message: 'High operating temperature detected',
                action: 'Reduce workload or cool down'
            });
        }

        // High cycle counter
        if (health.cycleCounter > 10000) {
            this.maintenanceAlerts.push({
                type: 'info',
                message: 'Motor maintenance recommended',
                action: 'Schedule maintenance check at 15,000 cycles'
            });
        }

        // Predict battery life
        if (this.batteryHistory.length > 20) {
            const recentBattery = this.batteryHistory.slice(-20);
            const avgDrain = (recentBattery[0] - recentBattery[recentBattery.length - 1]) / 20;

            if (avgDrain > 0) {
                this.predictedBatteryLife = (health.battery / avgDrain) / 60; // in minutes
                document.getElementById('predictedLife').textContent = `${this.predictedBatteryLife.toFixed(1)} min`;
            }
        }

        this.displayAlerts();
    }

    displayAlerts() {
        const alertContainer = document.getElementById('maintenanceAlerts');
        if (!alertContainer) return;

        alertContainer.innerHTML = '';

        if (this.maintenanceAlerts.length === 0) {
            alertContainer.innerHTML = '<div class="alert-item success">✓ All systems nominal</div>';
            return;
        }

        this.maintenanceAlerts.forEach(alert => {
            const alertDiv = document.createElement('div');
            alertDiv.className = `alert-item ${alert.type}`;
            alertDiv.innerHTML = `
        <div style="font-weight: 600; margin-bottom: 0.25rem;">${alert.message}</div>
        <div style="font-size: 0.75rem; color: var(--color-text-muted);">${alert.action}</div>
      `;
            alertContainer.appendChild(alertDiv);
        });
    }

    exportAnalyticsData() {
        const data = {
            timestamp: new Date().toISOString(),
            batteryHistory: this.batteryHistory,
            temperatureHistory: this.temperatureHistory,
            speedHistory: this.speedHistory,
            metrics: {
                avgSpeed: this.avgSpeed,
                maxSpeed: this.maxSpeed,
                totalEnergyConsumed: this.totalEnergyConsumed,
                efficiencyScore: this.efficiencyScore,
                predictedBatteryLife: this.predictedBatteryLife
            },
            maintenanceAlerts: this.maintenanceAlerts
        };

        const dataStr = JSON.stringify(data, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);

        const link = document.createElement('a');
        link.href = url;
        link.download = `analytics-${Date.now()}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }
}
