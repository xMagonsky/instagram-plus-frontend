import { useState } from "react";
import { useNavigate } from "react-router";

export function Register() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [surname, setSurname] = useState("");
  const [gender, setGender] = useState("male");
  const [birthDate, setBirthDate] = useState("");
  const [description, setDescription] = useState("");
  
  const [errors, setErrors] = useState<{
    username?: string;
    password?: string;
    email?: string;
    name?: string;
    surname?: string;
    gender?: string;
    birthDate?: string;
  }>({});
  
  const [formMessage, setFormMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const navigate = useNavigate();

  const validate = () => {
    const newErrors: {
      username?: string;
      password?: string;
      email?: string;
      name?: string;
      surname?: string;
      gender?: string;
      birthDate?: string;
    } = {};

    if (!username) {
      newErrors.username = "Nazwa użytkownika jest wymagana";
    }

    if (!password || password.length < 6) {
      newErrors.password = "Hasło musi mieć co najmniej 6 znaków";
    }

    if (!email || !/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = "Podaj prawidłowy adres email";
    }

    if (!name) {
      newErrors.name = "Imię jest wymagane";
    }

    if (!surname) {
      newErrors.surname = "Nazwisko jest wymagane";
    }

    if (!gender) {
      newErrors.gender = "Płeć jest wymagana";
    }

    if (!birthDate) {
      newErrors.birthDate = "Data urodzenia jest wymagana";
    } else {
      // Sprawdzamy, czy użytkownik ma co najmniej 13 lat
      const today = new Date();
      const birthDateObj = new Date(birthDate);
      let age = today.getFullYear() - birthDateObj.getFullYear();
      const m = today.getMonth() - birthDateObj.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birthDateObj.getDate())) {
        age--;
      }
      if (age < 13) {
        newErrors.birthDate = "Musisz mieć co najmniej 13 lat";
      }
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
      const response = await fetch("http://localhost:5069/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username,
          password,
          email,
          name,
          surname,
          gender,
          description,
          birth_date: new Date(birthDate).toISOString(),
          profile_image: "" // Pusty URL obrazu profilowego na początku
        }),
        credentials: "include", // Ważne dla ciasteczek
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Błąd rejestracji");
      }
      const data = await response.json();

      setFormMessage("✅ Konto zostało utworzone pomyślnie!");
      localStorage.setItem("username", username);
      localStorage.setItem("user_id", data.user_id);
      // Przekierowanie po udanej rejestracji
      setTimeout(() => navigate("/"), 100);
    } catch (err) {
      setFormMessage(`🔴 ${err instanceof Error ? err.message : "Wystąpił błąd podczas rejestracji"}`);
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
        className="bg-white p-6 rounded shadow-md w-full max-w-md space-y-4"
      >
        <h2 className="text-xl font-semibold text-center mb-4">Utwórz konto</h2>
        
        {/* Username field */}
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

        {/* Email field */}
        <div>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-2 border rounded"
            disabled={isLoading}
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

        {/* Password field */}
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

        {/* Name and Surname fields */}
        <div className="flex gap-2">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Imię"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2 border rounded"
              disabled={isLoading}
            />
            {errors.name && (
              <p className="text-red-600 text-sm mt-1 animate-fade-in flex items-center gap-1">
                <svg className="w-4 h-4 fill-red-600" viewBox="0 0 20 20">
                  <path d="M10 0C4.5 0 0 4.5 0 10s4.5 10 10 10 10-4.5 10-10S15.5 0 10 0zm1 15H9v-2h2v2zm0-4H9V5h2v6z" />
                </svg>
                {errors.name}
              </p>
            )}
          </div>
          <div className="flex-1">
            <input
              type="text"
              placeholder="Nazwisko"
              value={surname}
              onChange={(e) => setSurname(e.target.value)}
              className="w-full px-4 py-2 border rounded"
              disabled={isLoading}
            />
            {errors.surname && (
              <p className="text-red-600 text-sm mt-1 animate-fade-in flex items-center gap-1">
                <svg className="w-4 h-4 fill-red-600" viewBox="0 0 20 20">
                  <path d="M10 0C4.5 0 0 4.5 0 10s4.5 10 10 10 10-4.5 10-10S15.5 0 10 0zm1 15H9v-2h2v2zm0-4H9V5h2v6z" />
                </svg>
                {errors.surname}
              </p>
            )}
          </div>
        </div>

        {/* Gender field */}
        <div>
          <select
            value={gender}
            onChange={(e) => setGender(e.target.value)}
            className="w-full px-4 py-2 border rounded"
            disabled={isLoading}
          >
            <option value="male">Mężczyzna</option>
            <option value="female">Kobieta</option>
            <option value="other">Inna</option>
          </select>
          {errors.gender && (
            <p className="text-red-600 text-sm mt-1 animate-fade-in flex items-center gap-1">
              <svg className="w-4 h-4 fill-red-600" viewBox="0 0 20 20">
                <path d="M10 0C4.5 0 0 4.5 0 10s4.5 10 10 10 10-4.5 10-10S15.5 0 10 0zm1 15H9v-2h2v2zm0-4H9V5h2v6z" />
              </svg>
              {errors.gender}
            </p>
          )}
        </div>

        {/* Birth date field */}
        <div>
          <label className="block text-gray-600 text-sm mb-1">Data urodzenia</label>
          <input
            type="date"
            value={birthDate}
            onChange={(e) => setBirthDate(e.target.value)}
            className="w-full px-4 py-2 border rounded"
            disabled={isLoading}
          />
          {errors.birthDate && (
            <p className="text-red-600 text-sm mt-1 animate-fade-in flex items-center gap-1">
              <svg className="w-4 h-4 fill-red-600" viewBox="0 0 20 20">
                <path d="M10 0C4.5 0 0 4.5 0 10s4.5 10 10 10 10-4.5 10-10S15.5 0 10 0zm1 15H9v-2h2v2zm0-4H9V5h2v6z" />
              </svg>
              {errors.birthDate}
            </p>
          )}
        </div>

        {/* Description field */}
        <div>
          <textarea
            placeholder="Krótki opis (opcjonalnie)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-4 py-2 border rounded resize-none"
            rows={3}
            disabled={isLoading}
          ></textarea>
        </div>

        <button
          type="submit"
          className={`w-full ${
            isLoading ? "bg-blue-300" : "bg-blue-500 hover:bg-blue-600"
          } text-white py-2 rounded transition-colors`}
          disabled={isLoading}
        >
          {isLoading ? "Rejestracja..." : "Zarejestruj się"}
        </button>

        {formMessage && (
          <p className="text-center text-sm mt-2">{formMessage}</p>
        )}

        <div className="text-sm text-center mt-2">
          Masz już konto?{" "}
          <a 
            href="/login" 
            className="text-blue-500 hover:underline"
            onClick={(e) => {
              e.preventDefault();
              navigate("/login");
            }}
          >
            Zaloguj się
          </a>
        </div>
      </form>
    </div>
  );
}