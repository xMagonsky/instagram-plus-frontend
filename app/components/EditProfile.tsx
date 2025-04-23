import { useState, useRef } from "react";
import type { ChangeEvent, FormEvent } from "react";

// definicja typow
interface UserData {
  username: string;
  fullName: string;
  bio: string;
  postsCount: number;
  followers: number;
  following: number;
  profileImage: string;
  profileImageFile?: File;
}

interface EditProfileProps {
  userData: UserData;
  onSave: (editedUser: UserData) => void;
  onCancel: () => void;
}

export function EditProfile({ userData, onSave, onCancel }: EditProfileProps) {
  const [editedUser, setEditedUser] = useState<UserData>({...userData});
  const [previewImage, setPreviewImage] = useState<string>(userData.profileImage);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // tworzenie URL dla podgladu zdjecia
      const imageUrl = URL.createObjectURL(file);
      setPreviewImage(imageUrl);
      
      // aktualizacja danych uzytkownika
      setEditedUser(prev => ({...prev, profileImageFile: file}));
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // przekazanie zaktualizowanych danych wraz z plikiem zdjecia do funkcji nadrzednej
    onSave(editedUser);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <h2 className="text-xl font-semibold mb-4">Edytuj profil</h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* zdjecie profilowe */}
          <div className="flex flex-col items-center">
            <div className="w-24 h-24 rounded-full bg-gray-300 overflow-hidden mb-2">
              <img 
                src={previewImage} 
                alt="Zdjęcie profilowe" 
                className="w-full h-full object-cover"
              />
            </div>
            <button 
              type="button"
              onClick={() => fileInputRef.current?.click()} 
              className="text-blue-500 text-sm font-medium"
            >
              Zmień zdjęcie profilowe
            </button>
            <input 
              type="file" 
              ref={fileInputRef}
              onChange={handleImageChange}
              accept="image/*"
              className="hidden"
            />
          </div>

          {/* dane profilowe */}
          <div>
            <label className="block text-sm font-medium mb-1">Nazwa użytkownika</label>
            <input 
              type="text"
              value={editedUser.username}
              onChange={(e) => setEditedUser({...editedUser, username: e.target.value})}
              className="w-full px-3 py-2 border rounded"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Imię i nazwisko</label>
            <input 
              type="text"
              value={editedUser.fullName}
              onChange={(e) => setEditedUser({...editedUser, fullName: e.target.value})}
              className="w-full px-3 py-2 border rounded"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Bio</label>
            <textarea 
              value={editedUser.bio}
              onChange={(e) => setEditedUser({...editedUser, bio: e.target.value})}
              className="w-full px-3 py-2 border rounded"
              rows={3}
            />
          </div>

          {/* przyciski akcji */}
          <div className="flex justify-end gap-2 pt-2">
            <button 
              type="button" 
              onClick={onCancel}
              className="px-4 py-2 border rounded text-sm"
            >
              Anuluj
            </button>
            <button 
              type="submit" 
              className="px-4 py-2 bg-blue-500 text-white rounded text-sm"
            >
              Zapisz
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
