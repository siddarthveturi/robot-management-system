// IMU (Inertial Measurement Unit) Sensor Simulation
class IMUSensor {
    constructor(simulator) {
        this.simulator = simulator;

        // Accelerometer data (m/s²)
        this.accelerometer = {
            x: 0,
            y: 0,
            z: 9.81 // gravity
        };

        // Gyroscope data (rad/s)
        this.gyroscope = {
            roll: 0,
            pitch: 0,
            yaw: 0
        };

        // Magnetometer (compass heading in degrees)
        this.magnetometer = {
            heading: 0,
            declination: 0
        };

        // Sensor noise characteristics
        this.noise = {
            accel: 0.05,  // ±0.05 m/s² noise
            gyro: 0.01,   // ±0.01 rad/s noise
            mag: 0.5      // ±0.5° noise
        };

        // Previous values for calculating derivatives
        this.previousVelocity = { linear: 0, angular: 0 };
        this.previousTime = Date.now();

        this.startUpdating();
    }

    startUpdating() {
        setInterval(() => {
            this.update();
            this.updateDisplay();
        }, 50); // 20 Hz update rate
    }

    update() {
        const state = this.simulator.getState();
        const currentTime = Date.now();
        const deltaTime = (currentTime - this.previousTime) / 1000; // seconds

        if (deltaTime === 0) return;

        // Calculate linear acceleration from velocity change
        const accelX = (state.velocity.linear - this.previousVelocity.linear) / deltaTime;

        // Transform to robot's reference frame
        const robotAccelX = accelX * Math.cos(state.rotation);
        const robotAccelY = accelX * Math.sin(state.rotation);

        // Add gravity and noise
        this.accelerometer.x = robotAccelX + this.addNoise(this.noise.accel);
        this.accelerometer.y = robotAccelY + this.addNoise(this.noise.accel);
        this.accelerometer.z = 9.81 + this.addNoise(this.noise.accel * 0.1); // Vertical

        // Gyroscope - angular velocity
        this.gyroscope.roll = this.addNoise(this.noise.gyro * 0.5); // Minimal roll
        this.gyroscope.pitch = this.addNoise(this.noise.gyro * 0.5); // Minimal pitch
        this.gyroscope.yaw = state.velocity.angular + this.addNoise(this.noise.gyro);

        // Magnetometer - compass heading
        const headingDegrees = ((state.rotation * 180 / Math.PI) % 360 + 360) % 360;
        this.magnetometer.heading = headingDegrees + this.addNoise(this.noise.mag);

        // Store for next iteration
        this.previousVelocity = { ...state.velocity };
        this.previousTime = currentTime;
    }

    addNoise(magnitude) {
        return (Math.random() - 0.5) * 2 * magnitude;
    }

    updateDisplay() {
        // Accelerometer
        document.getElementById('imuAccelX').textContent = this.accelerometer.x.toFixed(3);
        document.getElementById('imuAccelY').textContent = this.accelerometer.y.toFixed(3);
        document.getElementById('imuAccelZ').textContent = this.accelerometer.z.toFixed(3);

        // Gyroscope
        document.getElementById('imuGyroRoll').textContent = (this.gyroscope.roll * 180 / Math.PI).toFixed(2);
        document.getElementById('imuGyroPitch').textContent = (this.gyroscope.pitch * 180 / Math.PI).toFixed(2);
        document.getElementById('imuGyroYaw').textContent = (this.gyroscope.yaw * 180 / Math.PI).toFixed(2);

        // Magnetometer
        document.getElementById('imuMagHeading').textContent = this.magnetometer.heading.toFixed(1);

        // Calculate total acceleration magnitude
        const totalAccel = Math.sqrt(
            this.accelerometer.x ** 2 +
            this.accelerometer.y ** 2 +
            this.accelerometer.z ** 2
        );
        document.getElementById('imuTotalAccel').textContent = totalAccel.toFixed(2);
    }

    calibrate() {
        // Simulate calibration - reduce noise temporarily
        this.noise.accel = 0.01;
        this.noise.gyro = 0.001;
        this.noise.mag = 0.1;

        setTimeout(() => {
            // Return to normal noise levels
            this.noise.accel = 0.05;
            this.noise.gyro = 0.01;
            this.noise.mag = 0.5;
        }, 3000);

        console.log('IMU calibration complete');
    }

    getData() {
        return {
            accelerometer: { ...this.accelerometer },
            gyroscope: { ...this.gyroscope },
            magnetometer: { ...this.magnetometer },
            timestamp: Date.now()
        };
    }
}
