import { Alert, Button, Container, Spinner } from "reactstrap";

import { Formik, Form, Field, ErrorMessage } from "formik";

import { FaEnvelope, FaLock, FaCarSide } from "react-icons/fa";

import { LoginValidation } from "../validations/LoginValidation";
import { login, resetStatus } from "../features/UserSlice";

import { useSelector, useDispatch } from "react-redux";
import { useNavigate, Link } from "react-router-dom";

const Login = () => {
  const { isLoading, isError, message } = useSelector((state) => state.user);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogin = async (values, { resetForm }) => {
    dispatch(resetStatus());

    const result = await dispatch(login(values));

    if (login.fulfilled.match(result)) {
      resetForm();
      navigate("/home", { replace: true });
    }
  };

  return (
    <div className="login-page">
      <Container fluid className="login-container">
        {/* LEFT IMAGE SECTION */}
        <div className="login-image-section">
          <img
            src="/EasyDrive rental car.jpg"
            alt="EasyDrive rental car"
            className="login-car-image"
          />
        </div>

        {/* RIGHT LOGIN SECTION */}
        <div className="login-form-section">
          <div className="login-box">
            {/* LOGO */}
            <div className="login-logo">
              <FaCarSide className="login-car-logo" />
              <h2>EasyDrive</h2>
              <p>CAR RENTAL</p>
            </div>

            {/* WELCOME */}
            <div className="login-welcome">
              <h3>Welcome Back</h3>
              <p>Log in to your account</p>
            </div>

            <Formik
              initialValues={{
                email: "",
                password: "",
              }}
              validationSchema={LoginValidation}
              onSubmit={handleLogin}
            >
              {() => (
                <Form className="easy-login-form">
                  {isError && <Alert color="danger">{message}</Alert>}

                  {/* EMAIL */}
                  <div className="login-input-group">
                    <FaEnvelope className="login-input-icon" />

                    <Field
                      name="email"
                      type="email"
                      placeholder="Enter your Email"
                      className="login-input"
                    />
                  </div>

                  <ErrorMessage
                    name="email"
                    component="p"
                    className="login-error"
                  />

                  {/* PASSWORD */}
                  <div className="login-input-group">
                    <FaLock className="login-input-icon" />

                    <Field
                      name="password"
                      type="password"
                      placeholder="Enter your Password"
                      className="login-input"
                    />
                  </div>

                  <ErrorMessage
                    name="password"
                    component="p"
                    className="login-error"
                  />

                  {/* LOGIN BUTTON */}
                  <Button
                    type="submit"
                    className="easy-login-button"
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <>
                        <Spinner size="sm" className="me-2" />
                        Logging in...
                      </>
                    ) : (
                      "Login"
                    )}
                  </Button>
                </Form>
              )}
            </Formik>

            {/* SIGN UP */}
            <div className="login-signup">
              <span>Don't have an account?</span>{" "}
              <Link to="/register">Sign up</Link>
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
};

export default Login;
