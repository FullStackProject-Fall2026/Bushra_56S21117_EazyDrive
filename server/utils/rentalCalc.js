const MS_PER_DAY = 1000 * 60 * 60 * 24;

export const INSURANCE_FEE = 5;     // OMR, one time
export const LATE_FEE_RATE = 0.2;   // 20% of the daily rate for each late day

// number of rental days
export const calcDays = (start, end) =>
    Math.ceil((new Date(end) - new Date(start)) / MS_PER_DAY);

// days x daily rate (+ insurance)
export const calcTotal = (days, dailyRate, hasInsurance) =>
    days * dailyRate + (hasInsurance ? INSURANCE_FEE : 0);

// late days and late fee when the vehicle comes back after the end date
export const calcLate = (endDate, returnedDate, dailyRate) => {
    const lateDays = Math.max(
        0,
        Math.ceil((new Date(returnedDate) - new Date(endDate)) / MS_PER_DAY)
    );
    const lateFee = Math.round(lateDays * dailyRate * LATE_FEE_RATE * 100) / 100;
    return { lateDays, lateFee };
};