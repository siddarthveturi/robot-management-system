// Robot Controller - Handles tele-operation and input
class RobotController {
    constructor(simulator) {
        this.simulator = simulator;
        this.keysPressed = new Set();
        this.joystickActive = false;
        this.emergencyStop = false;

        // Control sensitivity
        this.linearSpeed = 1.5;
        this.angularSpeed = 1.2;

        this.setupKeyboardControls();
        this.setupJoystickControls();
        this.setupButtonControls();
    }

    setupKeyboardControls() {
        // Keyboard event listeners
        document.addEventListener('keydown', (e) => {
            const key = e.key.toLowerCase();
            if (['w', 'a', 's', 'd'].includes(key)) {
                e.preventDefault();
                this.keysPressed.add(key);
                this.updateVelocityFromKeys();
            }

            // Space for emergency stop
            if (e.key === ' ') {
                e.preventDefault();
                this.triggerEmergencyStop();
            }
        });

        document.addEventListener('keyup', (e) => {
            const key = e.key.toLowerCase();
            if (['w', 'a', 's', 'd'].includes(key)) {
                this.keysPressed.delete(key);
                this.updateVelocityFromKeys();
            }
        });

        // Button visual feedback
        const buttons = document.querySelectorAll('.keyboard-controls .btn');
        buttons.forEach(btn => {
            const key = btn.getAttribute('data-key');

            btn.addEventListener('mousedown', () => {
                this.keysPressed.add(key);
                this.updateVelocityFromKeys();
            });

            btn.addEventListener('mouseup', () => {
                this.keysPressed.delete(key);
                this.updateVelocityFromKeys();
            });

            btn.addEventListener('mouseleave', () => {
                this.keysPressed.delete(key);
                this.updateVelocityFromKeys();
            });

            // Touch support
            btn.addEventListener('touchstart', (e) => {
                e.preventDefault();
                this.keysPressed.add(key);
                this.updateVelocityFromKeys();
            });

            btn.addEventListener('touchend', (e) => {
                e.preventDefault();
                this.keysPressed.delete(key);
                this.updateVelocityFromKeys();
            });
        });
    }

    updateVelocityFromKeys() {
        if (this.emergencyStop || this.joystickActive) return;

        let linear = 0;
        let angular = 0;

        // Forward/Backward
        if (this.keysPressed.has('w')) linear += this.linearSpeed;
        if (this.keysPressed.has('s')) linear -= this.linearSpeed;

        // Turn Left/Right
        if (this.keysPressed.has('a')) angular += this.angularSpeed;
        if (this.keysPressed.has('d')) angular -= this.angularSpeed;

        this.simulator.setTargetVelocity(linear, angular);
    }

    setupJoystickControls() {
        const joystick = document.getElementById('joystick');
        const stick = document.getElementById('joystickStick');

        let isDragging = false;
        const maxDistance = 60; // Maximum stick displacement

        const handleStart = (clientX, clientY) => {
            isDragging = true;
            this.joystickActive = true;
        };

        const handleMove = (clientX, clientY) => {
            if (!isDragging || this.emergencyStop) return;

            const rect = joystick.getBoundingClientRect();
            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;

            let deltaX = clientX - centerX;
            let deltaY = clientY - centerY;

            // Limit to circle
            const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
            if (distance > maxDistance) {
                deltaX = (deltaX / distance) * maxDistance;
                deltaY = (deltaY / distance) * maxDistance;
            }

            // Update joystick visual
            stick.style.transform = `translate(calc(-50% + ${deltaX}px), calc(-50% + ${deltaY}px))`;

            // Calculate velocities
            const linear = -(deltaY / maxDistance) * this.linearSpeed * 1.5;
            const angular = -(deltaX / maxDistance) * this.angularSpeed * 1.5;

            this.simulator.setTargetVelocity(linear, angular);
        };

        const handleEnd = () => {
            isDragging = false;
            this.joystickActive = false;
            stick.style.transform = 'translate(-50%, -50%)';

            if (!this.emergencyStop) {
                this.simulator.setTargetVelocity(0, 0);
            }
        };

        // Mouse events
        joystick.addEventListener('mousedown', (e) => {
            handleStart(e.clientX, e.clientY);
        });

        document.addEventListener('mousemove', (e) => {
            handleMove(e.clientX, e.clientY);
        });

        document.addEventListener('mouseup', handleEnd);

        // Touch events
        joystick.addEventListener('touchstart', (e) => {
            e.preventDefault();
            const touch = e.touches[0];
            handleStart(touch.clientX, touch.clientY);
        });

        document.addEventListener('touchmove', (e) => {
            if (!isDragging) return;
            e.preventDefault();
            const touch = e.touches[0];
            handleMove(touch.clientX, touch.clientY);
        });

        document.addEventListener('touchend', (e) => {
            handleEnd();
        });
    }

    setupButtonControls() {
        // Emergency stop
        const emergencyBtn = document.getElementById('emergencyStop');
        emergencyBtn.addEventListener('click', () => {
            this.triggerEmergencyStop();
        });

        // Camera controls
        document.getElementById('resetView').addEventListener('click', () => {
            this.simulator.setCameraView('default');
        });

        document.getElementById('topView').addEventListener('click', () => {
            this.simulator.setCameraView('top');
        });

        document.getElementById('sideView').addEventListener('click', () => {
            this.simulator.setCameraView('side');
        });
    }

    triggerEmergencyStop() {
        this.emergencyStop = !this.emergencyStop;
        const btn = document.getElementById('emergencyStop');

        if (this.emergencyStop) {
            this.simulator.setTargetVelocity(0, 0);
            btn.textContent = '✓ RESUME';
            btn.classList.remove('btn-danger');
            btn.classList.add('btn-success');
        } else {
            btn.textContent = '⚠️ EMERGENCY STOP';
            btn.classList.remove('btn-success');
            btn.classList.add('btn-danger');
        }
    }

    getCurrentSpeed() {
        const state = this.simulator.getState();
        return Math.abs(state.velocity.linear);
    }
}
