# Sentinel Edge - AI Video Monitoring POC

## 1. App Overview
Sentinel Edge is an offline-first video monitoring system designed to run on edge computing devices. This Proof of Concept (POC) demonstrates a dashboard for analyzing camera footage using multimodal AI capabilities (visual + audio analysis) to detect security threats in real-time.

## 2. Features Implemented

### 🎥 Monitoring Dashboard
- **Hybrid Camera Feeds**: Supports real-time Webcam input and simulated RTSP streams to mimic a multi-camera industrial setup.
- **Real-time AI Analysis**: 
  - **Webcam**: Uses Google's **Gemini 2.5 Flash** model to analyze actual video frames for objects and threats.
  - **RTSP Simulation**: A simulation engine generates randomized security scenarios (Fire, Intrusion, Loitering) to demonstrate system behavior without physical IP cameras.
- **Smart Filtering**: Toggle between "All Cameras" and "Threats Only" to focus on active security incidents.

### 🚨 Event Management
- **Live Event Log**: Real-time stream of detected incidents with timestamps, severity levels, and confidence scores.
- **Visual Evidence**: Events include snapshot thumbnails (simulated or captured) for quick review.
- **Alert System**: Critical events trigger visual highlights and audio cues.

### 📊 Analytics
- **Visual Data**: Interactive charts showing detection volume over time and threat distribution.
- **System Stats**: Overview of total detections, critical threats, and system uptime.

### ⚙️ System Configuration
- **Adjustable Sensitivity**: Controls the threshold for AI detection (affects the probability of events in simulation mode).
- **Node Management**: Configure the edge device identity and admin contact details.
- **Offline Mode**: Toggle for local-only storage preference.

## 3. Tech Stack

- **Frontend**: React 19, TypeScript
- **Styling**: Tailwind CSS (Dark Mode/Industrial Theme)
- **AI/ML**: @google/genai (Gemini 2.5 Flash)
- **Visualization**: Recharts
- **Icons**: Lucide React

## 4. How It Works

1.  **Dashboard**: The main view aggregates all camera feeds.
2.  **Detection Loop**: 
    - The app captures frames from active cameras every 4 seconds.
    - Frames are sent to the AI service (or processed by the simulation engine).
    - If a threat (Person, Fire, Weapon) is detected, an `Event` is generated.
3.  **Response**: The UI updates immediately to show the alert, logging it to the side panel and the historical Events view.

## 5. User Flow

1.  **Monitor**: Watch the live grid. Add new simulated cameras via the "Add Camera" button.
2.  **Configure**: Go to Settings to adjust "Detection Sensitivity". Increasing this will result in more frequent simulated threats on the RTSP feeds.
3.  **Review**: Switch to the "Events" or "Analytics" tabs to review historical data and trends.
