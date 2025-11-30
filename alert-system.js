// Advanced Alert System with 6 Alert Types (INCLUDING COLLISION ON IMPACT)
class AlertSystem {
    constructor(simulator, monitor, networkDiagnostics, faultInjection, lidarScanner) {
        this.simulator = simulator;
        this.monitor = monitor;
        this.networkDiagnostics = networkDiagnostics;
        this.faultInjection = faultInjection;
        this.lidarScanner = lidarScanner;

        // Active alerts
        this.activeAlerts = [];
        this.alertHistory = [];
        this.maxHistory = 100;

        // Alert types
        this.alertTypes = {
            CRITICAL: { level: 'critical', color: '#ef4444', icon: '🚨' },
            WARNING: { level: 'warning', color: '#f59e0b', icon: '⚠️' },
            INFO: { level: 'info', color: '#3b82f6', icon: 'ℹ️' },
            SUCCESS: { level: 'success', color: '#10b981', icon: '✓' },
            DANGER: { level: 'danger', color: '#dc2626', icon: '⛔' }
        };

        // Alert configurations
        this.alertConfigs = {
            // Alert 1: Battery Critical
            batteryLow: {
                id: 'battery_critical',
                name: 'Battery Critical',
                type: this.alertTypes.CRITICAL,
                enabled: true,
                threshold: 15,
                cooldown: 10000, // 10 seconds
                lastTriggered: 0,
                check: () => this.monitor.battery < this.alertConfigs.batteryLow.threshold,
                message: (data) => `Battery critically low: ${data.battery.toFixed(1)}%! Connect charger immediately.`,
                action: () => {
                    if (this.monitor.battery < 5) {
                        this.simulator.setTargetVelocity(0, 0);
                        console.warn('🚨 AUTO-STOP: Battery below 5%!');
                    }
                }
            },

            // Alert 2: Temperature Warning
            temperatureHigh: {
                id: 'temperature_warning',
                name: 'High Temperature',
                type: this.alertTypes.WARNING,
                enabled: true,
                threshold: 70,
                cooldown: 15000,
                lastTriggered: 0,
                check: () => this.monitor.temperature > this.alertConfigs.temperatureHigh.threshold,
                message: (data) => `CPU temperature high: ${data.temperature.toFixed(1)}°C. Reduce workload or cool down.`,
                action: () => {
                    if (this.monitor.temperature > 80) {
                        this.simulator.maxLinearSpeed = 1.5;
                        console.warn('⚠️ Speed reduced due to high temperature');
                    }
                }
            },

            // Alert 3: Network Quality Degraded
            networkPoor: {
                id: 'network_degraded',
                name: 'Poor Network Quality',
                type: this.alertTypes.WARNING,
                enabled: true,
                threshold: 40,
                cooldown: 20000,
                lastTriggered: 0,
                check: () => this.networkDiagnostics.metrics.connectionQuality < this.alertConfigs.networkPoor.threshold,
                message: (data) => `Network quality degraded: ${data.quality}%. High latency: ${data.latency}ms. Check connection.`,
                action: () => {
                    console.warn('⚠️ Network quality poor - operations may be unreliable');
                }
            },

            // Alert 4: Collision Imminent (Lidar Warning)
            collisionWarning: {
                id: 'collision_imminent',
                name: 'Collision Warning',
                type: this.alertTypes.DANGER,
                enabled: true,
                threshold: 0.5,
                cooldown: 3000,
                lastTriggered: 0,
                check: () => {
                    if (!this.lidarScanner) return false;
                    const validRanges = this.lidarScanner.ranges.filter(r => r < this.lidarScanner.maxRange);
                    const minDist = validRanges.length > 0 ? Math.min(...validRanges) : Infinity;
                    return minDist < this.alertConfigs.collisionWarning.threshold;
                },
                message: (data) => `⚠️ COLLISION IMMINENT! Obstacle ${data.distance.toFixed(2)}m ahead. Stop immediately!`,
                action: () => {
                    const robotState = this.simulator.getState();
                    if (Math.abs(robotState.velocity.linear) > 0.1) {
                        console.error('🚧 COLLISION WARNING: Stop robot!');
                    }
                }
            },

            // Alert 5: Component Failure Detected
            componentFailure: {
                id: 'component_failure',
                name: 'Component Failure',
                type: this.alertTypes.CRITICAL,
                enabled: true,
                cooldown: 5000,
                lastTriggered: 0,
                failedComponents: new Set(),
                check: () => {
                    const stats = this.faultInjection.getStatistics();
                    return stats.failedComponents > 0;
                },
                message: (data) => `🔧 Component Failure Detected: ${data.failedComponent}. System reliability compromised!`,
                action: (data) => {
                    console.error(`🚨 FAILURE: ${data.failedComponent} has failed!`);
                },
                getFailedComponents: () => {
                    const failed = [];
                    Object.entries(this.faultInjection.components).forEach(([id, comp]) => {
                        if (!comp.working && !this.alertConfigs.componentFailure.failedComponents.has(id)) {
                            failed.push({ id, name: comp.name });
                            this.alertConfigs.componentFailure.failedComponents.add(id);
                        }
                    });
                    // Clean up repaired components
                    Object.entries(this.faultInjection.components).forEach(([id, comp]) => {
                        if (comp.working && this.alertConfigs.componentFailure.failedComponents.has(id)) {
                            this.alertConfigs.componentFailure.failedComponents.delete(id);
                        }
                    });
                    return failed;
                }
            },

            // Alert 6: Obstacle Collision (Physical Impact) - NEW!
            obstacleCollision: {
                id: 'obstacle_collision',
                name: 'Obstacle Collision',
                type: this.alertTypes.DANGER,
                enabled: true,
                cooldown: 2000, // 2 seconds
                lastTriggered: 0,
                lastCollisionCount: 0,
                check: () => {
                    const currentCount = this.simulator.collisionCount;
                    if (currentCount > this.alertConfigs.obstacleCollision.lastCollisionCount) {
                        this.alertConfigs.obstacleCollision.lastCollisionCount = currentCount;
                        return true;
                    }
                    return false;
                },
                message: (data) => `💥 COLLISION! Robot hit obstacle #${data.collisionNumber}. Robot stopped.`,
                action: (data) => {
                    console.error(`💥 COLLISION: Robot hit obstacle! Total collisions: ${data.collisionNumber}`);
                }
            }
        };

        this.startMonitoring();
    }

    startMonitoring() {
        // Check alerts every 2 seconds
        setInterval(() => {
            this.checkAllAlerts();
        }, 2000);

        // Update display every second
        setInterval(() => {
            this.updateDisplay();
        }, 1000);
    }

    checkAllAlerts() {
        const now = Date.now();

        Object.entries(this.alertConfigs).forEach(([key, config]) => {
            if (!config.enabled) return;

            // Check cooldown
            if (now - config.lastTriggered < config.cooldown) return;

            // Special handling for component failures
            if (key === 'componentFailure') {
                const failedComps = config.getFailedComponents();
                failedComps.forEach(comp => {
                    const alertData = {
                        failedComponent: comp.name,
                        componentId: comp.id,
                        timestamp: now
                    };
                    this.triggerAlert(config, alertData);
                });
                return;
            }

            // Standard alert check
            if (config.check()) {
                const alertData = this.gatherAlertData(key);
                this.triggerAlert(config, alertData);
            }
        });
    }

    gatherAlertData(alertKey) {
        const data = {
            timestamp: Date.now()
        };

        switch (alertKey) {
            case 'batteryLow':
                data.battery = this.monitor.battery;
                data.voltage = this.monitor.voltage;
                break;

            case 'temperatureHigh':
                data.temperature = this.monitor.temperature;
                data.motorStatus = this.monitor.motorStatus;
                break;

            case 'networkPoor':
                data.quality = Math.round(this.networkDiagnostics.metrics.connectionQuality);
                data.latency = this.networkDiagnostics.metrics.latency;
                data.packetLoss = this.networkDiagnostics.metrics.packetLoss;
                break;

            case 'collisionWarning':
                const validRanges = this.lidarScanner.ranges.filter(r => r < this.lidarScanner.maxRange);
                data.distance = validRanges.length > 0 ? Math.min(...validRanges) : 0;
                break;

            case 'obstacleCollision':
                data.collisionNumber = this.simulator.collisionCount;
                data.timestamp = this.simulator.lastCollisionTime;
                break;
        }

        return data;
    }

    triggerAlert(config, data) {
        const alert = {
            id: `${config.id}_${Date.now()}`,
            configId: config.id,
            name: config.name,
            type: config.type,
            message: config.message(data),
            data: data,
            timestamp: Date.now(),
            acknowledged: false,
            autoAcknowledgeTime: null
        };

        // Add to active alerts
        this.activeAlerts.unshift(alert);

        // Add to history
        this.alertHistory.unshift({ ...alert });
        if (this.alertHistory.length > this.maxHistory) {
            this.alertHistory.pop();
        }

        // Update last triggered time
        config.lastTriggered = Date.now();

        // Execute action
        if (config.action) {
            config.action(data);
        }

        // Auto-acknowledge after 30 seconds for non-critical
        if (config.type.level !== 'critical' && config.type.level !== 'danger') {
            alert.autoAcknowledgeTime = Date.now() + 30000;
        }

        // Log to console
        console.log(`${config.type.icon} ALERT: ${alert.message}`);

        // Keep only last 10 active alerts
        if (this.activeAlerts.length > 10) {
            this.activeAlerts = this.activeAlerts.slice(0, 10);
        }
    }

    acknowledgeAlert(alertId) {
        const alert = this.activeAlerts.find(a => a.id === alertId);
        if (alert) {
            alert.acknowledged = true;
            setTimeout(() => {
                this.activeAlerts = this.activeAlerts.filter(a => a.id !== alertId);
                this.updateDisplay();
            }, 2000);
        }
    }

    acknowledgeAll() {
        this.activeAlerts.forEach(alert => {
            alert.acknowledged = true;
        });
        setTimeout(() => {
            this.activeAlerts = [];
            this.updateDisplay();
        }, 2000);
    }

    updateDisplay() {
        // Auto-acknowledge expired alerts
        const now = Date.now();
        this.activeAlerts = this.activeAlerts.filter(alert => {
            if (alert.acknowledged) return true;
            if (alert.autoAcknowledgeTime && now > alert.autoAcknowledgeTime) {
                alert.acknowledged = true;
                return false;
            }
            return true;
        });

        // Update active alerts display
        const container = document.getElementById('activeAlertsList');
        if (!container) return;

        if (this.activeAlerts.length === 0) {
            container.innerHTML = '<div style="color: var(--color-text-muted); font-size: 0.875rem; padding: 1rem; text-align: center;">No active alerts ✓</div>';
            return;
        }

        container.innerHTML = '';

        this.activeAlerts.forEach(alert => {
            const alertEl = document.createElement('div');
            alertEl.className = `alert-item alert-${alert.type.level}`;
            alertEl.style.cssText = `
        padding: 0.75rem;
        margin-bottom: 0.5rem;
        background: rgba(10, 14, 26, 0.6);
        border-left: 4px solid ${alert.type.color};
        border-radius: 4px;
        opacity: ${alert.acknowledged ? '0.5' : '1'};
        transition: opacity 0.3s;
      `;

            const timeAgo = Math.floor((now - alert.timestamp) / 1000);
            const timeStr = timeAgo < 60 ? `${timeAgo}s ago` : `${Math.floor(timeAgo / 60)}m ago`;

            alertEl.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: start; gap: 0.5rem;">
          <div style="flex: 1;">
            <div style="font-weight: 600; margin-bottom: 0.25rem; color: ${alert.type.color};">
              ${alert.type.icon} ${alert.name}
            </div>
            <div style="font-size: 0.875rem; color: var(--color-text);">
              ${alert.message}
            </div>
            <div style="font-size: 0.75rem; color: var(--color-text-muted); margin-top: 0.25rem;">
              ${timeStr}
            </div>
          </div>
          ${!alert.acknowledged ? `
            <button class="btn-mini" onclick="alertSystem.acknowledgeAlert('${alert.id}')" style="background: ${alert.type.color};">
              Acknowledge
            </button>
          ` : ''}
        </div>
      `;

            container.appendChild(alertEl);
        });

        // Update alert counter
        const counter = document.getElementById('alertCount');
        if (counter) {
            const unacknowledged = this.activeAlerts.filter(a => !a.acknowledged).length;
            counter.textContent = unacknowledged;
            counter.style.display = unacknowledged > 0 ? 'inline-block' : 'none';
        }
    }

    getStatistics() {
        const stats = {
            totalAlerts: this.alertHistory.length,
            activeAlerts: this.activeAlerts.length,
            alertsByType: {},
            alertsByConfig: {}
        };

        // Count by type
        Object.values(this.alertTypes).forEach(type => {
            stats.alertsByType[type.level] = this.alertHistory.filter(a => a.type.level === type.level).length;
        });

        // Count by config
        Object.keys(this.alertConfigs).forEach(key => {
            const configId = this.alertConfigs[key].id;
            stats.alertsByConfig[key] = this.alertHistory.filter(a => a.configId === configId).length;
        });

        return stats;
    }

    exportAlertHistory() {
        const data = {
            timestamp: new Date().toISOString(),
            activeAlerts: this.activeAlerts,
            history: this.alertHistory,
            statistics: this.getStatistics()
        };

        const dataStr = JSON.stringify(data, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);

        const link = document.createElement('a');
        link.href = url;
        link.download = `alert-history-${Date.now()}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);

        console.log('📊 Alert history exported successfully!');
    }
}
