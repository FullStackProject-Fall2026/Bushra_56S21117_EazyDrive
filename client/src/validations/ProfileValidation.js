import * as yup from "yup";

export const ProfileValidation = yup.object().shape({
    uname: yup
        .string()
        .trim()
        .required("name is required..")
        .min(3, "name must be at least 3 chars")
        .max(50, "name must be less than 50 chars"),

    phone: yup
        .string()
        .required("phone number is required..")
        .matches(/^\d{8}$/, "phone must be 8 digits"),

    // optional: only checked when the user types a new password
    password: yup
        .string()
        .test("length", "password must be 6 to 30 chars", (value) =>
            !value || (value.length >= 6 && value.length <= 30)
        ),
});