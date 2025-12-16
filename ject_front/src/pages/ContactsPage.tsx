import { useEffect, useState } from "react";
import { useStaticImage } from "../components/useStaticImage";
import type { BannerLink } from './HomePage';

const API_URL = import.meta.env.VITE_API_URL;

export default function ContactsPage() {
    const desktopUrl = useStaticImage("header_desktop");
    const mobileUrl = useStaticImage("header_mobile");

    const [isMobile, setIsMobile] = useState(false);
    const [bannerConfig, setBannerConfig] = useState<{ interval?: number; banners?: BannerLink[] }>({});

    useEffect(() => {
        fetch(`${API_URL}/media/config`)
            .then(res => res.ok ? res.json() : Promise.reject("Ошибка загрузки баннеров"))
            .then(data => setBannerConfig(data))
            .catch(console.error);
    }, []);

    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth < 768);
        checkMobile();
        window.addEventListener("resize", checkMobile);
        return () => window.removeEventListener("resize", checkMobile);
    }, []);

    if (!desktopUrl || !mobileUrl) return null;

    const pictureUrl = isMobile ? mobileUrl : desktopUrl;

    const link = bannerConfig.banners?.find(b => b.file.startsWith("header"))?.url;

    return (
        <>
            <div className="flex flex-col items-center justify-center min-h-screen bg-[rgba(13,13,13,1)]"> 
                <div
                    className="picture cursor-pointer"
                    onClick={() => {
                        if (link) {
                            window.open(link, "_blank");
                        }
                    }}
                    style={{ backgroundImage: `url(${pictureUrl})` }}
                />  
                <div className="title-block w-3/4 border relative border-gray-600 p-4 rounded-lg bg-[rgba(13,13,13,0.8)] mt-[35%]">
                    <h1 className="text-2xl text-white uppercase font-bold">Контакты</h1>  
                </div>
                <div className="w-3/4 border relative border-gray-600 rounded-lg bg-[rgba(13,13,13,0.8)] mt-5 min-h-150 mb-10 p-10">
                    <span>
                        <button className="p-4 text-white border border-gray-600 cursor-pointer bg-[#000000] hover:bg-[#090909] hover:shadow-[#20b8ff] shadow duration-300" onClick={() => window.open('https://t.me/***')}>Telegram</button>
                    </span>
                </div>
            </div>
        </>
    )
}