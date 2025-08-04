import type { NextApiRequest, NextApiResponse } from 'next';

type ObsData = any; // bisa diganti dengan interface jika kamu tahu schema-nya

// Simple in-memory cache
let cache: { data: ObsData; timestamp: number } | null = null;
const CACHE_TTL_MS = 60 * 1000; // 1 menit

const FETCH_TIMEOUT_MS = 5_000; // 5 detik timeout

export default async function api_data_obs(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Jika cache masih valid, return langsung
    if (cache && Date.now() - cache.timestamp < CACHE_TTL_MS) {
      res.setHeader('X-Cache', 'HIT');
      res.setHeader('Cache-Control', `public, max-age=${Math.floor(CACHE_TTL_MS / 1000)}`);
      return res.status(200).json(cache.data);
    }

    // Setup timeout
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

    const response = await fetch('https://cbmweather.my.id/api/static/timeseries_ch_OBS.json', {
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (!response.ok) {
      const text = await response.text().catch(() => '');
      console.error('Fetch failed, status:', response.status, 'body:', text);
      return res.status(502).json({ error: 'Server upstream mengembalikan error', status: response.status });
    }

    const data = await response.json();

    // Simpan ke cache
    cache = {
      data,
      timestamp: Date.now(),
    };

    // Header untuk klien
    res.setHeader('X-Cache', 'MISS');
    res.setHeader('Cache-Control', `public, max-age=${Math.floor(CACHE_TTL_MS / 1000)}`); // browser bisa cache 60s

    res.status(200).json(data);
  } catch (error: any) {
    if (error.name === 'AbortError') {
      console.error('Fetch dibatalkan karena timeout');  
      return res.status(504).json({ error: 'Timeout saat mengambil data upstream' });
    }
    console.error('Gagal fetch prediksi:', error);
    res.status(500).json({ error: 'Gagal ambil data dari server Flask' });
  }
}
