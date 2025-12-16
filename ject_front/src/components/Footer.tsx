import { Link } from "react-router-dom";


export default function Footer() {
    
    return (
        <>
        
            <footer className="w-full h-20 bg-[rgba(13,13,13,0.8)] flex flex-row items-center justify-between p-20">
                {/* <p className="text-white">© 2025 Все права пропиты пивом</p> */}
                <p></p>
                <div className="flex flex-col gap-5 pr-50">
                    <Link to="/contacts"><p className="text-[#c0c0c0] hover:underline">Контакты</p></Link>
                    <Link to="/user_agreement"><p className="text-[#c0c0c0] hover:underline">Пользовательское соглашение</p></Link>
                </div>
            </footer>

        </>
    )

}