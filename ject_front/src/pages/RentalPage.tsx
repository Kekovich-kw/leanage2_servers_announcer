import '../globalStyles.css';
import { useEffect, useState } from "react";
import { useStaticImage } from "../components/useStaticImage";
import type { BannerLink } from './HomePage';

const API_URL = import.meta.env.VITE_API_URL;

export default function RentalPage() {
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
                    <h1 className="text-2xl text-white uppercase font-bold">Размещение серверов</h1>
                </div>
                <div className="w-3/4 border relative border-gray-600 p-4 rounded-lg bg-[rgba(13,13,13,0.8)] mt-5 min-h-150 mb-10">
                    <h2 className="text-xl text-white uppercase font-bold m-2">Связаться</h2>
                    <div className="flex flex-row items-center justify-start m-2 border-b-1 border-gray-600 p-3 gap-2">
                        <button className="p-4 text-white border border-gray-600 cursor-pointer bg-[#000000] hover:bg-[#090909] hover:shadow-[#20b8ff] shadow duration-300" onClick={() => window.open('https://t.me/***')}>Telegram</button>
                    </div>
                    <div className="container grid grid-cols-3 gap-3 p-2">
                        <div className="group p-4 text-white border border-gray-600 h-50 shadow-[#ad20ff] hover:bg-[#ad20ff15] shadow cursor-pointer hover:shadow-xl duration-300">
                            <h2>Обои сайта</h2>
                            <p className="text-sm p-2 opacity-0 group-hover:opacity-100 duration-75">Размещение сервера как обои сайта + первое место в топе</p>
                        </div>
                        <div className="group p-4 text-white border border-gray-600 h-50 shadow-[#fffb20] hover:bg-[#fffb2015] shadow cursor-pointer hover:shadow-xl duration-300">
                            <h2>VIP размещение</h2>
                            <p className="text-sm p-2 opacity-0 group-hover:opacity-100 duration-75">Размещение сервера в топе</p>
                        </div>
                        <div className="group p-4 text-white border border-gray-600 h-50 shadow-[#ff2020] hover:bg-[#ff202015] shadow cursor-pointer hover:shadow-xl duration-300">
                            <h2>Баннер</h2>
                            <p className="text-sm p-2 opacity-0 group-hover:opacity-100 duration-75">Размещение рекламного баннера</p>
                        </div>
                        <div className="group p-4 text-white border border-gray-600 h-50 shadow-[#20ff3e] hover:bg-[#20ff3e15] shadow cursor-pointer hover:shadow-xl duration-300">
                            <h2>Обычное размещение</h2>
                            <p className="text-sm p-2 opacity-0 group-hover:opacity-100 duration-75">Обыкновенное размещение сервера</p>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )

}