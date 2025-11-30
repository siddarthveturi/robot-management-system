// Component Failure Simulation with MTBF Tracking
class FaultInjectionSystem {
    constructor() {
        this.components = {
            leftMotor: {
                name: 'Left Motor',
                mtbf: 100000,        // Mean Time Between Failures (seconds)
                failures: 0,
                currentUptime: 0,
                working: true,
                criticalFailure: false
            },
            rightMotor: {
                name: 'Right Motor',
                mtbf: 100000,
                failures: 0,
                currentUptime: 0,
                working: true,
                criticalFailure: false
            },
            battery: {
                name: 'Battery System',
                mtbf: 200000,
                failures: 0,
                currentUptime: 0,
                working: true,
                criticalFailure: false
            },
            imu: {
                name: 'IMU Sensor',
                mtbf: 150000,
                failures: 0,
                currentUptime: 0,
                working: true,
                criticalFailure: false
            },
            lidar: {
                name: 'Lidar Scanner',
                mtbf: 120000,
                failures: 0,
                currentUptime: 0,
                working: true,
                criticalFailure: false
            },
            camera: {
                name: 'Camera',
                mtbf: 80000,
                failures: 0,
                currentUptime: 0,
                working: true,
                criticalFailure: false
            },
            network: {
                name: 'Network Module',
                mtbf: 180000,
                failures: 0,
                currentUptime: 0,
                working: true,
                criticalFailure: false
            },
            controller: {
                name: 'Main Controller',
                mtbf: 250000,
                failures: 0,
                currentUptime: 0,
                working: true,
                criticalFailure: true // Controller failure is critical
            }
        };

        this.failureLog = [];
        this.maxLogEntries = 50;

        this.failureRate = 1.0; // Multiplier for testing (1.0 = normal, higher = more failures)

        this.startMonitoring();
    }

    startMonitoring() {
        setInterval(() => {
            this.update(1); // 1 second
            this.updateDisplay();
        }, 1000);
    }

    update(deltaTime) {
        Object.entries(this.components).forEach(([id, comp]) => {
            if (comp.working) {
                comp.currentUptime += deltaTime;

                // Calculate failure probability using exponential distribution
                const adjustedMTBF = comp.mtbf / this.failureRate;
                const failureProbability = deltaTime / adjustedMTBF;

                if (Math.random() < failureProbability) {
                    this.triggerFailure(id);
                }
            }
        });
    }

    triggerFailure(componentId) {
        const comp = this.components[componentId];
        if (!comp || !comp.working) return;

        comp.working = false;
        comp.failures++;

        const failureEvent = {
            component: comp.name,
            componentId,
            timestamp: Date.now(),
            uptime: comp.currentUptime,
            critical: comp.criticalFailure
        };

        this.failureLog.unshift(failureEvent);
        if (this.failureLog.length > this.maxLogEntries) {
            this.failureLog.pop();
        }

        console.error(`⚠️ COMPONENT FAILURE: ${comp.name} has failed!`);

        // Apply failure effects
        this.applyFailureEffects(componentId);

        // Schedule auto-repair (5-30 seconds for demo)
        const repairTime = 5000 + Math.random() * 25000;
        setTimeout(() => this.repairComponent(componentId), repairTime);
    }

    applyFailureEffects(componentId) {
        switch (componentId) {
            case 'leftMotor':
                if (window.robotApp && window.robotApp.simulator) {
                    // Reduce max speed by 50%
                    window.robotApp.simulator.maxLinearSpeed *= 0.5;
                }
                break;

            case 'rightMotor':
                if (window.robotApp && window.robotApp.simulator) {
                    window.robotApp.simulator.maxLinearSpeed *= 0.5;
                }
                break;

            case 'battery':
                if (window.robotApp && window.robotApp.monitor) {
                    // Simulate rapid battery drain
                    window.robotApp.monitor.batteryDrainRate *= 5;
                }
                break;

            case 'imu':
                // IMU sensor disabled
                if (window.imuSensor) {
                    window.imuSensor.noise.accel = 99999; // Garbage data
                }
                break;

            case 'lidar':
                // Lidar returns max range for all rays
                if (window.lidarScanner) {
                    window.lidarScanner.ranges.fill(window.lidarScanner.maxRange);
                }
                break;

            case 'network':
                if (window.networkDiagnostics) {
                    window.networkDiagnostics.metrics.connectionQuality = 0;
                    window.networkDiagnostics.isOnline = false;
                }
                break;

            case 'controller':
                // Critical - stop robot
                if (window.robotApp && window.robotApp.simulator) {
                    window.robotApp.simulator.setTargetVelocity(0, 0);
                }
                alert('🚨 CRITICAL FAILURE: Main controller offline! Robot stopped.');
                break;
        }
    }

    repairComponent(componentId) {
        const comp = this.components[componentId];
        if (!comp) return;

        comp.working = true;
        comp.currentUptime = 0; // Reset uptime after repair

        console.log(`✅ REPAIRED: ${comp.name} is back online`);

        // Reverse failure effects
        this.reverseFailureEffects(componentId);
    }

    reverseFailureEffects(componentId) {
        switch (componentId) {
            case 'leftMotor':
            case 'rightMotor':
                if (window.robotApp && window.robotApp.simulator) {
                    window.robotApp.simulator.maxLinearSpeed = 2.0; // Restore
                }
                break;

            case 'battery':
                if (window.robotApp && window.robotApp.monitor) {
                    window.robotApp.monitor.batteryDrainRate = 0.5; // Restore
                }
                break;

            case 'imu':
                if (window.imuSensor) {
                    window.imuSensor.noise.accel = 0.05; // Restore
                }
                break;

            case 'network':
                if (window.networkDiagnostics) {
                    window.networkDiagnostics.isOnline = true;
                }
                break;
        }
    }

    manualTriggerFailure(componentId) {
        if (this.components[componentId] && this.components[componentId].working) {
            this.triggerFailure(componentId);
        }
    }

    manualRepair(componentId) {
        if (this.components[componentId] && !this.components[componentId].working) {
            this.repairComponent(componentId);
        }
    }

    calculateActualMTBF(componentId) {
        const comp = this.components[componentId];
        if (!comp || comp.failures === 0) return Infinity;

        const totalUptime = comp.currentUptime;
        return (totalUptime / comp.failures).toFixed(0);
    }

    updateDisplay() {
        const container = document.getElementById('componentStatusList');
        if (!container) return;

        container.innerHTML = '';

        Object.entries(this.components).forEach(([id, comp]) => {
            const item = document.createElement('div');
            item.className = `component-status-item ${comp.working ? 'working' : 'failed'}`;

            const actualMTBF = this.calculateActualMTBF(id);
            const uptimeDisplay = this.formatTime(comp.currentUptime);

            item.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
          <div>
            <span style="font-weight: 600;">${comp.name}</span>
            <span class="status-badge ${comp.working ? 'working' : 'failed'}">
              ${comp.working ? '✓ Working' : '⚠ Failed'}
            </span>
          </div>
          <div style="font-size: 0.75rem; color: var(--color-text-muted);">
            Failures: ${comp.failures}
          </div>
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem; font-size: 0.75rem; color: var(--color-text-muted);">
          <div>Uptime: ${uptimeDisplay}</div>
          <div>MTBF: ${actualMTBF}s</div>
        </div>
        <div style="margin-top: 0.5rem; display: flex; gap: 0.25rem;">
          ${comp.working ?
                    `<button class="btn-mini btn-danger" onclick="faultInjection.manualTriggerFailure('${id}')">Trigger Failure</button>` :
                    `<button class="btn-mini btn-success" onclick="faultInjection.manualRepair('${id}')">Repair</button>`
                }
        </div>
      `;

            container.appendChild(item);
        });

        // Update failure log
        this.updateFailureLog();
    }

    updateFailureLog() {
        const logContainer = document.getElementById('failureLog');
        if (!logContainer) return;

        logContainer.innerHTML = '';

        if (this.failureLog.length === 0) {
            logContainer.innerHTML = '<div style="color: var(--color-text-muted); font-size: 0.875rem; padding: 0.5rem;">No failures recorded</div>';
            return;
        }

        this.failureLog.slice(0, 10).forEach(failure => {
            const item = document.createElement('div');
            item.className = `failure-log-item ${failure.critical ? 'critical' : ''}`;

            const timeAgo = this.formatTimeAgo(failure.timestamp);

            item.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <div>
            <span style="font-weight: 600;">${failure.component}</span>
            ${failure.critical ? '<span style="color: var(--color-accent-danger); margin-left: 0.5rem;">CRITICAL</span>' : ''}
          </div>
          <div style="font-size: 0.75rem; color: var(--color-text-muted);">${timeAgo}</div>
        </div>
        <div style="font-size: 0.75rem; color: var(--color-text-muted);">
          Uptime before failure: ${this.formatTime(failure.uptime)}
        </div>
      `;

            logContainer.appendChild(item);
        });
    }

    formatTime(seconds) {
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const secs = Math.floor(seconds % 60);
        return `${hours}h ${minutes}m ${secs}s`;
    }

    formatTimeAgo(timestamp) {
        const seconds = Math.floor((Date.now() - timestamp) / 1000);
        if (seconds < 60) return `${seconds}s ago`;
        if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
        return `${Math.floor(seconds / 3600)}h ago`;
    }

    getStatistics() {
        const stats = {
            totalComponents: Object.keys(this.components).length,
            workingComponents: 0,
            failedComponents: 0,
            totalFailures: 0,
            averageMTBF: 0
        };

        let mtbfSum = 0;
        let mtbfCount = 0;

        Object.values(this.components).forEach(comp => {
            if (comp.working) stats.workingComponents++;
            else stats.failedComponents++;

            stats.totalFailures += comp.failures;

            if (comp.failures > 0) {
                mtbfSum += comp.currentUptime / comp.failures;
                mtbfCount++;
            }
        });

        stats.averageMTBF = mtbfCount > 0 ? (mtbfSum / mtbfCount).toFixed(0) : 'N/A';

        return stats;
    }
}
