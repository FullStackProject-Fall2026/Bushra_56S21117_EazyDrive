import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Alert, Spinner } from 'reactstrap';
import { getAllRentals, returnRental, resetRentalStatus } from '../../features/RentalSlice';
import StatusBadge from '../../components/StatusBadge';
import { formatDate, formatOMR, rentalStatus } from '../../utils/rental';

const AdminRentals = () => {
    const dispatch = useDispatch();
    const { rentals, isLoading, isError, message } = useSelector((state) => state.rental);
    const [search, setSearch] = useState("");

    useEffect(() => {
        dispatch(resetRentalStatus());
        dispatch(getAllRentals());
    }, [dispatch]);

    const handleReturn = async (rental) => {
        if (!window.confirm(`Mark the booking of ${rental.customerName} as returned?`)) return;

        const result = await dispatch(returnRental(rental._id));
        if (returnRental.fulfilled.match(result)) {
            dispatch(getAllRentals());   // reload to show the late fee and the new status
        }
    };

    // search by customer name or vehicle name
    const text = search.trim().toLowerCase();
    const shown = rentals.filter(
        (r) =>
            r.customerName?.toLowerCase().includes(text) ||
            r.vehicleId?.name?.toLowerCase().includes(text)
    );

    return (
        <div>
            <div className="de-toolbar">
                <h3 className="de-title mb-0">Bookings</h3>
                <input
                    type="text"
                    className="de-input"
                    placeholder="Search by customer or vehicle"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            {isError && <Alert color="danger">{message}</Alert>}
            {isLoading && <div className="text-center py-4"><Spinner /></div>}

            <div className="de-table-wrap">
                <table className="de-table">
                    <thead>
                        <tr>
                            <th>Customer</th>
                            <th>Vehicle</th>
                            <th>Pick-up</th>
                            <th>Drop-off</th>
                            <th>Days</th>
                            <th>Total</th>
                            <th>Late fee</th>
                            <th>Status</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {shown.map((r) => {
                            const status = rentalStatus(r);
                            return (
                                <tr key={r._id}>
                                    <td>{r.customerName}</td>
                                    <td>{r.vehicleId?.name}</td>
                                    <td>{formatDate(r.startDate)}</td>
                                    <td>{formatDate(r.endDate)}</td>
                                    <td>{r.totalDays}</td>
                                    <td>{formatOMR(r.totalCost)}</td>
                                    <td>{r.lateFee > 0 ? formatOMR(r.lateFee) : "-"}</td>
                                    <td><StatusBadge rental={r} /></td>
                                    <td>
                                        {(status === "Active" || status === "Overdue") && (
                                            <button className="de-btn de-btn-sm" onClick={() => handleReturn(r)}>
                                                Mark as Returned
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            );
                        })}
                        {!isLoading && shown.length === 0 && (
                            <tr><td colSpan="9" className="de-muted">No bookings found.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AdminRentals;