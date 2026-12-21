import { rentalStatus } from '../utils/rental';

const colors = {
    Upcoming: "blue",
    Active: "green",
    Returned: "gray",
    Cancelled: "red",
    Overdue: "red",
};

const StatusBadge = ({ rental }) => {
    const status = rentalStatus(rental);
    return <span className={`de-badge de-badge-${colors[status]}`}>{status}</span>;
};

export default StatusBadge;