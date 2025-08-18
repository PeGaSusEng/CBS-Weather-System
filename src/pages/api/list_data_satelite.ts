// src/pages/api/list_data_satelite.ts
import type { NextApiRequest, NextApiResponse } from 'next'

type Frame = {
  filename: string
  url: string
  datetime: string
}

type Payload = {
  infrared: Frame[]
  infraredLegend: Frame[]
  trueColor: Frame[]
  trueColorHD: Frame[]
}

// Tipe data untuk input dari Flask (flat list)
type FlaskFrame = {
  filename: string
  url: string
  datetime: string // Kita akan abaikan nilai ini dan parsing ulang dari filename
}

// Fungsi PARSING yang andal menggunakan Regex
const parseDtFromFilename = (fname: string): string => {
  const match = fname.match(/(\d{8})_(\d{4})\.png$/);
  
  if (match) {
    const d = match[1]; // "20250818"
    const t = match[2]; // "0110"
    const year = d.slice(0, 4);
    const month = d.slice(4, 6);
    const day = d.slice(6, 8);
    const hour = t.slice(0, 2);
    const minute = t.slice(2, 4);
    return `${year}-${month}-${day} ${hour}:${minute}:00`;
  }
  
  // Fallback jika format tidak cocok
  console.warn(`Tidak dapat mem-parsing datetime dari filename: ${fname}`);
  return "Invalid Date"; 
};


export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<Payload | { error: string }>
) {
  try {
    // 1) Fetch daftar file flat dari Flask
    const backendRes = await fetch(
      'https://cbmweather.my.id/api/list_himawari9'
    )
    if (!backendRes.ok) {
      throw new Error(`Fetch failed: ${backendRes.status}`)
    }
    const framesFromFlask: FlaskFrame[] = await backendRes.json()

    // 2) Proses semua frame: perbaiki datetime dan URL
    const allFrames: Frame[] = framesFromFlask.map(f => ({
      ...f,
      // Ganti datetime yang salah dengan hasil parsing dari filename
      datetime: parseDtFromFilename(f.filename), 
      // Pastikan URL selalu absolut
      url: `https://cbmweather.my.id${f.url}`
    }));

    // 3) Filter ke dalam grup masing-masing (logika ini tetap sama)
    const infrared = allFrames
      .filter(f => f.filename.startsWith('b13_') && !f.filename.includes('_legend'));

    const infraredLegend = allFrames
      .filter(f => f.filename.startsWith('b13_') && f.filename.includes('_legend'));

    const trueColor = allFrames
      .filter(f => f.filename.startsWith('true_color_') && !f.filename.includes('_HD'));

    const trueColorHD = allFrames
      .filter(f => f.filename.startsWith('true_color_HD_'));

    // 4) Kirim hasil grouping
    const payload: Payload = { infrared, infraredLegend, trueColor, trueColorHD }
    return res.status(200).json(payload)

  } catch (err) {
    console.error("Error di API list_data_satelite:", err)
    return res.status(500).json({ error: 'Failed to fetch or process data' })
  }
}