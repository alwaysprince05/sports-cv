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
  let currentSport = 'football';
  let isPlaying = true;
  let isProcessing = false;
  let frameCount = 0;
  let totalFrames = 450;
  let lastTime = 0;
  let trackingHistory = [];
  const maxHistoryLength = 40;

  // Tennis hit targets history
  let tennisBounces = [
    { x: 0.45, y: 0.35 },
    { x: 0.55, y: 0.68 },
    { x: 0.40, y: 0.28 }
  ];

  // Set default dimensions
  function resizeCanvases() {
    mainCanvas.width = 1280;
    mainCanvas.height = 720;
    minimapCanvas.width = 400;
    minimapCanvas.height = 300;
  }
  resizeCanvases();

  // Helper: Log to Terminal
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
        minimapTitle.innerHTML = `
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 0.5rem; color: var(--football-color)">
            <circle cx="12" cy="12" r="10"></circle>
            <circle cx="12" cy="12" r="3"></circle>
          </svg> Tactical Radar View
        `;
        logTerminal(`[SYS] Switched to Football Match Intelligence System`, 'success');
      } else {
        body.className = 'sport-tennis tennis-theme';
        offsideToggle.style.display = 'none';
        minimapTitle.innerHTML = `
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 0.5rem; color: var(--tennis-color)">
            <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
          </svg> 3D Court Hologram
        `;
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

  // Progress Bar click
  videoProgressContainer.addEventListener('click', (e) => {
    const rect = videoProgressContainer.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    frameCount = Math.floor(percent * totalFrames);
    updateProgressBar();
  });

  function updateProgressBar() {
    const percent = (frameCount / totalFrames) * 100;
    videoProgress.style.width = `${percent}%`;
    
    const currentSecs = Math.floor(frameCount / 30);
    const totalSecs = Math.floor(totalFrames / 30);
    playbackTime.textContent = `00:${currentSecs.toString().padStart(2, '0')} / 00:${totalSecs.toString().padStart(2, '0')}`;
  }

  // File Upload
  const dropZone = document.getElementById('drop-zone');
  const fileInput = document.getElementById('video-file-input');

  dropZone.addEventListener('click', () => fileInput.click());
  dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.style.borderColor = 'var(--football-color)';
  });
  dropZone.addEventListener('dragleave', () => {
    dropZone.style.borderColor = 'rgba(255, 255, 255, 0.08)';
  });
  dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.style.borderColor = 'rgba(255, 255, 255, 0.08)';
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
    logTerminal(`[UPLOAD] Video file parsed: ${file.name}`, 'success');
    runAnalysis();
  }

  btnProcess.addEventListener('click', runAnalysis);

  function runAnalysis() {
    isProcessing = true;
    isPlaying = false;
    analysisLoader.style.display = 'flex';
    cvStatus.textContent = 'RUNNING NEURAL MODEL INFERENCE...';
    
    let progress = 0;
    logTerminal(`[SYS] Invoking YOLO tracking agent on thread pool...`, 'info');
    
    const interval = setInterval(() => {
      progress += 10;
      loaderProgress.textContent = `Analyzing frames: ${progress}%`;
      
      if (progress === 30) {
        logTerminal(`[TRACKER] Running DeepSORT re-identification layers`, 'info');
      } else if (progress === 60) {
        logTerminal(`[GEO] Applying perspective warp homography matrices`, 'info');
      } else if (progress === 80) {
        logTerminal(`[MODEL] Outputting telemetry datasets (player speed, lines)`, 'success');
      }
      
      if (progress >= 100) {
        clearInterval(interval);
        analysisLoader.style.display = 'none';
        isProcessing = false;
        isPlaying = true;
        frameCount = 0;
        cvStatus.textContent = 'LIVE | RUNNING INFERENCE (SIMULATED)';
        logTerminal(`[OK] Analysis stream complete. Render engine active.`, 'success');
        togglePlayback();
      }
    }, 200);
  }

  // Stats Dashboard Updater
  function updateDashboardStats() {
    if (currentSport === 'football') {
      statsDashboard.innerHTML = `
        <div class="stat-box">
          <div class="stat-val" style="color: var(--football-color)">56.8%</div>
          <div class="stat-lbl">Possession (Red Team)</div>
        </div>
        <div class="stat-box">
          <div class="stat-val" style="color: var(--accent-blue)">108.5 km/h</div>
          <div class="stat-lbl">Peak Shot Velocity</div>
        </div>
        <div class="stat-box">
          <div class="stat-val">12,410m</div>
          <div class="stat-lbl">Cumulative Distance</div>
        </div>
      `;
    } else {
      statsDashboard.innerHTML = `
        <div class="stat-box">
          <div class="stat-val" style="color: var(--tennis-color)">18 Bounces</div>
          <div class="stat-lbl">Longest Rally Streak</div>
        </div>
        <div class="stat-box">
          <div class="stat-val" style="color: #ff007f">194 km/h</div>
          <div class="stat-lbl">Fastest Serve Speed</div>
        </div>
        <div class="stat-box">
          <div class="stat-val">87.5%</div>
          <div class="stat-lbl">First Serve Accuracy</div>
        </div>
      `;
    }
  }
  updateDashboardStats();

  // Draw HUD Corner Brackets
  function drawHUDCornerBox(x, y, w, h, color, lineWidth = 2) {
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    
    const len = Math.min(w, h) * 0.25; // Length of corner lines

    // Top Left
    ctx.beginPath();
    ctx.moveTo(x, y + len);
    ctx.lineTo(x, y);
    ctx.lineTo(x + len, y);
    ctx.stroke();

    // Top Right
    ctx.beginPath();
    ctx.moveTo(x + w - len, y);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w, y + len);
    ctx.stroke();

    // Bottom Left
    ctx.beginPath();
    ctx.moveTo(x, y + h - len);
    ctx.lineTo(x, y + h);
    ctx.lineTo(x + len, y + h);
    ctx.stroke();

    // Bottom Right
    ctx.beginPath();
    ctx.moveTo(x + w - len, y + h);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x + w, y + h - len);
    ctx.stroke();
  }

  // Animation Engine Loop
  function animate(timestamp) {
    if (!isPlaying || isProcessing) return;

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

  // --- FOOTBALL RENDER CODE ---
  function renderFootball() {
    const W = mainCanvas.width;
    const H = mainCanvas.height;

    // Outer turf texture
    ctx.fillStyle = '#064e3b';
    ctx.fillRect(0, 0, W, H);

    // Green stripe cuts
    ctx.fillStyle = '#047857';
    for (let i = 0; i < W; i += 160) {
      if ((i / 160) % 2 === 0) {
        ctx.fillRect(i, 0, 80, H);
      }
    }

    // Glow effect for field lines
    ctx.shadowColor = 'rgba(255,255,255,0.15)';
    ctx.shadowBlur = 10;
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 3;
    
    // Draw penalty box
    ctx.beginPath();
    ctx.moveTo(W * 0.1, H * 0.9);
    ctx.lineTo(W * 0.23, H * 0.4);
    ctx.lineTo(W * 0.77, H * 0.4);
    ctx.lineTo(W * 0.9, H * 0.9);
    ctx.stroke();

    // Goal/Base boundary line
    ctx.beginPath();
    ctx.moveTo(W * 0.05, H * 0.9);
    ctx.lineTo(W * 0.95, H * 0.9);
    ctx.stroke();

    // Center/Midfield line
    ctx.beginPath();
    ctx.moveTo(W * 0.5, H * 0.35);
    ctx.lineTo(W * 0.5, H * 0.9);
    ctx.stroke();
    
    // Disable shadow blur for performance/details
    ctx.shadowBlur = 0;

    // RADAR MINIMAP FIELD
    const mW = minimapCanvas.width;
    const mH = minimapCanvas.height;
    mCtx.fillStyle = '#020617';
    mCtx.fillRect(0, 0, mW, mH);
    
    // Draw radar scans
    mCtx.strokeStyle = 'rgba(0, 245, 160, 0.05)';
    mCtx.lineWidth = 1;
    for (let r = 50; r < mW; r += 70) {
      mCtx.beginPath();
      mCtx.arc(mW * 0.5, mH * 0.5, r, 0, Math.PI * 2);
      mCtx.stroke();
    }
    
    // Dotted grid map
    mCtx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
    mCtx.setLineDash([4, 4]);
    mCtx.strokeRect(mW * 0.1, mH * 0.1, mW * 0.8, mH * 0.8);
    mCtx.setLineDash([]);

    mCtx.strokeStyle = 'rgba(0, 245, 160, 0.15)';
    mCtx.lineWidth = 2;
    mCtx.beginPath();
    mCtx.moveTo(mW * 0.5, mH * 0.1);
    mCtx.lineTo(mW * 0.5, mH * 0.9);
    mCtx.stroke();

    // Player paths
    const t = (frameCount / 250) * Math.PI * 2;
    const confidence = parseFloat(paramConfidence.value);

    const players = [
      { id: 1, team: 'red', x: 0.35 + 0.06 * Math.sin(t), y: 0.72 + 0.04 * Math.cos(t), name: 'RED-N9' },
      { id: 2, team: 'red', x: 0.42 + 0.03 * Math.sin(t * 1.3), y: 0.55 + 0.03 * Math.sin(t), name: 'RED-N10' },
      { id: 3, team: 'red', x: 0.28 + 0.02 * Math.cos(t), y: 0.82 + 0.01 * Math.sin(t), name: 'RED-D4' },
      { id: 4, team: 'blue', x: 0.62 + 0.04 * Math.cos(t * 0.8), y: 0.62 + 0.04 * Math.sin(t), name: 'BLUE-D3' },
      { id: 5, team: 'blue', x: 0.72 + 0.02 * Math.sin(t), y: 0.78 - 0.03 * Math.cos(t * 1.4), name: 'BLUE-N7' },
      { id: 6, team: 'blue', x: 0.57 + 0.03 * Math.cos(t), y: 0.48 + 0.02 * Math.sin(t), name: 'BLUE-M8' },
      { id: 7, team: 'ref', x: 0.48 + 0.02 * Math.cos(t * 1.1), y: 0.64 + 0.03 * Math.sin(t * 0.9), name: 'REF' }
    ];

    const blueXs = players.filter(p => p.team === 'blue').map(p => p.x);
    const lastDefenderX = Math.min(...blueXs);

    // Draw futuristic Offside Line
    if (paramDrawOffside.checked) {
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 3;
      ctx.shadowColor = 'rgba(239, 68, 68, 0.4)';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(lastDefenderX * W, H * 0.35);
      ctx.lineTo(lastDefenderX * W, H * 0.92);
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Glow label
      ctx.fillStyle = '#ef4444';
      ctx.font = 'bold 11px var(--font-mono)';
      ctx.fillText('WARNING: OFFSIDE BOUNDARY', lastDefenderX * W - 80, H * 0.33);
    }

    // Draw Players
    players.forEach(p => {
      // Confidence Threshold filter simulation
      if (confidence > 0.8 && p.id === 3) return;
      if (confidence > 0.65 && p.id === 6) return;

      const px = p.x * W;
      const py = p.y * H;
      const boxW = 40 + (p.y * 32);
      const boxH = 75 + (p.y * 48);

      const color = p.team === 'red' ? '#00f5a0' : (p.team === 'blue' ? '#3b82f6' : '#eab308');

      // Draw player shadow ellipse under foot
      ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
      ctx.beginPath();
      ctx.ellipse(px, py, boxW / 2, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Bounding box corner brackets
      if (paramDrawBoxes.checked) {
        drawHUDCornerBox(px - boxW / 2, py - boxH, boxW, boxH, color, 2);

        // Tech tag badge
        ctx.fillStyle = 'rgba(3, 7, 18, 0.85)';
        ctx.strokeStyle = color;
        ctx.lineWidth = 1;
        
        const labelText = `${p.name} (Conf: ${(99 - p.id * 1.5).toFixed(0)}%)`;
        ctx.font = 'bold 10px var(--font-mono)';
        const textW = ctx.measureText(labelText).width;
        
        ctx.beginPath();
        ctx.roundRect(px - boxW / 2 - 2, py - boxH - 22, textW + 12, 18, 4);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.fillText(labelText, px - boxW / 2 + 4, py - boxH - 9);
      }

      // Draw dots on Tactical radar
      const mx = mW * 0.1 + p.x * (mW * 0.8);
      const my = mH * 0.1 + p.y * (mH * 0.8);
      
      mCtx.fillStyle = color;
      mCtx.beginPath();
      mCtx.arc(mx, my, 5, 0, Math.PI * 2);
      mCtx.fill();
      
      mCtx.fillStyle = '#ffffff';
      mCtx.font = '7px var(--font-mono)';
      mCtx.fillText(p.id.toString(), mx - 2.5, my + 2.5);
    });

    // Ball movement Physics
    const ballX = 0.38 + 0.26 * (0.5 + 0.5 * Math.sin(t * 1.4));
    const ballY = 0.52 + 0.22 * (0.5 + 0.5 * Math.cos(t * 1.4)) - 0.07 * Math.abs(Math.sin(t * 2.8));

    trackingHistory.push({ x: ballX, y: ballY });
    if (trackingHistory.length > maxHistoryLength) trackingHistory.shift();

    if (paramDrawBall.checked) {
      // Glow trajectory tail
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(0, 245, 160, 0.3)';
      ctx.lineWidth = 3.5;
      for (let i = 0; i < trackingHistory.length; i++) {
        const pt = trackingHistory[i];
        if (i === 0) ctx.moveTo(pt.x * W, pt.y * H);
        else ctx.lineTo(pt.x * W, pt.y * H);
      }
      ctx.stroke();

      // Neon Ball
      ctx.shadowColor = '#00f5a0';
      ctx.shadowBlur = 10;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ballX * W, ballY * H, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Small tracking HUD label
      ctx.fillStyle = 'rgba(3,7,18,0.9)';
      ctx.fillRect(ballX * W - 18, ballY * H - 24, 36, 13);
      ctx.fillStyle = '#00f5a0';
      ctx.font = '9px var(--font-mono)';
      ctx.fillText('BALL', ballX * W - 11, ballY * H - 14);
    }

    // Ball on Radar
    const mbx = mW * 0.1 + ballX * (mW * 0.8);
    const mby = mH * 0.1 + ballY * (mH * 0.8);
    mCtx.fillStyle = '#00f5a0';
    mCtx.beginPath();
    mCtx.arc(mbx, mby, 3.5, 0, Math.PI * 2);
    mCtx.fill();
  }

  // --- TENNIS RENDER CODE ---
  function renderTennis() {
    const W = mainCanvas.width;
    const H = mainCanvas.height;

    // Court base coloring
    ctx.fillStyle = '#0f172a'; // dark layout base
    ctx.fillRect(0, 0, W, H);
    
    ctx.fillStyle = '#1e3a8a'; // deep blue court center
    
    // Draw court boundaries with glows
    ctx.shadowColor = 'rgba(30, 58, 138, 0.4)';
    ctx.shadowBlur = 20;

    // Outer baseline
    ctx.beginPath();
    ctx.moveTo(W * 0.18, H * 0.85);
    ctx.lineTo(W * 0.36, H * 0.25);
    ctx.lineTo(W * 0.64, H * 0.25);
    ctx.lineTo(W * 0.82, H * 0.85);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Center service separator
    ctx.beginPath();
    ctx.moveTo(W * 0.27, H * 0.55);
    ctx.lineTo(W * 0.73, H * 0.55);
    ctx.stroke();

    // Tennis Net (Holographic style)
    ctx.strokeStyle = 'rgba(255, 94, 0, 0.7)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(W * 0.25, H * 0.54);
    ctx.lineTo(W * 0.75, H * 0.54);
    ctx.stroke();

    // Net wire grid
    ctx.strokeStyle = 'rgba(255, 94, 0, 0.2)';
    ctx.lineWidth = 1;
    for (let x = W * 0.25; x <= W * 0.75; x += 8) {
      ctx.beginPath();
      ctx.moveTo(x, H * 0.54);
      ctx.lineTo(x, H * 0.59);
      ctx.stroke();
    }

    // 2D HOLOGRAM RADAR
    const mW = minimapCanvas.width;
    const mH = minimapCanvas.height;
    mCtx.fillStyle = '#02040a';
    mCtx.fillRect(0, 0, mW, mH);

    // Radar concentric circles
    mCtx.strokeStyle = 'rgba(255, 94, 0, 0.06)';
    for (let r = 40; r < mW; r += 60) {
      mCtx.beginPath();
      mCtx.arc(mW * 0.5, mH * 0.5, r, 0, Math.PI * 2);
      mCtx.stroke();
    }

    // Hologram Court Frame
    mCtx.strokeStyle = 'rgba(255, 94, 0, 0.15)';
    mCtx.lineWidth = 2;
    mCtx.strokeRect(mW * 0.22, mH * 0.12, mW * 0.56, mH * 0.76);
    
    // Net on Minimap
    mCtx.beginPath();
    mCtx.moveTo(mW * 0.22, mH * 0.5);
    mCtx.lineTo(mW * 0.78, mH * 0.5);
    mCtx.stroke();

    // Draw tennis bounce hits
    tennisBounces.forEach(b => {
      const bx = mW * 0.22 + b.x * (mW * 0.56);
      const by = mH * 0.12 + b.y * (mH * 0.76);
      mCtx.fillStyle = '#ff007f';
      mCtx.beginPath();
      mCtx.arc(bx, by, 4, 0, Math.PI * 2);
      mCtx.fill();
    });

    // Players coordinates
    const t = (frameCount / 180) * Math.PI * 2;
    const p1x = 0.5 + 0.12 * Math.sin(t);
    const p1y = 0.78 + 0.04 * Math.cos(t);

    const p2x = 0.5 + 0.1 * Math.sin(t + Math.PI);
    const p2y = 0.3 + 0.02 * Math.cos(t + Math.PI);

    const players = [
      { id: 1, name: 'COURT-PLAYER-A', x: p1x, y: p1y, color: '#ff5e00' },
      { id: 2, name: 'COURT-PLAYER-B', x: p2x, y: p2y, color: '#00bfff' }
    ];

    players.forEach(p => {
      const px = p.x * W;
      const py = p.y * H;
      const boxW = 50 + (p.y * 30);
      const boxH = 90 + (p.y * 45);

      // Foot radar shadow
      ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.beginPath();
      ctx.ellipse(px, py, boxW / 2, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      // Corner boxes
      if (paramDrawBoxes.checked) {
        drawHUDCornerBox(px - boxW / 2, py - boxH, boxW, boxH, p.color, 2);

        // Tags
        ctx.fillStyle = 'rgba(3, 7, 18, 0.9)';
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 1;
        ctx.font = 'bold 9px var(--font-mono)';
        const lbl = `${p.name} [STABLE]`;
        const textW = ctx.measureText(lbl).width;
        
        ctx.beginPath();
        ctx.roundRect(px - boxW/2 - 2, py - boxH - 22, textW + 12, 17, 4);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.fillText(lbl, px - boxW/2 + 4, py - boxH - 10);
      }

      // Draw player on Radar map
      const mx = mW * 0.22 + p.x * (mW * 0.56);
      const my = mH * 0.12 + p.y * (mH * 0.76);
      mCtx.fillStyle = p.color;
      mCtx.beginPath();
      mCtx.arc(mx, my, 6, 0, Math.PI * 2);
      mCtx.fill();
    });

    // Parabolic Ball Physics
    const ballSpeed = t * 2.8;
    const bx = 0.5 + 0.22 * Math.sin(ballSpeed);
    const by = 0.54 + 0.24 * Math.cos(ballSpeed);
    const bHeight = 0.16 * Math.abs(Math.sin(ballSpeed * 1.8));

    const ballDrawY = (by - bHeight) * H;
    const ballDrawX = bx * W;

    trackingHistory.push({ x: bx, y: by - bHeight });
    if (trackingHistory.length > maxHistoryLength) trackingHistory.shift();

    if (paramDrawBall.checked) {
      // Glow tail trace
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(255, 94, 0, 0.3)';
      ctx.lineWidth = 3;
      for (let i = 0; i < trackingHistory.length; i++) {
        const pt = trackingHistory[i];
        if (i === 0) ctx.moveTo(pt.x * W, pt.y * H);
        else ctx.lineTo(pt.x * W, pt.y * H);
      }
      ctx.stroke();

      // Ball shadow on ground
      ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
      ctx.beginPath();
      ctx.arc(ballDrawX, by * H, 5, 0, Math.PI * 2);
      ctx.fill();

      // Ball core serving serve physics
      ctx.shadowColor = '#ff5e00';
      ctx.shadowBlur = 10;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ballDrawX, ballDrawY, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    // Ball on Minimap
    const mbx = mW * 0.22 + bx * (mW * 0.56);
    const mby = mH * 0.12 + by * (mH * 0.76);
    mCtx.fillStyle = '#ff5e00';
    mCtx.beginPath();
    mCtx.arc(mbx, mby, 4, 0, Math.PI * 2);
    mCtx.fill();
  }

  animate(performance.now());
});
