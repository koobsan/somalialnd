import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";

export default function Register() {
  const [formData, setFormData] = useState({ name: "", email: "", password: "", grade: "" });
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post("/api/auth/register", formData);
      alert("Diiwaangelintu waa guulaysatay! Hadda soo gal.");
      navigate("/login"); // U dir bogga login-ka kadib diiwaangelinta
    } catch (error) {
      alert(error.response?.data?.error || "Cilad ayaa dhacday");
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 p-6 bg-white shadow rounded">
      <h2 className="text-2xl font-bold mb-4">Is Diiwaangeli (Arday)</h2>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <input type="text" placeholder="Magacaaga" className="p-2 border rounded" 
               onChange={(e) => setFormData({...formData, name: e.target.value})} required />
        <input type="email" placeholder="Email-kaaga" className="p-2 border rounded" 
               onChange={(e) => setFormData({...formData, email: e.target.value})} required />
        <input type="password" placeholder="Password" className="p-2 border rounded" 
               onChange={(e) => setFormData({...formData, password: e.target.value})} required />
        <input type="text" placeholder="Fasalka (Tusaale: Form 4)" className="p-2 border rounded" 
               onChange={(e) => setFormData({...formData, grade: e.target.value})} />
        <button type="submit" className="bg-blue-600 text-white p-2 rounded">Diiwaangeli</button>
      </form>
      <p className="mt-4 text-sm">Horey ma u lahayd akoon? <Link to="/login" className="text-blue-600">Halkan soo gal</Link></p>
    </div>
  );
}