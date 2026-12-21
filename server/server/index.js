import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import 'dotenv/config';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import UserModel from './models/Users.js';
import BranchModel from './models/Branches.js';
import VehicleModel from './models/Vehicles.js';
import RentalModel from './models/Rentals.js';
import { protect, adminOnly } from './middleware/auth.js';
import { calcDays, calcTotal, calcLate } from './utils/rentalCalc.js';

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3003;
//const conStr = process.env.MONGO_URI;
const conStr = process.env.MONGO_URI;


if (!process.env.JWT_SECRET) {
    console.log("WARNING: JWT_SECRET is missing in server/.env");
}

// ---------------------- helpers ----------------------
const bad = (res, message) => res.status(400).send({ message });
const serverError = (res, error) => {
    console.log(error);
    res.status(500).send({ message: "Server error" });
};
// "" or missing -> NaN, so an empty field is never read as 0
const toNum = (v) => (v === "" || v === null || v === undefined ? NaN : Number(v));
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const POPULATE_RENTAL = "vehicleId pickupBranchId dropoffBranchId";

// ---------------------- AUTH ----------------------
const validateRegister = ({ uname, email, phone, password }) => {
    if (!uname) return "name is required..";
    if (uname.length < 3) return "name must be at least 3 chars";
    if (uname.length > 50) return "name must be less than 50 chars";
    if (!email) return "email is required..";
    if (!/^\S+@\S+\.\S+$/.test(email)) return "Enter valid email..";
    if (!phone) return "phone number is required..";
    if (!/^\d{8}$/.test(phone)) return "phone must be 8 digits";
    if (!password) return "enter password..";
    if (password.length < 6) return "password must be at least 6 chars";
    if (password.length > 30) return "password must be less than 31 chars";
    return null;
};

app.get("/test-db", async (req, res) => {
    try {
        const users = await UserModel.find();
        res.send({ message: "Database connected and working", totalUsers: users.length });
    }
    catch (error) {
        serverError(res, error);
    }
});

// REGISTER
app.post("/register", async (req, res) => {
    try {
        const uname = String(req.body.uname || "").trim();
        const email = String(req.body.email || "").trim().toLowerCase();
        const phone = String(req.body.phone || "").trim();
        const password = String(req.body.password || "");

        const error = validateRegister({ uname, email, phone, password });
        if (error) return bad(res, error);

        const user = await UserModel.findOne({ email: email });
        if (user) {
            return res.status(409).send({ message: "User already exists.." });
        }

        const hpass = await bcrypt.hash(password, 10);
        // role is never read from the request, the model sets "customer"
        const newuser = new UserModel({ email, password: hpass, uname, phone });
        await newuser.save();

        res.status(201).send({ message: "User Registered" });
    }
    catch (error) {
        serverError(res, error);
    }
});

// LOGIN (now also returns a token)
app.post("/login", async (req, res) => {
    try {
        const email = String(req.body.email || "").trim().toLowerCase();
        const password = String(req.body.password || "");

        const user = await UserModel.findOne({ email: email });
        if (!user) {
            return res.status(401).send({ message: "Invalid email or password" });
        }

        const match = await bcrypt.compare(password, user.password);
        if (!match) {
            return res.status(401).send({ message: "Invalid email or password" });
        }

        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        const safeUser = user.toObject();
        delete safeUser.password;

        res.send({ user: safeUser, token: token, message: "success" });
    }
    catch (error) {
        serverError(res, error);
    }
});

// PROFILE (the logged in user)
app.get("/profile", protect, (req, res) => {
    res.send({ user: req.user });
});

app.put("/profile", protect, async (req, res) => {
    try {
        const uname = String(req.body.uname || "").trim();
        const phone = String(req.body.phone || "").trim();
        const password = String(req.body.password || "");

        if (uname.length < 3 || uname.length > 50) return bad(res, "name must be 3 to 50 chars");
        if (!/^\d{8}$/.test(phone)) return bad(res, "phone must be 8 digits");

        const update = { uname, phone };
        if (password) {
            if (password.length < 6 || password.length > 30) return bad(res, "password must be 6 to 30 chars");
            update.password = await bcrypt.hash(password, 10);
        }

        const user = await UserModel.findByIdAndUpdate(req.user._id, update, { new: true }).select("-password");
        res.send({ user, message: "Profile updated" });
    }
    catch (error) {
        serverError(res, error);
    }
});

// ---------------------- BRANCHES ----------------------
const readBranch = (body) => ({
    name: String(body.name || "").trim(),
    address: String(body.address || "").trim(),
    latitude: toNum(body.latitude),
    longitude: toNum(body.longitude),
    isActive: body.isActive === undefined ? true : body.isActive === true,
    openedDate: body.openedDate,
});

const validateBranch = (b) => {
    if (b.name.length < 3 || b.name.length > 50) return "branch name must be 3 to 50 chars";
    if (!b.address) return "address is required..";
    if (isNaN(b.latitude) || b.latitude < -90 || b.latitude > 90) return "latitude must be between -90 and 90";
    if (isNaN(b.longitude) || b.longitude < -180 || b.longitude > 180) return "longitude must be between -180 and 180";
    if (!b.openedDate || isNaN(new Date(b.openedDate))) return "opened date is required..";
    if (new Date(b.openedDate) > new Date()) return "opened date can't be in the future";
    return null;
};

// everyone can see the branches
app.get("/branches", async (req, res) => {
    try {
        const branches = await BranchModel.find().sort({ name: 1 });
        res.send({ branches });
    }
    catch (error) {
        serverError(res, error);
    }
});

app.post("/branches", protect, adminOnly, async (req, res) => {
    try {
        const b = readBranch(req.body);
        const error = validateBranch(b);
        if (error) return bad(res, error);

        const exists = await BranchModel.findOne({ name: b.name });
        if (exists) return res.status(409).send({ message: "Branch name already exists.." });

        const branch = await BranchModel.create(b);
        res.status(201).send({ branch, message: "Branch added" });
    }
    catch (error) {
        serverError(res, error);
    }
});

app.put("/branches/:id", protect, adminOnly, async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) return bad(res, "invalid branch id");

        const b = readBranch(req.body);
        const error = validateBranch(b);
        if (error) return bad(res, error);

        const same = await BranchModel.findOne({ name: b.name, _id: { $ne: req.params.id } });
        if (same) return res.status(409).send({ message: "Branch name already exists.." });

        const branch = await BranchModel.findByIdAndUpdate(req.params.id, b, { new: true, runValidators: true });
        if (!branch) return res.status(404).send({ message: "Branch not found" });

        res.send({ branch, message: "Branch updated" });
    }
    catch (error) {
        serverError(res, error);
    }
});

app.delete("/branches/:id", protect, adminOnly, async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) return bad(res, "invalid branch id");

        const hasVehicles = await VehicleModel.exists({ branchId: req.params.id });
        if (hasVehicles) {
            return res.status(409).send({ message: "Move or delete its vehicles first" });
        }
        const hasRentals = await RentalModel.exists({
            $or: [{ pickupBranchId: req.params.id }, { dropoffBranchId: req.params.id }],
        });
        if (hasRentals) {
            return res.status(409).send({ message: "This branch has rentals, set it inactive instead" });
        }

        const branch = await BranchModel.findByIdAndDelete(req.params.id);
        if (!branch) return res.status(404).send({ message: "Branch not found" });

        res.send({ branch, message: "Branch deleted" });
    }
    catch (error) {
        serverError(res, error);
    }
});

// ---------------------- VEHICLES ----------------------
const readVehicle = (body) => {
    const v = {
        name: String(body.name || "").trim(),
        type: String(body.type || "").trim().toLowerCase(),
        dailyRate: toNum(body.dailyRate),
        isAvailable: body.isAvailable === undefined ? true : body.isAvailable === true,
        branchId: body.branchId,
        imageUrl: String(body.imageUrl || "").trim(),
        description: String(body.description || "").trim(),
    };
    // optional fields: only set when sent, so an edit never wipes them
    if (body.addedDate) v.addedDate = body.addedDate;
    if (body.category) v.category = String(body.category).trim();
    if (body.seats !== undefined && body.seats !== "") v.seats = toNum(body.seats);
    if (body.transmission) v.transmission = String(body.transmission).trim();
    return v;
};

const validateVehicle = (v) => {
    if (v.name.length < 2 || v.name.length > 60) return "vehicle name must be 2 to 60 chars";
    if (!["car", "bike"].includes(v.type)) return "type must be car or bike";
    if (isNaN(v.dailyRate) || v.dailyRate <= 0) return "daily rate must be greater than 0";
    if (!mongoose.isValidObjectId(v.branchId)) return "branch is required..";
    if (v.seats !== undefined && (isNaN(v.seats) || v.seats < 1)) return "seats must be at least 1";
    return null;
};

// vehicle list with filters: ?type= &branch= &available=true &search=
app.get("/vehicles", async (req, res) => {
    try {
        const filter = {};
        if (req.query.type) filter.type = String(req.query.type);
        if (req.query.branch && mongoose.isValidObjectId(req.query.branch)) {
            filter.branchId = String(req.query.branch);
        }
        if (req.query.available === "true") filter.isAvailable = true;
        if (req.query.search) {
            filter.name = { $regex: escapeRegex(String(req.query.search)), $options: "i" };
        }

        // populate replaces branchId by the branch document
        const vehicles = await VehicleModel.find(filter)
            .populate("branchId", "name address latitude longitude isActive")
            .sort({ name: 1 });

        res.send({ vehicles });
    }
    catch (error) {
        serverError(res, error);
    }
});

app.get("/vehicles/:id", async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) return bad(res, "invalid vehicle id");

        const vehicle = await VehicleModel.findById(req.params.id)
            .populate("branchId", "name address latitude longitude isActive");
        if (!vehicle) return res.status(404).send({ message: "Vehicle not found" });

        res.send({ vehicle });
    }
    catch (error) {
        serverError(res, error);
    }
});

app.post("/vehicles", protect, adminOnly, async (req, res) => {
    try {
        const v = readVehicle(req.body);
        const error = validateVehicle(v);
        if (error) return bad(res, error);

        const branch = await BranchModel.findById(v.branchId);
        if (!branch || !branch.isActive) return bad(res, "branch not found or not active");

        const vehicle = await VehicleModel.create(v);
        res.status(201).send({ vehicle, message: "Vehicle added" });
    }
    catch (error) {
        serverError(res, error);
    }
});

app.put("/vehicles/:id", protect, adminOnly, async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) return bad(res, "invalid vehicle id");

        const v = readVehicle(req.body);
        const error = validateVehicle(v);
        if (error) return bad(res, error);

        const branch = await BranchModel.findById(v.branchId);
        if (!branch) return bad(res, "branch not found");

        // a vehicle that is rented now can't be put under maintenance
        if (v.isAvailable === false) {
            const busy = await RentalModel.exists({
                vehicleId: req.params.id, isReturned: false, isCancelled: false,
            });
            if (busy) return res.status(409).send({ message: "Vehicle has an active rental" });
        }

        const vehicle = await VehicleModel.findByIdAndUpdate(req.params.id, v, { new: true, runValidators: true });
        if (!vehicle) return res.status(404).send({ message: "Vehicle not found" });

        res.send({ vehicle, message: "Vehicle updated" });
    }
    catch (error) {
        serverError(res, error);
    }
});

app.delete("/vehicles/:id", protect, adminOnly, async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) return bad(res, "invalid vehicle id");

        const hasRentals = await RentalModel.exists({ vehicleId: req.params.id });
        if (hasRentals) {
            return res.status(409).send({ message: "This vehicle has rentals, set it unavailable instead" });
        }

        const vehicle = await VehicleModel.findByIdAndDelete(req.params.id);
        if (!vehicle) return res.status(404).send({ message: "Vehicle not found" });

        res.send({ vehicle, message: "Vehicle deleted" });
    }
    catch (error) {
        serverError(res, error);
    }
});

// ---------------------- RENTALS ----------------------
// create a booking (customer). The server calculates days and cost.
app.post("/rentals", protect, async (req, res) => {
    try {
        const { vehicleId, pickupBranchId, dropoffBranchId, paymentMethod } = req.body;
        const hasInsurance = req.body.hasInsurance === true;
        const start = new Date(req.body.startDate);
        const end = new Date(req.body.endDate);

        if (isNaN(start) || isNaN(end)) return bad(res, "start and end dates are required..");
        if (end <= start) return bad(res, "end date must be after start date");

        const today = new Date();
        today.setUTCHours(0, 0, 0, 0);
        if (start < today) return bad(res, "start date can't be in the past");

        if (!["cash", "card"].includes(paymentMethod)) return bad(res, "choose cash or card");
        if (!mongoose.isValidObjectId(vehicleId) ||
            !mongoose.isValidObjectId(pickupBranchId) ||
            !mongoose.isValidObjectId(dropoffBranchId)) {
            return bad(res, "vehicle and branches are required..");
        }

        const vehicle = await VehicleModel.findById(vehicleId);
        const pickup = await BranchModel.findById(pickupBranchId);
        const dropoff = await BranchModel.findById(dropoffBranchId);
        if (!vehicle || !pickup || !dropoff) {
            return res.status(404).send({ message: "Vehicle or branch not found" });
        }
        if (!vehicle.isAvailable) return bad(res, "Vehicle is not available for booking");
        if (!pickup.isActive || !dropoff.isActive) return bad(res, "Branch is not active");

        // overlap check: two ranges overlap when each starts before the other ends
        const clash = await RentalModel.findOne({
            vehicleId: vehicleId,
            isReturned: false,
            isCancelled: false,
            startDate: { $lt: end },
            endDate: { $gt: start },
        });
        if (clash) {
            return res.status(409).send({ message: "Vehicle is already booked for these dates" });
        }

        // the server calculates, anything the client sends for cost is ignored
        const totalDays = calcDays(start, end);
        const totalCost = calcTotal(totalDays, vehicle.dailyRate, hasInsurance);

        const rental = new RentalModel({
            userId: req.user._id,
            vehicleId, pickupBranchId, dropoffBranchId,
            customerName: req.user.uname,
            startDate: start, endDate: end,
            totalDays, paymentMethod, hasInsurance, totalCost,
        });
        await rental.save();

        const saved = await RentalModel.findById(rental._id).populate(POPULATE_RENTAL);
        res.status(201).send({ rental: saved, message: "Booking confirmed" });
    }
    catch (error) {
        serverError(res, error);
    }
});

// my bookings (must be declared BEFORE /rentals/:id)
app.get("/rentals/mine", protect, async (req, res) => {
    try {
        const rentals = await RentalModel.find({ userId: req.user._id })
            .populate(POPULATE_RENTAL)
            .sort({ createdAt: -1 });
        res.send({ rentals });
    }
    catch (error) {
        serverError(res, error);
    }
});

// all bookings (admin)
app.get("/rentals", protect, adminOnly, async (req, res) => {
    try {
        const rentals = await RentalModel.find()
            .populate(POPULATE_RENTAL)
            .populate("userId", "uname email")
            .sort({ createdAt: -1 });
        res.send({ rentals });
    }
    catch (error) {
        serverError(res, error);
    }
});

// one booking (its owner or an admin)
app.get("/rentals/:id", protect, async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) return bad(res, "invalid rental id");

        const rental = await RentalModel.findById(req.params.id).populate(POPULATE_RENTAL);
        if (!rental) return res.status(404).send({ message: "Rental not found" });

        const isOwner = String(rental.userId) === String(req.user._id);
        if (!isOwner && req.user.role !== "admin") {
            return res.status(403).send({ message: "Not allowed" });
        }
        res.send({ rental });
    }
    catch (error) {
        serverError(res, error);
    }
});

// cancel (the owner, only before the start date)
app.patch("/rentals/:id/cancel", protect, async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) return bad(res, "invalid rental id");

        const rental = await RentalModel.findById(req.params.id);
        if (!rental) return res.status(404).send({ message: "Rental not found" });
        if (String(rental.userId) !== String(req.user._id)) {
            return res.status(403).send({ message: "Not allowed" });
        }
        if (rental.isReturned || rental.isCancelled) return bad(res, "Rental is already closed");
        if (rental.startDate <= new Date()) return bad(res, "Rental already started, it can't be cancelled");

        rental.isCancelled = true;
        await rental.save();
        res.send({ rental, message: "Booking cancelled" });
    }
    catch (error) {
        serverError(res, error);
    }
});

// mark as returned (admin). The server calculates the late fee.
app.patch("/rentals/:id/return", protect, adminOnly, async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) return bad(res, "invalid rental id");

        const rental = await RentalModel.findById(req.params.id).populate("vehicleId");
        if (!rental) return res.status(404).send({ message: "Rental not found" });
        if (rental.isReturned || rental.isCancelled) return bad(res, "Rental is already closed");

        const returnedDate = req.body.returnedDate ? new Date(req.body.returnedDate) : new Date();
        if (isNaN(returnedDate)) return bad(res, "invalid returned date");
        if (returnedDate < rental.startDate) return bad(res, "returned date can't be before the start date");

        const { lateDays, lateFee } = calcLate(rental.endDate, returnedDate, rental.vehicleId.dailyRate);

        rental.isReturned = true;
        rental.returnedDate = returnedDate;
        rental.lateDays = lateDays;
        rental.lateFee = lateFee;
        await rental.save();

        res.send({ rental, message: "Rental returned" });
    }
    catch (error) {
        serverError(res, error);
    }
});

// ---------------------- ADMIN DASHBOARD ----------------------
app.get("/stats", protect, adminOnly, async (req, res) => {
    try {
        const now = new Date();

        const totalVehicles = await VehicleModel.countDocuments();
        const maintenance = await VehicleModel.countDocuments({ isAvailable: false });

        // vehicles that are rented right now
        const bookedIds = await RentalModel.distinct("vehicleId", {
            isReturned: false, isCancelled: false,
            startDate: { $lte: now }, endDate: { $gte: now },
        });
        const booked = await VehicleModel.countDocuments({ _id: { $in: bookedIds }, isAvailable: true });
        const available = totalVehicles - maintenance - booked;

        const bookings = await RentalModel.countDocuments({ isCancelled: false });
        const customers = await UserModel.countDocuments({ role: "customer" });

        const revenueAgg = await RentalModel.aggregate([
            { $match: { isCancelled: false } },
            { $group: { _id: null, total: { $sum: { $add: ["$totalCost", "$lateFee"] } } } },
        ]);
        const revenue = revenueAgg[0]?.total || 0;

        const recent = await RentalModel.find()
            .sort({ createdAt: -1 })
            .limit(5)
            .populate("vehicleId", "name")
            .populate("userId", "uname");

        res.send({
            totalVehicles, bookings, revenue, customers,
            availability: { available, booked, maintenance },
            recent,
        });
    }
    catch (error) {
        serverError(res, error);
    }
});
/***
 * 
 * // Connect to the database first, then start listening
mongoose.connect(conStr)
    .then(() => {
        console.log("Database connected..");
        app.listen(PORT, () => {
            console.log("Server connected at port no " + PORT);
        });
    })
    .catch(err => console.log(err));
//const conStr="mongodb+srv://admin:admin123@postitapp-cluster.xezkj0z.mongodb.net/PostITApp-Sem1-2627?appName=PostITApp-Cluster";

 */
// Connect to the database first, then start listening
mongoose.connect(conStr)
    .then(() => {
        console.log("Database connected..");
        app.listen(PORT, () => {
            console.log("Server connected at port no " + PORT);
        });
    })
    .catch(err => console.log(err));