import { Navigate, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';

// only logged in users
export const RequireLogin = () => {
    const user = useSelector((state) => state.user.user);
    return user.email ? <Outlet /> : <Navigate to="/" replace />;
};

// only admins
export const RequireAdmin = () => {
    const user = useSelector((state) => state.user.user);
    if (!user.email) return <Navigate to="/" replace />;
    return user.role === "admin" ? <Outlet /> : <Navigate to="/home" replace />;
};