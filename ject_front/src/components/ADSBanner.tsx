import { useState, useEffect } from "react";

const API_URL = import.meta.env.VITE_API_URL;

type BannerItem = {
  file: string;
  url?: string;
};

export default function ADSBanner() {
  const [banners, setBanners] = useState<BannerItem[]>([]);
  const [current, setCurrent] = useState(0);
  const [intervalTime, setIntervalTime] = useState(5000);

  useEffect(() => {
    fetch(`${API_URL}/media/config`)
      .then(res => res.ok ? res.json() : Promise.reject("Ошибка загрузки конфигурации"))
      .then(data => {
        const sortedBanners = (data.banners || [])
          .filter((b: BannerItem) => b.file.startsWith("banner"))
          .sort((a: BannerItem, b: BannerItem) => {
            const getNumber = (s: string) => parseInt(s.replace("banner", "")) || 1;
            return getNumber(a.file) - getNumber(b.file);
          });
        setBanners(sortedBanners);
        if (data.interval && data.interval > 0) {
          setIntervalTime(data.interval * 1000);
        }
      })
      .catch(console.error);
  }, []);

  useEffect(() => {
    if (banners.length <= 1) return; 

    const timer = setInterval(() => {
      setCurrent(prev => (prev + 1) % banners.length);
    }, intervalTime);

    return () => clearInterval(timer);
  }, [banners, intervalTime]);


  if (!banners.length) return null;

  const currentBanner = banners[current];

  return (
    <img
      src={`${API_URL}/static/${currentBanner.file}`}
      alt={`Рекламный баннер ${current}`}
      onClick={() => {
        if (currentBanner.url) {
          window.open(currentBanner.url, "_blank");
        }
      }}
      style={{
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
      className="cursor-pointer w-full rounded-sm"
    />
  );
}
