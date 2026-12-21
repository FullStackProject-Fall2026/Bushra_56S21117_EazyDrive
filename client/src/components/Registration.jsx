import React from 'react';

import { Formik, Form, Field, ErrorMessage } from 'formik';

import {
    Button,
    Container,
    FormGroup,
    Alert
} from 'reactstrap';

import {
    FaUser,
    FaEnvelope,
    FaPhone,
    FaLock,
    FaCarSide} from 'react-icons/fa';

import { RegistrationValidation } from '../validations/RegistrationValidation';

import { useSelector, useDispatch } from 'react-redux';

import { useNavigate, Link } from 'react-router-dom';

import { register, resetStatus } from '../features/UserSlice';


const Registration = () => {

    const { isLoading, isError, message } =
        useSelector((state) => state.user);

    const dispatch = useDispatch();
    const navigate = useNavigate();


    const handleRegister = async (values, { resetForm }) => {

        dispatch(resetStatus());

        const result = await dispatch(register(values));

        if (register.fulfilled.match(result)) {
            resetForm();
            navigate("/", { replace: true });
        }
    };


    return (

        <div className="registration-page">

            <Container fluid>

                <div className="registration-box">

                    {/* EasyDrive Logo */}
                    <div className="registration-logo">

                        <div className="car-logo">
                            <FaCarSide />
                        </div>

                        <h2>EasyDrive</h2>

                        <p>CAR RENTAL</p>

                    </div>


                    {/* Welcome */}
                    <div className="welcome-section">

                        <h3>Welcome</h3>

                        <p>create your account</p>

                    </div>


                    {/* Registration Form */}
                    <Formik

                        initialValues={{
                            uname: '',
                            email: '',
                            phone: '',
                            password: ''
                        }}

                        validationSchema={RegistrationValidation}

                        onSubmit={handleRegister}

                    >

                        <Form className="easy-registration-form">

                            {isError && (
                                <Alert color="danger">
                                    {message}
                                </Alert>
                            )}


                            {/* Name */}
                            <FormGroup className="easy-input-group">

                                <FaUser className="input-icon" />

                                <Field
                                    name="uname"
                                    type="text"
                                    placeholder="Enter your Name"
                                    className="easy-input"
                                />

                            </FormGroup>

                            <ErrorMessage
                                name="uname"
                                component="p"
                                className="error-message"
                            />


                            {/* Email */}
                            <FormGroup className="easy-input-group">

                                <FaEnvelope className="input-icon" />

                                <Field
                                    name="email"
                                    type="email"
                                    placeholder="Enter your Email"
                                    className="easy-input"
                                />

                            </FormGroup>

                            <ErrorMessage
                                name="email"
                                component="p"
                                className="error-message"
                            />


                            {/* Phone */}
                            <FormGroup className="easy-input-group">

                                <FaPhone className="input-icon" />

                                <Field
                                    name="phone"
                                    type="tel"
                                    placeholder="Enter your Phone Number"
                                    className="easy-input"
                                />

                            </FormGroup>

                            <ErrorMessage
                                name="phone"
                                component="p"
                                className="error-message"
                            />


                            {/* Password */}
                            <FormGroup className="easy-input-group">

                                <FaLock className="input-icon" />

                                <Field
                                    name="password"
                                    type="password"
                                    placeholder="Enter your Password"
                                    className="easy-input"
                                />

                            </FormGroup>

                            <ErrorMessage
                                name="password"
                                component="p"
                                className="error-message"
                            />


                            {/* Register Button */}
                            <Button
                                type="submit"
                                className="easy-register-button"
                                disabled={isLoading}
                            >

                                {isLoading ? 'Registering...' : 'Register'}

                            </Button>

                        </Form>

                    </Formik>


                    {/* Sign In */}
                    <div className="easy-signin">

                        <span>have an account?</span>

                        <Link to="/">
                            Sign in
                        </Link>

                    </div>

                </div>

            </Container>

        </div>

    );

};


export default Registration;
