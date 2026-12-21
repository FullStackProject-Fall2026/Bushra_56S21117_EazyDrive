// distance in km between two points on the Earth (Haversine formula)
export const getDistanceKm = (lat1, lng1, lat2, lng2) => {
    const R = 6371; // Earth radius in km
    const toRad = (deg) => (deg * Math.PI) / 180;

    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);

    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;

    return 2 * R * Math.asin(Math.sqrt(a));
};

// the closest branch to the user: { branch, distance } or null
export const findNearest = (branches, lat, lng) => {
    let best = null;
    for (const branch of branches) {
        const distance = getDistanceKm(lat, lng, branch.latitude, branch.longitude);
        if (!best || distance < best.distance) {
            best = { branch, distance };
        }
    }
    return best;
};