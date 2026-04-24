import React, { useEffect, useRef, useState, useCallback } from "react";
import * as THREE from "three";
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

// ----------------------------------------------------------------------
// Building Positions - STRAIGHT ALIGNED GRID (No crossing/overlap)
// ----------------------------------------------------------------------

const BUILDINGS = [
  { id: 1, name: "Apt 101", position: [-5, 0, -5], scale: 0.20, rotation: [0, -0.1, 0] },
  { id: 2, name: "Apt 204", position: [5, 0, -5], scale: 0.20, rotation: [0, 0.1, 0] },
  { id: 3, name: "Apt 302", position: [-5, 0, 5], scale: 0.20, rotation: [0, -0.1, 0] },
  { id: 4, name: "Apt 405", position: [5, 0, 5], scale: 0.20, rotation: [0, 0.1, 0] },
];

// ----------------------------------------------------------------------
// Apartment Data for Sidebar
// ----------------------------------------------------------------------

const APARTMENTS = [
  {
    id: "101", name: "Apt 101",  
    energy: 28.4, monthly: 620, quota: 800, 
    devices: 18, totalDevices: 21, color: "#C9A35F", accentDark: "#a07830", 
    floors: 4, winCols: 3, connectivity: "100%",
    type: "Premium Suite",
    alerts: [{ type: "warn", msg: "High energy spike ↑38%", time: "08:52 AM" }],
    hourlyData: [1.2, 0.9, 0.8, 0.7, 0.9, 1.4, 2.1, 2.8, 3.2, 3.6, 3.1, 2.9, 3.4, 3.1, 2.8, 3.0, 2.7, 2.5, 2.2, 1.9, 1.6, 3.4, 3.1, 1.2],
    yesterdayData: [1.0, 0.7, 0.7, 1.2, 2.5, 2.8, 3.0, 2.5, 2.4, 2.0, 2.2, 1.4, 2.8, 2.6, 2.4, 2.6, 2.3, 2.1, 1.8, 1.6, 1.4, 2.9, 2.6, 1.0],
    weeklyAvgData: [0.9, 0.7, 0.6, 1.1, 2.4, 2.7, 2.8, 2.3, 2.2, 1.8, 2.6, 1.4, 2.5, 2.3, 2.1, 2.2, 2.0, 1.8, 1.5, 1.3, 1.1, 2.5, 2.2, 0.9],
  },
  {
    id: "204", name: "Apt 204",  
    energy: 21.6, monthly: 490, quota: 800, 
    devices: 14, totalDevices: 21, color: "#2E96FD", accentDark: "#1a70cc", 
    floors: 3, winCols: 2, connectivity: "95.2%",
    type: "Executive Unit",
    alerts: [{ type: "warn", msg: "Smart plug unresponsive", time: "07:30 AM" }],
    hourlyData: [0.8, 0.7, 0.6, 0.6, 0.8, 1.0, 1.6, 2.1, 2.4, 2.7, 2.3, 2.1, 2.5, 2.3, 2.0, 2.2, 2.0, 1.8, 1.6, 1.4, 1.2, 2.8, 2.3, 1.0],
    yesterdayData: [0.7, 0.5, 0.5, 0.9, 1.9, 2.1, 2.3, 1.8, 1.8, 1.4, 2.0, 1.0, 2.2, 2.0, 1.8, 1.9, 1.7, 1.5, 1.3, 1.1, 0.9, 2.5, 2.0, 0.8],
    weeklyAvgData: [0.6, 0.5, 0.5, 0.8, 1.7, 2.0, 2.1, 1.7, 1.7, 1.3, 2.0, 0.9, 1.9, 1.7, 1.5, 1.6, 1.4, 1.2, 1.0, 0.8, 0.7, 2.1, 1.7, 0.7],
  },
  {
    id: "302", name: "Apt 302",  
    energy: 18.9, monthly: 420, quota: 800,  
    devices: 15, totalDevices: 21, color: "#4CAF50", accentDark: "#2d8c3a", 
    floors: 5, winCols: 3, connectivity: "88.9%",
    type: "Garden View",
    alerts: [{ type: "danger", msg: "AC unit offline — needs maintenance", time: "09:14 AM" }],
    hourlyData: [0.7, 0.6, 0.6, 0.5, 0.7, 0.9, 1.4, 1.8, 2.1, 2.3, 2.0, 1.8, 2.1, 1.9, 1.8, 1.9, 1.7, 1.6, 1.4, 1.2, 1.0, 2.4, 2.0, 0.8],
    yesterdayData: [0.6, 0.5, 0.4, 0.8, 1.7, 1.9, 2.0, 1.7, 1.6, 1.3, 1.8, 0.9, 1.9, 1.7, 1.5, 1.6, 1.4, 1.2, 1.0, 0.8, 0.7, 2.1, 1.7, 0.6],
    weeklyAvgData: [0.5, 0.4, 0.4, 0.7, 1.5, 1.7, 1.8, 1.5, 1.4, 1.2, 1.8, 0.8, 1.6, 1.4, 1.3, 1.3, 1.1, 0.9, 0.8, 0.6, 0.6, 1.8, 1.5, 0.5],
  },
  {
    id: "405", name: "Apt 405",  
    energy: 2.1, monthly: 52, quota: 800, 
    devices: 2, totalDevices: 21, color: "#9CA3AF", accentDark: "#6B7280", 
    floors: 3, winCols: 2, connectivity: "9.5%",
    type: "Vacant Unit",
    alerts: [],
    hourlyData: Array(24).fill(0.1),
    yesterdayData: Array(24).fill(0.1),
    weeklyAvgData: Array(24).fill(0.1),
  },
];

// ----------------------------------------------------------------------
// Energy Chart Popup Component
// ----------------------------------------------------------------------

const EnergyChartPopup = ({ apartment, onClose, theme, isDark }) => {
  const [chartType, setChartType] = useState("today");
  
  if (!apartment) return null;

  const hourLabels = ['12 AM', '2 AM', '4 AM', '6 AM', '8 AM', '10 AM', '12 PM', '2 PM', '4 PM', '6 PM', '8 PM', '10 PM'];
  
  const getChartData = () => {
    let data;
    switch(chartType) {
      case "today": data = apartment.hourlyData; break;
      case "yesterday": data = apartment.yesterdayData; break;
      case "avg": data = apartment.weeklyAvgData; break;
      default: data = apartment.hourlyData;
    }
    
    const aggregatedData = [];
    for (let i = 0; i < 12; i++) {
      const avg = (data[i * 2] + data[i * 2 + 1]) / 2;
      aggregatedData.push({
        hour: hourLabels[i],
        energy: parseFloat(avg.toFixed(1)),
      });
    }
    return aggregatedData;
  };

  const chartData = getChartData();
  const cardBg = theme?.colors?.card2 || (isDark ? "#2A2A2E" : "#F4F4F4");
  const textColor = theme?.colors?.text || (isDark ? "#F5F5F5" : "#1C1C1E");
  const textSecondary = theme?.colors?.textSecondary || (isDark ? "#B3B3B3" : "#6B6B6B");
  const borderColor = theme?.colors?.border || "#CBCED4";

  return (
    <div 
      className="chart-popup-overlay"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: "rgba(0, 0, 0, 0.85)",
        zIndex: 1001,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backdropFilter: "blur(8px)",
        padding: "20px",
      }}
    >
      <div 
        className="chart-popup-container"
        style={{
          background: theme?.colors?.secondary || (isDark ? "#1E1E22" : "#FFFFFF"),
          border: `1px solid ${apartment.color}66`,
          borderRadius: 24,
          width: "100%",
          maxWidth: 800,
          maxHeight: "90vh",
          overflowY: "auto",
          animation: "popupSlideIn 0.3s cubic-bezier(0.34, 1.36, 0.64, 1)",
        }}
      >
        <div style={{
          padding: "20px 24px",
          borderBottom: `1px solid ${theme?.colors?.divider1 || (isDark ? "#2A2A2E" : "#D8D2CA")}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          position: "sticky",
          top: 0,
          background: theme?.colors?.secondary || (isDark ? "#1E1E22" : "#FFFFFF"),
          zIndex: 2,
          borderRadius: "24px 24px 0 0",
        }}>
          <div>
            <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: apartment.color }} />
            <div style={{ fontSize: 20, fontWeight: 700, color: textColor }}>Energy Consumption Trend</div>
            <div style={{ fontSize: 13, color: textSecondary, marginTop: 4 }}>{apartment.name} · {apartment.type}</div>
          </div>
          <button 
            onClick={onClose}
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              border: `1px solid ${borderColor}`,
              background: cardBg,
              cursor: "pointer",
              fontSize: 18,
              color: textSecondary,
              transition: "all 0.2s",
            }}
          >
            ✕
          </button>
        </div>

        <div style={{ padding: "16px 24px 0", display: "flex", gap: 12, borderBottom: `1px solid ${theme?.colors?.divider1 || (isDark ? "#2A2A2E" : "#D8D2CA")}` }}>
          {[
            { id: "today", label: "Today" },
            { id: "yesterday", label: "Yesterday" },
            { id: "avg", label: "7-Day Avg" }
          ].map((type) => (
            <button
              key={type.id}
              onClick={() => setChartType(type.id)}
              style={{
                padding: "10px 24px",
                borderRadius: 24,
                fontSize: 14,
                fontWeight: 600,
                cursor: "pointer",
                border: "none",
                background: chartType === type.id ? apartment.color : "transparent",
                color: chartType === type.id ? "#fff" : textSecondary,
                transition: "all 0.2s",
                marginBottom: -1,
              }}
            >
              {type.label}
            </button>
          ))}
        </div>

        <div style={{ padding: "24px" }}>
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
            gap: 12,
            marginBottom: 24,
          }}>
            <div style={{ background: cardBg, borderRadius: 16, padding: "16px", border: `1px solid ${borderColor}` }}>
              <div style={{ fontSize: 11, color: textSecondary, marginBottom: 6 }}>Total Energy</div>
              <div style={{ fontSize: 28, fontWeight: 700, color: apartment.color }}>
                {chartData.reduce((sum, d) => sum + d.energy, 0).toFixed(1)} <span style={{ fontSize: 14 }}>kWh</span>
              </div>
            </div>
            <div style={{ background: cardBg, borderRadius: 16, padding: "16px", border: `1px solid ${borderColor}` }}>
              <div style={{ fontSize: 11, color: textSecondary, marginBottom: 6 }}>Peak Usage</div>
              <div style={{ fontSize: 28, fontWeight: 700, color: "#F4C430" }}>
                {Math.max(...chartData.map(d => d.energy)).toFixed(1)} <span style={{ fontSize: 14 }}>kWh</span>
              </div>
            </div>
            <div style={{ background: cardBg, borderRadius: 16, padding: "16px", border: `1px solid ${borderColor}` }}>
              <div style={{ fontSize: 11, color: textSecondary, marginBottom: 6 }}>Average</div>
              <div style={{ fontSize: 28, fontWeight: 700, color: "#4CAF50" }}>
                {(chartData.reduce((sum, d) => sum + d.energy, 0) / 12).toFixed(1)} <span style={{ fontSize: 14 }}>kWh</span>
              </div>
            </div>
          </div>

          <div style={{ background: cardBg, borderRadius: 20, padding: 20, border: `1px solid ${borderColor}` }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: textColor, marginBottom: 20, textAlign: "center" }}>
              {chartType === "today" ? "Today's Energy Consumption" : chartType === "yesterday" ? "Yesterday's Energy Consumption" : "7-Day Average"}
            </div>
            <div style={{ width: "100%", height: 350 }}>
              <ResponsiveContainer>
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorEnergy" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={apartment.color} stopOpacity={0.4}/>
                      <stop offset="95%" stopColor={apartment.color} stopOpacity={0.02}/>
                    </linearGradient>
                  </defs>
                  <XAxis 
                    dataKey="hour" 
                    tick={{ fill: textSecondary, fontSize: 10 }}
                    axisLine={{ stroke: borderColor }}
                    tickLine={false}
                    interval={2}
                  />
                  <YAxis 
                    tick={{ fill: textSecondary, fontSize: 10 }}
                    axisLine={{ stroke: borderColor }}
                    tickLine={false}
                    label={{ value: 'kWh', angle: -90, position: 'insideLeft', fill: textSecondary, fontSize: 11 }}
                  />
                  <Tooltip 
                    contentStyle={{
                      background: cardBg,
                      border: `1px solid ${apartment.color}`,
                      borderRadius: 12,
                      padding: "8px 12px",
                    }}
                    labelStyle={{ color: textColor, fontWeight: 600 }}
                    formatter={(value) => [`${value} kWh`, 'Energy']}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="energy" 
                    stroke={apartment.color}
                    strokeWidth={3}
                    fill="url(#colorEnergy)"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="energy" 
                    stroke={apartment.color}
                    strokeWidth={2}
                    dot={{ fill: apartment.color, r: 4, strokeWidth: 2, stroke: cardBg }}
                    activeDot={{ r: 7, fill: apartment.color }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ----------------------------------------------------------------------
// Main Component
// ----------------------------------------------------------------------

export default function Building3DView({ theme: externalTheme }) {
  // Theme handling
  const [isDark, setIsDark] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [selectedApt, setSelectedApt] = useState(null);
  const [showChartPopup, setShowChartPopup] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [isMobile, setIsMobile] = useState(false);
  
  // Check for mobile view
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);
  
  // Detect theme
  useEffect(() => {
    if (externalTheme) {
      setIsDark(externalTheme.mode === 'dark');
    } else {
      const isDarkMode = document.documentElement.classList.contains('dark') || 
                        (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
      setIsDark(isDarkMode);
      
      const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
          if (mutation.attributeName === 'class') {
            setIsDark(document.documentElement.classList.contains('dark'));
          }
        });
      });
      observer.observe(document.documentElement, { attributes: true });
      return () => observer.disconnect();
    }
  }, [externalTheme]);
  
  const mountRef = useRef(null);
  const rendererRef = useRef(null);
  const frameRef = useRef(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const buildingsRef = useRef([]);
  const raycaster = useRef(new THREE.Raycaster());
  const mouse = useRef(new THREE.Vector2());
  const lightsRef = useRef({});
  
  // Camera controls
  const rotY = useRef(-0.65);
  const rotX = useRef(0.38);
  const targetY = useRef(-0.65);
  const targetX = useRef(0.38);
  const autoRotate = useRef(true);
  const dragging = useRef(false);
  const prevMouse = useRef({ x: 0, y: 0 });
  const autoRotateTimer = useRef(null);

  // Handle building click
  const handleBuildingClick = useCallback((index) => {
    setSelectedApt(APARTMENTS[index]);
    setActiveTab("overview");
    setShowChartPopup(false);
  }, []);

  const handleCloseSidebar = useCallback(() => {
    setSelectedApt(null);
    setShowChartPopup(false);
  }, []);

  // Load GLB buildings
  const loadBuildings = useCallback((scene) => {
    const loader = new GLTFLoader();
    
    const modelPaths = [
      '/models/building.glb',
      '/building.glb',
      '/assets/models/building.glb',
      '/static/models/building.glb'
    ];
    
    let attemptIndex = 0;
    
    const tryLoad = (paths) => {
      if (attemptIndex >= paths.length) {
        console.error('Failed to load building model');
        setLoadError('Could not load building model. Please check if /models/building.glb exists.');
        setIsLoading(false);
        return;
      }
      
      const path = paths[attemptIndex];
      console.log(`Attempting to load model from: ${path}`);
      
      loader.load(path, (gltf) => {
        BUILDINGS.forEach((building, index) => {
          const clonedScene = gltf.scene.clone(true);
          
          clonedScene.position.set(building.position[0], building.position[1], building.position[2]);
          clonedScene.scale.set(building.scale, building.scale, building.scale);
          clonedScene.rotation.set(building.rotation[0], building.rotation[1], building.rotation[2]);
          
          clonedScene.traverse((child) => {
            if (child.isMesh) {
              child.castShadow = true;
              child.receiveShadow = true;
              if (child.material) {
                child.material.needsUpdate = true;
              }
            }
          });
          
          clonedScene.userData = { buildingId: building.id, name: building.name, aptIndex: index };
          scene.add(clonedScene);
          buildingsRef.current.push(clonedScene);
        });
        
        console.log("4 buildings loaded successfully");
        setIsLoading(false);
        setLoadError(null);
      }, undefined, (error) => {
        console.warn(`Failed to load from ${path}:`, error);
        attemptIndex++;
        tryLoad(paths);
      });
    };
    
    tryLoad(modelPaths);
  }, []);

  // Setup realistic physically-based lighting system (FULL LIGHTS - NO ROADS)
  const setupLighting = useCallback((scene, darkMode) => {
    if (lightsRef.current.ambient) scene.remove(lightsRef.current.ambient);
    if (lightsRef.current.sun) scene.remove(lightsRef.current.sun);
    
    const ambientLight = new THREE.AmbientLight(
      darkMode ? 0x2a2a35 : 0xe8e0d8,
      darkMode ? 0.55 : 0.65
    );
    scene.add(ambientLight);
    lightsRef.current.ambient = ambientLight;
    
    const sunLight = new THREE.DirectionalLight(darkMode ? 0xfff5e6 : 0xfff8ed, darkMode ? 1.1 : 1.4);
    sunLight.position.set(14, 22, 10);
    sunLight.castShadow = true;
    sunLight.receiveShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 0.5;
    sunLight.shadow.camera.far = 45;
    sunLight.shadow.camera.left = -15;
    sunLight.shadow.camera.right = 15;
    sunLight.shadow.camera.top = 15;
    sunLight.shadow.camera.bottom = -15;
    scene.add(sunLight);
    lightsRef.current.sun = sunLight;
    
    const fillLight = new THREE.PointLight(darkMode ? 0x557799 : 0xc9a778, darkMode ? 0.4 : 0.5);
    fillLight.position.set(0, -2, 0);
    scene.add(fillLight);
  }, []);

  // Setup environment - Ground and decorative elements only (NO ROADS)
  const setupEnvironment = useCallback((scene, darkMode) => {
    // Remove previous environment objects
    const toRemove = [];
    scene.children.forEach(child => {
      if (child.userData && child.userData.isEnvironment) {
        toRemove.push(child);
      }
    });
    toRemove.forEach(child => scene.remove(child));
    
    // Ground plane - lush green grass look
    const groundMat = new THREE.MeshStandardMaterial({ 
      color: darkMode ? 0x18181c : 0xf0eae3,
      roughness: 0.75, 
      metalness: 0.03,
    });
    const groundPlane = new THREE.Mesh(new THREE.PlaneGeometry(42, 42), groundMat);
    groundPlane.rotation.x = -Math.PI / 2;
    groundPlane.position.y = -0.12;
    groundPlane.receiveShadow = true;
    groundPlane.userData = { isEnvironment: true };
    scene.add(groundPlane);
    
    // Subtle grid helper for reference (barely visible)
    const gridHelper = new THREE.GridHelper(40, 20, darkMode ? 0x4a6a4a : 0xa0c0a0, darkMode ? 0x2a4a2a : 0xc0d8c0);
    gridHelper.position.y = -0.12;
    gridHelper.material.transparent = true;
    gridHelper.material.opacity = darkMode ? 0.15 : 0.2;
    gridHelper.userData = { isEnvironment: true };
    scene.add(gridHelper);
    
    // Decorative bushes/hedges around buildings
    const bushMat = new THREE.MeshStandardMaterial({ 
      color: darkMode ? 0x3a6a3a : 0x6a9a4a, 
      roughness: 0.6,
      emissive: darkMode ? 0x1a3a1a : 0x2a5a2a,
      emissiveIntensity: 0.03
    });
    
    const bushPositions = [
      [-9.5, -9.5], [-6.5, -9.5], [6.5, -9.5], [9.5, -9.5],
      [-9.5, 9.5], [-6.5, 9.5], [6.5, 9.5], [9.5, 9.5],
      [-11, -4.5], [11, -4.5], [-11, 4.5], [11, 4.5],
      [-4.5, -11], [4.5, -11], [-4.5, 11], [4.5, 11]
    ];
    
    bushPositions.forEach(([x, z]) => {
      const bush = new THREE.Mesh(new THREE.SphereGeometry(0.35, 7, 7), bushMat);
      bush.position.set(x, 0.08, z);
      bush.castShadow = true;
      bush.receiveShadow = true;
      bush.userData = { isEnvironment: true };
      scene.add(bush);
    });
    
    // Small flowers/plants (colorful accents)
    const flowerMat = new THREE.MeshStandardMaterial({ 
      color: darkMode ? 0xaa66cc : 0xdd88ff, 
      emissiveIntensity: 0.1
    });
    
    const flowerPositions = [
      [-10.5, -7.5], [-7.5, -10.5], [7.5, -10.5], [10.5, -7.5],
      [-10.5, 7.5], [-7.5, 10.5], [7.5, 10.5], [10.5, 7.5]
    ];
    
    flowerPositions.forEach(([x, z]) => {
      const flower = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.18, 6), flowerMat);
      flower.position.set(x, 0.05, z);
      flower.castShadow = true;
      flower.userData = { isEnvironment: true };
      scene.add(flower);
    });
    
    // REALISTIC STREET LAMPS - With point lights
    const poleMat = new THREE.MeshStandardMaterial({ 
      color: darkMode ? 0x4a5560 : 0x7a6a54, 
      metalness: 0.75, 
      roughness: 0.35
    });
    
    const lampHeadMat = new THREE.MeshStandardMaterial({ 
      color: darkMode ? 0xbbaa77 : 0xc9a35f, 
      metalness: 0.85, 
      roughness: 0.25,
      emissive: darkMode ? 0xc9a35f : 0xd4b070,
      emissiveIntensity: darkMode ? 0.45 : 0.3
    });
    
    const lampGlowMat = new THREE.MeshStandardMaterial({ 
      color: 0xffcc88, 
      emissive: 0xffaa55, 
      emissiveIntensity: darkMode ? 0.7 : 0.5,
      transparent: true,
      opacity: 0.85
    });
    
    const lampPositions = [
      { pos: [-4.5, -4.5], angle: 0 },
      { pos: [4.5, -4.5], angle: 0 },
      { pos: [-4.5, 4.5], angle: 0 },
      { pos: [4.5, 4.5], angle: 0 },
      { pos: [-10, -10], angle: 0.2 },
      { pos: [10, -10], angle: -0.2 },
      { pos: [-10, 10], angle: 0.2 },
      { pos: [10, 10], angle: -0.2 },
      { pos: [-11.5, -2.5], angle: 0.1 },
      { pos: [-2.5, -11.5], angle: 0.1 },
      { pos: [2.5, -11.5], angle: -0.1 },
      { pos: [11.5, -2.5], angle: -0.1 },
      { pos: [-11.5, 2.5], angle: 0.1 },
      { pos: [-2.5, 11.5], angle: 0.1 },
      { pos: [2.5, 11.5], angle: -0.1 },
      { pos: [11.5, 2.5], angle: -0.1 }
    ];
    
    lampPositions.forEach(({ pos, angle }) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 3.0, 6), poleMat);
      pole.position.set(pos[0], 1.5, pos[1]);
      pole.castShadow = true;
      pole.userData = { isEnvironment: true };
      scene.add(pole);
      
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.08, 0.32), poleMat);
      arm.position.set(pos[0] + 0.45, 3.05, pos[1]);
      arm.rotation.z = angle * 0.3;
      arm.castShadow = true;
      arm.userData = { isEnvironment: true };
      scene.add(arm);
      
      const lampHead = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.1, 0.42), lampHeadMat);
      lampHead.position.set(pos[0] + 0.78, 3.02, pos[1]);
      lampHead.rotation.z = angle * 0.2;
      lampHead.castShadow = true;
      lampHead.userData = { isEnvironment: true };
      scene.add(lampHead);
      
      const lampGlow = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), lampGlowMat);
      lampGlow.position.set(pos[0] + 0.78, 2.98, pos[1]);
      lampGlow.castShadow = false;
      lampGlow.userData = { isEnvironment: true };
      scene.add(lampGlow);
      
      // Point light at each lamp for realistic illumination
      const pointLight = new THREE.PointLight(darkMode ? 0xffaa66 : 0xffcc88, darkMode ? 0.6 : 0.45);
      pointLight.position.set(pos[0] + 0.78, 2.7, pos[1]);
      pointLight.distance = 14;
      pointLight.decay = 1.4;
      pointLight.castShadow = false;
      pointLight.userData = { isEnvironment: true, isLampLight: true };
      scene.add(pointLight);
    });
    
    // Ambient particles (dust motes / fireflies)
    const particleCount = 300;
    const particlesGeometry = new THREE.BufferGeometry();
    const particlesPositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      particlesPositions[i * 3] = (Math.random() - 0.5) * 48;
      particlesPositions[i * 3 + 1] = Math.random() * 7;
      particlesPositions[i * 3 + 2] = (Math.random() - 0.5) * 48;
    }
    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(particlesPositions, 3));
    const particlesMat = new THREE.PointsMaterial({ 
      color: darkMode ? 0xc9a35f : 0xb89a6a, 
      size: 0.04, 
      transparent: true, 
      opacity: darkMode ? 0.15 : 0.1,
      blending: THREE.AdditiveBlending
    });
    const particles = new THREE.Points(particlesGeometry, particlesMat);
    particles.userData = { isEnvironment: true };
    scene.add(particles);
    
    lightsRef.current.particles = particles;
  }, []);

  // Three.js Initialization
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth;
    const height = container.clientHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(isDark ? 0x0a0a1a : 0xe8f0e0);
    scene.fog = new THREE.FogExp2(isDark ? 0x0a0a1a : 0xe8f0e0, 0.008);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 80);
    camera.position.set(16, 11, 18);
    camera.lookAt(0, 1.2, 0);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(isDark ? 0x0a0a1a : 0xe8f0e0);
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    setupLighting(scene, isDark);
    setupEnvironment(scene, isDark);
    loadBuildings(scene);

    let time = 0;
    
    const animate = () => {
      frameRef.current = requestAnimationFrame(animate);
      time += 0.008;
      
      rotY.current += (targetY.current - rotY.current) * 0.055;
      rotX.current += (targetX.current - rotX.current) * 0.055;
      
      if (autoRotate.current) {
        targetY.current += 0.0012;
      }
      
      const distance = 19.5;
      const cameraX = distance * Math.sin(rotY.current) * Math.cos(rotX.current);
      const cameraY = distance * Math.sin(rotX.current) + 2.8;
      const cameraZ = distance * Math.cos(rotY.current) * Math.cos(rotX.current);
      
      camera.position.set(cameraX, cameraY, cameraZ);
      camera.lookAt(0, 1.2, 0);
      
      // Animate particles
      if (lightsRef.current.particles) {
        lightsRef.current.particles.rotation.y += 0.0005;
        lightsRef.current.particles.rotation.x = Math.sin(time * 0.1) * 0.03;
      }
      
      renderer.render(scene, camera);
    };
    
    animate();

    // Raycaster for clicking on buildings
    const getClickedBuildingIndex = (clientX, clientY) => {
      const rect = container.getBoundingClientRect();
      mouse.current.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      mouse.current.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.current.setFromCamera(mouse.current, camera);
      
      const meshes = [];
      buildingsRef.current.forEach(group => {
        group.traverse(child => { if (child.isMesh) meshes.push(child); });
      });
      const hits = raycaster.current.intersectObjects(meshes);
      if (!hits.length) return null;
      
      let obj = hits[0].object;
      while (obj && !obj.parent?.userData?.buildingId && obj.parent !== scene) {
        obj = obj.parent;
      }
      const buildingGroup = obj.parent || obj;
      if (buildingGroup.userData && buildingGroup.userData.buildingId !== undefined) {
        return buildingGroup.userData.buildingId - 1;
      }
      return null;
    };

    const onMouseDown = (e) => {
      dragging.current = false;
      prevMouse.current = { x: e.clientX, y: e.clientY };
      autoRotate.current = false;
      clearTimeout(autoRotateTimer.current);
    };

    const onMouseMove = (e) => {
      const dx = e.clientX - prevMouse.current.x;
      const dy = e.clientY - prevMouse.current.y;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) dragging.current = true;
      
      if (dragging.current && e.buttons === 1) {
        targetY.current += dx * 0.0055;
        targetX.current = Math.max(0.18, Math.min(0.68, targetX.current - dy * 0.005));
        prevMouse.current = { x: e.clientX, y: e.clientY };
      } else {
        const idx = getClickedBuildingIndex(e.clientX, e.clientY);
        setHoveredIdx(idx !== null ? idx : null);
        container.style.cursor = idx !== null ? "pointer" : "grab";
      }
    };

    const onMouseUp = (e) => {
      if (!dragging.current) {
        const idx = getClickedBuildingIndex(e.clientX, e.clientY);
        if (idx !== null) {
          handleBuildingClick(idx);
        }
      }
      autoRotateTimer.current = setTimeout(() => { autoRotate.current = true; }, 4000);
    };

    const onMouseLeave = () => {
      setHoveredIdx(null);
      container.style.cursor = "grab";
    };

    container.addEventListener("mousedown", onMouseDown);
    container.addEventListener("mousemove", onMouseMove);
    container.addEventListener("mouseup", onMouseUp);
    container.addEventListener("mouseleave", onMouseLeave);
    container.style.cursor = "grab";

    const handleResize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(frameRef.current);
      clearTimeout(autoRotateTimer.current);
      window.removeEventListener("resize", handleResize);
      if (container) {
        container.removeEventListener("mousedown", onMouseDown);
        container.removeEventListener("mousemove", onMouseMove);
        container.removeEventListener("mouseup", onMouseUp);
        container.removeEventListener("mouseleave", onMouseLeave);
      }
      if (rendererRef.current) {
        rendererRef.current.dispose();
      }
      if (container && rendererRef.current?.domElement) {
        container.removeChild(rendererRef.current.domElement);
      }
    };
  }, [loadBuildings, setupLighting, setupEnvironment, isDark, handleBuildingClick]);

  const themeColors = {
    colors: {
      secondary: isDark ? "#1E1E22" : "#FFFFFF",
      card2: isDark ? "#2A2A2E" : "#F4F4F4",
      text: isDark ? "#F5F5F5" : "#1C1C1E",
      textSecondary: isDark ? "#B3B3B3" : "#6B6B6B",
      border: "#CBCED4",
      divider1: isDark ? "#2A2A2E" : "#D8D2CA",
      primaryBrand: "#C9A35F",
      background: isDark ? "#0a0a1a" : "#e8f0e0",
      yellow: "#F4C430",
      green: "#4CAF50",
      red: "#D92D20",
      redVeryLight: isDark ? "#2A1517" : "#FEF2F2",
      yellowLight: isDark ? "#332800" : "#FEF3C7",
    }
  };

  return (
    <div style={{ 
      fontFamily: "DM Sans, sans-serif", 
      background: themeColors.colors.background, 
      borderRadius: isMobile ? 0 : 20, 
      overflow: "hidden", 
      boxShadow: isMobile ? "none" : "0 4px 28px rgba(0,0,0,0.09)",
      height: "100%",
      display: "flex",
      flexDirection: "column",
    }}>
      {/* Header */}
      {/* Header with Apartment Quick Switcher on Right Side */}
<div style={{ 
  background: themeColors.colors.secondary, 
  padding: isMobile ? "8px 16px" : "10px 20px", 
  borderBottom: `1px solid ${themeColors.colors.divider1}`, 
  display: "flex", 
  alignItems: "center", 
  justifyContent: "space-between", 
  gap: 16,
  flexWrap: "wrap",
}}>
  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
    <div>
      <div style={{ fontSize: isMobile ? 13 : 15, fontWeight: 600, color: themeColors.colors.text, letterSpacing: -0.2 }}>
        Building View
      </div>
      <div style={{ fontSize: isMobile ? 9 : 11, color: themeColors.colors.textSecondary }}>
        Skyline Residences · Block A · 4 Units
      </div>
    </div>
  </div>
  
  {/* Apartment Quick Switcher - Right Side of Header */}
  <div style={{ 
    display: "flex",
    gap: 8,
    overflowX: "auto",
    flexShrink: 0,
    maxWidth: "60%",
  }}>
    {APARTMENTS.map((apt, i) => (
      <div 
        key={apt.id} 
        onClick={() => handleBuildingClick(i)} 
        style={{ 
          display: "flex", 
          alignItems: "center", 
          gap: 6, 
          cursor: "pointer", 
          opacity: selectedApt?.id === apt.id ? 1 : 0.6, 
          padding: "4px 10px",
          borderRadius: 20,
          background: selectedApt?.id === apt.id ? `${apt.color}15` : "transparent",
          border: selectedApt?.id === apt.id ? `1px solid ${apt.color}30` : `1px solid transparent`,
          flexShrink: 0,
          transition: "all 0.2s",
        }}
      >
        <div style={{ width: 8, height: 8, borderRadius: "50%", background: apt.color }} />
        <span style={{ fontSize: 11, fontWeight: 500, color: themeColors.colors.text }}>{apt.name}</span>
        <span style={{ fontSize: 10, color: themeColors.colors.textSecondary }}>{apt.energy} kWh</span>
      </div>
    ))}
  </div>
</div>
      

      {/* Main Body */}
      <div style={{ 
        display: "flex", 
        flexDirection: "row",
        height: 450,
        flexShrink: 0,
        position: "relative",
      }}>
        {/* 3D Canvas */}
        <div style={{ 
          flex: 1,
          height: "100%",
          position: "relative", 
          overflow: "hidden", 
          minHeight: 350,
        }}>
          <div 
            ref={mountRef} 
            style={{ 
              width: "100%", 
              height: "100%",
              cursor: "grab",
              borderRadius: 12,
            }} 
          />
          
          {/* Loading Overlay */}
          {isLoading && !loadError && (
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.4)", backdropFilter: "blur(8px)", zIndex: 20, borderRadius: 12 }}>
              <div style={{ background: isDark ? "rgba(30,30,34,0.9)" : "rgba(255,255,255,0.9)", borderRadius: 16, padding: "16px 24px", display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
                <div style={{ width: 32, height: 32, border: `3px solid ${themeColors.colors.primaryBrand}`, borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.75s linear infinite" }} />
                <span style={{ fontSize: 13, color: themeColors.colors.textSecondary }}>Loading buildings...</span>
              </div>
            </div>
          )}
          
          {/* Error Overlay */}
          {loadError && (
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.5)", backdropFilter: "blur(8px)", zIndex: 20, borderRadius: 12 }}>
              <div style={{ background: isDark ? "#1E1E22" : "#FFFFFF", borderRadius: 16, padding: "20px", textAlign: "center", maxWidth: 300 }}>
                <div style={{ fontSize: 14, fontWeight: 500, color: themeColors.colors.red, marginBottom: 8 }}>Error Loading Model</div>
                <div style={{ fontSize: 12, color: themeColors.colors.textSecondary }}>{loadError}</div>
              </div>
            </div>
          )}
          
          {/* Hover Tooltip */}
          {hoveredIdx !== null && !selectedApt && (
            <div style={{
              position: "absolute",
              top: 14,
              left: "50%",
              transform: "translateX(-50%)",
              background: isDark ? "rgba(30,30,34,0.96)" : "rgba(255,255,255,0.96)",
              backdropFilter: "blur(10px)",
              border: `1.5px solid ${APARTMENTS[hoveredIdx].color}66`,
              borderRadius: 14,
              padding: "6px 16px",
              display: "flex",
              alignItems: "center",
              gap: 8,
              pointerEvents: "none",
              boxShadow: "0 6px 24px rgba(0,0,0,0.12)",
              whiteSpace: "nowrap",
              zIndex: 5,
            }}>
              <span style={{ width: 8, height: 8, borderRadius: "50%", background: APARTMENTS[hoveredIdx].color, display: "inline-block" }} />
              <span style={{ fontWeight: 700, color: APARTMENTS[hoveredIdx].color, fontSize: 12 }}>{APARTMENTS[hoveredIdx].name}</span>
              <span style={{ color: isDark ? "#4a4a55" : "#d0c8bc" }}>|</span>
              <span style={{ color: themeColors.colors.text, fontSize: 11, fontWeight: 500 }}>{APARTMENTS[hoveredIdx].energy} kWh</span>
            </div>
          )}
          
          {/* Instruction Overlay */}
          <div style={{ position: "absolute", bottom: 14, left: "50%", transform: "translateX(-50%)", background: isDark ? "rgba(0,0,0,0.7)" : "rgba(255,255,255,0.82)", backdropFilter: "blur(6px)", border: `1px solid ${themeColors.colors.border}`, borderRadius: 20, padding: "4px 14px", fontSize: isMobile ? 9 : 11, color: themeColors.colors.textSecondary, pointerEvents: "none", whiteSpace: "nowrap", zIndex: 10 }}>
             Drag to rotate · Click any building to inspect
          </div>
          
        
         
        </div>

        {/* Sidebar */}
        {selectedApt && (
          <div 
            className="sidebar"
            style={{
              position: "absolute",
              top: 0,
              right: 0,
              bottom: 0,
              width: isMobile ? "80%" : 300,
              background: themeColors.colors.secondary,
              boxShadow: "-8px 0 32px rgba(0,0,0,0.12)",
              zIndex: 30,
              display: "flex",
              flexDirection: "column",
              overflowY: "auto",
              borderLeft: `1px solid ${themeColors.colors.divider1}`,
              animation: "slideIn 0.3s ease-out",
              borderRadius: "16px 0 0 16px",
            }}
          >
            {/* Sidebar Header */}
            <div 
              style={{ 
                padding: "20px 20px 16px",
                borderBottom: `1px solid ${themeColors.colors.divider1}`,
                background: `linear-gradient(135deg, ${selectedApt.color}08 0%, ${selectedApt.color}02 100%)`,
                position: "sticky",
                top: 0,
                zIndex: 10,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                <div>
                  <div style={{ 
                    fontSize: 24, 
                    fontWeight: 800, 
                    color: selectedApt.color,
                    letterSpacing: -0.5,
                  }}>
                    {selectedApt.name}
                  </div>
                  <div style={{ 
                    fontSize: 12, 
                    color: themeColors.colors.textSecondary, 
                    marginTop: 4,
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                  }}>
                    <span style={{ 
                      display: "inline-block",
                      width: 6,
                      height: 6,
                      borderRadius: "50%",
                      background: selectedApt.color,
                    }} />
                    {selectedApt.floors} Floors · {selectedApt.type}
                  </div>
                </div>
                <button 
                  onClick={handleCloseSidebar}
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 10,
                    border: `1px solid ${themeColors.colors.border}`,
                    background: themeColors.colors.card2,
                    cursor: "pointer",
                    fontSize: 16,
                    color: themeColors.colors.textSecondary,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    transition: "all 0.2s",
                  }}
                >
                  ✕
                </button>
              </div>
              
              {selectedApt.alerts.length > 0 && (
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 8 }}>
                  <div 
                    onClick={() => setActiveTab("alerts")}
                    style={{
                      padding: "6px 14px",
                      borderRadius: 24,
                      fontSize: 11,
                      fontWeight: 600,
                      cursor: "pointer",
                      background: themeColors.colors.yellowLight,
                      color: "#D97706",
                      border: "1px solid rgba(217,119,6,0.2)",
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                   
                    {selectedApt.alerts.length} Alert{selectedApt.alerts.length > 1 ? "s" : ""}
                    <span>→</span>
                  </div>
                </div>
              )}
            </div>

            {/* Tabs */}
            <div style={{ 
              display: "flex", 
              padding: "0 20px", 
              gap: 24,
              borderBottom: `1px solid ${themeColors.colors.divider1}`, 
              background: themeColors.colors.secondary,
            }}>
              {["overview", "alerts"].map(tab => (
                <button 
                  key={tab} 
                  onClick={() => setActiveTab(tab)} 
                  style={{
                    padding: "12px 0",
                    fontSize: 13,
                    fontWeight: 600,
                    textTransform: "capitalize",
                    cursor: "pointer",
                    border: "none",
                    background: "transparent",
                    color: activeTab === tab ? selectedApt.color : themeColors.colors.textSecondary,
                    borderBottom: `2px solid ${activeTab === tab ? selectedApt.color : "transparent"}`,
                    transition: "all 0.2s",
                  }}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Content */}
            <div style={{ flex: 1, overflowY: "auto", padding: "16px 20px" }}>
              {activeTab === "overview" && (
                <>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 20 }}>
                    <div style={{ background: themeColors.colors.card2, borderRadius: 16, padding: 14, border: `1px solid ${themeColors.colors.border}` }}>
                      <div style={{ fontSize: 11, color: themeColors.colors.textSecondary, marginBottom: 6, fontWeight: 500 }}>Energy Today</div>
                      <div style={{ fontSize: 24, fontWeight: 800, color: selectedApt.color }}>{selectedApt.energy} <span style={{ fontSize: 12, fontWeight: 400 }}>kWh</span></div>
                    </div>
                    <div style={{ background: themeColors.colors.card2, borderRadius: 16, padding: 14, border: `1px solid ${themeColors.colors.border}` }}>
                      <div style={{ fontSize: 11, color: themeColors.colors.textSecondary, marginBottom: 6, fontWeight: 500 }}>Monthly</div>
                      <div style={{ fontSize: 24, fontWeight: 800, color: selectedApt.color }}>{selectedApt.monthly} <span style={{ fontSize: 12, fontWeight: 400 }}>kWh</span></div>
                    </div>
                    <div style={{ background: themeColors.colors.card2, borderRadius: 16, padding: 14, border: `1px solid ${themeColors.colors.border}` }}>
                      <div style={{ fontSize: 11, color: themeColors.colors.textSecondary, marginBottom: 6, fontWeight: 500 }}>Total Devices</div>
                      <div style={{ fontSize: 24, fontWeight: 800, color: selectedApt.color }}>{selectedApt.totalDevices}</div>
                    </div>
                    <div style={{ background: themeColors.colors.card2, borderRadius: 16, padding: 14, border: `1px solid ${themeColors.colors.border}` }}>
                      <div style={{ fontSize: 11, color: themeColors.colors.textSecondary, marginBottom: 6, fontWeight: 500 }}>Active Devices</div>
                      <div style={{ fontSize: 24, fontWeight: 800, color: selectedApt.color }}>{selectedApt.devices}<span style={{ fontSize: 14, fontWeight: 400 }}>/{selectedApt.totalDevices}</span></div>
                    </div>
                  </div>

                  <div style={{ background: themeColors.colors.card2, borderRadius: 16, padding: 16, marginBottom: 20, border: `1px solid ${themeColors.colors.border}` }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                      <span style={{ fontSize: 12, fontWeight: 600, color: themeColors.colors.textSecondary }}>Connectivity</span>
                      <span style={{ fontSize: 14, fontWeight: 700, color: selectedApt.connectivity === "100%" ? "#4CAF50" : selectedApt.color }}>
                        {selectedApt.connectivity}
                      </span>
                    </div>
                    <div style={{ height: 6, background: themeColors.colors.border, borderRadius: 3, overflow: "hidden" }}>
                      <div style={{ width: selectedApt.connectivity === "100%" ? "100%" : selectedApt.connectivity, height: "100%", background: selectedApt.color, borderRadius: 3 }} />
                    </div>
                  </div>

                  <button 
                    onClick={() => setShowChartPopup(true)}
                    style={{
                      width: "100%",
                      padding: "14px",
                      borderRadius: 40,
                      fontWeight: 600,
                      cursor: "pointer",
                      background: `${selectedApt.color}15`,
                      border: `1px solid ${selectedApt.color}40`,
                      color: selectedApt.color,
                      fontSize: 13,
                      transition: "all 0.2s",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 8,
                    }}
                  >
                     View Energy Trends
                  </button>
                </>
              )}

              {activeTab === "alerts" && (
                <div>
                  {selectedApt.alerts.length === 0 ? (
                    <div style={{ textAlign: "center", padding: "48px 20px", background: themeColors.colors.card2, borderRadius: 16, border: `1px solid ${themeColors.colors.border}` }}>
                     
                      <div style={{ fontSize: 15, fontWeight: 600, color: themeColors.colors.text, marginBottom: 6 }}>No Active Alerts</div>
                      <div style={{ fontSize: 12, color: themeColors.colors.textSecondary }}>All systems operating normally</div>
                    </div>
                  ) : (
                    selectedApt.alerts.map((alert, idx) => (
                      <div 
                        key={idx} 
                        style={{
                          padding: 14,
                          borderRadius: 14,
                          marginBottom: 12,
                          background: alert.type === "danger" ? themeColors.colors.redVeryLight : themeColors.colors.yellowLight,
                          border: `1px solid ${alert.type === "danger" ? `${themeColors.colors.red}30` : "rgba(217,119,6,0.2)"}`,
                          display: "flex",
                          gap: 12,
                        }}
                      >
                        <div style={{ width: 8, height: 8, borderRadius: "50%", marginTop: 4, background: alert.type === "danger" ? themeColors.colors.red : "#D97706" }} />
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: 13, fontWeight: 600, color: alert.type === "danger" ? themeColors.colors.red : "#D97706", marginBottom: 4 }}>
                            {alert.msg}
                          </div>
                          <div style={{ fontSize: 11, color: themeColors.colors.textSecondary }}>{alert.time} · Today</div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Apartment quick switcher */}
{/* Apartment quick switcher - All apartments visible */}
{/* <div style={{ 
  borderTop: `1px solid ${themeColors.colors.divider1}`, 
  padding: "12px 16px", 
  display: "flex", 
  gap: 10, 
  overflowX: "auto",
  background: themeColors.colors.secondary,
  flexShrink: 0,
}}>
  {APARTMENTS.map((apt, i) => (
    <div 
      key={apt.id} 
      onClick={() => handleBuildingClick(i)} 
      style={{ 
        display: "flex", 
        alignItems: "center", 
        gap: 8, 
        cursor: "pointer", 
        opacity: selectedApt?.id === apt.id ? 1 : 0.6, 
        padding: "6px 12px",
        borderRadius: 24,
        background: selectedApt?.id === apt.id ? `${apt.color}15` : "transparent",
        border: selectedApt?.id === apt.id ? `1px solid ${apt.color}30` : `1px solid transparent`,
        flexShrink: 0,
      }}
    >
      <div style={{ width: 8, height: 8, borderRadius: "50%", background: apt.color }} />
      <span style={{ fontSize: 12, fontWeight: 500, color: themeColors.colors.text }}>{apt.name}</span>
    </div>
  ))}
</div> */}
          </div>
        )}
      </div>

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        @keyframes slideIn {
          from { opacity: 0; transform: translateX(100%); }
          to { opacity: 1; transform: translateX(0); }
        }
        @keyframes popupSlideIn {
          from { opacity: 0; transform: scale(0.93) translateY(24px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
      `}</style>

      {/* Energy Chart Popup */}
      {showChartPopup && selectedApt && (
        <EnergyChartPopup 
          apartment={selectedApt} 
          onClose={() => setShowChartPopup(false)} 
          theme={themeColors}
          isDark={isDark}
        />
      )}
    </div>
  );
}