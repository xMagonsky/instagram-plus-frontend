import { useState, useRef, useEffect } from "react";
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
  userId: string;
  userData: UserData;
  onSave: (editedUser: UserData) => void;
  onCancel: () => void;
}

export function EditProfile({ userId, userData, onSave, onCancel }: EditProfileProps) {
  const [editedUser, setEditedUser] = useState<UserData>({...userData});
  const [previewImage, setPreviewImage] = useState<string>(userData.profileImage);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

// Sprawdzanie, czy mamy prawidłowe ID - przenosimy do useEffect
useEffect(() => {
  if (!userId) {
    setError("Brak identyfikatora użytkownika.");
  } else {
    // Czyścimy błąd, jeśli ID zostało dostarczone
    setError(null);
  }
}, [userId]);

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

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    // Sprawdź, czy mamy ID użytkownika
    if (!userId) {
      setError("Brak identyfikatora użytkownika. Nie można zapisać zmian.");
      return;
    }
    
    setIsLoading(true);
    setError(null);
    
    try {
      // Najpierw aktualizujemy dane profilu
      // Na podstawie kodu backendu, potrzebujemy name, surname, description, gender
      const nameParts = editedUser.fullName.split(' ');
      const profileData = {
        name: nameParts[0] || '',
        surname: nameParts.slice(1).join(' ') || '',
        description: editedUser.bio,
        gender: 'other' // W modelu mamy wymagane pole gender, ustawiamy domyślną wartość
      };
      
      console.log("Wysyłam dane profilu:", {
        endpoint: `http://localhost:5069/profile/${userId}`,
        data: profileData
      });
      
      const response = await fetch(`http://localhost:5069/profile/${userId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(profileData),
        credentials: 'include' // Dla ciasteczek autoryzacyjnych
      });
      
      console.log("Status odpowiedzi aktualizacji profilu:", response.status);
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Wystąpił błąd podczas aktualizacji profilu');
      }
      
      let finalUserData = { ...editedUser };

      // Jeśli mamy nowe zdjęcie profilowe, wysyłamy je
      if (editedUser.profileImageFile) {
        const formData = new FormData();
        formData.append('image', editedUser.profileImageFile);
        
        console.log("Wysyłam zdjęcie profilowe:", {
          endpoint: `http://localhost:5069/profile/${userId}/image`,
          file: editedUser.profileImageFile.name
        });
        
        const imageResponse = await fetch(`http://localhost:5069/profile/${userId}/image`, {
          method: 'PATCH',
          body: formData,
          credentials: 'include'
        });
        
        console.log("Status odpowiedzi aktualizacji zdjęcia:", imageResponse.status);
        
        if (!imageResponse.ok) {
          const imageErrorData = await imageResponse.json();
          throw new Error(imageErrorData.error || 'Wystąpił błąd podczas aktualizacji zdjęcia');
        }
        
        const imageData = await imageResponse.json();
     
        finalUserData.profileImage = previewImage;
        finalUserData.profileImageFile = undefined;

        setEditedUser(prev => ({
          ...prev,
          profileImage: previewImage,
          profileImageFile: undefined
        }));

        console.log("Przekazuję do onSave:", finalUserData);
      }
      
      // Aktualizacja interfejsu po udanym zapisie
      onSave(finalUserData);
    } catch (err) {
      console.error("Błąd podczas zapisywania danych:", err);
      setError(err instanceof Error ? err.message : 'Wystąpił nieoczekiwany błąd');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <h2 className="text-xl font-semibold mb-4">Edytuj profil</h2>
        
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}
        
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
              disabled={isLoading}
            >
              Zmień zdjęcie profilowe
            </button>
            <input 
              type="file" 
              ref={fileInputRef}
              onChange={handleImageChange}
              accept="image/*"
              className="hidden"
              disabled={isLoading}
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
              disabled={true} // Zwykle nazwy użytkownika nie są zmieniane
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Imię i nazwisko</label>
            <input 
              type="text"
              value={editedUser.fullName}
              onChange={(e) => setEditedUser({...editedUser, fullName: e.target.value})}
              className="w-full px-3 py-2 border rounded"
              disabled={isLoading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Bio</label>
            <textarea 
              value={editedUser.bio}
              onChange={(e) => setEditedUser({...editedUser, bio: e.target.value})}
              className="w-full px-3 py-2 border rounded"
              rows={3}
              disabled={isLoading}
            />
          </div>

          {/* przyciski akcji */}
          <div className="flex justify-end gap-2 pt-2">
            <button 
              type="button" 
              onClick={onCancel}
              className="px-4 py-2 border rounded text-sm"
              disabled={isLoading}
            >
              Anuluj
            </button>
            <button 
              type="submit" 
              className={`px-4 py-2 bg-blue-500 text-white rounded text-sm ${isLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
              disabled={isLoading}
            >
              {isLoading ? 'Zapisywanie...' : 'Zapisz'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}