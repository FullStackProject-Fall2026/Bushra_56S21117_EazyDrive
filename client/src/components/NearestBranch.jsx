import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Alert, Spinner } from 'reactstrap';
import { FaMapMarkerAlt } from 'react-icons/fa';
import { findNearest } from '../utils/distance';

const NearestBranch = () => {
    const branches = useSelector((state) => state.branch.branches);
    const [result, setResult] = useState(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleLocation = () => {
        setError("");

        if (!navigator.geolocation) {
            setError("Location is not supported by your browser");
            return;
        }

        setLoading(true);
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const active = branches.filter((b) => b.isActive);
                setResult(findNearest(active, position.coords.latitude, position.coords.longitude));
                setLoading(false);
            },
            () => {
                setError("Unable to get your location. Please allow location access in the browser.");
                setLoading(false);
            },
            { timeout: 10000, enableHighAccuracy: true }
        );
    };

    return (
        <div className="de-card mb-4">
            <h4><FaMapMarkerAlt /> Nearest Branch</h4>
            <p className="de-muted">Allow location access to find the closest DriveEasy branch.</p>

            {error && <Alert color="danger">{error}</Alert>}

            <button
                className="de-btn"
                onClick={handleLocation}
                disabled={loading || branches.length === 0}
            >
                {loading ? <Spinner size="sm" /> : "Use my location"}
            </button>

            {result && (
                <div className="mt-3">
                    <h5>{result.branch.name}</h5>
                    <p className="de-muted mb-1">{result.branch.address}</p>
                    <p>
                        <strong>{result.distance.toFixed(1)} km</strong> away
                    </p>
                    <Link to={`/vehicles?branch=${result.branch._id}`} className="de-btn de-btn-outline">
                        View vehicles at this branch
                    </Link>
                    <iframe
                        className="de-map"
                        title="Branch map"
                        src={`https://maps.google.com/maps?q=${result.branch.latitude},${result.branch.longitude}&z=13&output=embed`}
                    />
                </div>
            )}
        </div>
    );
};

export default NearestBranch;