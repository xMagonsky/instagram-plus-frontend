import { useState } from "react";
import { useNavigate } from "react-router";
import { LogOut } from "lucide-react";

interface LogoutButtonProps {
  variant?: "icon" | "button" | "menu";
}

export function LogoutButton({ variant = "icon" }: LogoutButtonProps) {
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      setIsLoading(true);
      
      const response = await fetch("http://localhost:5069/auth/logout", {
        method: "POST",
        credentials: "include", // Ważne dla ciasteczek
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Błąd wylogowania");
      }

      // Usuwamy dane użytkownika z localStorage
      localStorage.removeItem("username");
      localStorage.removeItem("user_id");
      
      // Przekierowanie na stronę logowania
      navigate("/login");
    } catch (err) {
      console.error("Błąd podczas wylogowywania:", err);
      alert(err instanceof Error ? err.message : "Wystąpił błąd podczas wylogowania");
    } finally {
      setIsLoading(false);
    }
  };

  if (variant === "icon") {
    return (
      <button
        onClick={handleLogout}
        disabled={isLoading}
        className="text-gray-600 hover:text-red-500 transition-colors"
        title="Wyloguj się"
      >
        <LogOut className="h-6 w-6" />
      </button>
    );
  }

  if (variant === "menu") {
    return (
      <button
        onClick={handleLogout}
        disabled={isLoading}
        className="flex items-center gap-2 text-gray-600 hover:text-red-500 px-3 py-2 w-full text-left"
      >
        <LogOut className="h-4 w-4" />
        <span>{isLoading ? "Wylogowywanie..." : "Wyloguj się"}</span>
      </button>
    );
  }

  return (
    <button
      onClick={handleLogout}
      disabled={isLoading}
      className="flex items-center justify-center gap-2 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded transition-colors disabled:bg-red-300"
    >
      <LogOut className="h-4 w-4" />
      <span>{isLoading ? "Wylogowywanie..." : "Wyloguj się"}</span>
    </button>
  );
}