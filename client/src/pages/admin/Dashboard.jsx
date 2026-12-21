import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Alert, Spinner } from 'reactstrap';
import { getStats, resetRentalStatus } from '../../features/RentalSlice';
import StatusBadge from '../../components/StatusBadge';
import { formatDate, formatOMR } from '../../utils/rental';

const Dashboard = () => {
    const dispatch = useDispatch();
    const { stats, isLoading, isError, message } = useSelector((state) => state.rental);

    useEffect(() => {
        dispatch(resetRentalStatus());
        dispatch(getStats());
    }, [dispatch]);

    if (isError) return <Alert color="danger">{message}</Alert>;

    if (isLoading || !stats.availability) {
        return <div className="text-center py-5"><Spinner /></div>;
    }

    const { available, booked, maintenance } = stats.availability;
    const total = available + booked + maintenance || 1;

    const rows = [
        ["Available", available],
        ["Booked now", booked],
        ["Maintenance", maintenance],
    ];

    return (
        <div>
            <h3 className="de-title">Dashboard</h3>

            <div className="de-stats">
                <div className="de-stat"><span>Total Vehicles</span><strong>{stats.totalVehicles}</strong></div>
                <div className="de-stat"><span>Bookings</span><strong>{stats.bookings}</strong></div>
                <div className="de-stat"><span>Revenue</span><strong>{formatOMR(stats.revenue)}</strong></div>
                <div className="de-stat"><span>Customers</span><strong>{stats.customers}</strong></div>
            </div>

            <div className="row g-4">
                <div className="col-lg-8">
                    <h5 className="de-title">Recent bookings</h5>
                    <div className="de-rb-head">
                        <span>Customer</span>
                        <span>Vehicle</span>
                        <span>Dates</span>
                        <span>Total</span>
                        <span>Status</span>
                    </div>
                    <div className="de-rb-list">
                        {(stats.recent || []).length === 0 && (
                            <p className="de-muted">No bookings yet.</p>
                        )}
                        {(stats.recent || []).map((r) => (
                            <div className="de-rb-card" key={r._id}>
                                <span className="de-rb-name" data-label="Customer">{r.customerName}</span>
                                <span data-label="Vehicle">{r.vehicleId?.name || "Vehicle removed"}</span>
                                <span data-label="Dates">{formatDate(r.startDate)} - {formatDate(r.endDate)}</span>
                                <span className="de-price" data-label="Total">{formatOMR(r.totalCost + r.lateFee)}</span>
                                <span data-label="Status"><StatusBadge rental={r} /></span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="col-lg-4">
                    <h5 className="de-title">Vehicle availability</h5>
                    <div className="de-card">
                        {rows.map(([label, count]) => (
                            <div key={label}>
                                <div className="de-row" style={{ borderBottom: "none", paddingBottom: 0 }}>
                                    <span>{label}</span>
                                    <strong>{count}</strong>
                                </div>
                                <div className="de-bar">
                                    <div style={{ width: `${(count / total) * 100}%` }} />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;