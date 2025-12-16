import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import './styles.css';

export default function NavigationPanel() {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
        <div className="w-full h-20 bg-[rgba(13,13,13,0.8)] fixed top-0 flex items-center justify-between px-6 z-50">

            <span className="text-white text-2xl font-bold cursor-pointer">
                <b>MyL2Servers</b>
            </span>

            <button
                className="nav_burger text-white text-3xl focus:outline-none mr-[5px]"
                onClick={() => setIsOpen(!isOpen)}
            >
            ☰
            </button>

            <nav className="nav_buttons gap-5 mr-50">
            {["/", "/rental", "/contacts"].map((path, idx) => {
                const titles = ["Главная", "Размещение", "Контакты"];
                return (
                <Link
                    key={path}
                    to={path}
                    className={`${
                    location.pathname === path ? "bg-[#592cff]" : ""
                    } text-white font-bold px-3 py-2 rounded border border-[rgba(0,0,0,0)] hover:border-[#592cff]`}
                >
                    {titles[idx]}
                </Link>
                );
            })}
            </nav>
        </div>

        {isOpen && (
            <div className="md:hidden fixed top-20 left-0 w-full bg-[rgba(13,13,13,0.95)] z-40 flex flex-col items-center py-4 gap-4 shadow-lg">
            {["/", "/rental", "/contacts"].map((path, idx) => {
                const titles = ["Главная", "Размещение", "Контакты"];
                return (
                <Link
                    key={path}
                    to={path}
                    onClick={() => setIsOpen(false)}
                    className={`${
                    location.pathname === path ? "bg-[#592cff]" : ""
                    } text-white font-bold px-4 py-2 rounded hover:border hover:border-[#592cff] w-4/5 text-center`}
                >
                    {titles[idx]}
                </Link>
                );
            })}
            </div>
        )}
        </>
    );
}
