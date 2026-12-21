import { describe, it, expect } from 'vitest';
import { getDistanceKm, findNearest } from '../utils/distance';

describe("distance (Haversine)", () => {
    it("is 0 for the same point", () => {
        expect(getDistanceKm(23.58, 58.38, 23.58, 58.38)).toBe(0);
    });

    it("one degree of latitude is about 111 km", () => {
        expect(getDistanceKm(0, 0, 1, 0)).toBeCloseTo(111.19, 0);
    });

    it("Muscat to Sohar is roughly 170 to 210 km", () => {
        const km = getDistanceKm(23.588, 58.3829, 24.347, 56.7094);
        expect(km).toBeGreaterThan(170);
        expect(km).toBeLessThan(210);
    });
});

describe("nearest branch", () => {
    const branches = [
        { name: "Sohar", latitude: 24.347, longitude: 56.7094 },
        { name: "Ruwi", latitude: 23.5933, longitude: 58.5476 },
    ];

    it("finds the closest branch to the user", () => {
        // a user in Muscat is closer to Ruwi
        const result = findNearest(branches, 23.6, 58.4);
        expect(result.branch.name).toBe("Ruwi");
    });

    it("returns null when there are no branches", () => {
        expect(findNearest([], 23.6, 58.4)).toBeNull();
    });
});