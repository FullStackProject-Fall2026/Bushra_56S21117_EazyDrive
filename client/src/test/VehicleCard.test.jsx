import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import VehicleCard from '../components/VehicleCard';

const vehicle = {
    _id: "abc123",
    name: "Toyota Corolla",
    dailyRate: 8,
    category: "Economy",
    seats: 5,
    transmission: "Automatic",
    isAvailable: true,
    imageUrl: "",
    branchId: { name: "Ruwi" },
};

// VehicleCard has a <Link>, so it needs a router around it
const show = (v) =>
    render(
        <MemoryRouter>
            <VehicleCard vehicle={v} />
        </MemoryRouter>
    );

describe("VehicleCard", () => {
    it("shows the name, the branch and the price per day", () => {
        show(vehicle);
        expect(screen.getByText("Toyota Corolla")).toBeInTheDocument();
        expect(screen.getByText("Ruwi")).toBeInTheDocument();
        expect(screen.getByText("OMR 8/day")).toBeInTheDocument();
    });

    it("links to the vehicle details page", () => {
        show(vehicle);
        expect(screen.getByRole("link")).toHaveAttribute("href", "/vehicles/abc123");
    });

    it("shows 'Not available' only when the vehicle is not available", () => {
        show({ ...vehicle, isAvailable: false });
        expect(screen.getByText("Not available")).toBeInTheDocument();
    });

    it("does not show 'Not available' for an available vehicle", () => {
        show(vehicle);
        expect(screen.queryByText("Not available")).not.toBeInTheDocument();
    });
});