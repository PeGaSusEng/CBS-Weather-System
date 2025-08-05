'use client';
import dynamic from 'next/dynamic';
import React, { useState, useEffect, useRef, useCallback,useMemo } from 'react';
import { useMap } from 'react-leaflet';
import { restartSchedulerVisibelAwan } from '@/utils/refresh';
import { fetchHimawariList, HimawariFrame } from '@/utils/fetchHimawari';
import { GeoJSON } from 'react-leaflet'; 
import debounce from 'lodash.debounce';
import { CircleMarker as LeafletCircleMarker, Tooltip } from 'react-leaflet';
import type { FeatureCollection } from 'geojson';
import type { ImageOverlay as LeafletImageOverlay } from 'leaflet'
import type { LatLngExpression } from 'leaflet'
import * as L from 'leaflet'
import { ZoomControl, ScaleControl } from 'react-leaflet'
import MiniMap from 'leaflet-minimap'
import Image from "next/image";



export function MiniMapControl() {
  const map = useMap();

  useEffect(() => {
    // 1. Buat layer OSM untuk minimap
    const osm2 = new L.TileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png');

    // 2. Pasang minimap ke peta utama
    const mini = new MiniMap(osm2, {
      toggleDisplay: true,
      minimized: false,
      width: 360,
      height: 160,
    }).addTo(map);

    // 3. Dapatkan container minimap untuk styling (opsional)
    const miniEl = (mini as any).getContainer();
    const legendEl = document.querySelector<HTMLElement>('.legend');
    if (legendEl && miniEl) {
      legendEl.appendChild(miniEl);
      miniEl.style.position = 'relative';
      miniEl.style.top      = '8px';
      miniEl.style.left     = '0px';
    }

    const miniMapInstance: L.Map = (mini as any)._miniMap;

    L.circleMarker(
      [-7.0515, 107.7441],           
      { radius: 8, color: 'purple', fillOpacity: 0.8 }
    )
      .bindPopup('Area Kajian')
      .addTo(miniMapInstance);

    return () => {
      map.removeControl(mini);
    };
  }, [map]);

  return null;
}


function InvalidateOnFrameChange({ frame }: { frame: any }) {
  const map = useMap();
  const debouncedInvalidate = React.useMemo(
    () => debounce(() => map.invalidateSize(), 100),
    [map]
  );

  useEffect(() => {
    debouncedInvalidate();
    return () => debouncedInvalidate.cancel();
  }, [debouncedInvalidate, frame]);

  return null;
}

function CropMask() {
  const map = useMap()

  useEffect(() => {
    // 1) Definisi “dunia” (luar kotak)  
    const world: LatLngExpression[] = [
      [-90, -180],
      [-90,  180],
      [ 90,  180],
      [ 90, -180],
    ]


    const sw = BOUNDS_BDG[0]  
    const ne = BOUNDS_BDG[1]  
    const hole: LatLngExpression[] = [
      [ sw[0], sw[1] ], 
      [ sw[0], ne[1] ], 
      [ ne[0], ne[1] ], 
      [ ne[0], sw[1] ], 
    ]


    const mask = L.polygon(
      [ world, hole ],
      {
        stroke: false,
        fillColor: '#333',  
        fillOpacity: 0.7,
        interactive: false,   
        pane: 'overlayPane',   
      }
    )

    mask.addTo(map)

    return () => { map.removeLayer(mask) }
  }, [map])

  return null
}


const ForwardedImageOverlay = React.forwardRef<
  LeafletImageOverlay,                           
  React.ComponentProps<typeof ImageOverlay>       
>((props, ref) => {
  return <ImageOverlay ref={ref as any} {...props} />
})
ForwardedImageOverlay.displayName = 'ForwardedImageOverlay'


const MemoizedImageOverlay = React.memo(
  ForwardedImageOverlay,
  (prev, next) =>
    prev.url === next.url &&
    prev.opacity === next.opacity &&
    prev.zIndex === next.zIndex
)
MemoizedImageOverlay.displayName = 'MemoizedImageOverlay'
export type CloudDot = {
  lat: number;
  lon: number;
  name: string;
  rgb: number[];
};

type LegendCategory = {
  name: string;
  rgb: number[];
  };
  
type CloudLegend = {
  [key: string]: LegendCategory[];
};

type Frame = { filename: string; url: string; datetime: string }
type Payload = {
  infrared: Frame[]
  infraredLegend: Frame[]
  trueColor: Frame[]
  trueColorHD: Frame[]
}



const BOUNDS_BDG: [[number, number], [number, number]] = [
  [-7.28, 107.58],
  [-6.92, 107.94]
];


const DEFAULT_ZOOM = 8;




const AREA_EXTENT = {
  minLon: 107.58,
  minLat: -7.28,
  maxLon: 107.94,
  maxLat: -6.92
};


const wilayahList = [
  { name: "Majalaya", lat: -7.0515, lon: 107.7441 },
  { name: "Ibun", lat: -7.1124, lon: 107.7549 },
  { name: "Paseh", lat: -7.0807, lon: 107.7894 },
  { name: "Cikitu", lat: -7.058, lon: 107.727 }, 
  { name: "Nagrak_Pacet", lat: -7.085, lon: 107.721 }, 
  { name: "Cihaawuk", lat: -7.032, lon: 107.851 },
  { name: "Rancaekek", lat: -6.9807, lon: 107.7312 },  
  { name: "Solokanjeruk", lat: -7.0118, lon: 107.7468 },
  { name: "Pacet", lat: -7.1400, lon: 107.8200 },  
  { name: "Cikancung", lat: -7.0855, lon: 107.8300 },   
  { name: "Kertasari", lat: -7.2200, lon: 107.7500 },
  { name: "Ciparay", lat: -7.0025, lon: 107.7050 },
  { name: "Cileunyi", lat: -6.9500, lon: 107.7500 },
  { name: "Jatinangor", lat: -6.9985, lon: 107.8642 },  
  { name: "Arjasari", lat: -7.1100, lon: 107.6300 },
  { name: "Banjaran", lat: -7.0700, lon: 107.6100 },
  { name: "Baleendah", lat: -7.0050, lon: 107.6100 },
  { name: "Dayeuhkolot", lat: -6.9900, lon: 107.6100 },
  { name: "Rancasari", lat: -7.0300, lon: 107.7000 }, 
  { name: "Gedebage", lat: -6.9500, lon: 107.7000 },
  { name: "Cimanggung", lat: -6.9500, lon: 107.9000 },
  { name: "Buahbatu", lat: -6.9500, lon: 107.6700 },  
];


const MapContainer = dynamic(
  () => import('react-leaflet').then((mod) => mod.MapContainer),
  { 
    ssr: false,
    loading: () => <div className="text-white">Memuat peta...</div>
  }
);

const TileLayer = dynamic(
  () => import('react-leaflet').then((mod) => mod.TileLayer),
  { ssr: false }
);

const ImageOverlay = dynamic(
  () => import('react-leaflet').then((mod) => mod.ImageOverlay),
  { ssr: false }
);

const CircleMarker = dynamic(
  () => import('react-leaflet').then((mod) => mod.CircleMarker),
  { ssr: false }
);

const Popup = dynamic(
  () => import('react-leaflet').then((mod) => mod.Popup),
  { ssr: false }
);

const Marker = dynamic(
  () => import('react-leaflet').then((mod) => mod.Marker),
  { ssr: false }
);

const FungsiPlot = dynamic(() => import('./components/plot'), { 
  ssr: false,
  loading: () => <div className="text-white">Memuat analisis...</div>
});




function MapEvents({ onMap }: { onMap: (m: L.Map) => void }) {
  const map = useMap();
  useEffect(() => {
    onMap(map);
  }, [map, onMap]);
  return null;
}


export default function FullMapPage() {
  const [leaflet, setLeaflet] = useState<any>(null);
  const [isClient, setIsClient] = useState(false);
  const [wilayahIcon, setWilayahIcon] = useState<any>(null);
  const [mode, setMode] = useState<'infrared'|'trueColor'|'trueColorHD'>('infrared')
  const [isPlaying, setIsPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [notif, setNotif] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(true);
  const [showGeojson, setShowGeojson] = useState(true);
  const [showCloudDetection, setShowCloudDetection] = useState(false);
  const [showWilayahDots, setShowWilayahDots] = useState(false);
  const [showAnalisis, setShowAnalisis] = useState(false);
  const [cloudDots, setCloudDots] = useState<CloudDot[]>([]);
  const [geojsonData, setGeojsonData] = useState<FeatureCollection | null>(null);
  const [map, setMap] = useState<any>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [loading, setLoading] = useState(true);
  const animRef = useRef<number>();
  const lastTimeRef = useRef<number>(0);
  const imgCache = useRef<Record<string, HTMLImageElement>>({})
  const [payload, setPayload] = useState<Payload|null>(null)
  const [frames, setFrames]  = useState<Frame[]>([])
  const [legendFrames, setLegendFrames] = useState<Frame[]>([])



  const frame = frames.length ? frames[current] : undefined;
  const overlayUrl = frame
    ? `/api/image_frame_himawari?filename=${encodeURIComponent(frame.filename)}`
    : '';

  useEffect(() => {
    frames.forEach(f => {
      if (!imgCache.current[f.filename]) {
        const img = new window.Image()
        img.crossOrigin = 'Anonymous'
        img.src = `/api/image_frame_himawari?filename=${encodeURIComponent(f.filename)}`

        img.decode().catch(() => {})  
        imgCache.current[f.filename] = img
      }
    })
  }, [frames])


const getData = useCallback(async () => {
  setLoading(true);
  try {
    const resp = await fetch('/api/list_data_satelite');
    const data: Payload = await resp.json();
    setPayload(data);


    const group = data[mode] || [];
    setFrames(group);
    setCurrent(group.length - 1);
    setLegendFrames(
      data.infraredLegend.map(f => ({
        ...f,
        // ganti url relatif jadi absolut
        url: `https://cbmweather.my.id/api/himawari9/${f.filename}`
  }))
)

  } catch (e) {
    console.error('fetch satellite list error', e);
  }
  setLoading(false);
}, [mode]);



  useEffect(() => {
    getData();
    const interval = setInterval(getData, 60000);
    return () => clearInterval(interval);
  }, [getData]);




  useEffect(() => {
    if (!isPlaying || frames.length === 0) {

      if (animRef.current) cancelAnimationFrame(animRef.current);
      return;
    }

    lastTimeRef.current = performance.now();
    const tick = (now: number) => {
      const elapsed = now - lastTimeRef.current;
      if (elapsed >= 2000) {
        setCurrent(prev => (prev + 1) % frames.length);
        lastTimeRef.current = now;
      }
      animRef.current = requestAnimationFrame(tick);
    };

    animRef.current = requestAnimationFrame(tick);


    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [isPlaying, frames.length]);


  useEffect(() => {
    setIsClient(true);
    if (typeof window !== 'undefined') {
      import('leaflet').then((L) => {
        delete (L.Icon.Default.prototype as any)._getIconUrl;
        L.Icon.Default.mergeOptions({
          iconRetinaUrl: '',
        });
        setLeaflet(L);
        setWilayahIcon(new L.Icon({
          iconUrl: '',
          iconSize: [80, 71],
          iconAnchor: [50, 41],
          popupAnchor: [0, -41],
          shadowSize: [41, 41],
        }));
      });
    }
  }, []);



  const handleMode = (m: 'infrared' | 'trueColor' | 'trueColorHD') => {
    setMode(m);
    const label =
      m === 'infrared'    ? 'Infrared' :
      m === 'trueColor'   ? 'True Color' :
                          'True Color HD';
    setNotif(`Mode: ${label}`);
    setTimeout(() => setNotif(null), 2000);
  };



  const handleCloud = () => {
    setShowCloudDetection(prev => {
      setTimeout(() => {
        setNotif(`Object Detector: ${!prev ? "ON" : "OFF"}`);
        setTimeout(() => {
          setNotif(""); 
        }, 2000);
      }, 1000); 
      return !prev;
    });
  };


  const handleWilayah = () => {
    setShowWilayahDots(prev => {
      setTimeout(() => {
        setNotif(`Titik Lokasi: ${!prev ? "ON" : "OFF"}`);
        setTimeout(() => {
          setNotif("");
        }, 2000);
      }, 1000); 
      return !prev;
    });
  };


  const handleCoast = () => {
    setShowGeojson(prev => {
      setTimeout(() => {
        setNotif(`Coastline Map: ${!prev ? "ON" : "OFF"}`);
        setTimeout(() => {
          setNotif(""); 
        }, 2000); 
      }, 1000); 
      return !prev;
    });
  };





  const handleRefresh = () => {
    restartSchedulerVisibelAwan()
      .then(res => {
        setNotif(res.status === "success" ? "Refresh berhasil!" : `Refresh gagal: ${res.msg || "Unknown error"}`);
        setTimeout(() => setNotif(null), 2000);
      })
      .catch(() => {
        setNotif("Terjadi error saat refresh");
        setTimeout(() => setNotif(null), 2000);
      });
  };

  const handlePlayPause = () => {
    setIsPlaying(prev => {
      setHasInteracted(true);
      setTimeout(() => {
        setNotif(prev ? "Animasi dihentikan" : "Animasi dimulai");
        setTimeout(() => {
          setNotif(""); 
        }, 2000); 
      }, 1000); 
      return !prev;
    });
  };


  const handlePrev = () => {
    setHasInteracted(true);
    setCurrent(prev => (prev - 1 + frames.length) % frames.length);
  };

  const handleNext = () => {
    setHasInteracted(true);
    setCurrent(prev => (prev + 1) % frames.length);
  };



 if (loading) {
   return (
      <div className="flex items-center justify-center w-full h-screen bg-gray-950">
        <div className="text-black text-lg">Memuat data dan peta…</div>
      </div>
   );
  }

 
  if (!isClient || !leaflet || !wilayahIcon) {
    return (
      <div className="flex items-center justify-center w-full h-screen bg-gray-950">
        <div className="text-black text-lg">Memuat peta...</div>
      </div>
    );
  }

  if (!frame) {
    return (
      <div className="flex items-center justify-center w-full h-screen bg-gray-950">
        <div className="text-white text-lg">Memuat data satelit...</div>
      </div>
    );
  }



 
const MenuIcon = () => (
  <svg width="26" height="26" fill="none">
    <circle cx="13" cy="13" r="13" fill="#fff" fillOpacity=".2" />
    <rect x="7" y="10" width="12" height="2" rx="1" fill="#222" />
    <rect x="7" y="14" width="12" height="2" rx="1" fill="#222" />
  </svg>
);

const TrueColorIcon = () => (
  <span className="inline-block w-6 h-6 rounded-full bg-blue-200 flex items-center justify-center text-blue-700 font-bold mr-1 text-xs border-2 border-blue-400">H</span>
);



const DotsIcon = () => (
  <svg width="24" height="24" fill="none"><circle cx="12" cy="12" r="10" fill="#81C784"/><circle cx="12" cy="12" r="5" fill="#43A047"/></svg>
);


const PrevIcon = () => (
  <span className="text-white text-2xl font-bold select-none">|&lt;</span>
);

const NextIcon = () => (
  <span className="text-white text-2xl font-bold select-none">&gt;|</span>
);

const PlayIcon = () => (
  <svg width="32" height="32" fill="none"><circle cx="16" cy="16" r="15" fill="#fff" fillOpacity=".1"/><polygon points="13,11 23,16 13,21" fill="#fff"/></svg>
);

const PauseIcon = () => (
  <svg width="32" height="32" fill="none"><circle cx="16" cy="16" r="15" fill="#fff" fillOpacity=".1"/><rect x="13" y="12" width="2.8" height="8" rx="1.3" fill="#fff"/><rect x="17" y="12" width="2.8" height="8" rx="1.3" fill="#fff"/></svg>
);

const RefreshIcon = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    style={{ display: "block" }}
  >
    <path
      d="M4.93 4.93a10 10 0 0 1 14.14 0M19 4v5h-5"
      stroke="#009fb7"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M19.07 19.07a10 10 0 0 1-14.14 0M5 20v-5h5"
      stroke="#009fb7"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
  
  return (
    <div className="relative w-full min-h-screen bg-gray-950 overflow-hidden">
      <canvas ref={canvasRef} style={{ display: 'none' }} />
      {/* Legend */}
     {!showAnalisis && (
       <div
          className="
            legend
            fixed top-[150px] left-4 z-50
            hidden lg:flex flex-col gap-2
            bg-black bg-opacity-60 p-4 rounded-lg
            max-w-xs md:max-w-sm
          "
        >
          <h3 className="text-white font-semibold text-lg">Keterangan</h3>
          <ul className="list-none text-white text-sm space-y-3 mt-2">
            <li>
              <span className="font-bold">Peta Infrared – Brightness Temperature</span>
              <div className="ml-2 mt-1 space-y-1">
                <div className="flex items-center">
                  <span className="inline-flex items-center mr-2">
                    <span className="w-4 h-4 rounded-full bg-red-500 border-2 border-red-300 flex items-center justify-center mr-1 shadow">
                      <span className="text-[8px]">🔥</span>
                    </span>
                  </span>
                  <span className="text-red-200 font-semibold mr-1">Merah:</span>
                  <span className="text-gray-200">Langit cerah/awan rendah</span>
                </div>
                <div className="flex items-center">
                  <span className="inline-flex items-center mr-2">
                    <span className="w-4 h-4 rounded-full bg-blue-500 border-2 border-blue-300 flex items-center justify-center mr-1 shadow">
                      <span className="text-[8px]">❄️</span>
                    </span>
                  </span>
                  <span className="text-blue-200 font-semibold mr-1">Biru:</span>
                  <span className="text-gray-200">Awan tinggi (Cb), ada potensi hujan tinggi</span>
                </div>

              </div>
            </li>
            <li>
              <span className="font-bold">Peta Himawari True Color / True Color HD</span>
              <div className="ml-2 mt-1 flex items-center">
                <span className="w-4 h-4 rounded bg-gray-200 border border-gray-400 mr-2 flex items-center justify-center">
                  <span className="text-[13px]">☁️</span>
                </span>
                <span className="text-gray-100 font-semibold mr-1">Putih:</span>
                <span className="text-gray-200">Ada awan yang terdeteksi</span>
              </div>
            </li>
          </ul>
        <div className="flex flex-col gap-0">
          <span className="text-white text-xs">Update tiap 10 menit, ramal hujan 1–2 jam ke depan</span>
          <span className="text-white text-xs">True Color hanya untuk pengamatan pagi/siang/sore hari</span>
          <span className="text-white text-xs italic">Sumber: Introduction Himawari-8 RGB Composite</span>
        </div>
       </div>
     )}
   
      <div className="absolute top-[68px] left-0 right-0 bottom-0 z-0">
        <MapContainer
          bounds={BOUNDS_BDG}
          boundsOptions={{ padding: [20,20] }}
          zoomControl={false}
          scrollWheelZoom
          className="w-full h-full"
        >
          <ZoomControl position="bottomleft" />
          <ScaleControl position="bottomright" imperial={false} />
          <MiniMapControl />
          <MapEvents onMap={setMap}/>


          <InvalidateOnFrameChange frame={frame} />

          

           <TileLayer
              url="https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}"
              attribution="© Google Maps"
            />
           <CropMask />

          
          <MemoizedImageOverlay
            url={overlayUrl}
            bounds={BOUNDS_BDG}
            opacity={0.8}
            zIndex={10}
          />
                   
          {showWilayahDots && wilayahList.map(w => (
            <CircleMarker
              key={w.name}
              center={[w.lat, w.lon]}
              radius={6}
              pathOptions={{ color: '#f700ffff', fillColor: '#FFD700', fillOpacity: 1 }}
            >
              <Tooltip direction="right" offset={[8, 0]} permanent>
                <span className="font-bold text-sm">{w.name}</span>
              </Tooltip>
            </CircleMarker>
          ))}
          {showCloudDetection && cloudDots.map((dot, idx) => (
            <CircleMarker
              key={idx}
              center={[dot.lat, dot.lon]}
              radius={10}
              color="#fff"
              weight={2}
              fillOpacity={0.9}
              fillColor={`rgb(${dot.rgb.join(",")})`}
            >
              <Popup>
                <span className="font-bold text-[13px] sm:text-base" style={{ color: `rgb(${dot.rgb.join(",")})` }}>
                  {dot.name}
                </span>
              </Popup>
            </CircleMarker>
          ))}
        {showGeojson && geojsonData && (
          <GeoJSON data={geojsonData} />
        )}
        </MapContainer>
      </div>
      
      {mode === 'infrared' && legendFrames.length > 0 && !showAnalisis && (
        <div className="
          hidden xl:flex
          absolute
          top-[160px]
          right-[180px] xl:right-[260px]
          z-40
          bg-white/80
          backdrop-blur-md
          border border-gray-200
          rounded-xl
          shadow-2xl
          p-1 lg:p-2
          flex-col items-center
          w-24 lg:w-28
          max-h-[65vh]
        ">
        <Image
          src={legendFrames[legendFrames.length - 1].url}
          alt="Infrared Legend"
          width={200}
          height={200}
          className="max-h-[60vh] rounded-lg shadow"
          style={{ objectFit: 'contain' }}
        />
          <span className="text-gray-700 text-xs text-center mt-1 select-none font-semibold">
            Legenda Suhu Awan (°C)
          </span>
        </div>
      )}
    
      <div className="fixed top-[104px] right-2 z-40 flex flex-col items-end gap-2 md:gap-5">
        <button
          className="w-12 h-12 md:w-[62px] md:h-[62px] rounded-full bg-white/60 hover:bg-white shadow-xl flex items-center justify-center border-2 border-white/80"
          style={{ boxShadow: '0 6px 24px #0002' }}
          onClick={() => setMenuOpen(o => !o)}
        >
          <MenuIcon />
        </button>
        {menuOpen && (
          <div className="relative">
            <div className="absolute inset-0 bg-black/70 rounded-3xl shadow-2xl" style={{ zIndex: 1 }} />
            <div className="relative flex flex-col gap-2 md:gap-3 items-end z-10 p-3 md:p-4">
            {/* MODE SELECTION */}
            <button
              className={`flex items-center gap-2 px-4 py-2 rounded-2xl font-bold shadow ${
                mode === 'infrared'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white/90 text-black'
              } border-2 border-blue-200`}
              onClick={() => handleMode('infrared')}
            >
              📡 Infrared
            </button>
            <button
              className={`flex items-center gap-2 px-4 py-2 rounded-2xl font-bold shadow ${
                mode === 'trueColor'
                  ? 'bg-green-600 text-white'
                  : 'bg-white/90 text-black'
              } border-2 border-green-200`}
              onClick={() => handleMode('trueColor')}
            >
              <TrueColorIcon />
              <span>True Color</span>
            </button>
            <button
                  className={`flex items-center gap-2 px-4 py-2 rounded-2xl font-bold shadow ${
                    mode === 'trueColorHD'
                      ? 'bg-red-600 text-white'
                      : 'bg-white/90 text-black'
                  } border-2 border-red-200`}
                  onClick={() => handleMode('trueColorHD')}
                >
                  <TrueColorIcon />
                  <span>True Color HD</span>
                </button>
              <button
                className={`flex items-center gap-2 px-4 py-2 rounded-2xl font-bold border-2 text-[13px] md:text-base ${showWilayahDots ? 'bg-green-200 border-green-600 text-green-800' : 'bg-white/80 border-green-300 text-cyan-700'}`}
                onClick={handleWilayah}
              >
                <DotsIcon />
                <span>Titik Lokasi</span>
              </button>
              <button
                className={`flex items-center gap-2 px-4 py-2 rounded-2xl font-bold border-2 text-[13px] md:text-base ${showAnalisis ? 'bg-cyan-100 border-cyan-600 text-cyan-800' : 'bg-white/80 border-cyan-200 text-cyan-700'}`}
                onClick={handleRefresh}
              >
                <RefreshIcon />
                <span>Refresh</span>
              </button>
            </div>
          </div>
        )}
      </div>


      {!showAnalisis && (
        <div className="fixed left-1/2 -translate-x-1/2 bottom-[42px] z-40 flex flex-col items-center w-[97vw] max-w-[440px]">
          <div className="flex items-center bg-black/80 rounded-2xl px-2 sm:px-7 py-2 gap-1 sm:gap-2 shadow-xl w-full justify-between">
            <button
              onClick={handlePrev}
              disabled={frames.length === 0}
              aria-label="Prev"
              className="p-1 rounded-full hover:bg-white/10 transition"
            >
              <PrevIcon />
            </button>
            <button
              onClick={handlePlayPause}
              className="p-1 rounded-full hover:bg-white/10 transition"
              aria-label="Play/Pause"
            >
              {isPlaying ? <PauseIcon /> : <PlayIcon />}
            </button>
            <button
              onClick={handleNext}
              disabled={frames.length === 0}
              aria-label="Next"
              className="p-1 rounded-full hover:bg-white/10 transition"
            >
              <NextIcon />
            </button>
            <div key={frame?.datetime} className="ml-1 sm:ml-3 font-semibold text-white text-[12px] sm:text-lg tracking-wide whitespace-nowrap min-w-[70px] sm:min-w-[120px] text-right">
              {frame?.datetime || "--"} <span className="text-[9px] sm:text-xs">WIB</span>
            </div>
          </div>
          <div className="mt-2 mb-4 text-white text-[11px] sm:text-xs text-center opacity-90 drop-shadow-sm select-none pointer-events-none">
            © Japan Meteorological Agency – Data Satelit Himawari
          </div>
        </div>
      )}


      {notif && (
        <div className="fixed top-[120px] left-1/2 -translate-x-1/2 z-50">
          <div className="px-5 py-2 rounded-2xl bg-[#333]/95 text-white text-base sm:text-lg font-bold shadow-2xl animate-fadein text-center min-w-[170px] sm:min-w-[220px]">
            {notif}
          </div>
        </div>
      )}
    </div>
  );
}