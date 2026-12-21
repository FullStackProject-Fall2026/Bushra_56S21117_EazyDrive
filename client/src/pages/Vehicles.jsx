import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Alert, Spinner } from 'reactstrap';
import { getVehicles } from '../features/VehicleSlice';
import { getBranches } from '../features/BranchSlice';
import VehicleCard from '../components/VehicleCard';

const Vehicles = () => {
    const dispatch = useDispatch();
    const [searchParams] = useSearchParams();
    const { vehicles, isLoading, isError, message } = useSelector((state) => state.vehicle);
    const branches = useSelector((state) => state.branch.branches);

    const [search, setSearch] = useState(searchParams.get("search") || "");
    const [type, setType] = useState("");
    const [branch, setBranch] = useState(searchParams.get("branch") || "");
    const [onlyAvailable, setOnlyAvailable] = useState(true);

    useEffect(() => {
        dispatch(getBranches());
    }, [dispatch]);

    // the navbar search and the nearest branch link change the URL
    useEffect(() => {
        setSearch(searchParams.get("search") || "");
        setBranch(searchParams.get("branch") || "");
    }, [searchParams]);

    // load the vehicles again when a filter changes (300 ms after the last key)
    useEffect(() => {
        const timer = setTimeout(() => {
            dispatch(getVehicles({
                search,
                type,
                branch,
                available: onlyAvailable ? "true" : "",
            }));
        }, 300);
        return () => clearTimeout(timer);
    }, [dispatch, search, type, branch, onlyAvailable]);

    return (
        <div>
            <input
                type="text"
                className="de-input mb-3"
                placeholder="Search for Available Cars"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
            />

            <div className="de-filters">
                <select className="de-input" value={type} onChange={(e) => setType(e.target.value)}>
                    <option value="">All types</option>
                    <option value="car">Cars</option>
                    <option value="bike">Bikes</option>
                </select>

                <select className="de-input" value={branch} onChange={(e) => setBranch(e.target.value)}>
                    <option value="">All branches</option>
                    {branches.map((b) => (
                        <option key={b._id} value={b._id}>{b.name}</option>
                    ))}
                </select>

                <label className="de-check mb-0">
                    <input
                        type="checkbox"
                        checked={onlyAvailable}
                        onChange={(e) => setOnlyAvailable(e.target.checked)}
                    />
                    Available only
                </label>
            </div>

            <h3 className="de-title">Available Cars</h3>

            {isError && <Alert color="danger">{message}</Alert>}
            {isLoading && <div className="text-center py-4"><Spinner /></div>}

            {!isLoading && vehicles.length === 0 && (
                <p className="de-muted">No vehicles match your search.</p>
            )}

            {vehicles.map((vehicle) => (
                <VehicleCard key={vehicle._id} vehicle={vehicle} />
            ))}
        </div>
    );
};

export default Vehicles;