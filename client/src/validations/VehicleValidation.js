import * as yup from "yup";

export const VehicleValidation = yup.object().shape({
    name: yup
        .string()
        .trim()
        .required("vehicle name is required..")
        .min(2, "name must be at least 2 chars")
        .max(60, "name must be less than 60 chars"),

    dailyRate: yup
        .number()
        .typeError("daily rate must be a number")
        .required("daily rate is required..")
        .min(1, "daily rate must be at least 1"),

    imageUrl: yup.string().trim(),

    description: yup.string().max(500, "description must be less than 500 chars"),

    addedDate: yup.string().required("added date is required.."),

    branchId: yup.string().required("choose a branch.."),

    type: yup.string().oneOf(["car", "bike"], "choose car or bike").required("choose car or bike"),

    isAvailable: yup.boolean(),
});