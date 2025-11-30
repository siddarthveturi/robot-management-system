// Obstacle Detection and Collision Avoidance
class ObstacleManager {
    constructor(simulator) {
        this.simulator = simulator;
        this.obstacles = [];
        this.obstacleObjects = []; // 3D objects in scene
        this.proximityAlerts = [];
        this.safetyDistance = 0.8; // meters
        this.warningDistance = 1.5; // meters

        this.init();
    }

    init() {
        this.createDefaultObstacles();
        this.startProximityDetection();
        this.setupControls();
    }

    createDefaultObstacles() {
        // Add some obstacles to the environment
        this.addObstacle(3, 3, 0.5, 0.5);
        this.addObstacle(-4, 2, 0.7, 0.7);
        this.addObstacle(2, -3, 0.6, 0.6);
        this.addObstacle(-3, -4, 0.8, 0.5);
    }

    addObstacle(x, z, width = 0.5, depth = 0.5) {
        const obstacle = {
            id: Date.now() + Math.random(),
            x: x,
            z: z,
            width: width,
            depth: depth,
            height: 0.8
        };

        this.obstacles.push(obstacle);
        this.createObstacle3D(obstacle);
        this.updateObstacleList();

        return obstacle;
    }

    createObstacle3D(obstacle) {
        if (!this.simulator || !this.simulator.scene) return;

        const geometry = new THREE.BoxGeometry(obstacle.width, obstacle.height, obstacle.depth);
        const material = new THREE.MeshStandardMaterial({
            color: 0xef4444,
            metalness: 0.3,
            roughness: 0.7,
            emissive: 0x441111,
            emissiveIntensity: 0.2
        });

        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.set(obstacle.x, obstacle.height / 2, obstacle.z);
        mesh.castShadow = true;
        mesh.receiveShadow = true;

        // Add warning lines
        const edges = new THREE.EdgesGeometry(geometry);
        const lineMaterial = new THREE.LineBasicMaterial({ color: 0xff6b6b, linewidth: 2 });
        const wireframe = new THREE.LineSegments(edges, lineMaterial);
        mesh.add(wireframe);

        obstacle.mesh = mesh;
        this.obstacleObjects.push(mesh);
        this.simulator.scene.add(mesh);
    }

    removeObstacle(obstacleId) {
        const index = this.obstacles.findIndex(o => o.id === obstacleId);
        if (index === -1) return;

        const obstacle = this.obstacles[index];

        // Remove from scene
        if (obstacle.mesh) {
            this.simulator.scene.remove(obstacle.mesh);
        }

        this.obstacles.splice(index, 1);
        this.updateObstacleList();
    }

    setupControls() {
        const addObstacleBtn = document.getElementById('addObstacle');
        const toggleCollisionBtn = document.getElementById('toggleCollision');

        if (addObstacleBtn) {
            addObstacleBtn.addEventListener('click', () => {
                const x = (Math.random() - 0.5) * 10;
                const z = (Math.random() - 0.5) * 10;
                this.addObstacle(x, z);
            });
        }

        if (toggleCollisionBtn) {
            toggleCollisionBtn.addEventListener('click', (e) => {
                this.collisionAvoidanceEnabled = !this.collisionAvoidanceEnabled;
                e.target.textContent = this.collisionAvoidanceEnabled ? '✓ Collision Avoidance ON' : '⚠ Collision Avoidance OFF';
                e.target.classList.toggle('btn-success');
                e.target.classList.toggle('btn-danger');
            });
        }

        this.collisionAvoidanceEnabled = true;
    }

    startProximityDetection() {
        setInterval(() => {
            this.detectProximity();
            this.updateProximityDisplay();
        }, 100);
    }

    detectProximity() {
        const state = this.simulator.getState();
        this.proximityAlerts = [];

        let closestDistance = Infinity;
        let closestObstacle = null;

        this.obstacles.forEach(obstacle => {
            const dx = obstacle.x - state.position.x;
            const dz = obstacle.z - state.position.z;
            const distance = Math.sqrt(dx * dx + dz * dz);

            // Account for obstacle size
            const effectiveDistance = distance - (obstacle.width / 2);

            if (effectiveDistance < closestDistance) {
                closestDistance = effectiveDistance;
                closestObstacle = obstacle;
            }

            if (effectiveDistance < this.safetyDistance) {
                this.proximityAlerts.push({
                    type: 'danger',
                    message: `⚠ COLLISION RISK! Obstacle at ${effectiveDistance.toFixed(1)}m`,
                    distance: effectiveDistance
                });

                // Auto-stop if collision avoidance enabled
                if (this.collisionAvoidanceEnabled) {
                    this.simulator.setTargetVelocity(0, 0);
                }
            } else if (effectiveDistance < this.warningDistance) {
                this.proximityAlerts.push({
                    type: 'warning',
                    message: `Obstacle detected at ${effectiveDistance.toFixed(1)}m`,
                    distance: effectiveDistance
                });
            }
        });

        // Update closest obstacle display
        if (closestObstacle) {
            document.getElementById('closestObstacle').textContent = `${closestDistance.toFixed(2)} m`;
        }
    }

    updateProximityDisplay() {
        const alertContainer = document.getElementById('proximityAlerts');
        if (!alertContainer) return;

        alertContainer.innerHTML = '';

        if (this.proximityAlerts.length === 0) {
            alertContainer.innerHTML = '<div class="alert-item success">✓ Clear path - No obstacles nearby</div>';
            return;
        }

        this.proximityAlerts.forEach(alert => {
            const alertDiv = document.createElement('div');
            alertDiv.className = `alert-item ${alert.type}`;
            alertDiv.textContent = alert.message;
            alertContainer.appendChild(alertDiv);
        });
    }

    updateObstacleList() {
        const listContainer = document.getElementById('obstacleList');
        if (!listContainer) return;

        listContainer.innerHTML = '';

        document.getElementById('obstacleCount').textContent = this.obstacles.length;

        this.obstacles.forEach((obstacle, index) => {
            const item = document.createElement('div');
            item.className = 'obstacle-item';
            item.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <div>
            <span style="font-weight: 600;">Obstacle ${index + 1}</span>
            <span style="font-size: 0.75rem; color: var(--color-text-muted); margin-left: 0.5rem;">
              (${obstacle.x.toFixed(1)}, ${obstacle.z.toFixed(1)})
            </span>
          </div>
          <button class="btn-mini btn-danger" onclick="obstacleManager.removeObstacle(${obstacle.id})">Remove</button>
        </div>
      `;
            listContainer.appendChild(item);
        });
    }

    checkCollision(x, z) {
        for (const obstacle of this.obstacles) {
            const dx = Math.abs(x - obstacle.x);
            const dz = Math.abs(z - obstacle.z);

            if (dx < (obstacle.width / 2 + 0.5) && dz < (obstacle.depth / 2 + 0.5)) {
                return true; // Collision detected
            }
        }
        return false;
    }

    getProximityStats() {
        return {
            totalObstacles: this.obstacles.length,
            activeAlerts: this.proximityAlerts.length,
            collisionAvoidanceEnabled: this.collisionAvoidanceEnabled
        };
    }
}
