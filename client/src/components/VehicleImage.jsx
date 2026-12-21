import { useState } from 'react';
import { FaCarSide } from 'react-icons/fa';

// shows the photo, or a grey box with an icon when the photo is missing
const VehicleImage = ({ src, name, className = "" }) => {
    const [failed, setFailed] = useState(false);

    if (!src || failed) {
        return (
            <div className={`de-vimg de-vimg-fallback ${className}`}>
                <FaCarSide />
            </div>
        );
    }

    return (
        <img
            src={src}
            alt={name}
            className={`de-vimg ${className}`}
            onError={() => setFailed(true)}
        />
    );
};

export default VehicleImage;