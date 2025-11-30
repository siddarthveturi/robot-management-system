# Robot Management System - Technical Documentation
**Project Name:** Autonomous Robot Fleet Control System  
**Version:** 1.0.0  
**Date:** November 30, 2025  
**Deployment URL:** https://Hackathon-WApp.azurewebsites.net

---

## 1. Executive Summary
The Robot Management System is a cloud-native, browser-based platform designed for the remote monitoring and control of autonomous mobile robots (AMRs). Unlike traditional desktop-based control software, this solution leverages modern web technologies (WebGL, WebSockets) to provide a zero-installation command center accessible from any device.

Key capabilities include real-time 3D visualization (Digital Twin), intelligent alert monitoring, production-grade sensor simulation, and autonomous mission planning.

---

## 2. System Architecture

### 2.1 High-Level Overview
The system follows a **Client-Server Architecture** optimized for low latency and high scalability on Microsoft Azure.

*   **Client (Frontend):** A Single Page Application (SPA) built with Vanilla JavaScript, HTML5, and CSS3. It handles all rendering, physics simulation, and user interaction.
*   **Server (Backend):** A lightweight Node.js/Express application that serves static assets, manages API endpoints, and handles health checks.
*   **Infrastructure:** Hosted on Azure App Service (Linux/Windows) with auto-scaling capabilities.

### 2.2 Technology Stack
| Component | Technology | Justification |
| :--- | :--- | :--- |
| **Frontend Logic** | Vanilla JavaScript (ES6+) | Maximum performance, no framework overhead, smaller bundle size. |
| **3D Engine** | Three.js (r128) | Industry standard for WebGL, enables hardware-accelerated rendering. |
| **Visualization** | Chart.js 4.4 | Responsive, canvas-based charting for real-time telemetry. |
| **Backend** | Node.js 18 LTS | Non-blocking I/O ideal for real-time applications. |
| **Server** | Express.js 4.18 | Robust routing and middleware support. |
| **Hosting** | Azure App Service | Managed PaaS, easy deployment, built-in SSL. |

---

## 3. Core Modules & Implementation Details

### 3.1 Robot Simulator (`robot-simulator.js`)
The heart of the system is a physics-based simulation engine.
*   **Physics Model:** Implements velocity, acceleration, and friction models.
*   **Collision Detection:** Uses **Axis-Aligned Bounding Box (AABB)** algorithms to detect overlaps between the robot mesh and obstacle meshes.
*   **State Management:** Tracks position `(x, y, z)`, rotation `(quaternion)`, and velocity vectors in real-time.

### 3.2 Intelligent Alert System (`alert-system.js`)
A sophisticated event monitoring system that tracks 6 critical states:
1.  **Battery Critical:** Triggers at <15%. Auto-stops robot at <5%.
2.  **High Temperature:** Triggers at >70°C. Throttles speed to prevent overheating.
3.  **Poor Network:** Monitors latency. Alerts if connection quality drops <40%.
4.  **Collision Warning:** Predictive alert using Lidar data (Obstacle < 0.5m).
5.  **Obstacle Impact:** Detects physical collisions. Forces emergency stop and bounce-back.
6.  **Component Failure:** Simulates MTBF (Mean Time Between Failures) for motors and sensors.

### 3.3 Sensor Suite
*   **Lidar Scanner (`lidar-scanner.js`):** Simulates a 360-degree laser scanner using raycasting. Generates a point cloud visualization and provides distance data to the navigation system.
*   **IMU Sensor (`imu-sensor.js`):** Generates 9-axis data (Accelerometer, Gyroscope, Magnetometer) with realistic Gaussian noise injection.
*   **Network Diagnostics (`network-diagnostics.js`):** Measures RTT (Round Trip Time) to the server and estimates bandwidth quality.

### 3.4 Mission Planner (`mission-planner.js`)
Enables autonomous navigation capabilities.
*   **Waypoint System:** Users can click on the 2D map to define a path.
*   **Path Following:** Uses a **Proportional (P) Controller** to calculate the required steering angle to reach the next waypoint.
*   **Obstacle Avoidance:** Dynamically pauses the mission if an obstacle blocks the path.

---

## 4. User Manual

### 4.1 Getting Started
1.  Navigate to the deployment URL.
2.  Wait for the 3D environment to load (approx. 2-3 seconds).
3.  The dashboard will initialize with the robot in the "Idle" state.

### 4.2 Tele-Operation (Manual Control)
*   **W / Up Arrow:** Move Forward
*   **S / Down Arrow:** Move Backward
*   **A / Left Arrow:** Turn Left
*   **D / Right Arrow:** Turn Right
*   **Spacebar:** Emergency Stop
*   **Shift:** Boost Mode (2x Speed)

### 4.3 Autonomous Missions
1.  Scroll down to the "Mission Planner" panel.
2.  Click "Add Waypoint" to enable editing mode.
3.  Click anywhere on the 2D canvas to set path points.
4.  Click "Execute Mission" to start autonomous driving.
5.  The robot will navigate to each point sequentially.

### 4.4 Simulating Faults
1.  Locate the "Fault Injection" panel.
2.  Click "Trigger Fault" next to any component (e.g., "Left Motor").
3.  Observe the system's reaction (e.g., robot pulls to the left, alert triggers).
4.  Click "Repair" to restore functionality.

---

## 5. API Documentation

The backend exposes the following RESTful endpoints:

### 5.1 Health Check
*   **Endpoint:** `GET /health`
*   **Description:** Returns the operational status of the server.
*   **Response:**
    ```json
    {
      "status": "healthy",
      "timestamp": "2025-11-30T22:00:00.000Z",
      "uptime": 123.45
    }
    ```

### 5.2 System Status
*   **Endpoint:** `GET /api/status`
*   **Description:** Returns enabled features and version info.
*   **Response:**
    ```json
    {
      "online": true,
      "version": "1.0.0",
      "features": ["collision-detection", "alert-system", ...]
    }
    ```

---

## 6. Deployment Guide (Azure)

### 6.1 Prerequisites
*   Azure Subscription
*   Node.js 18 LTS Runtime

### 6.2 Deployment Steps
1.  **Prepare Package:** Zip all root files (excluding `node_modules`).
2.  **Create Web App:** Provision an Azure App Service (Basic B1 or Free F1).
3.  **Upload:** Use Kudu (ZipDeploy) or Azure CLI to upload the package.
4.  **Install Dependencies:** Azure automatically runs `npm install`.
5.  **Verify:** Access the public URL.

---

## 7. Troubleshooting

| Issue | Probable Cause | Solution |
| :--- | :--- | :--- |
| **App Error (503)** | Server crashing or starting | Check Azure logs. Ensure Node 18 is selected. |
| **3D View Black** | WebGL disabled | Enable hardware acceleration in browser settings. |
| **"Network Offline"** | WebSocket blocked | Check firewall/proxy settings. |
| **Robot Won't Move** | Emergency Stop active | Press "Reset System" or check for active collision alerts. |

---

**End of Documentation**
