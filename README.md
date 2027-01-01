# SmartCane E20

**Live Demo:** [https://smartcane-pi.vercel.app/](https://smartcane-pi.vercel.app/)

## Overview
An AI-powered IoT precision agriculture and smart irrigation platform for sugarcane farming under India's E20 ethanol mission. It pairs Arduino Uno sensor telemetry and automated pump control with crop health analytics and AI-assisted crop scanning[cite: 2].

---

## How It Works
%%{init: {
  'theme': 'base',
  'themeVariables': {
    'fontFamily': 'Inter, system-ui, sans-serif',
    'fontSize': '13px',
    'lineColor': '#475569'
  }
}}%%

flowchart LR
    subgraph Field_Loop ["  1 · AUTOMATED IRRIGATION LOOP  "]
        direction TB
        subgraph Sensors ["Sensors"]
            S1(["💧 Soil Moisture<br/>🌡️ DHT11 Sensor"])
        end
        S2[["<img src='https://cdn.simpleicons.org/arduino/00979D' width='22' height='22'/><br/><b>ARDUINO UNO</b><br/>Controller"]]
        S3{"Dry Soil &<br/>Below Threshold?"}
        S4(["🔌 S8050 Transistor<br/>💦 5V Pump · 💡 LED ON"])
        S5(["🌱 Moisture Restored"])
        S6(["⏸️ Pump OFF"])

        S1 ==> S2
        S2 ==> S3
        S3 -- "YES" --> S4
        S4 ==> S5
        S5 -. "Repeat Cycle" .-> S1
        S3 -- "NO" --> S6
    end

    subgraph App_AI ["  2 · APP & AI GUIDANCE  "]
        direction TB
        A1(["📱 SmartCane App<br/>Zones · Weather · Analytics"])
        A2(["📷 Crop Photo Scan"])
        A3(["🤖 AI Analysis &<br/>Treatment Advice"])

        A2 ==> A3
    end

    S2 -. "Live Sync" .-> A1

    style Field_Loop fill:#f8fafc,stroke:#0f172a,stroke-width:2.5px,rx:16,ry:16,color:#0f172a
    style App_AI fill:#f8fafc,stroke:#0f172a,stroke-width:2.5px,rx:16,ry:16,color:#0f172a
    style Sensors fill:transparent,stroke:none

    style S1 fill:#e0f2fe,stroke:#0284c7,stroke-width:2px,color:#0c4a6e
    style S2 fill:#0f172a,stroke:#00979D,stroke-width:2.5px,color:#ffffff
    style S3 fill:#fef3c7,stroke:#d97706,stroke-width:2px,color:#78350f
    style S4 fill:#dcfce7,stroke:#16a34a,stroke-width:2px,color:#14532d
    style S5 fill:#ecfdf5,stroke:#059669,stroke-width:2px,color:#064e3b
    style S6 fill:#e2e8f0,stroke:#64748b,stroke-width:1.5px,color:#334155
    style A1 fill:#ede9fe,stroke:#7c3aed,stroke-width:2px,color:#4c1d95
    style A2 fill:#e0f2fe,stroke:#0284c7,stroke-width:2px,color:#0c4a6e
    style A3 fill:#dcfce7,stroke:#16a34a,stroke-width:2px,color:#14532d

    linkStyle 0,1,2,3 stroke:#0f172a,stroke-width:2px
    linkStyle 4 stroke:#059669,stroke-width:2px
    linkStyle 5 stroke:#94a3b8,stroke-width:1.5px
    linkStyle 6 stroke:#7c3aed,stroke-width:2px
    linkStyle 7 stroke:#7c3aed,stroke-width:2px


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
