// Autonomous Mission Planner
class MissionPlanner {
    constructor(simulator) {
        this.simulator = simulator;
        this.missions = [];
        this.currentMission = null;
        this.waypoints = [];
        this.currentWaypointIndex = 0;
        this.isExecuting = false;
        this.waypointTolerance = 0.3; // meters

        this.setupControls();
    }

    setupControls() {
        const createMissionBtn = document.getElementById('createMission');
        const executeMissionBtn = document.getElementById('executeMission');
        const stopMissionBtn = document.getElementById('stopMission');
        const clearWaypointsBtn = document.getElementById('clearWaypoints');

        if (createMissionBtn) {
            createMissionBtn.addEventListener('click', () => this.createMissionFromPoints());
        }

        if (executeMissionBtn) {
            executeMissionBtn.addEventListener('click', () => this.executeMission());
        }

        if (stopMissionBtn) {
            stopMissionBtn.addEventListener('click', () => this.stopMission());
        }

        if (clearWaypointsBtn) {
            clearWaypointsBtn.addEventListener('click', () => this.clearWaypoints());
        }

        // Click on path canvas to add waypoints
        const pathCanvas = document.getElementById('pathCanvas');
        if (pathCanvas) {
            pathCanvas.addEventListener('click', (e) => this.addWaypointFromClick(e));
        }
    }

    addWaypointFromClick(event) {
        if (this.isExecuting) return;

        const canvas = event.target;
        const rect = canvas.getBoundingClientRect();
        const clickX = event.clientX - rect.left;
        const clickY = event.clientY - rect.top;

        // Convert canvas coordinates to world coordinates
        const scale = Math.min(canvas.width, canvas.height) / 20;
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;

        const worldX = (clickX - centerX) / scale;
        const worldZ = (clickY - centerY) / scale;

        this.addWaypoint(worldX, worldZ);
    }

    addWaypoint(x, z, name = null) {
        const waypoint = {
            x: x,
            z: z,
            name: name || `WP${this.waypoints.length + 1}`,
            reached: false
        };

        this.waypoints.push(waypoint);
        this.updateWaypointList();

        return waypoint;
    }

    clearWaypoints() {
        this.waypoints = [];
        this.updateWaypointList();
    }

    updateWaypointList() {
        const listContainer = document.getElementById('waypointList');
        if (!listContainer) return;

        listContainer.innerHTML = '';

        if (this.waypoints.length === 0) {
            listContainer.innerHTML = '<div style="color: var(--color-text-muted); font-size: 0.875rem; padding: 0.5rem;">Click on path canvas to add waypoints</div>';
            return;
        }

        this.waypoints.forEach((wp, index) => {
            const wpItem = document.createElement('div');
            wpItem.className = `waypoint-item ${wp.reached ? 'reached' : ''}`;
            wpItem.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <div>
            <span style="font-weight: 600;">${wp.name}</span>
            <span style="font-size: 0.75rem; color: var(--color-text-muted); margin-left: 0.5rem;">
              (${wp.x.toFixed(1)}, ${wp.z.toFixed(1)})
            </span>
          </div>
          ${wp.reached ? '<span style="color: var(--color-accent-success);">✓</span>' : ''}
        </div>
      `;
            listContainer.appendChild(wpItem);
        });
    }

    createMissionFromPoints() {
        if (this.waypoints.length === 0) {
            alert('Add waypoints first by clicking on the path canvas!');
            return;
        }

        const missionName = `Mission ${this.missions.length + 1}`;
        const mission = {
            id: Date.now(),
            name: missionName,
            waypoints: [...this.waypoints],
            created: new Date().toISOString(),
            status: 'pending'
        };

        this.missions.push(mission);
        this.currentMission = mission;

        alert(`✓ Mission created with ${this.waypoints.length} waypoints!`);
        console.log('Mission created:', mission);
    }

    executeMission() {
        if (!this.currentMission || this.waypoints.length === 0) {
            alert('Create a mission first!');
            return;
        }

        if (this.isExecuting) {
            alert('Mission already in progress!');
            return;
        }

        this.isExecuting = true;
        this.currentWaypointIndex = 0;
        this.currentMission.status = 'executing';

        // Reset waypoint reached status
        this.waypoints.forEach(wp => wp.reached = false);

        console.log('Mission started!');
        this.updateMissionStatus('Executing mission...');

        // Start autonomous navigation
        this.navigationLoop();
    }

    stopMission() {
        this.isExecuting = false;
        this.simulator.setTargetVelocity(0, 0);

        if (this.currentMission) {
            this.currentMission.status = 'stopped';
        }

        this.updateMissionStatus('Mission stopped');
        console.log('Mission stopped');
    }

    navigationLoop() {
        if (!this.isExecuting) return;

        const currentWaypoint = this.waypoints[this.currentWaypointIndex];
        if (!currentWaypoint) {
            // Mission complete
            this.completeMission();
            return;
        }

        const state = this.simulator.getState();
        const dx = currentWaypoint.x - state.position.x;
        const dz = currentWaypoint.z - state.position.z;
        const distance = Math.sqrt(dx * dx + dz * dz);

        if (distance < this.waypointTolerance) {
            // Reached waypoint
            currentWaypoint.reached = true;
            this.updateWaypointList();
            this.currentWaypointIndex++;

            console.log(`Reached waypoint: ${currentWaypoint.name}`);
            this.updateMissionStatus(`Reached ${currentWaypoint.name} - Moving to next...`);

            // Continue to next waypoint
            setTimeout(() => this.navigationLoop(), 500);
            return;
        }

        // Calculate desired heading
        const desiredHeading = Math.atan2(dz, dx);
        const currentHeading = state.rotation;

        // Calculate heading error
        let headingError = desiredHeading - currentHeading;

        // Normalize to -PI to PI
        while (headingError > Math.PI) headingError -= 2 * Math.PI;
        while (headingError < -Math.PI) headingError += 2 * Math.PI;

        // Simple proportional control
        const angularSpeed = Math.max(-1.0, Math.min(1.0, headingError * 2.0));
        const linearSpeed = Math.max(0.5, Math.min(1.5, distance)) * (Math.abs(headingError) < 0.5 ? 1.0 : 0.3);

        this.simulator.setTargetVelocity(linearSpeed, angularSpeed);

        this.updateMissionStatus(`Navigating to ${currentWaypoint.name} (${distance.toFixed(1)}m)`);

        // Continue navigation
        setTimeout(() => this.navigationLoop(), 100);
    }

    completeMission() {
        this.isExecuting = false;
        this.simulator.setTargetVelocity(0, 0);

        if (this.currentMission) {
            this.currentMission.status = 'completed';
        }

        this.updateMissionStatus('✓ Mission completed!');
        console.log('Mission completed!');

        alert('🎉 Mission completed successfully!');
    }

    updateMissionStatus(status) {
        const statusEl = document.getElementById('missionStatus');
        if (statusEl) {
            statusEl.textContent = status;
        }
    }

    getMissionStats() {
        return {
            totalMissions: this.missions.length,
            completedMissions: this.missions.filter(m => m.status === 'completed').length,
            currentWaypoint: this.currentWaypointIndex + 1,
            totalWaypoints: this.waypoints.length,
            isExecuting: this.isExecuting
        };
    }
}
