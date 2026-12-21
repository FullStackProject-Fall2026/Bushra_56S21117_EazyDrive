import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import { Alert } from 'reactstrap';
import { FaUserCircle } from 'react-icons/fa';
import { updateProfile, resetStatus } from '../features/UserSlice';
import { ProfileValidation } from '../validations/ProfileValidation';

const Profile = () => {
    const dispatch = useDispatch();
    const { user, isLoading, isError, isSuccess, message } = useSelector((state) => state.user);

    // clear old messages (for example the login message)
    useEffect(() => {
        dispatch(resetStatus());
    }, [dispatch]);

    const handleUpdate = async (values, { resetForm }) => {
        const result = await dispatch(updateProfile(values));
        if (updateProfile.fulfilled.match(result)) {
            resetForm({
                values: {
                    uname: result.payload.user.uname,
                    phone: result.payload.user.phone,
                    password: "",
                },
            });
        }
    };

    return (
        <div className="de-profile">
            <FaUserCircle className="de-avatar" />
            <h4 className="mt-2">My Profile</h4>

            {isError && <Alert color="danger">{message}</Alert>}
            {isSuccess && message && <Alert color="success">{message}</Alert>}

            <Formik
                initialValues={{ uname: user.uname || "", phone: user.phone || "", password: "" }}
                validationSchema={ProfileValidation}
                onSubmit={handleUpdate}
            >
                <Form>
                    <div className="de-field">
                        <label className="de-label" htmlFor="uname">Name</label>
                        <Field id="uname" name="uname" type="text" className="de-input" />
                        <ErrorMessage name="uname" component="p" className="de-error" />
                    </div>

                    <div className="de-field">
                        <label className="de-label" htmlFor="email">Email</label>
                        <input id="email" className="de-input" value={user.email || ""} disabled readOnly />
                    </div>

                    <div className="de-field">
                        <label className="de-label" htmlFor="phone">Phone</label>
                        <Field id="phone" name="phone" type="tel" className="de-input" />
                        <ErrorMessage name="phone" component="p" className="de-error" />
                    </div>

                    <div className="de-field">
                        <label className="de-label" htmlFor="password">New password (optional)</label>
                        <Field id="password" name="password" type="password" className="de-input" placeholder="Leave empty to keep your password" />
                        <ErrorMessage name="password" component="p" className="de-error" />
                    </div>

                    <button type="submit" className="de-btn w-100" disabled={isLoading}>
                        {isLoading ? "Updating..." : "Update"}
                    </button>
                </Form>
            </Formik>
        </div>
    );
};

export default Profile;