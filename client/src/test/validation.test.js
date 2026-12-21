import { describe, it, expect } from 'vitest';
import { RentalValidation } from '../validations/RentalValidation';
import { ProfileValidation } from '../validations/ProfileValidation';

const dayFromNow = (n) => new Date(Date.now() + n * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

const validRental = {
    pickupBranchId: "b1",
    dropoffBranchId: "b2",
    startDate: dayFromNow(2),
    endDate: dayFromNow(5),
    paymentMethod: "cash",
    terms: true,
};

// returns the list of error messages (empty when the data is valid)
const errorsOf = async (schema, values) => {
    try {
        await schema.validate(values, { abortEarly: false });
        return [];
    } catch (err) {
        return err.errors;
    }
};

describe("rental form validation", () => {
    it("accepts a correct booking", async () => {
        expect(await errorsOf(RentalValidation, validRental)).toEqual([]);
    });

    it("rejects an end date before the start date", async () => {
        const errors = await errorsOf(RentalValidation, { ...validRental, endDate: dayFromNow(1) });
        expect(errors).toContain("drop-off date must be after the pick-up date");
    });

    it("rejects a pick-up date in the past", async () => {
        const errors = await errorsOf(RentalValidation, { ...validRental, startDate: dayFromNow(-3) });
        expect(errors).toContain("pick-up date can't be in the past");
    });

    it("requires the rental terms to be accepted", async () => {
        const errors = await errorsOf(RentalValidation, { ...validRental, terms: false });
        expect(errors).toContain("you must accept the rental terms");
    });
});

describe("profile form validation", () => {
    it("rejects a phone that is not 8 digits", async () => {
        const errors = await errorsOf(ProfileValidation, { uname: "Ahmed", phone: "123", password: "" });
        expect(errors).toContain("phone must be 8 digits");
    });

    it("allows an empty password (keep the old one)", async () => {
        const errors = await errorsOf(ProfileValidation, { uname: "Ahmed", phone: "91234567", password: "" });
        expect(errors).toEqual([]);
    });
});