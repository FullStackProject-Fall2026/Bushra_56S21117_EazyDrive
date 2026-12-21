import './App.css'
import Login from './components/Login'
import Registration from './components/Registration'
import Layout from './components/Layout'
import { RequireLogin, RequireAdmin } from './components/RouteGuards'
import Home from './pages/Home'
import Vehicles from './pages/Vehicles'
import VehicleDetails from './pages/VehicleDetails'
import Rent from './pages/Rent'
import Confirmation from './pages/Confirmation'
import MyBookings from './pages/MyBookings'
import BookingDetails from './pages/BookingDetails'
import Profile from './pages/Profile'
import About from './pages/About'
import Dashboard from './pages/admin/Dashboard'
import AdminVehicles from './pages/admin/AdminVehicles'
import VehicleForm from './pages/admin/VehicleForm'
import AdminBranches from './pages/admin/AdminBranches'
import BranchForm from './pages/admin/BranchForm'
import AdminRentals from './pages/admin/AdminRentals'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useSelector } from 'react-redux'

function App() {
  const user = useSelector((state) => state.user.user);
  const isAdmin = user.role === "admin";
  const homePath = isAdmin ? "/dashboard" : "/home";

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={user.email ? <Navigate to={homePath} replace /> : <Login />} />
        <Route path="/register" element={<Registration />} />

        {/* pages for logged in users, inside the header and footer layout */}
        <Route element={<RequireLogin />}>
          <Route element={<Layout />}>
            <Route path="/home" element={isAdmin ? <Navigate to="/dashboard" replace /> : <Home />} />
            <Route path="/vehicles" element={<Vehicles />} />
            <Route path="/vehicles/:id" element={<VehicleDetails />} />
            <Route path="/rent/:id" element={<Rent />} />
            <Route path="/confirmation" element={<Confirmation />} />
            <Route path="/bookings" element={<MyBookings />} />
            <Route path="/bookings/:id" element={<BookingDetails />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/about" element={<About />} />

            {/* admin pages */}
            <Route element={<RequireAdmin />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/admin/vehicles" element={<AdminVehicles />} />
              <Route path="/admin/vehicles/new" element={<VehicleForm />} />
              <Route path="/admin/vehicles/:id/edit" element={<VehicleForm />} />
              <Route path="/admin/branches" element={<AdminBranches />} />
              <Route path="/admin/branches/new" element={<BranchForm />} />
              <Route path="/admin/branches/:id/edit" element={<BranchForm />} />
              <Route path="/admin/rentals" element={<AdminRentals />} />
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<Navigate to={user.email ? homePath : "/"} replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App