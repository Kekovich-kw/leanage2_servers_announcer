import { useStaticImage } from "../components/useStaticImage";
import { useEffect, useState } from "react";
import ServerList from "../components/ServerList";
import ToTop from "../components/ToTop";
import './homePage.css'

const API_URL = import.meta.env.VITE_API_URL;

export type BannerLink = {
    file: string;
    url: string;
};

export default function HomePage() {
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
            <div className="title-block w-3/4 border relative border-gray-600 p-4 rounded-lg bg-[rgba(13,13,13,0.8)] mt-[32%]">
                <h1 className="text-sm lg:text-2xl text-white uppercase font-bold items-center">
                    АНОНСЫ СЕРВЕРОВ LINEAGE 2
                </h1>
            </div>
            <div className="servers_container w-3/4 border relative border-gray-600 p-4 rounded-lg bg-[rgba(13,13,13,0.8)] mt-5 min-h-150 mb-10">
                <ServerList />
            </div>
            <ToTop />
        </div>
    )
}
