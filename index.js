document.addEventListener('DOMContentLoaded', () => {
  // Elements
  const navButtons = document.querySelectorAll('.nav-btn');
  const body = document.body;
  const paramConfidence = document.getElementById('param-confidence');
  const confVal = document.getElementById('conf-val');
  const paramModel = document.getElementById('param-model');
  const paramDrawBoxes = document.getElementById('param-draw-boxes');
  const paramDrawBall = document.getElementById('param-draw-ball');
  const paramDrawOffside = document.getElementById('param-draw-offside');
  const offsideToggle = document.getElementById('football-offside-toggle');
  const btnProcess = document.getElementById('btn-process');
  const analysisLoader = document.getElementById('analysis-loader');
  const loaderProgress = document.getElementById('loader-progress');
  const btnPlayPause = document.getElementById('btn-play-pause');
  const playIconPath = document.getElementById('play-icon-path');
  const playbackTime = document.getElementById('playback-time');
  const videoProgress = document.getElementById('video-progress');
  const videoProgressContainer = document.getElementById('video-progress-container');
  const terminalLog = document.getElementById('terminal-log');
  const statsDashboard = document.getElementById('stats-dashboard');
  const minimapTitle = document.getElementById('minimap-title');
  const cvStatus = document.getElementById('cv-status');
  
  const mainCanvas = document.getElementById('cv-canvas');
  const ctx = mainCanvas.getContext('2d');
  const minimapCanvas = document.getElementById('minimap-canvas');
  const mCtx = minimapCanvas.getContext('2d');

  // App States
  let currentSport = 'football'; // 'football' or 'tennis'
  let isPlaying = true;
  let isProcessing = false;
  let frameCount = 0;
  let totalFrames = 450; // ~15 seconds at 30fps
  let lastTime = 0;
  let trackingHistory = [];
  const maxHistoryLength = 35;

  // Set default dimensions
  function resizeCanvases() {
    mainCanvas.width = 1280;
    mainCanvas.height = 720;
    minimapCanvas.width = 400;
    minimapCanvas.height = 300;
  }
  resizeCanvases();

  // Helper: Log to Simulated Terminal Console
  function logTerminal(message, type = 'info') {
    const time = new Date().toLocaleTimeString();
    const line = document.createElement('div');
    line.className = `terminal-line ${type}`;
    line.textContent = `[${time}] ${message}`;
    terminalLog.appendChild(line);
    terminalLog.scrollTop = terminalLog.scrollHeight;
  }

  // Update confidence value display
  paramConfidence.addEventListener('input', (e) => {
    confVal.textContent = parseFloat(e.target.value).toFixed(2);
    logTerminal(`[CONFIG] Confidence threshold adjusted to ${e.target.value}`, 'info');
  });

  paramModel.addEventListener('change', (e) => {
    logTerminal(`[CONFIG] Model switched to ${e.target.value}. Loading weights...`, 'info');
    setTimeout(() => {
      logTerminal(`[OK] ${e.target.value}.pt weights ready.`, 'success');
    }, 800);
  });

  // Navigation tabs switcher
  navButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetSport = btn.getAttribute('data-sport');
      if (targetSport === currentSport) return;

      navButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      currentSport = targetSport;
      
      if (currentSport === 'football') {
        body.className = 'football-theme';
        offsideToggle.style.display = 'flex';
        minimapTitle.textContent = '🗺️ Tactical 2D Minimap';
        logTerminal(`[SYS] Switched to Football Match Intelligence System`, 'success');
      } else {
        body.className = 'sport-tennis tennis-theme';
        offsideToggle.style.display = 'none';
        minimapTitle.textContent = '🗺️ Tennis Hawk-Eye 3D Court';
        logTerminal(`[SYS] Switched to Tennis Hawk-Eye 3D Intelligence System`, 'success');
      }
      
      frameCount = 0;
      trackingHistory = [];
      updateDashboardStats();
    });
  });

  // Play / Pause Simulation
  btnPlayPause.addEventListener('click', togglePlayback);
  function togglePlayback() {
    isPlaying = !isPlaying;
    if (isPlaying) {
      playIconPath.setAttribute('d', 'M6 19h4V5H6v14zm8-14v14h4V5h-4z'); // Pause SVG
      logTerminal('[SYS] Playback resumed', 'info');
      animate(performance.now());
    } else {
      playIconPath.setAttribute('d', 'M8 5v14l11-7z'); // Play SVG
      logTerminal('[SYS] Playback paused', 'warning');
    }
  }

  // Progress Bar click to seek
  videoProgressContainer.addEventListener('click', (e) => {
    const rect = videoProgressContainer.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    frameCount = Math.floor(percent * totalFrames);
    updateProgressBar();
  });

  function updateProgressBar() {
    const percent = (frameCount / totalFrames) * 100;
    videoProgress.style.width = `${percent}%`;
    
    // Seconds format
    const currentSecs = Math.floor(frameCount / 30);
    const totalSecs = Math.floor(totalFrames / 30);
    playbackTime.textContent = `00:${currentSecs.toString().padStart(2, '0')} / 00:${totalSecs.toString().padStart(2, '0')}`;
  }

  // File Upload simulation
  const dropZone = document.getElementById('drop-zone');
  const fileInput = document.getElementById('video-file-input');

  dropZone.addEventListener('click', () => fileInput.click());
  dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.style.borderColor = 'var(--accent-blue)';
  });
  dropZone.addEventListener('dragleave', () => {
    dropZone.style.borderColor = 'rgba(255, 255, 255, 0.1)';
  });
  dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.style.borderColor = 'rgba(255, 255, 255, 0.1)';
    if (e.dataTransfer.files.length > 0) {
      handleVideoFile(e.dataTransfer.files[0]);
    }
  });

  fileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
      handleVideoFile(e.target.files[0]);
    }
  });

  function handleVideoFile(file) {
    logTerminal(`[UPLOAD] Loaded video file: ${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)`, 'success');
    runAnalysis();
  }

  btnProcess.addEventListener('click', runAnalysis);

  function runAnalysis() {
    isProcessing = true;
    isPlaying = false;
    analysisLoader.style.display = 'flex';
    cvStatus.textContent = 'ANALYZING VIDEO CHUNKS...';
    
    let progress = 0;
    logTerminal(`[YOLO] Initializing object tracker, loading ${paramModel.value}...`, 'info');
    
    const interval = setInterval(() => {
      progress += 10;
      loaderProgress.textContent = `Processing frames: ${progress}%`;
      
      if (progress === 30) {
        logTerminal(`[DETECTION] Extracting homography matrix coefficients for spatial mapping`, 'info');
      } else if (progress === 60) {
        logTerminal(`[TRACKING] Classifying team kits, identifying key points`, 'info');
      } else if (progress === 90) {
        logTerminal(`[INTELLIGENCE] Generating play charts and stats`, 'success');
      }
      
      if (progress >= 100) {
        clearInterval(interval);
        analysisLoader.style.display = 'none';
        isProcessing = false;
        isPlaying = true;
        frameCount = 0;
        cvStatus.textContent = 'LIVE | RUNNING INFERENCE (SIMULATED)';
        logTerminal(`[OK] Analysis finished successfully. Render active.`, 'success');
        togglePlayback(); // Resume play
      }
    }, 250);
  }

  // Dashboard Stats Templates
  function updateDashboardStats() {
    if (currentSport === 'football') {
      statsDashboard.innerHTML = `
        <div class="stat-box">
          <div class="stat-val" style="color: var(--football-color)">56% - 44%</div>
          <div class="stat-lbl">Possession (Red vs Blue)</div>
        </div>
        <div class="stat-box">
          <div class="stat-val">87 km/h</div>
          <div class="stat-lbl">Max Shot Velocity</div>
        </div>
        <div class="stat-box">
          <div class="stat-val">12.4 km</div>
          <div class="stat-lbl">Total Player Distance</div>
        </div>
      `;
    } else {
      statsDashboard.innerHTML = `
        <div class="stat-box">
          <div class="stat-val" style="color: var(--tennis-color)">18</div>
          <div class="stat-lbl">Max Rally Length</div>
        </div>
        <div class="stat-box">
          <div class="stat-val">142 km/h</div>
          <div class="stat-lbl">Average Serve Speed</div>
        </div>
        <div class="stat-box">
          <div class="stat-val">84%</div>
          <div class="stat-lbl">Court In-Bounds Accuracy</div>
        </div>
      `;
    }
  }
  updateDashboardStats();

  // Animation / Render Engine
  function animate(timestamp) {
    if (!isPlaying || isProcessing) return;

    // Throttle rendering to ~30fps
    if (timestamp - lastTime >= 33) {
      lastTime = timestamp;
      
      ctx.clearRect(0, 0, mainCanvas.width, mainCanvas.height);
      mCtx.clearRect(0, 0, minimapCanvas.width, minimapCanvas.height);

      if (currentSport === 'football') {
        renderFootball();
      } else {
        renderTennis();
      }

      frameCount = (frameCount + 1) % totalFrames;
      updateProgressBar();
    }

    requestAnimationFrame(animate);
  }

  // --- FOOTBALL SIMULATION DRAWING ---
  function renderFootball() {
    const W = mainCanvas.width;
    const H = mainCanvas.height;

    // 1. Draw Football Field (Perspective Projection)
    ctx.fillStyle = '#065f46'; // Deep turf green
    ctx.fillRect(0, 0, W, H);

    // Draw grass cuts/patterns
    ctx.fillStyle = '#047857';
    for (let i = 0; i < W; i += 160) {
      if ((i / 160) % 2 === 0) {
        ctx.fillRect(i, 0, 80, H);
      }
    }

    // White field boundary markings
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 4;
    
    // Draw perspective penalty box
    ctx.beginPath();
    ctx.moveTo(W * 0.1, H * 0.9);
    ctx.lineTo(W * 0.25, H * 0.4);
    ctx.lineTo(W * 0.75, H * 0.4);
    ctx.lineTo(W * 0.9, H * 0.9);
    ctx.stroke();

    // Goal line
    ctx.beginPath();
    ctx.moveTo(W * 0.05, H * 0.9);
    ctx.lineTo(W * 0.95, H * 0.9);
    ctx.stroke();

    // Midfield line
    ctx.beginPath();
    ctx.moveTo(W * 0.5, H * 0.3);
    ctx.lineTo(W * 0.5, H * 0.9);
    ctx.stroke();

    // 2. Draw 2D Minimap Field
    const mW = minimapCanvas.width;
    const mH = minimapCanvas.height;
    mCtx.fillStyle = '#0f172a'; // dark background
    mCtx.fillRect(0, 0, mW, mH);
    
    // Draw minimap pitch
    mCtx.strokeStyle = 'rgba(255,255,255,0.2)';
    mCtx.lineWidth = 2;
    mCtx.strokeRect(mW * 0.1, mH * 0.1, mW * 0.8, mH * 0.8);
    mCtx.beginPath();
    mCtx.moveTo(mW * 0.5, mH * 0.1);
    mCtx.lineTo(mW * 0.5, mH * 0.9);
    mCtx.stroke();
    
    mCtx.beginPath();
    mCtx.arc(mW * 0.5, mH * 0.5, 30, 0, Math.PI * 2);
    mCtx.stroke();

    // 3. Define player tracks
    const t = (frameCount / 250) * Math.PI * 2;
    const confidence = parseFloat(paramConfidence.value);

    // Players list
    const players = [
      { id: 1, team: 'red', x: 0.3 + 0.05 * Math.sin(t), y: 0.7 + 0.03 * Math.cos(t), name: 'Red 9' },
      { id: 2, team: 'red', x: 0.4 + 0.04 * Math.sin(t * 1.2), y: 0.5 + 0.05 * Math.sin(t), name: 'Red 10' },
      { id: 3, team: 'red', x: 0.25 + 0.02 * Math.cos(t), y: 0.8 + 0.02 * Math.sin(t), name: 'Red 4' },
      { id: 4, team: 'blue', x: 0.65 + 0.05 * Math.cos(t * 0.8), y: 0.6 + 0.04 * Math.sin(t), name: 'Blue 3' },
      { id: 5, team: 'blue', x: 0.75 + 0.03 * Math.sin(t), y: 0.8 - 0.02 * Math.cos(t * 1.5), name: 'Blue 5' },
      { id: 6, team: 'blue', x: 0.58 + 0.04 * Math.cos(t), y: 0.45 + 0.03 * Math.sin(t), name: 'Blue 8' },
      { id: 7, team: 'ref', x: 0.48 + 0.02 * Math.cos(t * 1.1), y: 0.65 + 0.04 * Math.sin(t * 0.9), name: 'Ref' }
    ];

    // Determine offside line x (last defender of blue team)
    const blueXs = players.filter(p => p.team === 'blue').map(p => p.x);
    const lastDefenderX = Math.min(...blueXs); // Since red attacks left-to-right

    // Draw offside line if enabled
    if (paramDrawOffside.checked && currentSport === 'football') {
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 8]);
      ctx.beginPath();
      ctx.moveTo(lastDefenderX * W, H * 0.35);
      ctx.lineTo(lastDefenderX * W, H * 0.92);
      ctx.stroke();
      ctx.setLineDash([]);

      // Label
      ctx.fillStyle = '#ef4444';
      ctx.font = 'bold 12px var(--font-sans)';
      ctx.fillText('OFFSIDE LINE (ESTIMATED)', lastDefenderX * W - 60, H * 0.33);
    }

    // Draw Players
    players.forEach(p => {
      // Confidence filter (simulated)
      if (confidence > 0.8 && p.id === 3) return; // Hide player 3 at high conf
      if (confidence > 0.65 && p.id === 6) return;

      const px = p.x * W;
      const py = p.y * H;
      const boxW = 40 + (p.y * 30); // perspective size
      const boxH = 70 + (p.y * 50);

      // Draw bounding boxes
      if (paramDrawBoxes.checked) {
        ctx.strokeStyle = p.team === 'red' ? '#ef4444' : (p.team === 'blue' ? '#3b82f6' : '#eab308');
        ctx.lineWidth = 2.5;
        ctx.strokeRect(px - boxW / 2, py - boxH, boxW, boxH);

        // Track badge/label
        ctx.fillStyle = p.team === 'red' ? '#ef4444' : (p.team === 'blue' ? '#3b82f6' : '#eab308');
        ctx.font = 'bold 11px var(--font-sans)';
        const labelText = `${p.name} [Conf: 0.${(98 - p.id * 2)}]`;
        const textW = ctx.measureText(labelText).width;
        ctx.fillRect(px - boxW / 2 - 1, py - boxH - 18, textW + 10, 18);
        
        ctx.fillStyle = '#ffffff';
        ctx.fillText(labelText, px - boxW / 2 + 4, py - boxH - 5);
      }

      // Draw players on Minimap
      const mx = mW * 0.1 + p.x * (mW * 0.8);
      const my = mH * 0.1 + p.y * (mH * 0.8);
      
      mCtx.fillStyle = p.team === 'red' ? '#ef4444' : (p.team === 'blue' ? '#3b82f6' : '#eab308');
      mCtx.beginPath();
      mCtx.arc(mx, my, 6, 0, Math.PI * 2);
      mCtx.fill();
      
      mCtx.fillStyle = '#ffffff';
      mCtx.font = '9px var(--font-mono)';
      mCtx.fillText(p.id.toString(), mx - 3, my + 3);
    });

    // 4. Ball Tracking
    const ballX = 0.35 + 0.28 * (0.5 + 0.5 * Math.sin(t * 1.5));
    const ballY = 0.5 + 0.25 * (0.5 + 0.5 * Math.cos(t * 1.5)) - 0.08 * Math.abs(Math.sin(t * 3)); // jumping physics

    // Add ball to history for tracking tail
    trackingHistory.push({ x: ballX, y: ballY });
    if (trackingHistory.length > maxHistoryLength) trackingHistory.shift();

    if (paramDrawBall.checked) {
      // Draw tail
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(234, 179, 8, 0.4)';
      ctx.lineWidth = 4;
      for (let i = 0; i < trackingHistory.length; i++) {
        const pt = trackingHistory[i];
        if (i === 0) ctx.moveTo(pt.x * W, pt.y * H);
        else ctx.lineTo(pt.x * W, pt.y * H);
      }
      ctx.stroke();

      // Draw actual ball
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(ballX * W, ballY * H, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Ball label
      ctx.fillStyle = 'rgba(0,0,0,0.7)';
      ctx.fillRect(ballX * W - 15, ballY * H - 24, 30, 14);
      ctx.fillStyle = '#facc15';
      ctx.font = '9px var(--font-sans)';
      ctx.fillText('BALL', ballX * W - 10, ballY * H - 14);
    }

    // Ball on Minimap
    const mbx = mW * 0.1 + ballX * (mW * 0.8);
    const mby = mH * 0.1 + ballY * (mH * 0.8);
    mCtx.fillStyle = '#facc15';
    mCtx.beginPath();
    mCtx.arc(mbx, mby, 4, 0, Math.PI * 2);
    mCtx.fill();
  }

  // --- TENNIS SIMULATION DRAWING ---
  function renderTennis() {
    const W = mainCanvas.width;
    const H = mainCanvas.height;

    // 1. Draw Tennis Court in Perspective
    ctx.fillStyle = '#1e3a8a'; // Deep blue court
    ctx.fillRect(0, 0, W, H);

    // Green outer bounds
    ctx.fillStyle = '#065f46';
    ctx.fillRect(0, 0, W, H * 0.2);
    ctx.fillRect(0, H * 0.8, W, H * 0.2);

    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 4;

    // Outer baseline & side lines
    ctx.beginPath();
    ctx.moveTo(W * 0.15, H * 0.8); // bottom-left
    ctx.lineTo(W * 0.35, H * 0.25); // top-left
    ctx.lineTo(W * 0.65, H * 0.25); // top-right
    ctx.lineTo(W * 0.85, H * 0.8); // bottom-right
    ctx.closePath();
    ctx.stroke();

    // Center service line
    ctx.beginPath();
    ctx.moveTo(W * 0.25, H * 0.52.5);
    ctx.lineTo(W * 0.75, H * 0.52.5);
    ctx.stroke();

    // Draw Tennis Net
    ctx.strokeStyle = 'rgba(243, 244, 246, 0.8)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(W * 0.23, H * 0.52);
    ctx.lineTo(W * 0.77, H * 0.52);
    ctx.stroke();

    // Net mesh texture
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 1;
    for (let x = W * 0.23; x <= W * 0.77; x += 10) {
      ctx.beginPath();
      ctx.moveTo(x, H * 0.52);
      ctx.lineTo(x, H * 0.57);
      ctx.stroke();
    }

    // 2. Draw 2D Minimap Court
    const mW = minimapCanvas.width;
    const mH = minimapCanvas.height;
    mCtx.fillStyle = '#0f172a';
    mCtx.fillRect(0, 0, mW, mH);

    mCtx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    mCtx.lineWidth = 2;
    // Outer court
    mCtx.strokeRect(mW * 0.2, mH * 0.1, mW * 0.6, mH * 0.8);
    // Net
    mCtx.beginPath();
    mCtx.moveTo(mW * 0.2, mH * 0.5);
    mCtx.lineTo(mW * 0.8, mH * 0.5);
    mCtx.stroke();

    // Service boxes
    mCtx.strokeRect(mW * 0.25, mH * 0.3, mW * 0.5, mH * 0.4);
    mCtx.beginPath();
    mCtx.moveTo(mW * 0.5, mH * 0.3);
    mCtx.lineTo(mW * 0.5, mH * 0.7);
    mCtx.stroke();

    // 3. Players Physics
    const t = (frameCount / 180) * Math.PI * 2;
    const p1x = 0.5 + 0.15 * Math.sin(t);
    const p1y = 0.75 + 0.03 * Math.cos(t);

    const p2x = 0.5 + 0.12 * Math.sin(t + Math.PI);
    const p2y = 0.28 + 0.02 * Math.cos(t + Math.PI);

    const players = [
      { id: 1, name: 'Player A', x: p1x, y: p1y, color: '#f97316' },
      { id: 2, name: 'Player B', x: p2x, y: p2y, color: '#3b82f6' }
    ];

    players.forEach(p => {
      const px = p.x * W;
      const py = p.y * H;
      const boxW = 50 + (p.y * 30);
      const boxH = 90 + (p.y * 50);

      // Draw bounding box
      if (paramDrawBoxes.checked) {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 3;
        ctx.strokeRect(px - boxW/2, py - boxH, boxW, boxH);

        // Label
        ctx.fillStyle = p.color;
        ctx.font = 'bold 11px var(--font-sans)';
        const lbl = `${p.name} (Active)`;
        const textW = ctx.measureText(lbl).width;
        ctx.fillRect(px - boxW/2 - 1, py - boxH - 18, textW + 10, 18);
        ctx.fillStyle = '#fff';
        ctx.fillText(lbl, px - boxW/2 + 4, py - boxH - 5);
      }

      // Draw minimap players
      const mx = mW * 0.2 + p.x * (mW * 0.6);
      const my = mH * 0.1 + p.y * (mH * 0.8);
      mCtx.fillStyle = p.color;
      mCtx.beginPath();
      mCtx.arc(mx, my, 7, 0, Math.PI * 2);
      mCtx.fill();
    });

    // 4. Ball Tracking (Rally trajectory)
    const ballSpeed = t * 2.5;
    const bx = 0.5 + 0.22 * Math.sin(ballSpeed);
    const by = 0.52 + 0.25 * Math.cos(ballSpeed);
    const bHeight = 0.18 * Math.abs(Math.sin(ballSpeed * 2)); // arc curve

    // Draw ball trajectory
    const ballDrawY = (by - bHeight) * H;
    const ballDrawX = bx * W;

    trackingHistory.push({ x: bx, y: by - bHeight });
    if (trackingHistory.length > maxHistoryLength) trackingHistory.shift();

    if (paramDrawBall.checked) {
      // Draw tail
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.4)';
      ctx.lineWidth = 3;
      for (let i = 0; i < trackingHistory.length; i++) {
        const pt = trackingHistory[i];
        if (i === 0) ctx.moveTo(pt.x * W, pt.y * H);
        else ctx.lineTo(pt.x * W, pt.y * H);
      }
      ctx.stroke();

      // Draw ball shadow on court
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.beginPath();
      ctx.arc(ballDrawX, by * H, 6, 0, Math.PI * 2);
      ctx.fill();

      // Draw ball
      ctx.fillStyle = '#ccff00'; // tennis ball yellow-green
      ctx.beginPath();
      ctx.arc(ballDrawX, ballDrawY, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // Ball on Minimap
    const mbx = mW * 0.2 + bx * (mW * 0.6);
    const mby = mH * 0.1 + by * (mH * 0.8);
    mCtx.fillStyle = '#ccff00';
    mCtx.beginPath();
    mCtx.arc(mbx, mby, 5, 0, Math.PI * 2);
    mCtx.fill();
  }

  // Trigger main animation
  animate(performance.now());
});
