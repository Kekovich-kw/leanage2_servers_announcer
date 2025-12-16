import { useEffect, useState } from "react";


export default function ToTop() {
    const [showButton, setShowButton] = useState(false);

    const toggleVisibility = () => {
        if (window.pageYOffset > 300) {
            setShowButton(true);
        } else {
            setShowButton(false);
        }
    };

    const scrollToTop = () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth',
        });
    };

    useEffect(() => {
        window.addEventListener('scroll', toggleVisibility);
        return () => {
            window.removeEventListener('scroll', toggleVisibility);
        };
    }, []);

    return (
        <>
            <button onClick={scrollToTop} className={`${showButton ? 'block' : 'hidden'}  fixed bottom-10 right-10 cursor-pointer bg-[rgba(71,68,68,0.8)] hover:bg-[rgba(123,123,123,1)] text-white font-bold py-2 px-4 rounded-sm duration-300`}>^</button>
        </>
    )
}