'use client';
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  LayersControl,
  ImageOverlay,
  ZoomControl,
} from 'react-leaflet';
import { LatLngBounds } from 'leaflet';
import { useEffect, useState,useRef } from 'react';
import 'leaflet/dist/leaflet.css';
import { Line, Bar } from 'react-chartjs-2';
import { Chart as ChartJS, LineElement, PointElement, CategoryScale, LinearScale, Title, Tooltip as ChartTooltip, Legend, BarElement, ChartData } from 'chart.js';
import Image from 'next/image';
import React, { useMemo, useCallback } from 'react';
import { useTransition } from 'react';
import { canvas } from 'leaflet';

const canvasRenderer = canvas();
const RegionMarker = React.memo(
  ({
    region,
    isAws,
    onSelect,
  }: {
    region: Region;
    isAws: boolean;
    onSelect: (name: string) => void;
  }) => {
    const pathOptions = useMemo(
      () => ({
        color: isAws ? "#8a158bff" : "#FF0000",
        fillColor: isAws ? "#ff00ccff" : "#FF0000",
        fillOpacity: 1,
      }),
      [isAws]
    );

    const handleClick = useCallback(() => {
      onSelect(region.name);
    }, [onSelect, region.name]);

    return (
      <CircleMarker
        renderer={canvasRenderer}
        center={[region.lat, region.lon]}
        radius={11}
        pathOptions={pathOptions}
        eventHandlers={{
          click: handleClick,
        }}
      >
        <Popup closeButton={false}>
          <span className="font-bold">{region.name}</span>
        </Popup>
      </CircleMarker>
    );
  }
);
RegionMarker.displayName = 'RegionMarker';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  Title,
  PointElement,
  Legend,
);

type Region = {
  name: string;
  lat: number;
  lon: number;
};


const PrevIcon = () => (
  <span className="text-white text-2xl font-bold select-none">|&lt;</span>
);

const NextIcon = () => (
  <span className="text-white text-2xl font-bold select-none">&gt;|</span>
);

const wilayahList: Region[] = [
  { name: "Bandung Kota", lat: -6.9175, lon: 107.6191 },
  { name: "Lembang", lat: -6.8122, lon: 107.6185 },
  { name: "Gedebage", lat: -6.9500, lon: 107.7000 },
  { name: "Buahbatu", lat: -6.9500, lon: 107.6700 },
  { name: "Rancasari", lat: -7.0300, lon: 107.7000 },
  { name: "Ujungberung", lat: -6.9039, lon: 107.7120 },
  { name: "Braga", lat: -6.9178, lon: 107.6098 },
  { name: "Pusat Kota (Alun-alun)", lat: -6.9219, lon: 107.6071 },
  { name: "Gedung Sate", lat: -6.9025, lon: 107.6186 },
  { name: "ITB", lat: -6.8917, lon: 107.6106 },
  { name: "Cisitu", lat: -6.8785, lon: 107.6152 },
  { name: "Tubagus Ismail", lat: -6.8876, lon: 107.6201 },
  { name: "Dago Atas", lat: -6.8651, lon: 107.6273 },
  { name: "Pangalengan", lat: -7.2181, lon: 107.5925 },
  { name: "Baleendah", lat: -7.0050, lon: 107.6100 },
  { name: "Dayeuhkolot", lat: -6.9900, lon: 107.6100 },
  { name: "Banjaran", lat: -7.0700, lon: 107.6100 },
  { name: "Arjasari", lat: -7.1100, lon: 107.6300 },
  { name: "Kertasari", lat: -7.2200, lon: 107.7500 },
  { name: "Pacet", lat: -7.1400, lon: 107.8200 },
  { name: "Nagrak_Pacet", lat: -7.085, lon: 107.721 },
  { name: "Ciparay", lat: -7.0025, lon: 107.7050 },
  { name: "Rancaekek", lat: -6.9807, lon: 107.7312 },
  { name: "Cileunyi", lat: -6.9500, lon: 107.7500 },
  { name: "Majalaya", lat: -7.0515, lon: 107.7441 },
  { name: "Solokanjeruk", lat: -7.0118, lon: 107.7468 },
  { name: "Ibun", lat: -7.1124, lon: 107.7549 },
  { name: "Paseh", lat: -7.0807, lon: 107.7894 },
  { name: "Cikancung", lat: -7.0855, lon: 107.8300 },
  { name: "Cikitu", lat: -7.058, lon: 107.727 },
  { name: "Padalarang", lat: -6.8394, lon: 107.4939 },
  { name: "Batujajar", lat: -6.8906, lon: 107.5011 },
  { name: "Cimanggung", lat: -6.9500, lon: 107.9000 },
  { name: "Jatinangor", lat: -6.9332, lon: 107.7797 },
  { name: "Cihawuk", lat: -7.032, lon: 107.851 },
  { name: "Cimahi", lat: -6.8800, lon: 107.5400 }
];

 
  const rainfallDataCache = new Map<
    string,
    { labels: string[]; values: number[] }
  >();

 
async function getRainfallData(
  region: string
): Promise<{ labels: string[]; values: number[] }> {
  if (rainfallDataCache.has(region)) {
    return rainfallDataCache.get(region)!;
  }

  const apiUrl = '/api/data_series_gsmap';
  const response = await fetch(apiUrl);
  if (!response.ok) {
    return { labels: [], values: [] };
  }
  let data = await response.json();


  data.sort((a: any, b: any) =>
    new Date(a.waktu_wib).getTime() - new Date(b.waktu_wib).getTime()
  );


  const labels = data.map((item: any) => {
    const d = new Date(item.waktu_wib);
    const day = d.getDate();
    const month = d.getMonth() + 1;
    const hh = d.getHours().toString().padStart(2, '0');
    const mm = d.getMinutes().toString().padStart(2, '0');
    return `${day}/${month} ${hh}:${mm}`;
  });
  const values = data.map((item: any) => item.curah_hujan_mm);

  const result = { labels, values };
  rainfallDataCache.set(region, result);
  return result;
}


const regionObsCache = new Map<
  string,
  { labels: string[]; values: number[] }
>();

async function getRegionRainfallData(
  region: string
): Promise<{ labels: string[]; values: number[] }> {
  if (regionObsCache.has(region)) {
    return regionObsCache.get(region)!;
  }

  const res = await fetch('/api/data_obs');
  if (!res.ok) return { labels: [], values: [] };
  const allData: Array<{ filename: string; data: { waktu_wib: string; ch_mm: number }[] }> = await res.json();

  const regionFiles = allData
    .filter(item => item.filename.includes(`AWS_${region}`))
    .map(item => item.filename)
    .sort((a, b) => {
      const [dA, mA, yA] = a.match(/(\d{2})-(\d{2})-(\d{4})/)!.slice(1);
      const [dB, mB, yB] = b.match(/(\d{2})-(\d{2})-(\d{4})/)!.slice(1);
      return new Date(+yB,+mB-1,+dB).getTime() - new Date(+yA,+mA-1,+dA).getTime();
    });

  if (!regionFiles.length) return { labels: [], values: [] };
  const latestFilename = regionFiles[0];
  const obs = allData.find(item => item.filename === latestFilename)!.data;


  obs.sort((a, b) =>
    new Date(a.waktu_wib).getTime() - new Date(b.waktu_wib).getTime()
  );

  const labels = obs.map(d => {
    const dt = new Date(d.waktu_wib);
    const day = dt.getDate();
    const month = dt.getMonth() + 1;
    const hh = dt.getHours().toString().padStart(2, '0');
    const mm = dt.getMinutes().toString().padStart(2, '0');
    return `${day}/${month} ${hh}:${mm}`;
  });
  const values = obs.map(d => d.ch_mm);

  const result = { labels, values };
  regionObsCache.set(region, result);
  return result;
}


const getRainPredictionDataLag30 = async (url: string) => {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error('Failed to fetch rain prediction data for lag 30');
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error fetching rain prediction data for lag 30:", error);
    return [];
  }
};

const getRainPredictionDataLag60 = async (url: string) => {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error('Failed to fetch rain prediction data for lag 60');
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error fetching rain prediction data for lag 60:", error);
    return [];
  }
};



const calculateAverageProbabilities = (dataLag30: any[], dataLag60: any[]) => {
  const models = Array.from(new Set([...dataLag30.map((item) => item.model), ...dataLag60.map((item) => item.model)]));
  const averages = models.map((model) => {
    const modelDataLag30 = dataLag30.find((item) => item.model === model);
    const modelDataLag60 = dataLag60.find((item) => item.model === model);
    const avgHujan = (modelDataLag30?.hujan + modelDataLag60?.hujan) / 2;
    const avgTidakHujan = (modelDataLag30?.tidak_hujan + modelDataLag60?.tidak_hujan) / 2;
    return {
      model,
      avgHujan,
      avgTidakHujan
    };
  });
  return averages;
};

function debounce<T extends (...args: any[]) => void>(fn: T, delay: number) {
  let timer: ReturnType<typeof setTimeout> | null = null;
  return (...args: Parameters<T>) => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}


const urlLag30 = "/api/ensemble_plot_lag_30";  
const urlLag60 = "/api/ensemble_plot_lag_60";  

const PetaCBM = () => {
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);
  const [chartData, setChartData] = useState<any>(null);
  const [gsmapcekOverlayList, setGsmapcekOverlayList] = useState<any[]>([]);
  const [gsmapcekLegendUrl, setGsmapcekLegendUrl] = useState<string | null>(null);
  const [currentOverlayIndex, setCurrentOverlayIndex] = useState(0);
  const [currentDatetime, setCurrentDatetime] = useState<string>('');
  const [currentLegendIndex, setCurrentLegendIndex] = useState<number>(0);
  const [gsmapcekLegendList, setGsmapcekLegendList] = useState<any[]>([]);
  const bounds = new LatLngBounds([-7.28, 107.45], [-6.80, 107.94]); 
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const awsStations = ["Ibun", "Nagrak_Pacet", "Cihawuk","Cikitu"];
  const [loadingProgress, setLoadingProgress] = useState(false);
  const [progress, setProgress] = useState(0);
  const progressIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const [isPending, startTransition] = useTransition();
  const BOUNDS = new LatLngBounds([-7.28, 107.45], [-6.80, 107.94]);
  const mapStyle = useMemo(() => ({ height: '700px', width: '100%' }), []);
 
  const prevOverlay = useCallback(() => {
    setCurrentOverlayIndex(i => (i > 0 ? i - 1 : gsmapcekOverlayList.length - 1));
    setCurrentLegendIndex(i => (i > 0 ? i - 1 : gsmapcekLegendList.length - 1));
  }, [gsmapcekOverlayList.length, gsmapcekLegendList.length]);

  const nextOverlay = useCallback(() => {
    setCurrentOverlayIndex(i => (i < gsmapcekOverlayList.length - 1 ? i + 1 : 0));
    setCurrentLegendIndex(i => (i < gsmapcekLegendList.length - 1 ? i + 1 : 0));
  }, [gsmapcekOverlayList.length, gsmapcekLegendList.length]);

  const selectedRegionObj = useMemo(
    () => wilayahList.find(r => r.name === selectedRegion) || null,
    [selectedRegion]
  );

  const onSelectRegion = useMemo(
    () => debounce((name: string) => {
      setSelectedRegion(name);
      setLoadingProgress(true);
      setProgress(0);
      if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
      progressIntervalRef.current = setInterval(() => {
        setProgress(p => Math.min(p + 10, 90));
      }, 100);
    }, 150),
    []  
  );

     
useEffect(() => {
    if (!selectedRegion) return;

    let cancelled = false;
    const updateChartData = async () => {
      const rainfallData = await getRainfallData(selectedRegion);
      const regionRainfallData = await getRegionRainfallData(selectedRegion);
      const dataLag30 = await getRainPredictionDataLag30(urlLag30);
      const dataLag60 = await getRainPredictionDataLag60(urlLag60);
      const averages = calculateAverageProbabilities(dataLag30, dataLag60);
      const models = averages.map(i => i.model);
      const avgHujan = averages.map(i => i.avgHujan);
      const avgTidakHujan = averages.map(i => i.avgTidakHujan);

      if (cancelled) return;

      startTransition(() => {
        setChartData({
          chart1: {
            labels: rainfallData.labels,
            datasets: [
              {
                label: `CH (mm/jam) ${selectedRegion}`,
                data: rainfallData.values,
                borderColor: 'rgb(75, 192, 192)',
                tension: 0.1,
              },
            ],
          },
          chart2: {
            labels: regionRainfallData.labels,
            datasets: [
              {
                label: `Curah Hujan (mm/menit) ${selectedRegion}`,
                data: regionRainfallData.values,
                borderColor: 'rgb(255, 99, 132)',
                tension: 0.1,
              },
            ],
          },
          chart3: {
            labels: models,
            datasets: [
              {
                label: `Peluang Hujan ${selectedRegion}`,
                data: avgHujan,
                backgroundColor: 'rgba(52, 6, 255, 0.5)',
                borderColor: 'rgba(79, 192, 75, 1)',
                borderWidth: 1,
              },
              {
                label: `Peluang Tidak Hujan ${selectedRegion}`,
                data: avgTidakHujan,
                backgroundColor: 'rgba(255, 255, 0, 0.5)',
                borderColor: 'rgb(255, 99, 132)',
                borderWidth: 1,
              },
            ],
          },
        });
        setLoadingProgress(false);
        setProgress(100);
      });
    };

    updateChartData();
      return () => {
        cancelled = true;
        if (progressIntervalRef.current) {
          clearInterval(progressIntervalRef.current);
          progressIntervalRef.current = null;
        }
      };
  }, [selectedRegion]);



  useEffect(() => {
      const fetchData = async () => {
        try {
          setIsLoading(true);
          setError(null);
          
          const res = await fetch('/api/gsmap');
          if (!res.ok) {
            throw new Error(`API error: ${res.status}`);
          }
          
          const data = await res.json();
          
          if (!data.gsmapcek_overlay || !data.gsmapcek_legend) {
            throw new Error('Invalid data format');
          }

          const sortedOverlay = [...data.gsmapcek_overlay].sort((a, b) => 
            new Date(b.datetime).getTime() - new Date(a.datetime).getTime()
          );
          
          const sortedLegend = [...data.gsmapcek_legend].sort((a, b) => 
            new Date(b.datetime).getTime() - new Date(a.datetime).getTime()
          );

          setGsmapcekOverlayList(sortedOverlay);
          setGsmapcekLegendList(sortedLegend);
          setCurrentDatetime(sortedOverlay[0]?.datetime || '');
          setGsmapcekLegendUrl(sortedLegend[0]?.url || '');
        } catch (err) {
          console.error('Fetch error:', err);
          setError(err instanceof Error ? err.message : 'Failed to load data');
        } finally {
          setIsLoading(false);
        }
      };

      fetchData();
  }, []);

  useEffect(() => {
      if (gsmapcekLegendList.length > 0 && gsmapcekOverlayList.length > 0) {
        setCurrentDatetime(gsmapcekOverlayList[currentOverlayIndex]?.datetime || '');
        setGsmapcekLegendUrl(gsmapcekLegendList[currentLegendIndex]?.url || '');
      }
  }, [currentOverlayIndex, currentLegendIndex, gsmapcekOverlayList, gsmapcekLegendList]);



  return (
    <div className="container mx-auto p-4">
      <div className="flex flex-col lg:flex-row gap-6">
        <div className="w-full lg:w-1/2">
          <MapContainer preferCanvas
            bounds={BOUNDS} 
            style={mapStyle}
            center={[-7.05, 107.75]}
            zoom={13}
            zoomControl={false}
          >
          <ZoomControl position="bottomright" />
            <LayersControl position="bottomright" collapsed={false}>
              <LayersControl.BaseLayer checked name="Peta Navigasi">
                <TileLayer
                  url="https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png"
                  attribution="&copy; OpenStreetMap contributors"
                />
              </LayersControl.BaseLayer>

              <LayersControl.Overlay name="Peta GSMaP" checked={false}>
                {gsmapcekOverlayList.length > 0 && (
                  <ImageOverlay
                    bounds={bounds}
                    url={gsmapcekOverlayList[currentOverlayIndex]?.url}
                    opacity={0.78}
                    zIndex={1000}
                  />
                )}
              </LayersControl.Overlay>   
              <LayersControl.Overlay name="Legenda GSMaP" checked={false}>
                <div style={{
                  position: 'absolute',
                  bottom: '10px',
                  left: '10px',
                  zIndex: 1000,
                  backgroundColor: 'white',
                  padding: '5px',
                  borderRadius: '5px',
                  boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                }}>
                  {gsmapcekLegendUrl && (
                    <Image
                      src={gsmapcekLegendUrl}
                      alt="GS Map Legend"
                      width={80}
                      height={80}
                      style={{ objectFit: 'contain', width: '100%', height: 'auto' }}
                    />
                  )}
                </div>
              </LayersControl.Overlay>
            </LayersControl>
            {wilayahList.map(region => (
              <RegionMarker
                key={region.name}
                region={region}
                isAws={awsStations.includes(region.name)}
                onSelect={onSelectRegion}
              />

            ))}


          </MapContainer>
            <br />
            <br />
            <div className="flex justify-center mt-4">
              <div className="bg-gray-800 rounded-xl px-4 py-2 flex items-center gap-4 shadow-lg">
                <button
                  onClick={prevOverlay}
                  className="p-1 rounded-full hover:bg-white/10 transition"
                >
                  <PrevIcon />
                </button>
                <span className="text-white font-medium">
                  {currentDatetime || "--"} <span className="text-xs">WIB</span>
                </span>

                <button
                  onClick={nextOverlay}
                  className="p-1 rounded-full hover:bg-white/10 transition"
                >
                  <NextIcon />
                </button>
              </div>
            </div>
        </div>
        <div className="w-full lg:w-1/2">
          <div className="bg-white rounded-lg shadow-md p-4 h-full">
            <h2 className="text-xl font-bold mb-4">
              {selectedRegion ? `Curah Hujan dan Kemungkinan Hujan di ${selectedRegion}` : 'Pilih Wilayah'}
            </h2>
              {!selectedRegion && (
                <p className="text-center text-gray-500 mb-6">
                  Silahkan klik titik merah dan titik pink
                </p>
              )}

             {selectedRegion && loadingProgress && (
                 (
                  <div className="w-full bg-gray-200 rounded-full h-2 mb-4 overflow-hidden">
                    <div
                      className="bg-blue-500 h-full transition-all"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                ))}

              {selectedRegion && !loadingProgress && chartData &&(
                <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2">Pola Curah Hujan Harian (Data GSMap)</h3>
                  <div className="h-64">
                    <Line
                      data={chartData.chart1}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                      }}
                    />
                  </div>
                </div>

                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2">Pola Curah Hujan 5 Menit Harian (Data Obs) </h3>
                  <div className="h-64">
                    <Line
                      data={chartData.chart2}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                      }}
                    />
                  </div>
                </div>
                          
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div className="bg-gray-50 p-4 rounded-lg mb-6">
                  <h3 className="font-semibold mb-2">Tingkat Keyakinan Model</h3>
                  <div className="h-64">
                    <Bar
                      data={chartData.chart3}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                      }}
                    />
                  </div>
                    {/* Tambahkan ringkasan probabilitas di sini */}
                    <div className="mt-3 text-sm text-gray-700">
                      {(() => {
                        const arr: number[] = chartData.chart3.datasets[0].data as number[];
                        const pHujan = (arr.reduce((sum, x) => sum + x, 0) / arr.length) * 100;
                        const pTidak = 100 - pHujan;
                        const ph = pHujan.toFixed(1);
                        const pt = pTidak.toFixed(1);
                        let label: string;
                        if (pHujan < 30) label = 'rendah';
                        else if (pHujan < 70) label = 'sedang';
                        else label = 'tinggi';
                        return (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {/* Badge Potensi Hujan */}
                          <div className="flex items-center bg-blue-100 text-blue-800 px-3 py-1 rounded-full shadow-sm">
                            {/* Icon tetesan air */}
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className="h-4 w-4 flex-shrink-0"
                              fill="currentColor"
                              viewBox="0 0 20 20"
                            >
                              <path d="M10 2.5c.69 0 1.45.38 2 1l.29.35a6.002 6.002 0 01.79 5.87A6 6 0 0110 18a6 6 0 01-3.08-10.28l.29-.35c.55-.62 1.31-1 2-1z" />
                            </svg>
                            <span className="ml-2 text-sm font-medium">
                              Hujan: {ph}% ({label})
                            </span>
                          </div>

                          {/* Badge Potensi Cerah */}
                          <div className="flex items-center bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full shadow-sm">
                            {/* Icon matahari */}
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className="h-4 w-4 flex-shrink-0"
                              fill="currentColor"
                              viewBox="0 0 20 20"
                            >
                              <path d="M10 3.5a.75.75 0 01.75.75V6a.75.75 0 01-1.5 0V4.25A.75.75 0 0110 3.5zm0 9a2 2 0 100-4 2 2 0 000 4zm6.97-2.97a.75.75 0 010 1.06l-1.06 1.06a.75.75 0 11-1.06-1.06l1.06-1.06a.75.75 0 011.06 0zM4.09 4.09a.75.75 0 011.06 0L6.21 5.15a.75.75 0 11-1.06 1.06L4.09 5.15a.75.75 0 010-1.06zM16 9.25a.75.75 0 010 1.5h-1.25a.75.75 0 010-1.5H16zm-11 0a.75.75 0 010 1.5H3.75a.75.75 0 010-1.5H5zm9.91 4.66a.75.75 0 10-1.06 1.06l1.06 1.06a.75.75 0 101.06-1.06l-1.06-1.06zM4.09 15.91a.75.75 0 011.06 0l1.06 1.06a.75.75 0 11-1.06 1.06L4.09 16.97a.75.75 0 010-1.06z" />
                            </svg>
                            <span className="ml-2 text-sm font-medium">
                              Cerah: {pt}%
                            </span>
                          </div>
                        </div> 
                        );
                      })()}  
                    </div>
                  </div>
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <h3 className="font-semibold mb-2">Informasi Wilayah</h3>
                        <div className="h-64 p-4 overflow-y-auto">
                          <h4 className="font-medium text-lg">{selectedRegion}</h4>
                          <div className="mt-4 space-y-2">
                          <p>
                            <span className="font-medium">Koordinat:</span>{' '}
                            {selectedRegionObj ? `${selectedRegionObj.lat}, ${selectedRegionObj.lon}` : '-'}
                          </p>

                            <p><span className="font-medium">Update Terakhir:</span> {new Date().toLocaleDateString()} </p>
                          </div>
                          <div className="overflow-y-auto max-h-90 p-2 bg-white rounded-lg shadow-sm">
                            <p className="text-base leading-tight text-gray-600">
                              Data satelit dan hasil observasi lapangan digunakan untuk memperkirakan peluang hujan di wilayah{' '}
                              <span className="font-medium text-indigo-600">{selectedRegion}</span> dari sekarang hingga{' '}
                              <span className="font-medium">30–60 menit</span> ke depan. Tingkat kepastian disajikan sebagai probabilitas terjadinya{' '}
                              <span className="text-green-600 font-medium">hujan</span> dan{' '}
                              <span className="text-red-600 font-medium">tidak hujan</span> pada rentang waktu{' '}
                              <span className="px-1 bg-gray-100 rounded">30 menit</span> maupun{' '}
                              <span className="px-1 bg-gray-100 rounded">60 menit</span> ke depan, dihitung sejak saat ini.
                            </p>
                          </div>
                        </div>
                    </div>
                </div>
                </>
              )}  
              
              {selectedRegion && chartData && chartData.chart1 && chartData.chart2 && chartData.chart3 ? (
                    <>
                    </>
                  ) : (
                      <div className="max-w-lg mx-auto mt-6 bg-white border border-gray-200 rounded-lg shadow hover:shadow-lg transition-shadow">
                        <div className="flex items-center space-x-2 bg-blue-50 px-4 py-3 rounded-t-lg">
                          <span className="text-blue-600 text-xl">ℹ️</span>
                          <h3 className="text-lg font-semibold text-gray-800">Petunjuk Interaksi Peta</h3>
                        </div>
                        <div className="p-4 space-y-4">
                          <p className="text-gray-600">
                            Klik <span className="font-medium text-red-600">titik merah</span> di peta untuk menampilkan grafik perbandingan curah hujan{' '}
                            <span className="font-semibold">GSMaP</span> (estimasi satelit) dan <span className="font-medium text-pink-600">titik pink</span> (data observasi) selama
                            24 jam terakhir di lokasi Cekungan Bandung.
                          </p>
                          <div className="space-y-4">
                            <div>
                              <h4 className="text-sm font-semibold text-gray-700">GSMaP</h4>
                              <p className="text-sm text-gray-500">
                                <strong>Global Satellite Mapping of Precipitation</strong>: data curah hujan yang <em>diestimasi</em> dari citra satelit untuk memperlihatkan
                                sebaran hujan di area luas.
                              </p>
                            </div>
                            <div>
                              <h4 className="text-sm font-semibold text-gray-700">Dari mana data GSMaP diperoleh?Apakah sama yang antara tabel dan Grafik?</h4>
                              <p className="text-sm text-gray-500">
                                <strong>Global Satellite Mapping of Precipitation</strong>: Diperoleh dari halaman resmi <em>JAXA Himawari Monitor</em> khusus untuk wilayah Cekungan Bandung.
                                Data pada GSMap pada tabel dan grafik baik metode dan hasil yang ditampilkan adalah sama.
                              </p>
                            </div>
                            <div>
                              <h4 className="text-sm font-semibold text-gray-700">AWS (Observasi)</h4>
                              <p className="text-sm text-gray-500">
                                <strong>Automatic Weather Station</strong>: data curah hujan yang <em>diukur langsung</em> oleh sensor di stasiun cuaca otomatis, memberikan
                                akurasi tinggi di titik lokasi.
                              </p>
                            </div>
                            <div>
                              <h4 className="text-sm font-semibold text-gray-700">Apa Bedanya AWS di Grafik dan AWS di Tabel?</h4>
                              <p className="text-sm text-gray-500">
                                <strong>AWS di Grafik</strong>: Curah hujan langsung diukur setiap 5 menit oleh sensor di titik pengukuran.<br/>
                                <strong>AWS di Tabel</strong>: Angka rata-rata curah hujan AWS di tiap wilayah, diolah untuk melihat tren harian.
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                  )}
            </div>
          </div>
        </div>
      </div>
  );
};

export default PetaCBM;
