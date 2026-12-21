import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import UserModel from '../models/Users.js';
import BranchModel from '../models/Branches.js';
import VehicleModel from '../models/Vehicles.js';
import RentalModel from '../models/Rentals.js';
import { calcDays, calcTotal, calcLate } from './rentalCalc.js';

// a date n days from today (negative = in the past)
const day = (n) => {
    const d = new Date();
    d.setUTCHours(0, 0, 0, 0);
    d.setUTCDate(d.getUTCDate() + n);
    return d;
};

// creates the user only if the email is not used yet
const addUser = async (uname, email, phone, password, role) => {
    let user = await UserModel.findOne({ email });
    if (!user) {
        user = await UserModel.create({
            uname, email, phone, role,
            password: await bcrypt.hash(password, 10),
        });
    }
    return user;
};

// builds one rental document with the same formulas the API uses
const buildRental = (user, vehicle, branchId, startOffset, endOffset, hasInsurance, paymentMethod, extra = {}) => {
    const startDate = day(startOffset);
    const endDate = day(endOffset);
    const totalDays = calcDays(startDate, endDate);
    return {
        userId: user._id,
        vehicleId: vehicle._id,
        pickupBranchId: branchId,
        dropoffBranchId: branchId,
        customerName: user.uname,
        startDate, endDate, totalDays,
        paymentMethod, hasInsurance,
        totalCost: calcTotal(totalDays, vehicle.dailyRate, hasInsurance),
        ...extra,
    };
};

const seed = async () => {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Database connected..");

    await RentalModel.deleteMany({});
    await VehicleModel.deleteMany({});
    await BranchModel.deleteMany({});

    // users (admin login: admin@driveeasy.com / Admin@123, customers: Pass@123)
    await addUser("Admin", "admin@driveeasy.com", "99999999", "Admin@123", "admin");
    const ahmed = await addUser("Ahmed", "ahmed@gmail.com", "91111114", "Pass@123", "customer");
    const salim = await addUser("Salim Ahmed", "salim@gmail.com", "92222222", "Pass@123", "customer");
    const noor = await addUser("Noor Ali", "noor@gmail.com", "93333333", "Pass@123", "customer");
    const omar = await addUser("Omar Said", "omar@gmail.com", "94444444", "Pass@123", "customer");
    const fatima = await addUser("Fatima Al-Riyami", "fatima@gmail.com", "95555555", "Pass@123", "customer");

    const [airport, ruwi, seeb, qurum, sohar] = await BranchModel.insertMany([
        { name: "Muscat Airport Branch", address: "Muscat International Airport", latitude: 23.5933, longitude: 58.2844, openedDate: new Date("2023-01-15") },
        { name: "Ruwi Branch", address: "Ruwi High Street, Muscat", latitude: 23.5880, longitude: 58.5410, openedDate: new Date("2023-06-01") },
        { name: "Seeb Branch", address: "Al Khoudh, Seeb", latitude: 23.6150, longitude: 58.1900, openedDate: new Date("2024-03-12") },
        { name: "Qurum Branch", address: "Qurum, Muscat", latitude: 23.6190, longitude: 58.4730, openedDate: new Date("2024-08-20") },
        { name: "Sohar Branch", address: "Sohar City Center", latitude: 24.3470, longitude: 56.7090, openedDate: new Date("2025-02-10") },
    ]);

    // put your car photos in client/public/cars/ with these file names
    const [rover, bmw, hilux, xtrail, altima, corolla, honda, yamaha] = await VehicleModel.insertMany([
        { name: "Range Rover Vogue", type: "car", dailyRate: 40, branchId: airport._id, category: "Luxury", seats: 5, imageUrl: "/cars/range-rover.jpg", description: "The 2019 Range Rover Vogue is a luxurious and powerful SUV, perfect for city driving and long journeys." },
        { name: "BMW 3 Series", type: "car", dailyRate: 35, branchId: qurum._id, category: "Luxury", seats: 5, imageUrl: "/cars/bmw-3.jpg", description: "A sporty sedan with a comfortable interior and strong performance." },
        { name: "Toyota Hilux", type: "car", dailyRate: 20, branchId: ruwi._id, category: "Pickup", seats: 5, imageUrl: "/cars/hilux.jpg", description: "A tough pickup for off-road trips and heavy loads." },
        { name: "Nissan X-Trail", type: "car", dailyRate: 18, branchId: airport._id, category: "SUV", seats: 5, imageUrl: "/cars/x-trail.jpg", description: "A versatile and family-oriented compact crossover SUV." },
        { name: "Nissan Altima", type: "car", dailyRate: 10, branchId: sohar._id, category: "Economy", seats: 5, imageUrl: "/cars/altima.jpg", description: "A comfortable and fuel-efficient sedan for daily use." },
        { name: "Toyota Corolla", type: "car", dailyRate: 8, branchId: seeb._id, category: "Economy", seats: 4, imageUrl: "/cars/corolla.jpg", description: "A reliable economy car, ideal for the city." },
        { name: "Honda CB500", type: "bike", dailyRate: 8, branchId: seeb._id, category: "Sport", seats: 2, transmission: "Manual", imageUrl: "/cars/honda-cb500.jpg", description: "A light and agile motorbike for quick trips." },
        { name: "Yamaha MT-07", type: "bike", dailyRate: 12, branchId: qurum._id, category: "Sport", seats: 2, transmission: "Manual", imageUrl: "/cars/yamaha-mt07.jpg", description: "A powerful naked bike with sharp handling." },
    ]);

    // one late return (1 day late) for Noor
    const late = calcLate(day(-8), day(-7), xtrail.dailyRate);

    await RentalModel.insertMany([
        // returned on time
        buildRental(salim, corolla, seeb._id, -20, -17, false, "cash",
            { isReturned: true, returnedDate: day(-17) }),
        // returned one day late
        buildRental(noor, xtrail, airport._id, -14, -8, true, "card",
            { isReturned: true, returnedDate: day(-7), lateDays: late.lateDays, lateFee: late.lateFee }),
        // active now
        buildRental(omar, hilux, ruwi._id, -1, 2, true, "card"),
        // upcoming
        buildRental(ahmed, rover, airport._id, 5, 8, false, "cash"),
        // cancelled
        buildRental(fatima, altima, sohar._id, 3, 6, false, "cash", { isCancelled: true }),
    ]);

    console.log("Seed done: 5 branches, 8 vehicles, 5 rentals");
    await mongoose.disconnect();
};

seed().catch((err) => {
    console.log(err);
    process.exit(1);
});