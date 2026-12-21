import { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { FaCarSide, FaSearch, FaUserCircle } from 'react-icons/fa';
import { logoutUser } from '../features/UserSlice';

const Header = () => {
    const user = useSelector((state) => state.user.user);
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [search, setSearch] = useState("");
    const isAdmin = user.role === "admin";

    const linkClass = ({ isActive }) => (isActive ? "de-link active" : "de-link");

    const handleLogout = () => {
        dispatch(logoutUser());
        navigate("/", { replace: true });
    };

    // the search box opens the vehicles page with the text as a filter
    const handleSearch = (e) => {
        e.preventDefault();
        navigate(`/vehicles?search=${encodeURIComponent(search.trim())}`);
    };

    return (
        <header className="de-navbar">
            <Link to={isAdmin ? "/dashboard" : "/home"} className="de-brand">
                <FaCarSide /> DriveEasy
            </Link>

            {isAdmin ? (
                <nav className="de-links">
                    <NavLink to="/dashboard" className={linkClass}>Dashboard</NavLink>
                    <NavLink to="/admin/vehicles" className={linkClass}>Vehicles</NavLink>
                    <NavLink to="/admin/branches" className={linkClass}>Branches</NavLink>
                    <NavLink to="/admin/rentals" className={linkClass}>Rentals</NavLink>
                </nav>
            ) : (
                <>
                    <nav className="de-links">
                        <NavLink to="/home" className={linkClass}>Home</NavLink>
                        <NavLink to="/vehicles" className={linkClass}>Vehicles</NavLink>
                        <NavLink to="/bookings" className={linkClass}>My Booking</NavLink>
                        <NavLink to="/about" className={linkClass}>About</NavLink>
                    </nav>
                    <form className="de-search" onSubmit={handleSearch}>
                        <input
                            type="text"
                            placeholder="Search for vehicles..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                        <button type="submit" title="Search"><FaSearch /></button>
                    </form>
                </>
            )}

            <div className="de-right">
                {isAdmin ? (
                    <span className="de-user"><FaUserCircle /> {user.uname}</span>
                ) : (
                    <Link to="/profile" className="de-user">
                        <FaUserCircle /> {user.uname}
                    </Link>
                )}
                <button className="de-logout" onClick={handleLogout}>Logout</button>
            </div>
        </header>
    );
};

export default Header;