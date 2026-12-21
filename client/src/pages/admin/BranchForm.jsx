import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import { Alert, Spinner } from 'reactstrap';
import { getBranches, addBranch, updateBranch, resetBranchStatus } from '../../features/BranchSlice';
import { BranchValidation } from '../../validations/BranchValidation';

const BranchForm = () => {
    const { id } = useParams();
    const isEdit = Boolean(id);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const { branches, isSaving, isError, message } = useSelector((state) => state.branch);
    const [locationError, setLocationError] = useState("");

    useEffect(() => {
        dispatch(resetBranchStatus());
        dispatch(getBranches());
    }, [dispatch]);

    // when editing, take the branch from the list that is already loaded
    const branch = branches.find((b) => b._id === id);

    if (branches.length === 0) {
        return <div className="text-center py-5"><Spinner /></div>;
    }

    if (isEdit && !branch) {
        return <Alert color="danger">Branch not found.</Alert>;
    }

    const initialValues = isEdit
        ? {
              name: branch.name,
              address: branch.address,
              latitude: branch.latitude,
              longitude: branch.longitude,
              openedDate: branch.openedDate ? branch.openedDate.slice(0, 10) : "",
              isActive: branch.isActive,
          }
        : {
              name: "",
              address: "",
              latitude: "",
              longitude: "",
              openedDate: new Date().toISOString().slice(0, 10),
              isActive: true,
          };

    const handleSave = async (values) => {
        const data = {
            ...values,
            latitude: Number(values.latitude),
            longitude: Number(values.longitude),
        };

        const result = await dispatch(isEdit ? updateBranch({ id, ...data }) : addBranch(data));
        
        if ((isEdit ? updateBranch : addBranch).fulfilled.match(result)) {
            navigate("/admin/branches");
        }
    };

    // fills latitude and longitude from the browser location
    const useMyLocation = (setFieldValue) => {
        setLocationError("");

        if (!navigator.geolocation) {
            setLocationError("Location is not supported by your browser");
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                setFieldValue("latitude", Number(position.coords.latitude.toFixed(6)));
                setFieldValue("longitude", Number(position.coords.longitude.toFixed(6)));
            },
            () => setLocationError("Unable to get your location. Please allow location access."),
            { timeout: 10000, enableHighAccuracy: true }
        );
    };

    return (
        <div className="de-form-card">
            <Link to="/admin/branches">&lt; Back</Link>
            <h3 className="de-title mt-2">{isEdit ? "Edit Branch" : "Add Branch"}</h3>

            {isError && <Alert color="danger">{message}</Alert>}
            {locationError && <Alert color="warning">{locationError}</Alert>}

            <Formik initialValues={initialValues} validationSchema={BranchValidation} onSubmit={handleSave}>
                {({ setFieldValue }) => (
                    <Form className="de-card">
                        <div className="de-field">
                            <label className="de-label" htmlFor="name">Branch name</label>
                            <Field id="name" name="name" type="text" className="de-input" />
                            <ErrorMessage name="name" component="p" className="de-error" />
                        </div>

                        <div className="de-field">
                            <label className="de-label" htmlFor="address">Address</label>
                            <Field id="address" name="address" type="text" className="de-input" />
                            <ErrorMessage name="address" component="p" className="de-error" />
                        </div>

                        <div className="de-form-row">
                            <div className="de-field">
                                <label className="de-label" htmlFor="latitude">Latitude</label>
                                <Field id="latitude" name="latitude" type="number" step="any" className="de-input" />
                                <ErrorMessage name="latitude" component="p" className="de-error" />
                            </div>

                            <div className="de-field">
                                <label className="de-label" htmlFor="longitude">Longitude</label>
                                <Field id="longitude" name="longitude" type="number" step="any" className="de-input" />
                                <ErrorMessage name="longitude" component="p" className="de-error" />
                            </div>
                        </div>

                        <button
                            type="button"
                            className="de-btn de-btn-outline de-btn-sm mb-3"
                            onClick={() => useMyLocation(setFieldValue)}
                        >
                            Use my current location
                        </button>

                        <div className="de-field">
                            <label className="de-label" htmlFor="openedDate">Opened date</label>
                            <Field id="openedDate" name="openedDate" type="date" className="de-input" />
                            <ErrorMessage name="openedDate" component="p" className="de-error" />
                        </div>

                        <label className="de-check">
                            <Field type="checkbox" name="isActive" />
                            Branch is active
                        </label>

                        <button type="submit" className="de-btn w-100 mt-3" disabled={isSaving}>
                            {isSaving ? "Saving..." : isEdit ? "Save Changes" : "Add Branch"}
                        </button>
                    </Form>
                )}
            </Formik>
        </div>
    );
};

export default BranchForm;