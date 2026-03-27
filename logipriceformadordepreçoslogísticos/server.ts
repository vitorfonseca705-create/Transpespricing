import express from "express";
import { createServer as createViteServer } from "vite";
import cors from "cors";
import path from "path";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // API routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Proxy OpenStreetMap Nominatim Geocoding API
  app.get("/api/maps/geocode", async (req, res) => {
    try {
      const { address } = req.query;

      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address as string)}`,
        { headers: { 'User-Agent': 'LogiPrice-App/1.0' } }
      );
      
      const data = await response.json();
      
      if (data && data.length > 0) {
        // Format to match the expected frontend structure
        res.json({
          results: [{
            geometry: {
              location: { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) }
            }
          }]
        });
      } else {
        res.json({ results: [] });
      }
    } catch (error) {
      console.error("Error fetching geocode:", error);
      res.status(500).json({ error: "Failed to fetch geocode" });
    }
  });

  // Proxy OSRM Routing API
  app.get("/api/maps/distance", async (req, res) => {
    try {
      const { olng, olat, dlng, dlat } = req.query;
      const oLngNum = parseFloat(olng as string);
      const oLatNum = parseFloat(olat as string);
      const dLngNum = parseFloat(dlng as string);
      const dLatNum = parseFloat(dlat as string);

      const osrmUrl = `http://router.project-osrm.org/route/v1/driving/${oLngNum},${oLatNum};${dLngNum},${dLatNum}?overview=false`;
      console.log("Fetching OSRM:", osrmUrl);
      
      try {
        const response = await fetch(osrmUrl, { signal: AbortSignal.timeout(5000) });
        
        if (response.ok) {
          const contentType = response.headers.get("content-type");
          if (contentType && contentType.includes("application/json")) {
            const data = await response.json();
            if (data.code === 'Ok' && data.routes && data.routes.length > 0) {
              return res.json({ distance: data.routes[0].distance });
            } else {
              console.warn("OSRM Error/NoRoute:", data);
            }
          } else {
            console.warn("OSRM returned non-JSON response");
          }
        } else {
          console.warn(`OSRM HTTP error: ${response.status}`);
        }
      } catch (fetchErr) {
        console.warn("OSRM fetch failed:", fetchErr);
      }

      // Fallback to Haversine * 1.3
      const R = 6371e3; // metres
      const φ1 = oLatNum * Math.PI/180;
      const φ2 = dLatNum * Math.PI/180;
      const Δφ = (dLatNum-oLatNum) * Math.PI/180;
      const Δλ = (dLngNum-oLngNum) * Math.PI/180;

      const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
                Math.cos(φ1) * Math.cos(φ2) *
                Math.sin(Δλ/2) * Math.sin(Δλ/2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

      const d = R * c; // in metres
      const fallbackDistance = d * 1.3; // 30% detour factor
      console.log(`Using fallback distance: ${fallbackDistance}m`);
      
      return res.json({ distance: fallbackDistance, fallback: true });

    } catch (error) {
      console.error("Error fetching distance:", error);
      res.status(500).json({ error: "Failed to fetch distance" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
