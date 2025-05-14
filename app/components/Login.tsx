import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router";

export function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>(
    {}
  );
  const [formMessage, setFormMessage] = useState("");

  let navigate = useNavigate();

  const validate = () => {
    const newErrors: typeof errors = {};

    // if (!email) {
    //   newErrors.email = "Email jest wymagany";
    // } else if (!/\S+@\S+\.\S+/.test(email)) {
    //   newErrors.email = "Nieprawidłowy email";
    // }

    // if (!password) {
    //   newErrors.password = "Hasło jest wymagane";
    // } else if (password.length < 8) {
    //   newErrors.password = "Hasło musi mieć co najmniej 8 znaków";
    // }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormMessage("");

    if (!validate()) return;

    try {
      const response = await fetch("http://localhost:5069/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: email,
          password: password,
        }),
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Nieprawidłowe dane logowania");
      }

      const data = await response.json();
      setFormMessage("✅ Zalogowano pomyślnie!");
      navigate("/");
    } catch (err) {
      setFormMessage("🔴 Wystąpił błąd podczas logowania");
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 px-4">
      <h1 className="text-3xl font-bold mb-6">Instagram+</h1>
      <form
        onSubmit={handleSubmit}
        noValidate
        className="bg-white p-6 rounded shadow-md w-full max-w-sm space-y-4"
      >
        <div>
          <input
            type="email"
            placeholder="E-mail"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-2 border rounded"
          />
          {errors.email && (
            <p className="text-red-600 text-sm mt-1 animate-fade-in flex items-center gap-1">
              <svg className="w-4 h-4 fill-red-600" viewBox="0 0 20 20">
                <path d="M10 0C4.5 0 0 4.5 0 10s4.5 10 10 10 10-4.5 10-10S15.5 0 10 0zm1 15H9v-2h2v2zm0-4H9V5h2v6z" />
              </svg>
              {errors.email}
            </p>
          )}
        </div>

        <div>
          <input
            type="password"
            placeholder="Hasło"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-2 border rounded"
          />
          {errors.password && (
            <p className="text-red-600 text-sm mt-1 animate-fade-in flex items-center gap-1">
              <svg className="w-4 h-4 fill-red-600" viewBox="0 0 20 20">
                <path d="M10 0C4.5 0 0 4.5 0 10s4.5 10 10 10 10-4.5 10-10S15.5 0 10 0zm1 15H9v-2h2v2zm0-4H9V5h2v6z" />
              </svg>
              {errors.password}
            </p>
          )}
        </div>

        <button
          type="submit"
          className="w-full bg-blue-500 text-white py-2 rounded hover:bg-blue-600"
        >
          Zaloguj się
        </button>

        {formMessage && (
          <p className="text-center text-sm mt-2">{formMessage}</p>
        )}

        <div className="text-sm text-center mt-4">
          <a href="#" className="text-blue-500 hover:underline">
            Zapomniałeś hasła?
          </a>
        </div>
        <div className="text-sm text-center">
          Nie masz konta?{" "}
          <a href="#" className="text-blue-500 hover:underline">
            Zarejestruj się
          </a>
        </div>
      </form>
    </div>
  );
}
