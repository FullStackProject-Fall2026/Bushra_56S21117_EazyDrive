export const INSURANCE_FEE = 5;   // OMR, the same value as the server
const MS_PER_DAY = 1000 * 60 * 60 * 24;

// days between two dates, 0 when a date is missing or the range is wrong
export const calcDays = (start, end) => {
    if (!start || !end) return 0;
    const days = Math.ceil((new Date(end) - new Date(start)) / MS_PER_DAY);
    return days > 0 ? days : 0;
};

// days x daily rate (+ insurance)
export const calcTotal = (days, dailyRate, hasInsurance) =>
    days * dailyRate + (hasInsurance ? INSURANCE_FEE : 0);

// 12 Oct 2026 (UTC, so the date never shifts by a day)
export const formatDate = (date) =>
    date
        ? new Date(date).toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "short",
              year: "numeric",
              timeZone: "UTC",
          })
        : "-";

// OMR 120 or OMR 3.60
export const formatOMR = (amount) =>
    "OMR " + Number(amount || 0).toFixed(2).replace(/\.00$/, "");

// Upcoming, Active, Overdue, Returned or Cancelled
export const rentalStatus = (rental) => {
    if (rental.isCancelled) return "Cancelled";
    if (rental.isReturned) return "Returned";
    const now = new Date();
    if (new Date(rental.startDate) > now) return "Upcoming";
    if (new Date(rental.endDate).getTime() + MS_PER_DAY < now.getTime()) return "Overdue";
    return "Active";
};