1. The Core (Frontend)
Framework: React (via Vite)

Why: You need the component ecosystem. Vue is great, but the library support for 3D maps and complex animations is stronger in React. Vite is non-negotiable for speed.

Language: TypeScript

Why: You are dealing with Geolocation data (Lat/Long/Altitude) and Signal Types. Strict typing prevents "Undefined is not a function" errors when mapping data.

2. The Visuals (Crucial for the Look)
Styling: Tailwind CSS

Why: You need to create custom shapes (chamfered buttons) on the fly. Tailwind allows you to write arbitrary values like clip-path-[polygon(10px_0,100%_0...)] directly in your markup, which is essential for that "cut corner" look.

Animation Engine: Framer Motion

Why: This is the most important recommendation. Cyberpunk UIs are "alive." Menus don't just appear; they slide in with a stagger. Text doesn't just load; it "decodes." Framer Motion handles these complex sequences effortlessly.

Use Case: The "Glitch" effect on the logo and the "Slide Up" of the report modal.

3. The Map (The Brains)
Map Engine: Mapbox GL JS (using react-map-gl wrapper)

Why: Google Maps does not allow you to style the map enough. Mapbox allows you to turn the map completely black (#050A0E), make buildings neon blue wireframes, and hide roads. It supports WebGL heatmaps natively (performant even with 10,000 points).

4. The Backend (The Data)
Backend as a Service: Supabase (PostgreSQL + PostGIS)

Correction from earlier: While I mentioned Firebase before for ease, Supabase is arguably more "Optimal" for a Map app because it uses PostGIS.

The Superpower: PostGIS allows you to run queries like "Fetch all dead zones within 500 meters of me" instantly. Firebase requires complex workarounds (Geohashing) to do this.

Verdict: Use Firebase if you want the easiest setup. Use Supabase if you want the app to be scalable and professional.

5. PWA (Offline Capability)
Plugin: Vite PWA Plugin

Why: It automatically generates the manifest.json and Service Workers required to make your website installable on Android/iOS as a standalone app.

📦 The "Copy-Paste" Dependency List
If you are initializing the project now, these are the exact commands to run to get this "God Stack":

Bash
# 1. Create the project
npm create vite@latest deadzone -- --template react-ts

# 2. Install the Core + Styling
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p

# 3. Install the Animation & Map Powerhouses
npm install framer-motion react-map-gl mapbox-gl lucide-react

# 4. Install Utility for conditional classes (cleaner code)
npm install clsx tailwind-merge
💡 Specific "Cyberpunk" Tech Tips
1. The "Chamfered" Button (The Cut Corner) Don't use images for buttons. Use CSS clip-path in Tailwind so they are responsive.

JavaScript
// This creates the Cyberpunk "cut corner" shape
<button className="bg-[#FCEE0A] text-black px-6 py-2 font-bold clip-path-[polygon(0_0,100%_0,100%_calc(100%-10px),calc(100%-10px)_100%,0_100%)] hover:shadow-[0_0_15px_#FCEE0A] transition-all">
  REPORT SIGNAL
</button>
2. The "Holographic" Map Style In Mapbox Studio, set your background to #050A0E (Night City Black). Set your "Heatmap" layer to use a gradient that goes from Transparent -> #FF003C (Red) -> #FCEE0A (Yellow). This makes the bad signal zones look like radioactive hotspots on a dark map.

3. The "Glitch" Text You don't need a heavy library for this. You can create a reusable <GlitchText> component using pure CSS keyframes that you trigger with Framer Motion when the app loads.