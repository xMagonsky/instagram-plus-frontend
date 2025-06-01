import { useState } from "react";
import { useNavigate } from "react-router";

export function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ username?: string; password?: string }>({});
  const [formMessage, setFormMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const navigate = useNavigate();

  const validate = () => {
    const newErrors: { username?: string; password?: string } = {};

    if (!username) {
      newErrors.username = "Nazwa użytkownika jest wymagana";
    }

    if (!password) {
      newErrors.password = "Hasło jest wymagane";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormMessage("");
    
    if (!validate()) return;
    
    setIsLoading(true);

    try {
      const response = await fetch("http://localhost:5069/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: username,
          password: password,
        }),
        credentials: "include", // Ważne dla ciasteczek
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Błąd logowania");
      }
      const data = await response.json();

      setFormMessage("✅ Zalogowano pomyślnie!");

      // Store user data including admin status
      localStorage.setItem("username", username);
      localStorage.setItem("user_id", data.user_id.toString());
      localStorage.setItem("is_admin", data.is_admin.toString()); // DODAJ TO
      localStorage.setItem("is_premium", data.is_premium.toString()); // DODAJ TO

      // Przekierowanie po udanym logowaniu
      setTimeout(() => navigate("/"), 100);
    } catch (err) {
      setFormMessage(`🔴 ${err instanceof Error ? err.message : "Wystąpił błąd podczas logowania"}`);
    } finally {
      setIsLoading(false);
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
            type="text"
            placeholder="Nazwa użytkownika"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full px-4 py-2 border rounded"
            disabled={isLoading}
          />
          {errors.username && (
            <p className="text-red-600 text-sm mt-1 animate-fade-in flex items-center gap-1">
              <svg className="w-4 h-4 fill-red-600" viewBox="0 0 20 20">
                <path d="M10 0C4.5 0 0 4.5 0 10s4.5 10 10 10 10-4.5 10-10S15.5 0 10 0zm1 15H9v-2h2v2zm0-4H9V5h2v6z" />
              </svg>
              {errors.username}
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
            disabled={isLoading}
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
          className={`w-full ${
            isLoading ? "bg-blue-300" : "bg-blue-500 hover:bg-blue-600"
          } text-white py-2 rounded transition-colors`}
          disabled={isLoading}
        >
          {isLoading ? "Logowanie..." : "Zaloguj się"}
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
          <a 
            href="/register" 
            className="text-blue-500 hover:underline"
            onClick={(e) => {
              e.preventDefault();
              navigate("/register");
            }}
          >
            Zarejestruj się
          </a>
        </div>
      </form>
    </div>
  );
}