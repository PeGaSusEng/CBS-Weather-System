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

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<Payload | { error: string }>
) {
  try {
    // 1) Fetch raw list dari Flask
    const backendRes = await fetch(
      'https://cbmweather.my.id/api/list_himawari9'
    )
    if (!backendRes.ok) {
      throw new Error(`Fetch failed: ${backendRes.status}`)
    }
    const frames = (await backendRes.json()) as Array<{
      filename: string
      url: string
      datetime: string
    }>

    // 2) Fungsi untuk memperbaiki datetime menjadi "YYYY-MM-DD HH:mm:00"
    const parseDt = (fname: string): string => {
      const clean = fname
        .replace(/^b13_/, '')
        .replace(/^true_color_HD_/, '')
        .replace(/^true_color_/, '')
        .replace(/_legend\.png$/, '')
        .replace(/\.png$/, '')
      const [d, t] = clean.split('_')
      const year = d.slice(0, 4)
      const month = d.slice(4, 6)
      const day = d.slice(6, 8)
      const hour = t.slice(0, 2) || '00'
      const minute = t.slice(2, 4) || '00'
      return `${year}-${month}-${day} ${hour}:${minute}:00`
    }


    const infrared = frames
      .filter(f => f.filename.startsWith('b13_') && !f.filename.includes('_legend'))
      .map(f => ({ ...f, datetime: parseDt(f.filename) }))

    const infraredLegend = frames
      .filter(f => f.filename.startsWith('b13_') && f.filename.includes('_legend'))
      .map(f => ({ ...f, datetime: parseDt(f.filename) }))

    const trueColor = frames
      .filter(f => f.filename.startsWith('true_color_') && !f.filename.includes('_HD'))
      .map(f => ({ ...f, datetime: parseDt(f.filename) }))

    const trueColorHD = frames
      .filter(f => f.filename.startsWith('true_color_HD_'))
      .map(f => ({ ...f, datetime: parseDt(f.filename) }))

    // 4) Kirim hasil grouping
    const payload: Payload = { infrared, infraredLegend, trueColor, trueColorHD }
    return res.status(200).json(payload)
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: 'Failed to fetch or process data' })
  }
}
