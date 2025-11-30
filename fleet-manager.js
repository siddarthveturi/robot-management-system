// Multi-Robot Fleet Manager
class FleetManager {
    constructor() {
        this.robots = new Map();
        this.activeRobotId = 'robot-1';
        this.nextRobotId = 2;

        this.init();
    }

    init() {
        // Initialize with one robot
        this.robots.set('robot-1', {
            id: 'robot-1',
            name: 'Alpha',
            status: 'active',
            color: '#00d9ff',
            simulator: null,
            controller: null,
            monitor: null
        });

        this.setupControls();
    }

    setupControls() {
        const addRobotBtn = document.getElementById('addRobot');
        if (addRobotBtn) {
            addRobotBtn.addEventListener('click', () => this.addNewRobot());
        }
    }

    addNewRobot() {
        const robotId = `robot-${this.nextRobotId}`;
        const robotName = `Robot ${String.fromCharCode(64 + this.nextRobotId)}`; // A, B, C...
        const colors = ['#8b5cf6', '#ef4444', '#10b981', '#f59e0b', '#ec4899'];
        const color = colors[(this.nextRobotId - 1) % colors.length];

        this.robots.set(robotId, {
            id: robotId,
            name: robotName,
            status: 'idle',
            color: color,
            simulator: null,
            controller: null,
            monitor: null
        });

        this.nextRobotId++;
        this.updateRobotList();

        return robotId;
    }

    removeRobot(robotId) {
        if (this.robots.size <= 1) {
            alert('Cannot remove the last robot!');
            return;
        }

        if (this.activeRobotId === robotId) {
            // Switch to another robot
            for (const [id] of this.robots) {
                if (id !== robotId) {
                    this.activeRobotId = id;
                    break;
                }
            }
        }

        this.robots.delete(robotId);
        this.updateRobotList();
    }

    setActiveRobot(robotId) {
        if (!this.robots.has(robotId)) return;

        this.activeRobotId = robotId;
        this.updateRobotList();

        // Notify that robot switched
        console.log(`Switched to ${this.robots.get(robotId).name}`);
    }

    updateRobotList() {
        const listContainer = document.getElementById('robotList');
        if (!listContainer) return;

        listContainer.innerHTML = '';

        this.robots.forEach((robot, robotId) => {
            const robotItem = document.createElement('div');
            robotItem.className = `robot-item ${robotId === this.activeRobotId ? 'active' : ''}`;
            robotItem.innerHTML = `
        <div style="display: flex; align-items: center; gap: 0.5rem;">
          <div class="robot-color-dot" style="background: ${robot.color};"></div>
          <div style="flex: 1;">
            <div style="font-weight: 600;">${robot.name}</div>
            <div style="font-size: 0.75rem; color: var(--color-text-muted);">${robot.id}</div>
          </div>
          <div class="robot-status ${robot.status}">${robot.status}</div>
        </div>
        <div style="display: flex; gap: 0.25rem; margin-top: 0.5rem;">
          <button class="btn-mini" onclick="fleetManager.setActiveRobot('${robotId}')">Select</button>
          ${this.robots.size > 1 ? `<button class="btn-mini btn-danger" onclick="fleetManager.removeRobot('${robotId}')">Remove</button>` : ''}
        </div>
      `;
            listContainer.appendChild(robotItem);
        });

        // Update active robot display
        const activeRobotName = document.getElementById('activeRobotName');
        if (activeRobotName) {
            const activeRobot = this.robots.get(this.activeRobotId);
            activeRobotName.textContent = activeRobot.name;
        }
    }

    getActiveRobot() {
        return this.robots.get(this.activeRobotId);
    }

    getAllRobots() {
        return Array.from(this.robots.values());
    }

    updateRobotStatus(robotId, status) {
        const robot = this.robots.get(robotId);
        if (robot) {
            robot.status = status;
            this.updateRobotList();
        }
    }

    getFleetStats() {
        return {
            totalRobots: this.robots.size,
            activeRobots: Array.from(this.robots.values()).filter(r => r.status === 'active').length,
            idleRobots: Array.from(this.robots.values()).filter(r => r.status === 'idle').length
        };
    }
}
