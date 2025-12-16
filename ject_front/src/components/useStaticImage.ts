import { useState, useEffect } from "react";

const API_URL = import.meta.env.VITE_API_URL;

export function useStaticImage(basename: string) {
    const [imageUrl, setImageUrl] = useState<string>();

    useEffect(() => {
        async function findImage() {
            const exts = [".webp", ".jpg", ".jpeg", ".png"];
            for (let ext of exts) {
                const url = `${API_URL}/static/${basename}${ext}`;
                const res = await fetch(url, { method: "GET" });
                if (res.ok) {
                    setImageUrl(url);
                    return;
                }
            }
        }
        findImage();
    }, [basename]);

    return imageUrl;
}
