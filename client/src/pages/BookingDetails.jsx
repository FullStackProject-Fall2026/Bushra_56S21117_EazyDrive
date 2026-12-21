import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Alert, Spinner } from 'reactstrap';
import { getRental, cancelRental, resetRentalStatus } from '../features/RentalSlice';
import VehicleImage from '../components/VehicleImage';
import StatusBadge from '../components/StatusBadge';
import { formatDate, formatOMR, rentalStatus } from '../utils/rental';

const BookingDetails = () => {
    const { id } = useParams();
    const dispatch = useDispatch();
    const { rental, isLoading, isSaving, isError, isSuccess, message } = useSelector((state) => state.rental);

    useEffect(() => {
        dispatch(resetRentalStatus());
        dispatch(getRental(id));
    }, [dispatch, id]);

    if (isError && rental._id !== id) {
        return <Alert color="danger">{message}</Alert>;
    }

    if (isLoading || rental._id !== id) {
        return <div className="text-center py-5"><Spinner /></div>;
    }

    const vehicle = rental.vehicleId;

    const handleCancel = async () => {
        if (!window.confirm("Are you sure you want to cancel this booking?")) return;

        const result = await dispatch(cancelRental(rental._id));
        if (cancelRental.fulfilled.match(result)) {
            dispatch(getRental(id));   // load the booking again with its new status
        }
    };

    return (
        <div>
            <Link to="/bookings">&lt; Back</Link>

            {isError && <Alert color="danger" className="mt-3">{message}</Alert>}
            {isSuccess && message && <Alert color="success" className="mt-3">{message}</Alert>}

            <div className="de-card mt-3">
                <div className="row g-4">
                    <div className="col-lg-5">
                        <VehicleImage src={vehicle?.imageUrl} name={vehicle?.name} className="de-vimg-lg" />
                        <h4 className="mt-3">{vehicle?.name}</h4>
                        <div className="de-price">Total Price : {formatOMR(rental.totalCost + rental.lateFee)}</div>
                        <div className="de-muted small">
                            {vehicle?.category} . {vehicle?.seats} Seats . {vehicle?.transmission}
                        </div>
                    </div>

                    <div className="col-lg-7">
                        <div className="de-row">
                            <span>Status</span>
                            <span><StatusBadge rental={rental} /></span>
                        </div>
                        <div className="de-row">
                            <span>Pick-up location</span>
                            <span>{rental.pickupBranchId?.name}</span>
                        </div>
                        <div className="de-row">
                            <span>Pick-up date</span>
                            <span>{formatDate(rental.startDate)}</span>
                        </div>
                        <div className="de-row">
                            <span>Drop-off location</span>
                            <span>{rental.dropoffBranchId?.name}</span>
                        </div>
                        <div className="de-row">
                            <span>Drop-off date</span>
                            <span>{formatDate(rental.endDate)}</span>
                        </div>
                        <div className="de-row">
                            <span>Duration</span>
                            <span>{rental.totalDays} days</span>
                        </div>
                        <div className="de-row">
                            <span>Payment method</span>
                            <span>{rental.paymentMethod === "card" ? "Card" : "Cash"}</span>
                        </div>
                        <div className="de-row">
                            <span>Insurance</span>
                            <span>{rental.hasInsurance ? "Yes" : "No"}</span>
                        </div>
                        {rental.isReturned && (
                            <>
                                <div className="de-row">
                                    <span>Returned on</span>
                                    <span>{formatDate(rental.returnedDate)}</span>
                                </div>
                                <div className="de-row">
                                    <span>Late fee ({rental.lateDays} days)</span>
                                    <span>{formatOMR(rental.lateFee)}</span>
                                </div>
                            </>
                        )}

                        {rentalStatus(rental) === "Upcoming" && (
                            <button className="de-btn de-btn-danger mt-3" onClick={handleCancel} disabled={isSaving}>
                                {isSaving ? "Cancelling..." : "Cancel Booking"}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BookingDetails;