import { useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import { Alert, Spinner } from 'reactstrap';
import { getVehicle, addVehicle, updateVehicle, resetVehicleStatus } from '../../features/VehicleSlice';
import { getBranches } from '../../features/BranchSlice';
import { VehicleValidation } from '../../validations/VehicleValidation';

const VehicleForm = () => {
    const { id } = useParams();          // there is an id only when we edit
    const isEdit = Boolean(id);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const { vehicle, isSaving, isError, message } = useSelector((state) => state.vehicle);
    const branches = useSelector((state) => state.branch.branches);

    useEffect(() => {
        dispatch(resetVehicleStatus());
        dispatch(getBranches());
        if (isEdit) dispatch(getVehicle(id));
    }, [dispatch, id, isEdit]);

    // wait until the branches (and the vehicle when editing) are loaded
    if (branches.length === 0 || (isEdit && vehicle._id !== id)) {
        return <div className="text-center py-5"><Spinner /></div>;
    }

    const initialValues = isEdit
        ? {
              name: vehicle.name,
              dailyRate: vehicle.dailyRate,
              imageUrl: vehicle.imageUrl || "",
              description: vehicle.description || "",
              addedDate: vehicle.addedDate ? vehicle.addedDate.slice(0, 10) : "",
              branchId: vehicle.branchId?._id || "",
              type: vehicle.type,
              isAvailable: vehicle.isAvailable,
          }
        : {
              name: "",
              dailyRate: "",
              imageUrl: "",
              description: "",
              addedDate: new Date().toISOString().slice(0, 10),
              branchId: "",
              type: "car",
              isAvailable: true,
          };

    const handleSave = async (values) => {
        const data = { ...values, dailyRate: Number(values.dailyRate) };

        const result = await dispatch(isEdit ? updateVehicle({ id, ...data }) : addVehicle(data));

        if ((isEdit ? updateVehicle : addVehicle).fulfilled.match(result)) {
            navigate("/admin/vehicles");
        }
    };

    return (
        <div className="de-form-card">
            <Link to="/admin/vehicles">&lt; Back</Link>
            <h3 className="de-title mt-2">{isEdit ? "Edit Vehicle" : "Add Vehicle"}</h3>

            {isError && <Alert color="danger">{message}</Alert>}

            <Formik initialValues={initialValues} validationSchema={VehicleValidation} onSubmit={handleSave}>
                <Form className="de-card">
                    <div className="de-field">
                        <label className="de-label" htmlFor="name">Vehicle name</label>
                        <Field id="name" name="name" type="text" className="de-input" />
                        <ErrorMessage name="name" component="p" className="de-error" />
                    </div>

                    <div className="de-form-row">
                        <div className="de-field">
                            <label className="de-label" htmlFor="dailyRate">Daily rate (OMR)</label>
                            <Field id="dailyRate" name="dailyRate" type="number" className="de-input" />
                            <ErrorMessage name="dailyRate" component="p" className="de-error" />
                        </div>

                        <div className="de-field">
                            <label className="de-label" htmlFor="addedDate">Added date</label>
                            <Field id="addedDate" name="addedDate" type="date" className="de-input" />
                            <ErrorMessage name="addedDate" component="p" className="de-error" />
                        </div>
                    </div>

                    <div className="de-field">
                        <label className="de-label" htmlFor="branchId">Branch</label>
                        <Field as="select" id="branchId" name="branchId" className="de-input">
                            <option value="">Choose a branch</option>
                            {branches.map((b) => (
                                <option key={b._id} value={b._id}>{b.name}</option>
                            ))}
                        </Field>
                        <ErrorMessage name="branchId" component="p" className="de-error" />
                    </div>

                    <div className="de-field">
                        <label className="de-label" htmlFor="imageUrl">Image link</label>
                        <Field id="imageUrl" name="imageUrl" type="text" className="de-input" placeholder="/cars/corolla.jpg" />
                        <ErrorMessage name="imageUrl" component="p" className="de-error" />
                    </div>

                    <div className="de-field">
                        <label className="de-label" htmlFor="description">Description</label>
                        <Field as="textarea" rows="3" id="description" name="description" className="de-input" />
                        <ErrorMessage name="description" component="p" className="de-error" />
                    </div>

                    <div className="de-field">
                        <span className="de-label">Type</span>
                        <label className="de-check"><Field type="radio" name="type" value="car" /> Car</label>
                        <label className="de-check"><Field type="radio" name="type" value="bike" /> Bike</label>
                        <ErrorMessage name="type" component="p" className="de-error" />
                    </div>

                    <label className="de-check">
                        <Field type="checkbox" name="isAvailable" />
                        Available for rent (untick for maintenance)
                    </label>

                    <button type="submit" className="de-btn w-100 mt-3" disabled={isSaving}>
                        {isSaving ? "Saving..." : isEdit ? "Save Changes" : "Add Vehicle"}
                    </button>
                </Form>
            </Formik>
        </div>
    );
};

export default VehicleForm;