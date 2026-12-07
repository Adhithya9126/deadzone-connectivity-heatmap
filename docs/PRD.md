📱 Product Requirements Document (PRD): DeadZone
Attribute	Details
Project Name	DeadZone (The Connectivity Heatmap)
Version	1.0 (MVP)
Status	Draft
Target Platforms	Web (PWA), Mobile (iOS/Android via Browser)
1. Executive Summary
DeadZone is a crowdsourced Progressive Web App (PWA) that visualizes network connectivity quality on a map. While most apps focus on finding free WiFi, DeadZone focuses on warning users about bad signals (cellular dead spots and unstable WiFi). It aggregates user reports to generate a "Heatmap of Frustration," helping students and remote workers avoid areas with poor connectivity.

1.1 Problem Statement
Remote workers and students often arrive at cafes or campuses only to find the internet is unusable.

Cellular coverage maps provided by carriers are theoretical and often inaccurate.

There is no central database for "real-world" signal quality.

1.2 Target Audience
Students: Finding reliable spots on campus for exams/assignments.

Remote Workers: avoiding cafes with spotty WiFi.

Gamers: Finding low-latency zones for mobile gaming.

2. Functional Requirements (MVP)
2.1 Core Features
F1. Geolocation Tracking: The app must ask for and accurately retrieve the user's current Latitude/Longitude upon launch.

F2. The Heatmap (View Mode):

Display a full-screen map (Mapbox) centered on the user.

Render a heatmap layer: Red (Dead Zone), Yellow (Spotty), Green (Fast).

F3. Reporting Mechanism:

A prominent floating action button ("Report Signal").

A simple modal to select signal status: "No Signal," "Weak/Slow," "Good."

(Optional MVP) Add a text note (e.g., "WiFi requires login").

F4. Offline Support (PWA):

The app must be installable on mobile home screens.

If the user has no signal (ironic but expected), the report should be cached locally and uploaded when connection is restored.

2.2 User Experience (UX)
Theme: "Night Runner" / Cyberpunk Aesthetic (Dark Mode default).

Rationale: High contrast makes heatmaps easier to read; fits the "underground/crowdsourced" vibe.

Interaction: Minimalist. Maximize map real estate.

3. Technical Specifications
3.1 Tech Stack
Frontend: React (Vite) + Tailwind CSS.

Mapping Engine: Mapbox GL JS (Preferred for performance over Leaflet for large heatmaps).

Backend / Database: Firebase Firestore (NoSQL) & Firebase Hosting.

State Management: React Context API or Zustand.

3.2 Database Schema (Firestore)
Collection: signal_reports

JSON
{
  "doc_id": "auto_generated_string",
  "location": {
    "lat": 11.0168,
    "lng": 76.9558,
    "geohash": "t2x35b" // Essential for geo-querying efficiently
  },
  "signal_quality": "DEAD_ZONE", // Enum: [DEAD_ZONE, SPOTTY, FAST]
  "connection_type": "CELLULAR", // Enum: [WIFI, CELLULAR]
  "carrier_name": "Jio", // Optional, grabbed from user agent if possible
  "timestamp": 1738221000,
  "user_id": "anonymous_uid" // Or specific UID if auth is added
}
3.3 Security & Constraints
Rate Limiting: Prevent one user from spamming 100 reports in 1 minute.

Geo-Fencing: Ensure reports contain valid lat/long coordinates.

4. Future Roadmap (Post-MVP)
Gamification:

"Explorer Badges" for mapping empty areas.

"First Reporter" bonus for new locations.

AI/ML Integration:

Predictive Dead Zones: Use your collected data + terrain data (buildings/hills) to predict dead zones in areas where no users have reported yet.

Carrier Filtering: Toggle the map to show only "Airtel" vs. "Jio" dead zones.

5. Success Metrics
Data Density: Total reports per square kilometer in target test area (e.g., your college campus).

Latency: Time from "Click Report" to "Visible on Map" should be < 2 seconds.

Retention: Percentage of users who open the app more than once a week.

6. Implementation Checklist (Step-by-Step)
[ ] Setup: npm create vite@latest deadzone --template react

[ ] Styling: Install Tailwind CSS.

[ ] Maps: Sign up for Mapbox, get API Token, install mapbox-gl.

[ ] Backend: Create Firebase Project, enable Firestore.

[ ] Code: Build MapComponent.jsx to render the map.

[ ] Code: Build ReportModal.jsx to handle user input.

[ ] Integration: Connect the "Submit" button to Firestore addDoc.

[ ] Visualization: Add the Heatmap layer to Mapbox reading from Firestore data.

[ ] Deploy: firebase deploy or push to Vercel.