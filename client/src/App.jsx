import { Routes, Route, Navigate } from "react-router-dom";
import Home from "./pages/Home.jsx";
import Login from "./pages/Login.jsx";
import StudentOrder from "./pages/StudentOrder.jsx";
import ShopBoard from "./pages/ShopBoard.jsx";

// Shows a page only to the right role, with a logout button
function Protected({ role, children }) {
  const user = JSON.parse(localStorage.getItem("user"));
  if (user?.role !== role) return <Navigate to="/login" />;

  function logout() {
    localStorage.removeItem("user");
    window.location.href = "/";
  }

  return (
    <>
      <button onClick={logout} className="m-4 underline">Log out {user.name}</button>
      {children}
    </>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/student" element={<Protected role="student"><StudentOrder /></Protected>} />
      <Route path="/shop" element={<Protected role="shop"><ShopBoard /></Protected>} />
      <Route path="/admin" element={<Protected role="admin"><h1 className="p-6 text-3xl">Admin, coming soon</h1></Protected>} />
    </Routes>
  );
}