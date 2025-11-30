// Lidar 360° Scanner Simulation
class LidarScanner {
    constructor(simulator) {
        this.simulator = simulator;
        this.canvas = document.getElementById('lidarCanvas');
        this.ctx = this.canvas ? this.canvas.getContext('2d') : null;

        // Lidar specifications
        this.numRays = 360;        // 360° coverage, 1° resolution
        this.maxRange = 10.0;      // 10 meters max range
        this.minRange = 0.1;       // 10 cm min range
        this.scanRate = 10;        // 10 Hz scan rate

        // Scan data
        this.ranges = new Array(this.numRays).fill(this.maxRange);
        this.intensities = new Array(this.numRays).fill(0);

        // Noise characteristics
        this.noise = 0.02;         // ±2 cm noise
        this.dropoutRate = 0.01;   // 1% dropout rate

        // Statistics
        this.scanCount = 0;
        this.avgScanTime = 0;

        this.setupCanvas();
        this.startScanning();
    }

    setupCanvas() {
        if (!this.canvas) return;
        this.canvas.width = 400;
        this.canvas.height = 400;
    }

    startScanning() {
        setInterval(() => {
            const startTime = performance.now();
            this.performScan();
            const endTime = performance.now();

            this.avgScanTime = (endTime - startTime).toFixed(2);
            this.scanCount++;

            this.render();
            this.updateStatistics();
        }, 1000 / this.scanRate);
    }

    performScan() {
        const robotState = this.simulator.getState();
        const robotPos = robotState.position;
        const robotRot = robotState.rotation;

        // Get obstacles
        const obstacles = window.obstacleManager ? window.obstacleManager.obstacles : [];

        for (let i = 0; i < this.numRays; i++) {
            const angle = (i * Math.PI / 180) + robotRot; // Rotate with robot

            let minDistance = this.maxRange;
            let intensity = 0;

            // Cast ray for each obstacle
            obstacles.forEach(obstacle => {
                const distance = this.raycast(robotPos, angle, obstacle);
                if (distance < minDistance) {
                    minDistance = distance;
                    intensity = Math.max(0, 255 * (1 - distance / this.maxRange));
                }
            });

            // Check world boundaries
            const boundaryDist = this.checkBoundaries(robotPos, angle);
            if (boundaryDist < minDistance) {
                minDistance = boundaryDist;
                intensity = 128; // Medium intensity for walls
            }

            // Apply noise and dropouts
            if (Math.random() < this.dropoutRate) {
                this.ranges[i] = this.maxRange; // Dropout
                this.intensities[i] = 0;
            } else {
                const noisyDistance = minDistance + (Math.random() - 0.5) * this.noise;
                this.ranges[i] = Math.max(this.minRange, Math.min(this.maxRange, noisyDistance));
                this.intensities[i] = intensity;
            }
        }
    }

    raycast(origin, angle, obstacle) {
        // Simple ray-box intersection
        const dx = Math.cos(angle);
        const dz = Math.sin(angle);

        // Check intersection with obstacle AABB
        const obstacleLeft = obstacle.x - obstacle.width / 2;
        const obstacleRight = obstacle.x + obstacle.width / 2;
        const obstacleTop = obstacle.z - obstacle.depth / 2;
        const obstacleBottom = obstacle.z + obstacle.depth / 2;

        let tMin = 0;
        let tMax = this.maxRange;

        // X axis
        if (Math.abs(dx) > 0.0001) {
            const tx1 = (obstacleLeft - origin.x) / dx;
            const tx2 = (obstacleRight - origin.x) / dx;
            tMin = Math.max(tMin, Math.min(tx1, tx2));
            tMax = Math.min(tMax, Math.max(tx1, tx2));
        }

        // Z axis
        if (Math.abs(dz) > 0.0001) {
            const tz1 = (obstacleTop - origin.z) / dz;
            const tz2 = (obstacleBottom - origin.z) / dz;
            tMin = Math.max(tMin, Math.min(tz1, tz2));
            tMax = Math.min(tMax, Math.max(tz1, tz2));
        }

        if (tMax >= tMin && tMin >= 0) {
            return tMin;
        }

        return this.maxRange;
    }

    checkBoundaries(origin, angle) {
        const dx = Math.cos(angle);
        const dz = Math.sin(angle);

        const worldBound = 9;
        let minDist = this.maxRange;

        // Check four walls
        if (dx > 0) {
            const dist = (worldBound - origin.x) / dx;
            if (dist > 0) minDist = Math.min(minDist, dist);
        } else if (dx < 0) {
            const dist = (-worldBound - origin.x) / dx;
            if (dist > 0) minDist = Math.min(minDist, dist);
        }

        if (dz > 0) {
            const dist = (worldBound - origin.z) / dz;
            if (dist > 0) minDist = Math.min(minDist, dist);
        } else if (dz < 0) {
            const dist = (-worldBound - origin.z) / dz;
            if (dist > 0) minDist = Math.min(minDist, dist);
        }

        return minDist;
    }

    render() {
        if (!this.ctx) return;

        const ctx = this.ctx;
        const width = this.canvas.width;
        const height = this.canvas.height;
        const centerX = width / 2;
        const centerY = height / 2;
        const scale = 20; // pixels per meter

        // Clear canvas
        ctx.fillStyle = 'rgba(10, 14, 26, 0.95)';
        ctx.fillRect(0, 0, width, height);

        // Draw range circles
        ctx.strokeStyle = 'rgba(51, 65, 85, 0.3)';
        ctx.lineWidth = 1;
        for (let r = 2; r <= this.maxRange; r += 2) {
            ctx.beginPath();
            ctx.arc(centerX, centerY, r * scale, 0, Math.PI * 2);
            ctx.stroke();
        }

        // Draw scan points
        this.ranges.forEach((distance, i) => {
            if (distance >= this.maxRange) return;

            const angle = i * Math.PI / 180;
            const x = centerX + Math.cos(angle) * distance * scale;
            const y = centerY + Math.sin(angle) * distance * scale;

            // Color based on distance
            const hue = 180 + (distance / this.maxRange) * 60; // Cyan to blue
            const intensity = this.intensities[i] / 255;

            ctx.fillStyle = `hsla(${hue}, 100%, ${50 + intensity * 30}%, 0.8)`;
            ctx.beginPath();
            ctx.arc(x, y, 2, 0, Math.PI * 2);
            ctx.fill();
        });

        // Draw robot position
        ctx.fillStyle = '#00d9ff';
        ctx.beginPath();
        ctx.arc(centerX, centerY, 5, 0, Math.PI * 2);
        ctx.fill();

        // Draw heading indicator
        const robotState = this.simulator.getState();
        const headingX = centerX + Math.cos(robotState.rotation) * 15;
        const headingY = centerY + Math.sin(robotState.rotation) * 15;
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.lineTo(headingX, headingY);
        ctx.stroke();
    }

    updateStatistics() {
        // Calculate statistics
        const validRanges = this.ranges.filter(r => r < this.maxRange);
        const minDist = validRanges.length > 0 ? Math.min(...validRanges) : this.maxRange;
        const avgDist = validRanges.length > 0 ?
            validRanges.reduce((a, b) => a + b, 0) / validRanges.length : this.maxRange;

        const coverage = (validRanges.length / this.numRays * 100).toFixed(1);

        document.getElementById('lidarMinDist').textContent = `${minDist.toFixed(2)} m`;
        document.getElementById('lidarAvgDist').textContent = `${avgDist.toFixed(2)} m`;
        document.getElementById('lidarCoverage').textContent = `${coverage}%`;
        document.getElementById('lidarScanRate').textContent = `${this.scanRate} Hz`;
        document.getElementById('lidarScanTime').textContent = `${this.avgScanTime} ms`;
    }

    getScanData() {
        return {
            ranges: [...this.ranges],
            intensities: [...this.intensities],
            angleMin: 0,
            angleMax: 2 * Math.PI,
            angleIncrement: Math.PI / 180,
            rangeMin: this.minRange,
            rangeMax: this.maxRange,
            timestamp: Date.now()
        };
    }
}
