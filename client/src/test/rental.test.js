import { describe, it, expect } from 'vitest';
import { calcDays, calcTotal, rentalStatus, formatOMR } from '../utils/rental';

// a date that is n days from now
const daysFromNow = (n) => new Date(Date.now() + n * 24 * 60 * 60 * 1000).toISOString();

describe("rental calculations", () => {
    it("counts the days between two dates", () => {
        expect(calcDays("2026-12-10", "2026-12-13")).toBe(3);
    });

    it("returns 0 when a date is missing or the range is wrong", () => {
        expect(calcDays("", "2026-12-13")).toBe(0);
        expect(calcDays("2026-12-13", "2026-12-10")).toBe(0);
    });

    it("calculates the total: days x rate", () => {
        expect(calcTotal(3, 40, false)).toBe(120);
    });

    it("adds 5 OMR when insurance is selected", () => {
        expect(calcTotal(3, 40, true)).toBe(125);
    });

    it("formats the price in OMR", () => {
        expect(formatOMR(125)).toBe("OMR 125");
        expect(formatOMR(3.6)).toBe("OMR 3.60");
    });
});

describe("rental status", () => {
    it("is Upcoming when the start date is in the future", () => {
        expect(rentalStatus({ startDate: daysFromNow(3), endDate: daysFromNow(6) })).toBe("Upcoming");
    });

    it("is Active between the start and end dates", () => {
        expect(rentalStatus({ startDate: daysFromNow(-1), endDate: daysFromNow(2) })).toBe("Active");
    });

    it("is Overdue when the end date passed and the car is not returned", () => {
        expect(rentalStatus({ startDate: daysFromNow(-10), endDate: daysFromNow(-3) })).toBe("Overdue");
    });

    it("is Returned or Cancelled from the flags", () => {
        expect(rentalStatus({ isReturned: true })).toBe("Returned");
        expect(rentalStatus({ isCancelled: true })).toBe("Cancelled");
    });
});