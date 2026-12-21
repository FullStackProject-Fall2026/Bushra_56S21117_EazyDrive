import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Alert, Spinner } from 'reactstrap';
import { getMyRentals, resetRentalStatus } from '../features/RentalSlice';
import VehicleImage from '../components/VehicleImage';
import StatusBadge from '../components/StatusBadge';
import { formatDate, formatOMR } from '../utils/rental';

const MyBookings = () => {
    const dispatch = useDispatch();
    const { rentals, isLoading, isError, message } = useSelector((state) => state.rental);

    useEffect(() => {
        dispatch(resetRentalStatus());
        dispatch(getMyRentals());
    }, [dispatch]);

    return (
        <div>
            <h3 className="de-title">Total Number of your Bookings : {rentals.length}</h3>

            {isError && <Alert color="danger">{message}</Alert>}
            {isLoading && <div className="text-center py-4"><Spinner /></div>}

            {!isLoading && rentals.length === 0 && (
                <p className="de-muted">
                    You have no bookings yet. <Link to="/vehicles">Browse vehicles</Link>
                </p>
            )}

            {rentals.map((rental) => (
                <div className="de-card mb-3" key={rental._id}>
                    <div className="d-flex flex-wrap gap-3 align-items-center">
                        <VehicleImage src={rental.vehicleId?.imageUrl} name={rental.vehicleId?.name} />
                        <div className="flex-fill">
                            <h5>{rental.vehicleId?.name}</h5>
                            <div className="de-price">
                                Total Price : {formatOMR(rental.totalCost + rental.lateFee)}
                            </div>
                            <div className="de-muted small">
                                {formatDate(rental.startDate)} - {formatDate(rental.endDate)} ({rental.totalDays} days)
                            </div>
                            <div className="mt-1"><StatusBadge rental={rental} /></div>
                        </div>
                        <Link to={`/bookings/${rental._id}`} className="fw-bold">View Detailed &gt;</Link>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default MyBookings;