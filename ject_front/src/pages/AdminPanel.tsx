import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";

const API_URL = import.meta.env.VITE_API_URL;

export default function AdminPanel() {
  const [key, setKey] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      const res = await fetch(`${API_URL}/admin/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ key }),
      });

      const data = await res.json();

      if (data.success) {
        login(); 
        localStorage.setItem("admin_auth_key", key); 
        navigate("/admin/editor");
      } else {
        setError(data.error || "Неверный ключ");
      }
    } catch (err) {
      console.error(err);
      setError("Ошибка подключения к серверу");
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-black text-white">
      <h1 className="text-2xl mb-4">Вход в панель администратора</h1>
      <form onSubmit={handleSubmit} className="flex flex-col items-center gap-2">
        <input
          type="password"
          placeholder="Введите ключ"
          value={key}
          onChange={(e) => setKey(e.target.value)}
          className="p-2 bg-gray-800 text-white rounded"
        />
        <button type="submit" className="bg-purple-700 px-4 py-2 rounded">
          Войти
        </button>
      </form>
      {error && <p className="mt-2 text-red-500">{error}</p>}
    </div>
  );
}
