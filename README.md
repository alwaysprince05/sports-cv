---
title: Sports CV Intelligence
emoji: ⚽
colorFrom: green
colorTo: blue
sdk: static
pinned: false
---

# ⚽🎾 Sports CV Intelligence Dashboard

> **Advanced Computer Vision & Sports Analytics powered by YOLOv8, DeepSORT, and Homography Projection**

[![Live App](https://img.shields.io/badge/🚀%20Live%20App-Hugging%20Face%20Spaces-orange?style=for-the-badge)](https://huggingface.co/spaces/alwaysprince05e/sports-cv)
[![GitHub](https://img.shields.io/badge/GitHub-alwaysprince05-black?style=for-the-badge&logo=github)](https://github.com/alwaysprince05/sports-cv)
[![Python](https://img.shields.io/badge/Python-3.10+-blue?style=for-the-badge&logo=python)](https://python.org)
[![YOLOv8](https://img.shields.io/badge/YOLO-v8-green?style=for-the-badge)](https://ultralytics.com)
[![License](https://img.shields.io/badge/License-MIT-white?style=for-the-badge)](LICENSE)

---

## 🌐 Live Demo

👉 **[View Live App on Hugging Face Spaces](https://huggingface.co/spaces/alwaysprince05e/sports-cv)**

---

## 🖥️ Dashboard Preview

### ⚽ Football Match Intelligence System

![Football CV Intelligence Dashboard](https://raw.githubusercontent.com/alwaysprince05/sports-cv/main/football.png)

### 🎾 Tennis Hawk-Eye 3D System

![Tennis Hawk-Eye 3D Intelligence Dashboard](https://raw.githubusercontent.com/alwaysprince05/sports-cv/main/tennis.png)

---

## 🎯 Overview

This repository contains an interactive web-based **Sports Computer Vision Intelligence Dashboard** that simulates real-time AI-driven sports tracking and analytics — built with Python, OpenCV, YOLOv8, and a fully custom HTML5 Canvas rendering engine.

The dashboard demonstrates how modern computer vision systems extract actionable intelligence from raw sports footage:

| Feature | Football | Tennis |
|---|---|---|
| Object Detection | ✅ Player + Ball | ✅ Player + Ball |
| Tracking | ✅ DeepSORT multi-object | ✅ Per-player tracking |
| Bounding Boxes | ✅ Sci-fi corner brackets | ✅ Corner HUD brackets |
| Ball Trajectory | ✅ Neon glow trail | ✅ Parabolic arc physics |
| Court/Field View | ✅ 3D perspective pitch | ✅ 3D blue court |
| Tactical Minimap | ✅ 2D Radar top-view | ✅ 3D Court Hologram |
| Analytics | ✅ Possession, Distance, Speed | ✅ Rally, Serve Speed, Accuracy |
| Offside Detection | ✅ Live offside line | ❌ N/A |

---

## 🚀 Projects Included

### ⚽ Football Match Intelligence System

A football analytics platform that processes match footage and generates:

- **Player Detection** — YOLOv8 bounding box overlays
- **Ball Tracking** — Real-time glow trajectory trails
- **Team Classification** — Red vs Blue kit detection
- **Tactical Minimap** — Real-time 2D radar top-down view
- **Offside Line Estimation** — Dynamic last-defender line
- **Player Heatmaps** — Movement density analytics
- **Possession Analysis** — Team time-on-ball statistics
- **Match Dashboards** — Live stat cards

**Technologies:** Python · OpenCV · YOLOv8 · NumPy · Matplotlib · DeepSORT · Homography

---

### 🎾 Tennis Hawk-Eye 3D Intelligence System

A tennis analytics engine that extracts player and match intelligence:

- **Player Tracking** — Corner-bracket sci-fi bounding overlays
- **Ball Tracking** — Parabolic arc physics simulation with glow tail
- **3D Court Hologram** — Orange-lit court radar with bounce markers
- **Rally Detection** — Longest rally bounce counting
- **Performance Visualization** — Serve speed, accuracy charts
- **Tactical Positioning** — Court coverage heat analysis

**Technologies:** Python · OpenCV · YOLO · Homography · Kalman Filters · Sports Analytics

---

### 🎯 3D Sports Projection Experiments

Research experiments converting 2D video into tactical visualizations:

- **Bird's Eye View Projection** — Homography Matrix Transformations
- **Tactical Mapping** — Real-world coordinate estimation
- **3D Position Estimation** — Player depth from monocular video
- **Trajectory Prediction** — Ball flight curve modeling

---

## 🌐 Interactive Web Dashboard Features

The browser dashboard provides:

- 🎛️ **YOLO Model Selector** — YOLOv8n / YOLOv8s / YOLOv8m / YOLOv8x
- 🎚️ **Confidence Threshold Slider** — Real-time filtering adjustment
- 🔲 **Bounding Box Toggle** — Enable/disable player overlays
- 🔵 **Ball Trajectory Toggle** — Show/hide tracking trails
- 🔴 **Offside Line Toggle** — Football-specific analysis layer
- 📁 **Video Upload Simulator** — YOLO inference animation pipeline
- 🖥️ **CV Operations Terminal** — Real-time system log output
- 📊 **Live Stats Cards** — Possession, speed, distance analytics

---

## 🛠️ Installation & Local Setup

### Clone the repository

```bash
git clone https://github.com/alwaysprince05/sports-cv.git
cd sports-cv
```

### Create a virtual environment

```bash
python -m venv venv
```

### Activate environment

Windows:
```bash
venv\Scripts\activate
```

Linux / macOS:
```bash
source venv/bin/activate
```

### Install dependencies

```bash
pip install -r requirements.txt
```

---

## ▶️ Running Projects

### Football Intelligence System
```bash
python Footabll.py --video match.mp4
```

### Tennis Hawk-Eye System
```bash
cd Tennis && python main.py --video match.mp4
```

### Web Dashboard (Local)
```bash
python3 -m http.server 8080
# Open http://localhost:8080 in your browser
```

---

## 🧠 Tech Stack

| Layer | Technologies |
|---|---|
| Object Detection | YOLOv8 (Ultralytics) |
| Multi-Object Tracking | DeepSORT, Kalman Filter |
| Video Processing | OpenCV |
| Geometry / Spatial | NumPy, SciPy, Homography |
| Visualization | Matplotlib, HTML5 Canvas |
| Web Frontend | Vanilla HTML, CSS, JavaScript |
| Deployment | Hugging Face Spaces (Static) |

---

## 📖 Learning Resources

| Topic | Resource |
|---|---|
| Computer Vision | [wikipedia.org/wiki/Computer_vision](https://en.wikipedia.org/wiki/Computer_vision) |
| YOLOv8 | [ultralytics.com](https://ultralytics.com) |
| OpenCV | [opencv.org](https://opencv.org/) |
| Sports Analytics | [wikipedia.org/wiki/Sports_analytics](https://en.wikipedia.org/wiki/Sports_analytics) |
| Homography | [wikipedia.org/wiki/Homography](https://en.wikipedia.org/wiki/Homography) |
| Deep Learning | [wikipedia.org/wiki/Deep_learning](https://en.wikipedia.org/wiki/Deep_learning) |
| Object Tracking | [wikipedia.org/wiki/Object_tracking](https://en.wikipedia.org/wiki/Object_tracking) |

---

## ⚠️ Disclaimer

These projects are provided strictly for **educational, research, and learning purposes.**

The systems are experimental demonstrations of Computer Vision, Sports Analytics, Machine Learning, and Tactical Visualization techniques.

---

## 👤 Author

**Prince Kumar Maurya**

Sports Analytics • Computer Vision • AI Engineering • Quantitative Research

[![GitHub](https://img.shields.io/badge/GitHub-alwaysprince05-black?style=flat-square&logo=github)](https://github.com/alwaysprince05)
[![Hugging Face](https://img.shields.io/badge/HuggingFace-alwaysprince05e-yellow?style=flat-square)](https://huggingface.co/alwaysprince05e)
