import { useState, useEffect } from "react";

interface AccountSettingsModalProps {
  userId: string;
  username: string;
  onClose: () => void;
}

interface Notification {
  message: string;
  type: "success" | "error";
  id: number;
}

export function AccountSettingsModal({
  userId,
  username,
  onClose,
}: AccountSettingsModalProps) {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordForEmail, setPasswordForEmail] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [notificationId, setNotificationId] = useState(0);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false); // Nowy stan dla modalu

  // Funkcja do dodawania powiadomienia
  const addNotification = (message: string, type: "success" | "error") => {
    const id = notificationId + 1;
    setNotifications((prev) => [...prev, { message, type, id }]);
    setNotificationId(id);

    setTimeout(() => {
      setNotifications((prev) => prev.filter((notif) => notif.id !== id));
    }, 5000);
  };

  // Funkcja do usuwania powiadomienia
  const removeNotification = (id: number) => {
    setNotifications((prev) => prev.filter((notif) => notif.id !== id));
  };

  // Obsługa zmiany hasła
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) {
      addNotification("Brak identyfikatora użytkownika", "error");
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:5069/account/change-password/${userId}`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            old_password: oldPassword,
            new_password: newPassword,
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Nie udało się zmienić hasła");
      }

      const data = await response.json();
      addNotification(data.message, "success");
      setOldPassword("");
      setNewPassword("");
    } catch (err) {
      addNotification(
        err instanceof Error ? err.message : "Wystąpił nieoczekiwany błąd",
        "error"
      );
    }
  };

  // Obsługa zmiany e-maila
  const handleChangeEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) {
      addNotification("Brak identyfikatora użytkownika", "error");
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:5069/account/change-email/${userId}`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            password: passwordForEmail,
            new_email: newEmail,
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.error || "Nie udało się zmienić adresu e-mail"
        );
      }

      const data = await response.json();
      addNotification(data.message, "success");
      setPasswordForEmail("");
      setNewEmail("");
    } catch (err) {
      addNotification(
        err instanceof Error ? err.message : "Wystąpił nieoczekiwany błąd",
        "error"
      );
    }
  };

  // Obsługa usuwania konta
  const handleDeleteAccount = async () => {
    if (!userId) {
      addNotification("Brak identyfikatora użytkownika", "error");
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:5069/account/remove/${userId}`,
        {
          method: "DELETE",
          credentials: "include",
          headers: {
            Accept: "application/json",
          },
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Nie udało się usunąć konta");
      }

      const data = await response.json();
      addNotification(data.message, "success");
      localStorage.removeItem("user_id");
      localStorage.removeItem("username");
      window.location.href = "/";
    } catch (err) {
      addNotification(
        err instanceof Error ? err.message : "Wystąpił nieoczekiwany błąd",
        "error"
      );
    }
  };

  // Funkcja do pokazania modalu potwierdzającego
  const confirmDelete = () => {
    setShowDeleteConfirm(true);
  };

  // Funkcja do zamknięcia modalu potwierdzającego
  const cancelDelete = () => {
    setShowDeleteConfirm(false);
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center">
      <div className="bg-white p-6 rounded-lg max-w-md w-full relative">
        {/* Kontener dla powiadomień */}
        <div className="absolute top-4 right-4 space-y-2">
          {notifications.map((notification) => (
            <div
              key={notification.id}
              className={`flex items-center justify-between px-4 py-2 rounded-lg shadow-md ${
                notification.type === "success"
                  ? "bg-green-100 border-green-400 text-green-700"
                  : "bg-red-100 border-red-400 text-red-700"
              }`}
            >
              <p>{notification.message}</p>
              <button
                onClick={() => removeNotification(notification.id)}
                className="ml-4 text-sm font-bold"
              >
                ×
              </button>
            </div>
          ))}
        </div>

        <h2 className="text-lg font-semibold mb-4">Ustawienia konta</h2>

        {/* Sekcja zmiany hasła */}
        <div className="mb-6">
          <h3 className="text-md font-medium mb-2">Zmień hasło</h3>
          <form onSubmit={handleChangePassword}>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700">
                Stare hasło
              </label>
              <input
                type="password"
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                required
              />
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700">
                Nowe hasło
              </label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                required
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
            >
              Zmień hasło
            </button>
          </form>
        </div>

        {/* Sekcja zmiany e-maila */}
        <div className="mb-6">
          <h3 className="text-md font-medium mb-2">Zmień adres e-mail</h3>
          <form onSubmit={handleChangeEmail}>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700">
                Hasło
              </label>
              <input
                type="password"
                value={passwordForEmail}
                onChange={(e) => setPasswordForEmail(e.target.value)}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                required
              />
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700">
                Nowy adres e-mail
              </label>
              <input
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                required
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
            >
              Zmień adres e-mail
            </button>
          </form>
        </div>

        {/* Sekcja usuwania konta */}
        <div>
          <h3 className="text-md font-medium mb-2">Usuń konto</h3>
          <button
            onClick={confirmDelete} // Pokazujemy modal zamiast bezpośredniego usuwania
            className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
          >
            Usuń konto
          </button>
        </div>

        <button
          onClick={onClose}
          className="mt-4 px-4 py-2 bg-gray-300 text-black rounded-lg w-full hover:bg-gray-400"
        >
          Anuluj
        </button>

        {/* Modal potwierdzający usunięcie */}
        {showDeleteConfirm && (
          <div className="fixed inset-0 bg-black backdrop-blur-md flex items-center justify-center">
            <div className="bg-white p-6 rounded-lg max-w-sm w-full">
              <h3 className="text-lg font-semibold mb-4">
                Potwierdź usunięcie konta
              </h3>
              <p className="text-sm text-gray-700 mb-6">
                Czy na pewno chcesz usunąć swoje konto? Ta akcja jest
                nieodwracalna i spowoduje trwałe usunięcie wszystkich Twoich
                danych, w tym ustawień, historii i powiązanych informacji.
              </p>
              <div className="flex justify-end space-x-4">
                <button
                  onClick={cancelDelete}
                  className="px-4 py-2 bg-gray-300 text-black rounded-lg hover:bg-gray-400"
                >
                  Anuluj
                </button>
                <button
                  onClick={() => {
                    handleDeleteAccount();
                    setShowDeleteConfirm(false);
                  }}
                  className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
                >
                  Usuń konto
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
