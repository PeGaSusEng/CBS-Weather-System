// pages/api/himawari9-edge.ts
import { NextRequest, NextResponse } from 'next/server'

export const config = {
  runtime: 'edge',
}

export default async function handler(req: NextRequest) {
  const url = new URL(req.url)
  const filename = url.searchParams.get('filename')

  // 1. Validasi input filename
  if (!filename) {
    return NextResponse.json({ error: 'Missing filename' }, { status: 400 })
  }

  // 2. Buat URL ke sumber gambar eksternal (Flask backend)
  const externalUrl = `https://cbmweather.my.id/api/himawari9/${filename}`

  try {
    // 3. Ambil gambar dari sumber eksternal di sisi server
    const response = await fetch(externalUrl)

    // 4. Periksa apakah pengambilan gambar berhasil
    if (!response.ok) {
      // Kembalikan status error yang sama dari server asal
      return NextResponse.json(
        { error: `Failed to fetch image: ${response.statusText}` },
        { status: response.status }
      )
    }

    // 5. Kirim kembali data gambar ke browser dengan header yang benar
    // Ini mengubah API Anda menjadi proxy
    return new NextResponse(response.body, {
      status: 200,
      headers: {
        'Content-Type': 'image/png',
        'Cache-Control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400'
      },
    })
    
  } catch (error) {
    console.error("Edge function proxy error:", error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}