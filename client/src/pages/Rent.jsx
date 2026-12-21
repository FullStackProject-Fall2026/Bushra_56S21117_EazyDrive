import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import { Alert, Spinner } from 'reactstrap';
import { getVehicle } from '../features/VehicleSlice';
import { getBranches } from '../features/BranchSlice';
import { createRental, resetRentalStatus } from '../features/RentalSlice';
import { RentalValidation } from '../validations/RentalValidation';
import VehicleImage from '../components/VehicleImage';
import { calcDays, calcTotal, formatDate, formatOMR, INSURANCE_FEE } from '../utils/rental';

const Rent = () => {
    const { id } = useParams();
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { vehicle, isError: vehicleError, message: vehicleMessage } = useSelector((state) => state.vehicle);
    const branches = useSelector((state) => state.branch.branches);
    const { isSaving, isError, message } = useSelector((state) => state.rental);

    useEffect(() => {
        dispatch(resetRentalStatus());
        dispatch(getVehicle(id));
        dispatch(getBranches());
    }, [dispatch, id]);

    if (vehicleError && vehicle._id !== id) {
        return <Alert color="danger">{vehicleMessage}</Alert>;
    }

    if (vehicle._id !== id || branches.length === 0) {
        return <div className="text-center py-5"><Spinner /></div>;
    }

    if (!vehicle.isAvailable) {
        return <Alert color="warning">This vehicle is not available for booking.</Alert>;
    }

    const activeBranches = branches.filter((b) => b.isActive);
    const today = new Date().toISOString().slice(0, 10);

    const handleBook = async (values) => {
        const result = await dispatch(createRental({
            vehicleId: vehicle._id,
            pickupBranchId: values.pickupBranchId,
            dropoffBranchId: values.dropoffBranchId,
            startDate: values.startDate,
            endDate: values.endDate,
            paymentMethod: values.paymentMethod,
            hasInsurance: values.hasInsurance,
        }));

        if (createRental.fulfilled.match(result)) {
            navigate("/confirmation", { replace: true });
        }
    };

    return (
        <Formik
            initialValues={{
                pickupBranchId: vehicle.branchId?._id || "",
                dropoffBranchId: vehicle.branchId?._id || "",
                startDate: "",
                endDate: "",
                paymentMethod: "cash",
                hasInsurance: false,
                terms: false,
            }}
            validationSchema={RentalValidation}
            onSubmit={handleBook}
        >
            {({ values }) => {
                // live preview, the server calculates the real values
                const days = calcDays(values.startDate, values.endDate);
                const total = calcTotal(days, vehicle.dailyRate, values.hasInsurance);
                const pickup = branches.find((b) => b._id === values.pickupBranchId);
                const dropoff = branches.find((b) => b._id === values.dropoffBranchId);

                return (
                    <Form className="row g-4">
                        {/* LEFT: needed info */}
                        <div className="col-lg-6">
                            <div className="de-card">
                                <h4>Needed Info:</h4>

                                {isError && <Alert color="danger">{message}</Alert>}

                                <div className="de-field">
                                    <label className="de-label" htmlFor="pickupBranchId">Pick-up Location</label>
                                    <Field as="select" id="pickupBranchId" name="pickupBranchId" className="de-input">
                                        {activeBranches.map((b) => (
                                            <option key={b._id} value={b._id}>{b.name}</option>
                                        ))}
                                    </Field>
                                    <ErrorMessage name="pickupBranchId" component="p" className="de-error" />
                                </div>

                                <div className="de-field">
                                    <label className="de-label" htmlFor="startDate">Pick-up Date</label>
                                    <Field type="date" id="startDate" name="startDate" min={today} className="de-input" />
                                    <ErrorMessage name="startDate" component="p" className="de-error" />
                                </div>

                                <div className="de-field">
                                    <label className="de-label" htmlFor="dropoffBranchId">Drop-off Location</label>
                                    <Field as="select" id="dropoffBranchId" name="dropoffBranchId" className="de-input">
                                        {activeBranches.map((b) => (
                                            <option key={b._id} value={b._id}>{b.name}</option>
                                        ))}
                                    </Field>
                                    <ErrorMessage name="dropoffBranchId" component="p" className="de-error" />
                                </div>

                                <div className="de-field">
                                    <label className="de-label" htmlFor="endDate">Drop-off Date</label>
                                    <Field type="date" id="endDate" name="endDate" min={values.startDate || today} className="de-input" />
                                    <ErrorMessage name="endDate" component="p" className="de-error" />
                                </div>

                                <div className="de-field">
                                    <span className="de-label">Payment method</span>
                                    <label className="de-check">
                                        <Field type="radio" name="paymentMethod" value="cash" /> Cash
                                    </label>
                                    <label className="de-check">
                                        <Field type="radio" name="paymentMethod" value="card" /> Card
                                    </label>
                                    <ErrorMessage name="paymentMethod" component="p" className="de-error" />
                                </div>

                                <label className="de-check">
                                    <Field type="checkbox" name="hasInsurance" />
                                    Add insurance (+ {formatOMR(INSURANCE_FEE)})
                                </label>

                                <label className="de-check">
                                    <Field type="checkbox" name="terms" />
                                    I agree to the rental terms
                                </label>
                                <ErrorMessage name="terms" component="p" className="de-error" />
                            </div>
                        </div>

                        {/* RIGHT: booking receipt */}
                        <div className="col-lg-5">
                            <div className="de-card">
                                <h4>Booking Receipt</h4>

                                <div className="d-flex gap-3 align-items-center mb-3">
                                    <VehicleImage src={vehicle.imageUrl} name={vehicle.name} className="de-vimg-sm" />
                                    <div>
                                        <strong>{vehicle.name}</strong>
                                        <div className="de-muted small">
                                            {vehicle.category} . {vehicle.seats} Seats . {vehicle.transmission}
                                        </div>
                                        <div className="de-muted small">{formatOMR(vehicle.dailyRate)}/day</div>
                                    </div>
                                </div>

                                <div className="de-row">
                                    <span>Dates</span>
                                    <span>{formatDate(values.startDate)} - {formatDate(values.endDate)}</span>
                                </div>
                                <div className="de-row">
                                    <span>Pick-up location</span>
                                    <span>{pickup?.name || "-"}</span>
                                </div>
                                <div className="de-row">
                                    <span>Drop-off location</span>
                                    <span>{dropoff?.name || "-"}</span>
                                </div>
                                <div className="de-row">
                                    <span>Duration</span>
                                    <span>{days > 0 ? `${days} days` : "-"}</span>
                                </div>
                                {values.hasInsurance && (
                                    <div className="de-row">
                                        <span>Insurance</span>
                                        <span>{formatOMR(INSURANCE_FEE)}</span>
                                    </div>
                                )}
                                <div className="de-row de-total">
                                    <span>Total Price</span>
                                    <span>{days > 0 ? formatOMR(total) : "-"}</span>
                                </div>

                                <button type="submit" className="de-btn w-100 mt-3" disabled={isSaving}>
                                    {isSaving ? "Booking..." : "Book the Car"}
                                </button>
                            </div>
                        </div>
                    </Form>
                );
            }}
        </Formik>
    );
};

export default Rent;