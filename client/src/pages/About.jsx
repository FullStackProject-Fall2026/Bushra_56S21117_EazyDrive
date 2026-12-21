// EDIT THIS PART ONLY: names, roles and what each person built
const developers = [
    {
        name: "Bushra Abdullah Salim Aldarmaki",
        studentId: "56S21117",
        role: "Front-end developer",
        work: [
            "Customer pages: home, vehicles, rent, bookings, profile",
            "Admin pages: dashboard, vehicles, branches, bookings",
            "Redux Toolkit slices and the route guards",
        ],
    },
    {
        name: "AL-YAMAMA SULAIMAN SAID AL SHEIBANI",
        studentId: "26S22148",
        role: "[back-end developer]",
        work: [
            "Login and registration pages",
            "[server, database , Docker work]",
        ],
    },
];

const technologies = [
    "MongoDB Atlas + Mongoose",
    "Express 5 + Node.js",
    "React 19 + Vite",
    "Redux Toolkit",
    "Formik + Yup",
    "Bootstrap + reactstrap",
    "JWT + bcrypt",
    "Vitest + React Testing Library",
];

const references = [
    "Course examples from the instructor (PostIT app): structure, slices, validation style",
    "Haversine formula for the distance between two coordinates",
    "[Add any website, video or library documentation you really used]",
];

const aiUse = [
    "Claude (Anthropic) helped to plan the project and to write and explain code.",
    "All code was read, run and tested by the team, and we can explain it.",
    "[Add what you changed or wrote yourself]",
];

const About = () => {
    return (
        <div>
            <h3 className="de-title">About the Developers</h3>
            <p className="de-muted">
                DriveEasy is a car and bike rental system built for the CSSE4103 course project.
            </p>

            <div className="de-dev-grid">
                {developers.map((dev) => (
                    <div className="de-card" key={dev.name}>
                        <div className="de-dev-avatar">{dev.name.charAt(0)}</div>
                        <h5 className="mb-0">{dev.name}</h5>
                        <div className="de-muted small mb-2">{dev.studentId} . {dev.role}</div>
                        <ul className="de-dev-list">
                            {dev.work.map((item) => <li key={item}>{item}</li>)}
                        </ul>
                    </div>
                ))}
            </div>

            <div className="row g-4">
                <div className="col-lg-4">
                    <div className="de-card h-100">
                        <h5>Technologies</h5>
                        <ul className="de-dev-list">
                            {technologies.map((t) => <li key={t}>{t}</li>)}
                        </ul>
                    </div>
                </div>
                <div className="col-lg-4">
                    <div className="de-card h-100">
                        <h5>External references</h5>
                        <ul className="de-dev-list">
                            {references.map((r) => <li key={r}>{r}</li>)}
                        </ul>
                    </div>
                </div>
                <div className="col-lg-4">
                    <div className="de-card h-100">
                        <h5>AI tools used</h5>
                        <ul className="de-dev-list">
                            {aiUse.map((a) => <li key={a}>{a}</li>)}
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default About;