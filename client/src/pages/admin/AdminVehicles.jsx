import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Alert, Spinner } from 'reactstrap';
import { getVehicles, deleteVehicle, resetVehicleStatus } from '../../features/VehicleSlice';
import VehicleImage from '../../components/VehicleImage';
import { formatDate, formatOMR } from '../../utils/rental';

const AdminVehicles = () => {
    const dispatch = useDispatch();
    const { vehicles, isLoading, isError, message } = useSelector((state) => state.vehicle);
    const [search, setSearch] = useState("");

    useEffect(() => {
        dispatch(resetVehicleStatus());
    }, [dispatch]);

    // the admin sees all vehicles, also the ones in maintenance
    useEffect(() => {
        const timer = setTimeout(() => {
            dispatch(getVehicles({ search }));
        }, 300);
        return () => clearTimeout(timer);
    }, [dispatch, search]);

    const handleDelete = async (vehicle) => {
        if (!window.confirm(`Delete ${vehicle.name}?`)) return;

        const result = await dispatch(deleteVehicle(vehicle._id));
        if (deleteVehicle.fulfilled.match(result)) {
            dispatch(getVehicles({ search }));
        }
    };

    return (
        <div>
            <div className="de-toolbar">
                <h3 className="de-title mb-0">Vehicles</h3>
                <input
                    type="text"
                    className="de-input"
                    placeholder="Search for a vehicle"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
                <Link to="/admin/vehicles/new" className="de-btn">+ Add Vehicle</Link>
            </div>

            {isError && <Alert color="danger">{message}</Alert>}
            {isLoading && <div className="text-center py-4"><Spinner /></div>}

            <div className="de-table-wrap">
                <table className="de-table">
                    <thead>
                        <tr>
                            <th>Photo</th>
                            <th>Name</th>
                            <th>Type</th>
                            <th>Branch</th>
                            <th>Daily rate</th>
                            <th>Added</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {vehicles.map((v) => (
                            <tr key={v._id}>
                                <td><VehicleImage src={v.imageUrl} name={v.name} className="de-vimg-sm" /></td>
                                <td>{v.name}</td>
                                <td>{v.type}</td>
                                <td>{v.branchId?.name}</td>
                                <td>{formatOMR(v.dailyRate)}</td>
                                <td>{formatDate(v.addedDate)}</td>
                                <td>
                                    {v.isAvailable
                                        ? <span className="de-badge de-badge-green">Available</span>
                                        : <span className="de-badge de-badge-gray">Maintenance</span>}
                                </td>
                                <td>
                                    <div className="de-actions">
                                        <Link to={`/admin/vehicles/${v._id}/edit`} className="de-btn de-btn-outline de-btn-sm">Edit</Link>
                                        <button className="de-btn de-btn-danger de-btn-sm" onClick={() => handleDelete(v)}>Delete</button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                        {!isLoading && vehicles.length === 0 && (
                            <tr><td colSpan="8" className="de-muted">No vehicles found.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AdminVehicles;