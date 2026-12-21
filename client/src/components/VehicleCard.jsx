import { Link } from 'react-router-dom';
import VehicleImage from './VehicleImage';
import { formatOMR } from '../utils/rental';

const VehicleCard = ({ vehicle }) => {
    return (
        <Link to={`/vehicles/${vehicle._id}`} className="de-vcard">
            <VehicleImage src={vehicle.imageUrl} name={vehicle.name} />
            <div className="de-vcard-info">
                <h5>{vehicle.name}</h5>
                <p className="de-muted">
                    {vehicle.category} . {vehicle.seats} Seats . {vehicle.transmission}
                </p>
                <p className="de-muted">{vehicle.branchId?.name}</p>
                <p className="de-price">{formatOMR(vehicle.dailyRate)}/day</p>
                {!vehicle.isAvailable && <span className="de-badge de-badge-red">Not available</span>}
            </div>
            <span className="de-vcard-arrow">&gt;</span>
        </Link>
    );
};

export default VehicleCard;