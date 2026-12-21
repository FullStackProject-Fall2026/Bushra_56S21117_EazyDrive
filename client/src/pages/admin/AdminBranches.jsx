import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Alert, Spinner } from 'reactstrap';
import { getBranches, deleteBranch, resetBranchStatus } from '../../features/BranchSlice';
import { formatDate } from '../../utils/rental';

const AdminBranches = () => {
    const dispatch = useDispatch();
    const { branches, isLoading, isError, message } = useSelector((state) => state.branch);

    useEffect(() => {
        dispatch(resetBranchStatus());
        dispatch(getBranches());
    }, [dispatch]);

    const handleDelete = async (branch) => {
        if (!window.confirm(`Delete the branch ${branch.name}?`)) return;

        // the server refuses when vehicles or bookings use this branch
        const result = await dispatch(deleteBranch(branch._id));
        if (deleteBranch.fulfilled.match(result)) {
            dispatch(getBranches());
        }
    };

    return (
        <div>
            <div className="de-toolbar">
                <h3 className="de-title mb-0">Branches</h3>
                <Link to="/admin/branches/new" className="de-btn">+ Add Branch</Link>
            </div>

            {isError && <Alert color="danger">{message}</Alert>}
            {isLoading && <div className="text-center py-4"><Spinner /></div>}

            <div className="de-table-wrap">
                <table className="de-table">
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Address</th>
                            <th>Latitude</th>
                            <th>Longitude</th>
                            <th>Opened</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {branches.map((b) => (
                            <tr key={b._id}>
                                <td>{b.name}</td>
                                <td>{b.address}</td>
                                <td>{b.latitude}</td>
                                <td>{b.longitude}</td>
                                <td>{formatDate(b.openedDate)}</td>
                                <td>
                                    {b.isActive
                                        ? <span className="de-badge de-badge-green">Active</span>
                                        : <span className="de-badge de-badge-gray">Closed</span>}
                                </td>
                                <td>
                                    <div className="de-actions">
                                        <Link to={`/admin/branches/${b._id}/edit`} className="de-btn de-btn-outline de-btn-sm">Edit</Link>
                                        <button className="de-btn de-btn-danger de-btn-sm" onClick={() => handleDelete(b)}>Delete</button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AdminBranches;