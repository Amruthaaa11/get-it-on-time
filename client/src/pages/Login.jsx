import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

// Address of your server
const API = "http://localhost:5000/auth";

const RULES=[
    {label:"8 to 16 character",test:(p)=>p.length>=8 &&p.length <=16},
    {label:"A captial letter",test:(p)=>/[A-Z]/.test(p)},
    {label:"A small letter",test:(p)=>/[a-z]/.test(p)},
    {label:"A number",test:(p)=>/\d/.test(p)},
    {label:"A special symbol(like @ # !)", test:(p)=>/[^A-Za-z0-9\s]/.test(p)},
    {label:"No space",test:(p)=>p!==""&&!/\s/.test(p)},
];

export default function Login() {
  const [isSignup, setIsSignup] = useState(false);
  const [role, setRole] = useState("student");
  const [message, setMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false); // eye button
  const[password,setPassword]=useState("");
  const navigate = useNavigate();
  const box = "mt-3 w-full border-2 border-ink bg-white p-2";

  async function handleSubmit(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    // Both passwords must match during signup
    if (isSignup && !RULES.every((rule)=>rule.test(data.password))){
      return setMessage("Passwords doesn't meet all the rules");
    }
    delete data.confirm; // the server doesn't need it
    try {
      const res = await fetch(`${API}/${isSignup ? "signup" : "login"}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, role }),
      });
      const result = await res.json();
      if (!res.ok) return setMessage(result.error);
      if (isSignup) {
        setIsSignup(false);
        return setMessage("Account created. Log in now.");
      }
      localStorage.setItem("user", JSON.stringify(result));
      navigate("/" + result.role);
    } catch {
      setMessage("Can't reach the server. Is it running?");
    }
  }

  return (
    <main className="mx-auto max-w-md px-6 py-8">
      <Link to="/" className="underline">Back to home</Link>
      <h1 className="mt-3 text-3xl font-extrabold">{isSignup ? "Sign up" : "Log in"}</h1>

      <form onSubmit={handleSubmit}>
        {isSignup && (
          <>
            <select value={role} onChange={(e) => setRole(e.target.value)} className={box}>
              <option value="student">Student</option>
              <option value="shop">Shop owner</option>
            </select>
            <input name="name" placeholder="Your name" required className={box} />
            {/* Digits only, exactly 10 */}
            <input name="phone" type="tel" inputMode="numeric" placeholder="10-digit phone number"
              pattern="[0-9]{10}" maxLength="10" title="Enter exactly 10 digits" required className={box}
              onInput={(e) => (e.target.value = e.target.value.replace(/\D/g, ""))} />
            {role === "student" ? (
              <input name="college" placeholder="College" required className={box} />
            ) : (
              <>
                <input name="shopName" placeholder="Shop name" required className={box} />
                <input name="address" placeholder="Shop address" required className={box} />
              </>
            )}
          </>
        )}

        <input name="email" type="email" placeholder="Email" required className={box} />

        {/* Password with eye button */}
        <div className="relative">
          <input name="password" type={showPassword ? "text" : "password"} placeholder="Password"
            value={password} onChange={(e)=>setPassword(e.target.value)} required className={box + " pr-12"} />
          <button type="button" onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-3 top-5">
            {showPassword ? "🙈" : "👁️"}
          </button>
        </div>
        {/* Live checklist:each rule gets a tick when met*/}
        {isSignup &&(
            <ul className="mt-2 text-sm">
                {RULES.map((rule)=>{
                    <li key={rule.label} className={rule.test(password) ? "text-green-700":"text-red-700"}>
                        {rule.test(password)? "✓" : "✗"} {rule.label}
                    </li>
                })}
            </ul>
        )}

        {/* Confirm password, only for signup */}
        {isSignup && (
          <input name="confirm" type={showPassword ? "text" : "password"}
            placeholder="Confirm password" required className={box} />
        )}

        <button className="mt-4 w-full border-2 border-ink bg-marker p-3 font-semibold">
          {isSignup ? "Create account" : "Log in"}
        </button>
      </form>

      <p className="mt-3">{message}</p>
      <button className="mt-2 underline"
        onClick={() => { setIsSignup(!isSignup); setMessage(""); setShowPassword(false); }}>
        {isSignup ? "I already have an account" : "Create a new account"}
      </button>
    </main>
  );
}