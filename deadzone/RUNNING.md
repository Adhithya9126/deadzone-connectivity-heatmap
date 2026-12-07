# DeadZone - Running Without API Tokens

## Demo Mode (No Tokens Required)

The app can run in **demo mode** without Mapbox or Supabase tokens. Here's what works:

### ✅ Works Without Tokens:
- UI components and styling
- Offline report queue (localStorage)
- Mock map display
- All UI interactions

### ❌ Requires Tokens:
- **Mapbox**: Interactive map with real tiles
- **Supabase**: Cloud database for sharing reports

## Getting Free Tokens (Optional)

### Mapbox (for real maps)
1. Go to https://account.mapbox.com/access-tokens/
2. Sign up (free)
3. Copy your default public token
4. Add to `.env`: `VITE_MAPBOX_TOKEN=your_token_here`

**Free tier**: 50,000 map loads/month (plenty for testing!)

### Supabase (for cloud database)
1. Go to https://app.supabase.com/
2. Create a new project (free)
3. Go to Settings → API
4. Copy the URL and anon key
5. Add to `.env`:
   ```
   VITE_SUPABASE_URL=your_project_url
   VITE_SUPABASE_ANON_KEY=your_anon_key
   ```

**Free tier**: 500MB database, 50K monthly users (more than enough!)

## Running the Project

```bash
cd deadzone
npm install
npm run dev
```

The app will work in demo mode even without tokens!
