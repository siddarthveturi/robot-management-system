// Robot Simulator - 3D Visualization using Three.js WITH COLLISION TRACKING
class RobotSimulator {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.robot = null;
        this.floor = null;

        // Robot state
        this.position = { x: 0, y: 0, z: 0 };
        this.rotation = 0; // in radians
        this.velocity = { linear: 0, angular: 0 };
        this.targetVelocity = { linear: 0, angular: 0 };

        // Physics constants
        this.maxLinearSpeed = 2.0; // m/s
        this.maxAngularSpeed = Math.PI; // rad/s
        this.acceleration = 1.5; // m/s²
        this.friction = 0.95;

        // Collision tracking (NEW for alerts)
        this.lastCollisionTime = 0;
        this.collisionCount = 0;

        this.init();
        this.animate();
    }

    init() {
        // Scene setup
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x0a0e1a);
        this.scene.fog = new THREE.Fog(0x0a0e1a, 10, 50);

        // Camera setup
        this.camera = new THREE.PerspectiveCamera(
            60,
            this.canvas.clientWidth / this.canvas.clientHeight,
            0.1,
            1000
        );
        this.camera.position.set(5, 5, 5);
        this.camera.lookAt(0, 0, 0);

        // Renderer setup
        this.renderer = new THREE.WebGLRenderer({
            canvas: this.canvas,
            antialias: true,
            alpha: false
        });
        this.renderer.setSize(this.canvas.clientWidth, this.canvas.clientHeight);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

        // Lights
        const ambientLight = new THREE.AmbientLight(0x404040, 1.5);
        this.scene.add(ambientLight);

        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(5, 10, 5);
        directionalLight.castShadow = true;
        directionalLight.shadow.mapSize.width = 2048;
        directionalLight.shadow.mapSize.height = 2048;
        this.scene.add(directionalLight);

        // Point light for robot
        const pointLight = new THREE.PointLight(0x00d9ff, 1, 10);
        pointLight.position.set(0, 2, 0);
        this.scene.add(pointLight);

        // Floor (grid)
        const gridHelper = new THREE.GridHelper(20, 20, 0x00d9ff, 0x334155);
        this.scene.add(gridHelper);

        const floorGeometry = new THREE.PlaneGeometry(20, 20);
        const floorMaterial = new THREE.MeshStandardMaterial({
            color: 0x1e2337,
            roughness: 0.8,
            metalness: 0.2
        });
        this.floor = new THREE.Mesh(floorGeometry, floorMaterial);
        this.floor.rotation.x = -Math.PI / 2;
        this.floor.receiveShadow = true;
        this.scene.add(this.floor);

        // Create robot
        this.createRobot();

        // Handle window resize
        window.addEventListener('resize', () => this.onWindowResize(), false);
    }

    createRobot() {
        this.robot = new THREE.Group();

        // Robot body (main chassis)
        const bodyGeometry = new THREE.BoxGeometry(1, 0.3, 0.7);
        const bodyMaterial = new THREE.MeshStandardMaterial({
            color: 0x8b5cf6,
            metalness: 0.6,
            roughness: 0.4
        });
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        body.castShadow = true;
        body.receiveShadow = true;
        this.robot.add(body);

        // Robot head/sensor
        const headGeometry = new THREE.CylinderGeometry(0.2, 0.2, 0.3, 16);
        const headMaterial = new THREE.MeshStandardMaterial({
            color: 0x00d9ff,
            emissive: 0x00d9ff,
            emissiveIntensity: 0.3,
            metalness: 0.8,
            roughness: 0.2
        });
        const head = new THREE.Mesh(headGeometry, headMaterial);
        head.position.set(0, 0.3, 0);
        head.castShadow = true;
        this.robot.add(head);

        // Wheels
        const wheelGeometry = new THREE.CylinderGeometry(0.15, 0.15, 0.1, 16);
        const wheelMaterial = new THREE.MeshStandardMaterial({
            color: 0x334155,
            metalness: 0.5,
            roughness: 0.7
        });

        const positions = [
            { x: 0.4, y: -0.15, z: 0.4 },
            { x: 0.4, y: -0.15, z: -0.4 },
            { x: -0.4, y: -0.15, z: 0.4 },
            { x: -0.4, y: -0.15, z: -0.4 }
        ];

        positions.forEach(pos => {
            const wheel = new THREE.Mesh(wheelGeometry, wheelMaterial);
            wheel.rotation.z = Math.PI / 2;
            wheel.position.set(pos.x, pos.y, pos.z);
            wheel.castShadow = true;
            this.robot.add(wheel);
        });

        // Direction indicator (arrow)
        const arrowGeometry = new THREE.ConeGeometry(0.15, 0.4, 8);
        const arrowMaterial = new THREE.MeshStandardMaterial({
            color: 0x10b981,
            emissive: 0x10b981,
            emissiveIntensity: 0.5
        });
        const arrow = new THREE.Mesh(arrowGeometry, arrowMaterial);
        arrow.position.set(0.6, 0, 0);
        arrow.rotation.z = -Math.PI / 2;
        arrow.castShadow = true;
        this.robot.add(arrow);

        this.robot.position.y = 0.15;
        this.scene.add(this.robot);
    }

    setTargetVelocity(linear, angular) {
        this.targetVelocity.linear = Math.max(-this.maxLinearSpeed, Math.min(this.maxLinearSpeed, linear));
        this.targetVelocity.angular = Math.max(-this.maxAngularSpeed, Math.min(this.maxAngularSpeed, angular));
    }

    update(deltaTime) {
        // Smooth velocity transition
        const alpha = 0.1;
        this.velocity.linear += (this.targetVelocity.linear - this.velocity.linear) * alpha;
        this.velocity.angular += (this.targetVelocity.angular - this.velocity.angular) * alpha;

        // Apply friction when no input
        if (Math.abs(this.targetVelocity.linear) < 0.01) {
            this.velocity.linear *= this.friction;
        }
        if (Math.abs(this.targetVelocity.angular) < 0.01) {
            this.velocity.angular *= this.friction;
        }

        // Update rotation
        const newRotation = this.rotation + this.velocity.angular * deltaTime;

        // Calculate new position based on robot's orientation
        const newX = this.position.x + Math.cos(this.rotation) * this.velocity.linear * deltaTime;
        const newZ = this.position.z + Math.sin(this.rotation) * this.velocity.linear * deltaTime;

        // Check for obstacle collisions (AABB)
        let collisionDetected = false;
        const robotRadius = 0.6; // Robot's collision radius

        // Get obstacles from global obstacle manager if available
        if (window.obstacleManager && window.obstacleManager.obstacles) {
            for (const obstacle of window.obstacleManager.obstacles) {
                // More precise AABB collision detection
                const robotLeft = newX - robotRadius;
                const robotRight = newX + robotRadius;
                const robotTop = newZ - robotRadius;
                const robotBottom = newZ + robotRadius;

                const obstacleLeft = obstacle.x - obstacle.width / 2;
                const obstacleRight = obstacle.x + obstacle.width / 2;
                const obstacleTop = obstacle.z - obstacle.depth / 2;
                const obstacleBottom = obstacle.z + obstacle.depth / 2;

                // Check for AABB collision
                const isColliding =
                    robotRight > obstacleLeft &&
                    robotLeft < obstacleRight &&
                    robotBottom > obstacleTop &&
                    robotTop < obstacleBottom;

                if (isColliding) {
                    collisionDetected = true;

                    // Track collision for alerts (NEW)
                    this.lastCollisionTime = Date.now();
                    this.collisionCount++;

                    // Stop the robot
                    this.velocity.linear = 0;
                    this.velocity.angular = 0;
                    this.targetVelocity.linear = 0;
                    this.targetVelocity.angular = 0;

                    // Calculate push-back direction
                    const pushBackX = this.position.x - obstacle.x;
                    const pushBackZ = this.position.z - obstacle.z;
                    const pushBackLength = Math.sqrt(pushBackX ** 2 + pushBackZ ** 2);

                    if (pushBackLength > 0.01) {
                        // Push robot away from obstacle slightly
                        const pushDistance = 0.05;
                        this.position.x += (pushBackX / pushBackLength) * pushDistance;
                        this.position.z += (pushBackZ / pushBackLength) * pushDistance;
                    }

                    break; // Stop checking other obstacles
                }
            }
        }

        // Only update position if no collision detected
        if (!collisionDetected) {
            this.position.x = newX;
            this.position.z = newZ;
            this.rotation = newRotation;
        }

        // Keep robot within bounds
        const maxBound = 9;
        this.position.x = Math.max(-maxBound, Math.min(maxBound, this.position.x));
        this.position.z = Math.max(-maxBound, Math.min(maxBound, this.position.z));

        // Update robot mesh
        if (this.robot) {
            this.robot.position.x = this.position.x;
            this.robot.position.z = this.position.z;
            this.robot.rotation.y = -this.rotation;
        }
    }

    getState() {
        return {
            position: { ...this.position },
            rotation: this.rotation,
            velocity: { ...this.velocity },
            rotationDegrees: (this.rotation * 180 / Math.PI) % 360
        };
    }

    reset() {
        this.position = { x: 0, y: 0, z: 0 };
        this.rotation = 0;
        this.velocity = { linear: 0, angular: 0 };
        this.targetVelocity = { linear: 0, angular: 0 };
        this.collisionCount = 0;
        this.lastCollisionTime = 0;
    }

    setCameraView(view) {
        switch (view) {
            case 'top':
                this.camera.position.set(0, 15, 0);
                this.camera.lookAt(0, 0, 0);
                break;
            case 'side':
                this.camera.position.set(15, 5, 0);
                this.camera.lookAt(0, 0, 0);
                break;
            case 'default':
            default:
                this.camera.position.set(5, 5, 5);
                this.camera.lookAt(0, 0, 0);
                break;
        }
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        const deltaTime = 0.016; // ~60 FPS
        this.update(deltaTime);

        this.renderer.render(this.scene, this.camera);
    }

    onWindowResize() {
        if (this.canvas.clientWidth === 0) return;

        this.camera.aspect = this.canvas.clientWidth / this.canvas.clientHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(this.canvas.clientWidth, this.canvas.clientHeight);
    }
}
