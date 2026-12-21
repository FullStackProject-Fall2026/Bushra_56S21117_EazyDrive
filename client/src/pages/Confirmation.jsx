import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { FaCheckCircle } from 'react-icons/fa';
import VehicleImage from '../components/VehicleImage';
import { formatDate, formatOMR } from '../utils/rental';

const Confirmation = () => {
    const navigate = useNavigate();
    const { rental } = useSelector((state) => state.rental);

    // after a refresh there is no booking in memory, so go home
    useEffect(() => {
        if (!rental._id) navigate("/home", { replace: true });
    }, [rental, navigate]);

    if (!rental._id) return null;

    const vehicle = rental.vehicleId;

    return (
        <div className="de-center">
            <FaCheckCircle className="de-success-icon" />
            <h3 style={{ color: "var(--de-green)" }}>Booking Confirmed!</h3>
            <p className="de-muted">Your car has been booked successfully.</p>

            <div className="de-card text-start mt-4">
                <h4>Booking Summary</h4>

                <div className="d-flex gap-3 align-items-center mb-3">
                    <VehicleImage src={vehicle?.imageUrl} name={vehicle?.name} className="de-vimg-sm" />
                    <div>
                        <strong>{vehicle?.name}</strong>
                        <div className="de-muted small">
                            {vehicle?.category} . {vehicle?.seats} Seats . {vehicle?.transmission}
                        </div>
                    </div>
                </div>

                <div className="de-row">
                    <span>Dates</span>
                    <span>{formatDate(rental.startDate)} - {formatDate(rental.endDate)}</span>
                </div>
                <div className="de-row">
                    <span>Pick-up location</span>
                    <span>{rental.pickupBranchId?.name}</span>
                </div>
                <div className="de-row">
                    <span>Drop-off location</span>
                    <span>{rental.dropoffBranchId?.name}</span>
                </div>
                <div className="de-row">
                    <span>Duration</span>
                    <span>{rental.totalDays} days</span>
                </div>
                <div className="de-row de-total">
                    <span>Total Price</span>
                    <span>{formatOMR(rental.totalCost)}</span>
                </div>

                <div className="d-flex gap-3 mt-3">
                    <Link to={`/bookings/${rental._id}`} className="de-btn flex-fill">View Booking Details</Link>
                    <Link to="/home" className="de-btn de-btn-outline flex-fill">Back to Home</Link>
                </div>
            </div>
        </div>
    );
};

export default Confirmation;