import { Outlet } from "react-router-dom";
import NavigationPanel from "../components/NavigationPanel";
import Footer from "../components/Footer";

const Layout = () => {
    return (
        <>

            <header className="w-full fixed z-50">
                <NavigationPanel />
            </header>
            
            <main>
                <Outlet /> 
            </main>

            <Footer />
        
        </>
    )
}

export default Layout;