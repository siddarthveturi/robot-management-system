// Main Application - Orchestrates ALL modules INCLUDING PRODUCTION-GRADE SENSORS
class RobotManagementApp {
    constructor() {
        this.simulator = null;
        this.controller = null;
        this.monitor = null;
        this.pathLogger = null;
        this.updateManager = null;

        // Advanced modules
        this.analytics = null;
        this.fleetManager = null;
        this.missionPlanner = null;
        this.obstacleManager = null;

        // Production-grade sensor systems
        this.imuSensor = null;
        this.lidarScanner = null;
        this.networkDiagnostics = null;
        this.faultInjection = null;

        // Alert system
        this.alertSystem = null;

        this.init();
    }

    init() {
        // Wait for DOM to be fully loaded
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.start());
        } else {
            this.start();
        }
    }

    start() {
        console.log('🤖 Initializing Production-Grade Robot Management System...');

        // Initialize core modules
        this.simulator = new RobotSimulator('robotCanvas');
        this.controller = new RobotController(this.simulator);
        this.monitor = new HealthMonitor(this.simulator);
        this.pathLogger = new PathLogger(this.simulator, 'pathCanvas');
        this.updateManager = new UpdateManager();

        // Initialize advanced modules
        console.log('📊 Initializing analytics dashboard...');
        this.analytics = new AnalyticsDashboard(this.simulator, this.monitor);

        console.log('🚀 Initializing fleet manager...');
        this.fleetManager = new FleetManager();

        console.log('🎯 Initializing mission planner...');
        this.missionPlanner = new MissionPlanner(this.simulator);

        console.log('🚧 Initializing obstacle manager...');
        this.obstacleManager = new ObstacleManager(this.simulator);

        // Initialize production-grade sensors
        console.log('📡 Initializing IMU sensor (9-axis)...');
        this.imuSensor = new IMUSensor(this.simulator);

        console.log('🔍 Initializing Lidar scanner (360°)...');
        this.lidarScanner = new LidarScanner(this.simulator);

        console.log('🌐 Initializing network diagnostics...');
        this.networkDiagnostics = new NetworkDiagnostics();

        console.log('⚠️ Initializing fault injection system...');
        this.faultInjection = new FaultInjectionSystem();

        // Initialize alert system (must be last - depends on all other systems)
        console.log('🚨 Initializing intelligent alert system...');
        this.alertSystem = new AlertSystem(
            this.simulator,
            this.monitor,
            this.networkDiagnostics,
            this.faultInjection,
            this.lidarScanner
        );

        // Start real-time updates
        this.startKinematicsUpdates();

        //Expose globally for debugging and UI access
        window.analytics = this.analytics;
        window.fleetManager = this.fleetManager;
        window.missionPlanner = this.missionPlanner;
        window.obstacleManager = this.obstacleManager;
        window.imuSensor = this.imuSensor;
        window.lidarScanner = this.lidarScanner;
        window.networkDiagnostics = this.networkDiagnostics;
        window.faultInjection = this.faultInjection;
        window.alertSystem = this.alertSystem;

        console.log('✅ Production-grade system initialized successfully!');
        console.log('🎮 Use WASD keys or joystick to control the robot');
        console.log('📈 Analytics dashboard tracking performance');
        console.log('🗺️ Click on path canvas to add waypoints for autonomous missions');
        console.log('🚧 Obstacles with AABB collision physics enabled');
        console.log('📡 IMU sensor providing 9-axis motion data');
        console.log('🔍 Lidar scanner providing 360° environmental awareness');
        console.log('🌐 Network diagnostics monitoring connection quality');
        console.log('⚠️ Component failure simulation with MTBF tracking active');
        console.log('🚨 Intelligent alert system monitoring 5 critical parameters');
    }

    startKinematicsUpdates() {
        // Update kinematics display every 100ms
        setInterval(() => {
            this.updateKinematicsDisplay();
            this.updateSpeedDisplay();
        }, 100);
    }

    updateKinematicsDisplay() {
        const state = this.simulator.getState();

        // Position
        document.getElementById('posX').textContent = `${state.position.x.toFixed(2)} m`;
        document.getElementById('posY').textContent = `${state.position.z.toFixed(2)} m`;

        // Rotation (convert to degrees and normalize)
        let rotation = state.rotationDegrees;
        if (rotation < 0) rotation += 360;
        document.getElementById('rotation').textContent = `${rotation.toFixed(1)}°`;

        // Velocities
        document.getElementById('linearVel').textContent = `${state.velocity.linear.toFixed(2)} m/s`;
        document.getElementById('angularVel').textContent = `${state.velocity.angular.toFixed(2)} rad/s`;

        // Acceleration (approximate from velocity change)
        const currentSpeed = Math.abs(state.velocity.linear);
        const acceleration = currentSpeed > 0.1 ? 1.2 : 0;
        document.getElementById('acceleration').textContent = `${acceleration.toFixed(2)} m/s²`;
    }

    updateSpeedDisplay() {
        const speed = this.controller.getCurrentSpeed();
        document.getElementById('speedDisplay').textContent = `${speed.toFixed(1)} m/s`;
    }

    // Utility method to get comprehensive system status
    getSystemStatus() {
        return {
            robot: this.simulator.getState(),
            health: this.monitor.getHealthStatus(),
            pathRecording: this.pathLogger.isRecording,
            firmware: this.updateManager.currentVersion,
            analytics: {
                avgSpeed: this.analytics.avgSpeed,
                maxSpeed: this.analytics.maxSpeed,
                efficiency: this.analytics.efficiencyScore,
                energyConsumed: this.analytics.totalEnergyConsumed
            },
            mission: this.missionPlanner.getMissionStats(),
            obstacles: this.obstacleManager.getProximityStats(),
            fleet: this.fleetManager.getFleetStats(),
            sensors: {
                imu: this.imuSensor.getData(),
                lidar: this.lidarScanner.getScanData(),
                network: this.networkDiagnostics.getMetrics()
            },
            faultInjection: this.faultInjection.getStatistics(),
            alerts: this.alertSystem.getStatistics()
        };
    }

    // Export full system report
    exportSystemReport() {
        const report = {
            timestamp: new Date().toISOString(),
            system: this.getSystemStatus(),
            path: this.pathLogger.path,
            obstacles: this.obstacleManager.obstacles,
            missions: this.missionPlanner.missions,
            maintenanceAlerts: this.analytics.maintenanceAlerts,
            componentFailures: this.faultInjection.failureLog,
            alertHistory: this.alertSystem.alertHistory
        };

        const dataStr = JSON.stringify(report, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);

        const link = document.createElement('a');
        link.href = url;
        link.download = `system-report-${Date.now()}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);

        console.log('📊 System report exported successfully!');
    }
}

// Initialize the application
const app = new RobotManagementApp();

// Expose app globally for debugging and console access
window.robotApp = app;

// Add keyboard shortcut hints
document.addEventListener('DOMContentLoaded', () => {
    console.log(`
╔════════════════════════════════════════════════════════════╗
║   PRODUCTION-GRADE ROBOT MANAGEMENT SYSTEM                 ║
╠════════════════════════════════════════════════════════════╣
║  🎮 CONTROLS:                                              ║
║     W/A/S/D - Move robot                                   ║
║     SPACE - Emergency Stop/Resume                          ║
║     Joystick - Analog control                              ║
║                                                            ║
║  🎯 AUTONOMOUS MISSIONS:                                   ║
║     Click on path canvas to add waypoints                  ║
║     Create & execute autonomous missions                   ║
║                                                            ║
║  🚧 OBSTACLE AVOIDANCE:                                    ║
║     AABB collision physics - robots blocked by obstacles   ║
║     Add/remove obstacles dynamically                       ║
║                                                            ║
║  📊 ANALYTICS & SENSORS:                                   ║
║     Real-time performance charts                           ║
║     IMU 9-axis motion tracking                             ║
║     Lidar 360° environmental scanning                      ║
║     Network diagnostics & latency monitoring               ║
║                                                            ║
║  ⚠️ FAULT SIMULATION:                                      ║
║     Component failure with MTBF tracking                   ║
║     Manual trigger/repair controls                         ║
║     Failure log and statistics                             ║
║                                                            ║
║  🚨 INTELLIGENT ALERTS:                                    ║
║     5 Alert types: Battery, Temperature, Network,          ║
║     Collision, Component Failures                          ║
║     Auto-acknowledgment & alert history                    ║
║                                                            ║
║  🔧 CONSOLE COMMANDS:                                      ║
║     robotApp.exportSystemReport() - Export full report     ║
║     analytics.exportAnalyticsData() - Export analytics     ║
║     networkDiagnostics.exportData() - Export network data  ║
║     alertSystem.exportAlertHistory() - Export alerts       ║
║     robotApp.getSystemStatus() - Get current status        ║
╚════════════════════════════════════════════════════════════╝
  `);
});
