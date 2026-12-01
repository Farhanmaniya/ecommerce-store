import { Outlet } from "react-router-dom";
import Footer from '../components/Footer'
import Navbar from '../components/Navbar'

export default function StoreLayout() {
    return (
        <div className="flex min-h-screen flex-col">
            <Navbar />
            <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10">
                <Outlet />
            </main>
            <Footer />
        </div>
    )
}