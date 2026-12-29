// Landing page
import { Link } from "react-router-dom";

// One button for each role
const roles = [
  { to: "/student", label: "Order a printout" },
  { to: "/shop", label: "Manage my shop" },
  { to: "/admin", label: "Admin" },
];

export default function Home() {
  return (
    <main className="mx-auto max-w-md px-6 py-12">
      <h1 className="text-5xl font-extrabold leading-tight">Get it on Time</h1>
      <p className="mt-3 text-lg">Order in class. Collect in your break.</p>

      {/* Sample ticket */}
      <div className="mt-8 border-2 border-dashed border-ink bg-white p-5">
        <p className="text-sm">Sample ticket SRI-2612-014</p>
        <p className="mt-2 inline-block bg-marker px-2 text-2xl font-extrabold">
          Ready for pickup
        </p>
      </div>

      {/* Role buttons */}
      <nav className="mt-8 flex flex-col gap-3">
        {roles.map((role) => (
          <Link key={role.to} to={role.to}
            className="border-2 border-ink px-4 py-3 font-semibold hover:bg-marker">
            {role.label}
          </Link>
        ))}
      </nav>
    </main>
  );
}