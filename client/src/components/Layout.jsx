import { Outlet } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';

const Layout = () => {
    return (
        <div className="de-shell">
            <Header />
            <main className="de-main">
                <Outlet />
            </main>
            <Footer />
        </div>
    );
};

export default Layout;