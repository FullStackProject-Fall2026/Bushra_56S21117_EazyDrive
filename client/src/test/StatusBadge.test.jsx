import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import StatusBadge from '../components/StatusBadge';

describe("StatusBadge", () => {
    it("shows Cancelled in red", () => {
        render(<StatusBadge rental={{ isCancelled: true }} />);
        const badge = screen.getByText("Cancelled");
        expect(badge).toHaveClass("de-badge-red");
    });

    it("shows Returned in gray", () => {
        render(<StatusBadge rental={{ isReturned: true }} />);
        expect(screen.getByText("Returned")).toHaveClass("de-badge-gray");
    });
});