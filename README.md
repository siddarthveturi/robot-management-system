# Robot Management System - Azure Deployment Guide

Production-grade robot management system with **6 intelligent alerts**, advanced sensors, and autonomous navigation.

## 🚀 Quick Deploy to Azure App Service

### Prerequisites
- Azure subscription
- Azure CLI or Azure Portal access
- Node.js 18+ (for local testing)

### Deployment Steps

#### Option 1: Azure Portal (Recommended)
1. Create a new **Web App** in Azure Portal
   - Runtime: Node 18 LTS
   - Operating System: Linux or Windows
   - Region: Choose closest to you

2. Deploy the code:
   ```bash
   # Zip the entire project
   zip -r deploy.zip . -x "node_modules/*" ".git/*"
   
   # Or use PowerShell
   Compress-Archive -Path * -DestinationPath deploy.zip
   ```

3. Upload via Azure Portal:
   - Go to your App Service → Deployment Center
   - Choose "Local Git" or "ZIP Deploy"
   - Upload `deploy.zip`

4. Configure App Settings (if needed):
   - `NODE_ENV`: production
   - `PORT`: (auto-configured by Azure)

#### Option 2: Azure CLI
```bash
# Login to Azure
az login

# Create resource group
az group create --name robot-management-rg --location eastus

# Create App Service Plan
az appservice plan create --name robot-plan --resource-group robot-management-rg --sku B1 --is-linux

# Create Web App
az webapp create --resource-group robot-management-rg --plan robot-plan --name <your-app-name> --runtime "NODE|18-lts"

# Deploy from local zip
az webapp deployment source config-zip --resource-group robot-management-rg --name <your-app-name> --src deploy.zip
```

### Local Testing
```bash
# Install dependencies
npm install

# Start server
npm start

# Access at http://localhost:8080
```

### Development Mode
```bash
npm run dev  # Uses nodemon for auto-reload
```

## 📂 Project Structure
```
robot-management/
├── server.js              # Express backend server
├── package.json           # Node dependencies
├── web.config            # Azure IIS configuration
├── .gitignore            # Excluded files
└── public/               # Static frontend files
    ├── index.html        # Main application
    ├── styles.css        # Dark glassmorphic theme
    ├── app.js            # Main orchestrator
    ├── alert-system.js   # 🆕 6 intelligent alerts
    ├── robot-simulator.js # 3D Three.js simulation
    ├── imu-sensor.js     # IMU 9-axis sensor
    ├── lidar-scanner.js  # 360° Lidar
    ├── network-diagnostics.js
    ├── fault-injection.js
    └── ... (all other modules)
```

## ✨ Features
- ✅ **6 Intelligent Alerts** (Battery, Temperature, Network, Collision Warning, Collision Impact, Component Failure)
- ✅ **Production-Grade Sensors** (IMU, Lidar 360°, Network, MTBF)
- ✅ **3D Robot Simulation** (Three.js with AABB collision)
- ✅ **Autonomous Mission Planning**
- ✅ **Real-time Analytics** (Chart.js dashboards)
- ✅ **Health Monitoring** (Battery, CPU, Motors, Components)
- ✅ **Obstacle Detection & Avoidance**

## 🌐 Backend Endpoints

### Health Check
```
GET /health
Response: { status: "healthy", timestamp: "...", uptime: 123 }
```

### API Status
```
GET /api/status
Response: { online: true, version: "1.0.0", features: [...] }
```

### Static Files
All frontend files served from `/public`

## 🔧 Configuration

### Environment Variables
- `PORT`: Server port (default: 8080, Azure auto-configures)
- `NODE_ENV`: Environment (development/production)

### Azure App Settings
Set these in Azure Portal → Configuration:
- `WEBSITE_NODE_DEFAULT_VERSION`: ~18
- `SCM_DO_BUILD_DURING_DEPLOYMENT`: true

## 📊 Performance
- **Compression**: Enabled (gzip)
- **Caching**: 1-day cache for static assets
- **Security Headers**: X-Frame-Options, X-XSS-Protection, Nosniff

## 🛠️ Troubleshooting

### App doesn't start
- Check logs: Azure Portal → App Service → Log stream
- Verify `package.json` has correct start script
- Ensure Node version is 18+

### Files not loading
- Clear browser cache
- Check `public/` directory contains all files
- Verify `web.config` is present (for Windows)

### 502 Bad Gateway
- App may be starting (wait 30-60 seconds)
- Check app settings for correct Node version
- Review application logs

## 📝 Development Notes
- **CDN Dependencies**: Three.js and Chart.js loaded from CDN (no installation needed)
- **Pure Frontend Logic**: All robot simulation runs client-side
- **Zero Database**: Stateless backend, perfect for scaling
- **Mobile Responsive**: Works on all devices

## 🚨 Alert System
The system monitors:
1. **Battery Critical** - Auto-stops at <5%
2. **High Temperature** - Auto-reduces speed at >80°C
3. **Poor Network** - Connection quality <40%
4. **Collision Warning** - Lidar detects obstacle <0.5m
5. **Obstacle Collision** - 💥 Physical impact detected (NEW!)
6. **Component Failure** - MTBF-based failure tracking

## 📞 Support
For issues or questions, check the Azure logs and verify all files are correctly deployed.

---

**Version**: 1.0.0  
**License**: MIT  
**Platform**: Azure App Service (Node.js 18 LTS)
