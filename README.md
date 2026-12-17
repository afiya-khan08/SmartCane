# SmartCane E20

**Live Demo:** [https://smartcane-pi.vercel.app/](https://smartcane-pi.vercel.app/)

## Overview
An AI-powered IoT precision agriculture and smart irrigation platform for sugarcane farming under India's E20 ethanol mission. It pairs Arduino Uno sensor telemetry and automated pump control with crop health analytics and AI-assisted crop scanning[cite: 2].

---

## How It Works
```mermaid
graph LR
    subgraph Field_Loop [Automated Irrigation Loop]
        S1["Soil Moisture &<br/>DHT11 Sensors"] --> S2["Arduino Uno<br/>Controller"]
        S2 --> S3{"Dry Soil &<br/>Below Threshold?"}
        S3 -->|Yes| S4["S8050 Transistor +<br/>5V Pump & LED ON"]
        S4 --> S5["Soil Moisture<br/>Restored"]
        S5 -.->|Cycle Repeats| S1
        S3 -->|No| S6["Keep Pump OFF"]
    end

    subgraph App_AI [App & AI Guidance]
        S2 --> A1["SmartCane App<br/>Zones, Weather & Analytics"]
        A2["Camera Photo<br/>Crop Scan"] --> A3["AI Analysis &<br/>Treatment Advice"]
    end

    style S1 fill:#e0f2fe,stroke:#0284c7,stroke-width:2px,color:#0c4a6e
    style S2 fill:#f1f5f9,stroke:#64748b,stroke-width:1.5px,color:#0f172a
    style S3 fill:#fef3c7,stroke:#d97706,stroke-width:2px,color:#78350f
    style S4 fill:#dcfce7,stroke:#16a34a,stroke-width:2px,color:#14532d
    style S5 fill:#ecfdf5,stroke:#059669,stroke-width:1.5px,color:#064e3b
    style S6 fill:#f1f5f9,stroke:#94a3b8,stroke-width:1.5px,color:#334155
    style A1 fill:#ede9fe,stroke:#7c3aed,stroke-width:1.5px,color:#4c1d95
    style A2 fill:#e0f2fe,stroke:#0284c7,stroke-width:1.5px,color:#0c4a6e
    style A3 fill:#dcfce7,stroke:#16a34a,stroke-width:2px,color:#14532d
```

---

## Features
* **Automated Irrigation Cycle:** Reads soil moisture, temperature, and humidity, and switches the 5V water pump automatically when soil drops below threshold[cite: 2].
* **Safe Pump Switching & Status LED:** Uses an NPN transistor (S8050) with base/LED current-limiting resistors and an active indicator LED[cite: 2].
* **Zone Monitoring & Analytics:** Tracks zone status, water usage, weather, crop health score, and multi-day trends in the web app[cite: 2].
* **AI Crop Scan & Recommendations:** Supports camera-based crop photo scanning for disease detection, treatment guidance, and irrigation insights[cite: 2].

---

## Tech Stack
* **Hardware:** Arduino Uno, Soil Moisture Sensor, DHT11 Sensor, S8050 NPN Transistor, 1 kΩ & 220 Ω Resistors, Blue LED, 5V Water Pump[cite: 2]
* **Frontend & Hosting:** React, TypeScript, Vite, Tailwind CSS, Vercel[cite: 2]
* **Backend & Cloud:** Firebase[cite: 2]

---

## Quick Start

### 1. Web App
```bash
git clone [https://github.com/your-username/smartcane-e20.git](https://github.com/your-username/smartcane-e20.git)
cd smartcane-e20
npm install
npm run dev
```
*(Configure your Firebase environment variables before running locally or deploying.)*

### 2. Hardware Setup
1. Wire the soil moisture sensor, DHT11, S8050 transistor, resistors, LED, and 5V pump to the Arduino Uno[cite: 2].
2. Open your Arduino sketch in the **Arduino IDE**, select the board and port, and upload.

---

## Notes
* Built as a precision agriculture prototype for sugarcane yield and water efficiency under India's E20 mission[cite: 2].
* Future roadmap items from the deck include ESP32 cloud connectivity, drone/satellite imagery, voice commands, fertilizer/market insights, and scheme integration[cite: 2].
