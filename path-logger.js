// Path Logger - Records and visualizes robot path
class PathLogger {
    constructor(simulator, canvasId) {
        this.simulator = simulator;
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');

        this.path = [];
        this.isRecording = false;
        this.recordingInterval = null;
        this.totalDistance = 0;

        this.setupCanvas();
        this.setupControls();
        this.startRendering();
    }

    setupCanvas() {
        // Set canvas size
        this.canvas.width = this.canvas.clientWidth;
        this.canvas.height = 300;

        // Handle window resize
        window.addEventListener('resize', () => {
            this.canvas.width = this.canvas.clientWidth;
            this.render();
        });
    }

    setupControls() {
        const recordBtn = document.getElementById('recordPath');
        const clearBtn = document.getElementById('clearPath');
        const exportBtn = document.getElementById('exportPath');

        recordBtn.addEventListener('click', () => {
            this.toggleRecording();
        });

        clearBtn.addEventListener('click', () => {
            this.clearPath();
        });

        exportBtn.addEventListener('click', () => {
            this.exportPath();
        });
    }

    toggleRecording() {
        const recordBtn = document.getElementById('recordPath');

        if (this.isRecording) {
            // Stop recording
            this.isRecording = false;
            clearInterval(this.recordingInterval);
            recordBtn.textContent = '▶ Start Recording';
            recordBtn.classList.remove('btn-danger');
            recordBtn.classList.add('btn-success');
        } else {
            // Start recording
            this.isRecording = true;
            recordBtn.textContent = '⏹ Stop Recording';
            recordBtn.classList.remove('btn-success');
            recordBtn.classList.add('btn-danger');

            // Record position every 100ms
            this.recordingInterval = setInterval(() => {
                this.recordPosition();
            }, 100);
        }
    }

    recordPosition() {
        const state = this.simulator.getState();
        const newPoint = {
            x: state.position.x,
            z: state.position.z,
            timestamp: Date.now(),
            velocity: state.velocity.linear,
            rotation: state.rotation
        };

        // Calculate distance if not first point
        if (this.path.length > 0) {
            const lastPoint = this.path[this.path.length - 1];
            const dx = newPoint.x - lastPoint.x;
            const dz = newPoint.z - lastPoint.z;
            const distance = Math.sqrt(dx * dx + dz * dz);
            this.totalDistance += distance;
        }

        this.path.push(newPoint);
        this.updateStats();
    }

    updateStats() {
        document.getElementById('distanceTraveled').textContent = `${this.totalDistance.toFixed(2)} m`;
        document.getElementById('waypointCount').textContent = this.path.length;
    }

    clearPath() {
        this.path = [];
        this.totalDistance = 0;
        this.updateStats();
        this.render();
    }

    exportPath() {
        if (this.path.length === 0) {
            alert('No path data to export!');
            return;
        }

        const pathData = {
            totalDistance: this.totalDistance,
            waypoints: this.path.length,
            startTime: this.path[0].timestamp,
            endTime: this.path[this.path.length - 1].timestamp,
            duration: (this.path[this.path.length - 1].timestamp - this.path[0].timestamp) / 1000,
            path: this.path
        };

        const dataStr = JSON.stringify(pathData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);

        const link = document.createElement('a');
        link.href = url;
        link.download = `robot-path-${Date.now()}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }

    startRendering() {
        setInterval(() => {
            this.render();
        }, 50); // 20 FPS
    }

    render() {
        const ctx = this.ctx;
        const width = this.canvas.width;
        const height = this.canvas.height;

        // Clear canvas
        ctx.fillStyle = 'rgba(10, 14, 26, 0.95)';
        ctx.fillRect(0, 0, width, height);

        // Draw grid
        this.drawGrid(ctx, width, height);

        // Draw path
        if (this.path.length > 1) {
            this.drawPath(ctx, width, height);
        }

        // Draw current robot position
        this.drawRobotPosition(ctx, width, height);
    }

    drawGrid(ctx, width, height) {
        ctx.strokeStyle = 'rgba(51, 65, 85, 0.3)';
        ctx.lineWidth = 1;

        const gridSize = 20;
        const cellSize = Math.min(width, height) / gridSize;

        // Vertical lines
        for (let i = 0; i <= gridSize; i++) {
            const x = (width / 2) - (gridSize / 2) * cellSize + i * cellSize;
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, height);
            ctx.stroke();
        }

        // Horizontal lines
        for (let i = 0; i <= gridSize; i++) {
            const y = (height / 2) - (gridSize / 2) * cellSize + i * cellSize;
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(width, y);
            ctx.stroke();
        }

        // Center crosshair
        ctx.strokeStyle = 'rgba(0, 217, 255, 0.5)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(width / 2 - 10, height / 2);
        ctx.lineTo(width / 2 + 10, height / 2);
        ctx.moveTo(width / 2, height / 2 - 10);
        ctx.lineTo(width / 2, height / 2 + 10);
        ctx.stroke();
    }

    drawPath(ctx, width, height) {
        const scale = Math.min(width, height) / 20;
        const centerX = width / 2;
        const centerY = height / 2;

        // Draw path line
        ctx.strokeStyle = 'rgba(0, 217, 255, 0.8)';
        ctx.lineWidth = 2;
        ctx.beginPath();

        this.path.forEach((point, index) => {
            const x = centerX + point.x * scale;
            const y = centerY + point.z * scale;

            if (index === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        });

        ctx.stroke();

        // Draw waypoint markers
        ctx.fillStyle = 'rgba(139, 92, 246, 0.6)';
        this.path.forEach((point, index) => {
            if (index % 10 === 0) { // Draw every 10th point
                const x = centerX + point.x * scale;
                const y = centerY + point.z * scale;
                ctx.beginPath();
                ctx.arc(x, y, 3, 0, Math.PI * 2);
                ctx.fill();
            }
        });

        // Draw start point
        if (this.path.length > 0) {
            const start = this.path[0];
            const x = centerX + start.x * scale;
            const y = centerY + start.z * scale;
            ctx.fillStyle = 'rgba(16, 185, 129, 0.8)';
            ctx.beginPath();
            ctx.arc(x, y, 5, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    drawRobotPosition(ctx, width, height) {
        const state = this.simulator.getState();
        const scale = Math.min(width, height) / 20;
        const centerX = width / 2;
        const centerY = height / 2;

        const x = centerX + state.position.x * scale;
        const y = centerY + state.position.z * scale;

        // Draw robot as circle
        ctx.fillStyle = 'rgba(0, 217, 255, 0.9)';
        ctx.beginPath();
        ctx.arc(x, y, 6, 0, Math.PI * 2);
        ctx.fill();

        // Draw direction arrow
        const arrowLength = 15;
        const angle = -state.rotation;
        const arrowX = x + Math.cos(angle) * arrowLength;
        const arrowY = y + Math.sin(angle) * arrowLength;

        ctx.strokeStyle = 'rgba(16, 185, 129, 0.9)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(arrowX, arrowY);
        ctx.stroke();
    }
}
