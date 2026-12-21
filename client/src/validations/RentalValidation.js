import * as yup from "yup";

export const RentalValidation = yup.object().shape({
    pickupBranchId: yup.string().required("choose a pick-up location.."),
    dropoffBranchId: yup.string().required("choose a drop-off location.."),

    startDate: yup
        .string()
        .required("pick-up date is required..")
        .test("not-past", "pick-up date can't be in the past", (value) => {
            if (!value) return true;
            const today = new Date().toISOString().slice(0, 10);
            return value >= today;   // YYYY-MM-DD strings compare correctly
        }),

    endDate: yup
        .string()
        .required("drop-off date is required..")
        .test("after-start", "drop-off date must be after the pick-up date", function (value) {
            const { startDate } = this.parent;
            if (!startDate || !value) return true;
            return new Date(value) > new Date(startDate);
        }),

    paymentMethod: yup
        .string()
        .oneOf(["cash", "card"], "choose cash or card")
        .required("choose cash or card"),

    terms: yup.boolean().oneOf([true], "you must accept the rental terms"),
});