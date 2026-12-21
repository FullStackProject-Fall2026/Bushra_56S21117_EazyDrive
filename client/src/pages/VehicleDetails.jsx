import { useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Alert, Spinner } from 'reactstrap';
import { getVehicle, resetVehicleStatus } from '../features/VehicleSlice';
import VehicleImage from '../components/VehicleImage';
import { formatOMR } from '../utils/rental';

const VehicleDetails = () => {
    const { id } = useParams();
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { vehicle, isLoading, isError, message } = useSelector((state) => state.vehicle);

    useEffect(() => {
        dispatch(resetVehicleStatus());
        dispatch(getVehicle(id));
    }, [dispatch, id]);

    if (isError && vehicle._id !== id) {
        return <Alert color="danger">{message}</Alert>;
    }

    if (isLoading || vehicle._id !== id) {
        return <div className="text-center py-5"><Spinner /></div>;
    }

    return (
        <div>
            <Link to="/vehicles">&lt; Back</Link>

            <div className="row g-4 mt-1">
                <div className="col-lg-8">
                    <VehicleImage src={vehicle.imageUrl} name={vehicle.name} className="de-vimg-lg" />
                    <h4 className="mt-4">About this car</h4>
                    <p>{vehicle.description || "No description yet."}</p>
                </div>

                <div className="col-lg-4">
                    <div className="de-card">
                        <h3>{vehicle.name}</h3>
                        <p className="de-muted">
                            {vehicle.category} . {vehicle.seats} Seats . {vehicle.transmission}
                        </p>
                        <p className="de-price">{formatOMR(vehicle.dailyRate)}/day</p>

                        <div className="de-row">
                            <span>Branch</span>
                            <span>{vehicle.branchId?.name}</span>
                        </div>
                        <div className="de-row">
                            <span>Address</span>
                            <span>{vehicle.branchId?.address}</span>
                        </div>
                        <div className="de-row">
                            <span>Status</span>
                            <span>
                                {vehicle.isAvailable
                                    ? <span className="de-badge de-badge-green">Available</span>
                                    : <span className="de-badge de-badge-red">Not available</span>}
                            </span>
                        </div>

                        <button
                            className="de-btn w-100 mt-3"
                            disabled={!vehicle.isAvailable}
                            onClick={() => navigate(`/rent/${vehicle._id}`)}
                        >
                            Rent the Car
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default VehicleDetails;