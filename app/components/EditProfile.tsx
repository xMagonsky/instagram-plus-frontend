import { useState, useRef, useEffect } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { Crown, CreditCard, Shield, X, Check } from "lucide-react";
import { usePremiumStatus } from "./AdBanner";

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

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isLoading: boolean;
}

function PaymentModal({ isOpen, onClose, onConfirm, isLoading }: PaymentModalProps) {
  const [cardNumber, setCardNumber] = useState("4532 1234 5678 9012");
  const [expiryDate, setExpiryDate] = useState("12/26");
  const [cvv, setCvv] = useState("123");
  const [holderName, setHolderName] = useState("Jan Kowalski");

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirm();
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-60 p-4">
      <div className="bg-white rounded-lg w-full max-w-md">
        <div className="flex items-center justify-between p-4 border-b">
          <div className="flex items-center">
            <Crown className="w-5 h-5 text-yellow-500 mr-2" />
            <h3 className="text-lg font-semibold">Upgrade do Premium</h3>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
            disabled={isLoading}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-center mb-2">
              <Crown className="w-4 h-4 text-yellow-600 mr-2" />
              <span className="font-medium text-yellow-800">Instagram+ Premium</span>
            </div>
            <div className="text-2xl font-bold text-yellow-800 mb-1">29,99 zł</div>
            <div className="text-sm text-yellow-600">miesięcznie</div>
          </div>

          {/* Premium Benefits */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <h4 className="font-medium text-blue-800 mb-2">Korzyści Premium:</h4>
            <ul className="text-sm text-blue-700 space-y-1">
              <li className="flex items-center">
                <Check className="w-3 h-3 mr-2" />
                Brak reklam w całej aplikacji
              </li>
              <li className="flex items-center">
                <Check className="w-3 h-3 mr-2" />
                Odznaka Premium
              </li>
              <li className="flex items-center">
                <Check className="w-3 h-3 mr-2" />
                Wsparcie priorytetowe
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Numer karty
              </label>
              <input
                type="text"
                value={cardNumber}
                onChange={(e) => setCardNumber(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"
                placeholder="1234 5678 9012 3456"
                disabled={isLoading}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Data ważności
                </label>
                <input
                  type="text"
                  value={expiryDate}
                  onChange={(e) => setExpiryDate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  placeholder="MM/YY"
                  disabled={isLoading}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  CVV
                </label>
                <input
                  type="text"
                  value={cvv}
                  onChange={(e) => setCvv(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  placeholder="123"
                  disabled={isLoading}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Imię i nazwisko właściciela
              </label>
              <input
                type="text"
                value={holderName}
                onChange={(e) => setHolderName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"
                placeholder="Jan Kowalski"
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="bg-green-50 border border-green-200 rounded-lg p-3">
            <div className="flex items-center text-green-800">
              <Shield className="w-4 h-4 mr-2" />
              <span className="text-sm font-medium">Bezpieczna płatność</span>
            </div>
            <p className="text-xs text-green-600 mt-1">
              Twoje dane są szyfrowane i bezpieczne. Symulacja płatności w wersji demo.
            </p>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50"
              disabled={isLoading}
            >
              Anuluj
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-gradient-to-r from-yellow-500 to-orange-500 text-white rounded-lg hover:from-yellow-600 hover:to-orange-600 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
              disabled={isLoading}
            >
              {isLoading ? "Przetwarzanie..." : "Zapłać 29,99 zł"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}


export function EditProfile({ userId, userData, onSave, onCancel }: EditProfileProps) {
  const [editedUser, setEditedUser] = useState<UserData>({...userData});
  const [previewImage, setPreviewImage] = useState<string>(userData.profileImage);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const { isPremium, loading: premiumStatusLoading, activatePremium, deactivatePremium } = usePremiumStatus();
  const [showPaymentModal, setShowPaymentModal] = useState<boolean>(false);
  const [premiumLoading, setPremiumLoading] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

// Sprawdzanie, czy mamy prawidłowe ID - przenosimy do useEffect
  useEffect(() => {
    if (!userId) {
      setError("Brak identyfikatora użytkownika.");
    } else {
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

    const handleDeactivatePremium = async () => {
    const confirm = window.confirm(
      "Czy na pewno chcesz anulować Premium?\n\n" +
      "❌ Stracisz dostęp do funkcji Premium\n" +
      "📱 Reklamy pojawią się ponownie\n" +
      "👑 Odznaka Premium zostanie usunięta"
    );

    if (!confirm) return;

    try {
      const success = await deactivatePremium();
      
      if (success) {
        alert("Premium zostało pomyślnie anulowane.");
      } else {
        throw new Error('Nie udało się anulować premium');
      }
    } catch (err) {
      console.error("Błąd podczas anulowania premium:", err);
      alert("Wystąpił błąd podczas anulowania premium.");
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
        gender: 'other'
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
        credentials: 'include'
      });
      
      console.log("Status odpowiedzi aktualizacji profilu:", response.status);
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Wystąpił błąd podczas aktualizacji profilu');
      }
      
      let finalUserData = { ...editedUser };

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
      
      onSave(finalUserData);
    } catch (err) {
      console.error("Błąd podczas zapisywania danych:", err);
      setError(err instanceof Error ? err.message : 'Wystąpił nieoczekiwany błąd');
    } finally {
      setIsLoading(false);
    }
  };


  const handlePremiumUpgrade = async () => {
  setPremiumLoading(true);
  setError(null);

  try {
    // Symulacja procesu płatności (3 sekundy)
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    const success = await activatePremium();
    
    if (success) {
      setShowPaymentModal(false);
      
      setTimeout(() => {
        alert("🎉 Gratulacje! Twoje konto zostało uaktualnione do Premium!\n\n✨ Reklamy zostały usunięte z Twojego konta\n👑 Masz teraz dostęp do wszystkich funkcji Premium");
      }, 500);
    } else {
      throw new Error('Nie udało się aktywować premium');
    }
    
  } catch (err) {
    console.error("Błąd podczas aktywacji premium:", err);
    setError(err instanceof Error ? err.message : 'Nie udało się przetworzyć płatności');
  } finally {
    setPremiumLoading(false);
  }
};


return (
    <>
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
          <h2 className="text-xl font-semibold mb-4">Edytuj profil</h2>
          
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4 flex items-center justify-between">
              <span>{error}</span>
              <button
                onClick={() => setError(null)}
                className="text-red-700 hover:text-red-900"
              >
                <X className="w-4 h-4" />
              </button>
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
              disabled={true}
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

            {/* Premium Section */}
            <div className="border-t pt-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center">
                  <Crown className="w-5 h-5 text-yellow-500 mr-2" />
                  <span className="font-medium">Status Premium</span>
                </div>
                {isPremium && (
                  <span className="bg-gradient-to-r from-yellow-400 to-orange-400 text-white text-xs px-3 py-1 rounded-full font-bold shadow-sm">
                    ✨ PREMIUM ✨
                  </span>
                )}
              </div>
              
              {(premiumStatusLoading) ? (
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-center py-4">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-yellow-500"></div>
                    <span className="ml-2 text-sm text-gray-600">Sprawdzanie statusu premium...</span>
                  </div>
                </div>
              ) : isPremium ? (
                <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-lg p-4">
                  <div className="flex items-center mb-2">
                    <Crown className="w-5 h-5 text-yellow-600 mr-2" />
                    <span className="font-bold text-yellow-800">Masz aktywne konto Premium!</span>
                  </div>
                  <p className="text-sm text-yellow-700 mb-3">
                    🎉 Dziękujemy za wsparcie! Ciesz się doświadczeniem bez reklam.
                  </p>
                  <div className="text-xs text-yellow-600 mb-4">
                    <div className="flex items-center mb-1">
                      <Check className="w-3 h-3 mr-1" />
                      <span>Brak reklam w całej aplikacji</span>
                    </div>
                    <div className="flex items-center mb-1">
                      <Check className="w-3 h-3 mr-1" />
                      <span>Odznaka Premium</span>
                    </div>
                    <div className="flex items-center">
                      <Check className="w-3 h-3 mr-1" />
                      <span>Wsparcie priorytetowe</span>
                    </div>
                  </div>

                  {/*Sekcja dezaktywacji Premium */}
                  <div className="border-t border-yellow-300 pt-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-yellow-700">Nie chcesz już Premium?</span>
                      <button
                        type="button"
                        onClick={handleDeactivatePremium}
                        className="text-xs text-red-600 hover:text-red-800 underline hover:no-underline transition-colors"
                        disabled={premiumStatusLoading}
                      >
                        {premiumStatusLoading ? "Przetwarzanie..." : "Anuluj Premium"}
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                  <div className="mb-3">
                    <h4 className="font-medium text-gray-800 mb-2">Uaktualnij do Premium</h4>
                    <p className="text-sm text-gray-600 mb-3">
                      Usuń reklamy
                    </p>
                    
                    <div className="bg-white border border-gray-200 rounded-lg p-3 mb-3">
                      <div className="text-sm text-gray-700 space-y-1">
                        <div className="flex items-center">
                          <Check className="w-4 h-4 text-green-500 mr-2" />
                          <span>Brak reklam w całej aplikacji</span>
                        </div>
                        <div className="flex items-center">
                          <Check className="w-4 h-4 text-green-500 mr-2" />
                          <span>Odznaka Premium <Crown className="w-3 h-3 text-yellow-500 inline ml-1" /></span>
                        </div>
                        <div className="flex items-center">
                          <Check className="w-4 h-4 text-green-500 mr-2" />
                          <span>Wsparcie priorytetowe</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <button
                    type="button"
                    onClick={() => setShowPaymentModal(true)}
                    className="flex items-center justify-center w-full px-4 py-3 bg-gradient-to-r from-yellow-500 to-orange-500 text-white rounded-lg text-sm font-bold hover:from-yellow-600 hover:to-orange-600 shadow-md transform hover:scale-105 transition-all"
                  >
                    <CreditCard className="w-4 h-4 mr-2" />
                    Upgrade za 29,99 zł/miesiąc
                  </button>
                </div>
              )}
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

      {/* Payment Modal */}
      <PaymentModal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        onConfirm={handlePremiumUpgrade}
        isLoading={premiumLoading}
      />
    </>

  );
}