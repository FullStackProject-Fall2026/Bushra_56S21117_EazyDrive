import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Alert, Spinner } from 'reactstrap';
import { getVehicles } from '../features/VehicleSlice';
import { getBranches } from '../features/BranchSlice';
import VehicleCard from '../components/VehicleCard';
import NearestBranch from '../components/NearestBranch';

const Home = () => {
    const dispatch = useDispatch();
    const { vehicles, isLoading, isError, message } = useSelector((state) => state.vehicle);

    useEffect(() => {
        dispatch(getBranches());
        dispatch(getVehicles({ available: "true" }));
    }, [dispatch]);

    const featured = vehicles.slice(0, 3);

    return (
        <div>
            <section className="de-hero">
                <h1>Rent a car in minutes</h1>
                <p>Cars and bikes at branches across Oman. Pick one, choose your dates and go.</p>
                <Link to="/vehicles" className="de-btn">Browse vehicles</Link>
            </section>

            <NearestBranch />

            <h3 className="de-title">Featured vehicles</h3>
            {isError && <Alert color="danger">{message}</Alert>}
            {isLoading && <div className="text-center py-4"><Spinner /></div>}
            <div className="de-grid-3">
                {featured.map((vehicle) => (
                    <VehicleCard key={vehicle._id} vehicle={vehicle} />
                ))}
            </div>
        </div>
    );
};

export default Home;