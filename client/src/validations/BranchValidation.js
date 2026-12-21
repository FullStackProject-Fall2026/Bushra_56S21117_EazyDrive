import * as yup from "yup";

export const BranchValidation = yup.object().shape({
    name: yup
        .string()
        .trim()
        .required("branch name is required..")
        .min(2, "name must be at least 2 chars")
        .max(60, "name must be less than 60 chars"),

    address: yup.string().trim().required("address is required.."),

    latitude: yup
        .number()
        .typeError("latitude must be a number")
        .required("latitude is required..")
        .min(-90, "latitude must be between -90 and 90")
        .max(90, "latitude must be between -90 and 90"),

    longitude: yup
        .number()
        .typeError("longitude must be a number")
        .required("longitude is required..")
        .min(-180, "longitude must be between -180 and 180")
        .max(180, "longitude must be between -180 and 180"),

    openedDate: yup.string().required("opened date is required.."),

    isActive: yup.boolean(),
});