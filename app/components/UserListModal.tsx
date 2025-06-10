import { useNavigate } from "react-router";

interface User {
  username: string;
  name: string;
  surname: string;
  profile_image_url: string;
}

interface UserListModalProps {
  isOpen: boolean;
  onClose: () => void;
  users: User[];
  title: string;
}

export function UserListModal({
  isOpen,
  onClose,
  users,
  title,
}: UserListModalProps) {
  const navigate = useNavigate();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold">{title}</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            ×
          </button>
        </div>
        <div className="max-h-96 overflow-y-auto">
          {users.length === 0 ? (
            <p className="text-center text-gray-500">Brak użytkowników</p>
          ) : (
            users.map((user) => (
              <div
                key={user.username}
                className="flex items-center p-2 hover:bg-gray-100 cursor-pointer"
                onClick={() => {
                  navigate(`/profile/${user.username}`);
                  onClose();
                }}
              >
                <img
                  src={
                    user.profile_image_url
                      ? `http://localhost${user.profile_image_url}`
                      : "/default-profile-img.jpg"
                  }
                  alt={`Zdjęcie profilowe ${user.username}`}
                  className="w-10 h-10 rounded-full mr-3 object-cover"
                />
                <div>
                  <p className="font-semibold">{user.username}</p>
                  <p className="text-sm text-gray-600">
                    {user.name} {user.surname}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
