import { useState, useEffect } from "react";
import { Crown, X, ExternalLink, ShoppingBag, Pizza, Code, Dumbbell, CreditCard, Shield, Check } from "lucide-react";

interface AdBannerProps {
  className?: string;
}

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isLoading: boolean;
}

// Payment Modal Component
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
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-60 p-4">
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

// Hook do sprawdzania statusu premium z synchronizacją z serwerem
export function usePremiumStatus() {
  const [isPremium, setIsPremium] = useState(false);
  const [loading, setLoading] = useState(true);

  const checkPremiumStatus = async () => {
    try {
      setLoading(true);
      const userId = localStorage.getItem("user_id");
      if (!userId) {
        setIsPremium(false);
        setLoading(false);
        return;
      }

      // Sprawdź status premium z serwera
      const response = await fetch(`http://localhost:5069/profile/${userId}`, {
        method: 'GET',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const userData = await response.json();
        const premiumStatus = userData.is_premium || false;
        
        setIsPremium(premiumStatus);
        localStorage.setItem("is_premium", premiumStatus.toString());
        
        // Emituj event o zmianie statusu
        window.dispatchEvent(new CustomEvent("premiumStatusChanged", {
          detail: { isPremium: premiumStatus }
        }));
      } else {
        // Fallback do localStorage jeśli request się nie powiedzie
        const localStatus = localStorage.getItem("is_premium") === "true";
        setIsPremium(localStatus);
      }
    } catch (error) {
      console.error("Błąd podczas sprawdzania statusu premium:", error);
      // Fallback do localStorage
      const localStatus = localStorage.getItem("is_premium") === "true";
      setIsPremium(localStatus);
    } finally {
      setLoading(false);
    }
  };

  const activatePremium = async (): Promise<boolean> => {
    try {
      const userId = localStorage.getItem("user_id");
      if (!userId) return false;

      const response = await fetch(`http://localhost:5069/account/getpremium/${userId}`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        setIsPremium(true);
        localStorage.setItem("is_premium", "true");
        
        // Emituj event o aktywacji premium
        window.dispatchEvent(new CustomEvent("premiumStatusChanged", {
          detail: { isPremium: true }
        }));
        
        return true;
      }
      return false;
    } catch (error) {
      console.error("Błąd podczas aktywacji premium:", error);
      return false;
    }
  };

  const deactivatePremium = async (): Promise<boolean> => {
    try {
      const userId = localStorage.getItem("user_id");
      if (!userId) return false;

      const response = await fetch(`http://localhost:5069/account/getpremium/${userId}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        setIsPremium(false);
        localStorage.setItem("is_premium", "false");
        
        // Emituj event o deaktywacji premium
        window.dispatchEvent(new CustomEvent("premiumStatusChanged", {
          detail: { isPremium: false }
        }));
        
        return true;
      }
      return false;
    } catch (error) {
      console.error("Błąd podczas deaktywacji premium:", error);
      return false;
    }
  };

  useEffect(() => {
    checkPremiumStatus();

    // Nasłuchuj zmian w localStorage i custom events
    const handleStorageChange = () => {
      checkPremiumStatus();
    };

    const handlePremiumChange = () => {
      checkPremiumStatus();
    };

    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("premiumStatusChanged", handlePremiumChange);
    window.addEventListener("login", handlePremiumChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("premiumStatusChanged", handlePremiumChange);
      window.removeEventListener("login", handlePremiumChange);
    };
  }, []);

  return { 
    isPremium, 
    loading, 
    checkPremiumStatus, 
    activatePremium, 
    deactivatePremium 
  };
}

export function AdBanner({ className = "" }: AdBannerProps) {
  const { isPremium, loading, activatePremium } = usePremiumStatus();
  const [isVisible, setIsVisible] = useState(true);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [premiumLoading, setPremiumLoading] = useState(false);

  const ads = [
    {
      id: 1,
      title: "Najnowsza Kolekcja Jesień 2024",
      description: "Odkryj najgorętsze trendy w modzie! Ekskluzywny rabat 30% na pierwsze zakupy dla nowych klientów.",
      brand: "FashionStore",
      cta: "Kup teraz",
      bgColor: "from-pink-50 to-purple-50",
      borderColor: "border-pink-200",
      ctaColor: "bg-pink-500 hover:bg-pink-600",
      icon: ShoppingBag,
      price: "od 49,99 zł"
    },
    {
      id: 2,
      title: "Najlepsza Pizza w Mieście",
      description: "Oryginalne włoskie przepisy! Zamów online i odbierz 20% rabatu. Darmowa dostawa od 50zł w całym mieście.",
      brand: "Pizzeria Italiana",
      cta: "Zamów teraz",
      bgColor: "from-orange-50 to-red-50",
      borderColor: "border-orange-200",
      ctaColor: "bg-orange-500 hover:bg-orange-600",
      icon: Pizza,
      price: "od 25,99 zł"
    },
    {
      id: 3,
      title: "Zostań Programistą w 6 Miesięcy",
      description: "Intensywny kurs programowania online. Nauka od podstaw do zaawansowanych projektów. Pierwsza lekcja gratis!",
      brand: "CodeAcademy Pro",
      cta: "Rozpocznij kurs",
      bgColor: "from-blue-50 to-indigo-50",
      borderColor: "border-blue-200",
      ctaColor: "bg-blue-500 hover:bg-blue-600",
      icon: Code,
      price: "199 zł/miesiąc"
    },
    {
      id: 4,
      title: "Fitness Club Premium",
      description: "Najnowocześniejszy sprzęt, profesjonalni trenerzy, zajęcia grupowe. Pierwszy miesiąc całkowicie za darmo!",
      brand: "GymMax Fitness",
      cta: "Zapisz się",
      bgColor: "from-green-50 to-emerald-50",
      borderColor: "border-green-200",
      ctaColor: "bg-green-500 hover:bg-green-600",
      icon: Dumbbell,
      price: "89 zł/miesiąc"
    }
  ];

  const [currentAd] = useState(() => ads[Math.floor(Math.random() * ads.length)]);

  if (loading || isPremium || !isVisible) {
    return null;
  }

  const handleClose = () => {
    setIsVisible(false);
  };

  const handleUpgradeClick = () => {
    setShowPaymentModal(true);
  };

  const handlePremiumUpgrade = async () => {
    setPremiumLoading(true);

    try {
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
      alert("Wystąpił błąd podczas aktywacji premium. Spróbuj ponownie.");
    } finally {
      setPremiumLoading(false);
    }
  };

  const handleAdClick = () => {
    console.log(`Clicked ad: ${currentAd.brand}`);
  };

  const IconComponent = currentAd.icon;

  return (
    <>
      <div className={`w-full bg-gradient-to-r ${currentAd.bgColor} border ${currentAd.borderColor} rounded-xl p-4 relative shadow-sm ${className}`}>
        {/* Close button */}
        <button
          onClick={handleClose}
          className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 z-10 bg-white rounded-full p-1.5 shadow-sm"
          title="Zamknij reklamę"
        >
          <X className="w-3 h-3" />
        </button>

        {/* Ad badge */}
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs text-gray-500 bg-white px-2 py-1 rounded-full border text-center font-medium">
            Reklama
          </span>
          <div className="text-xs text-gray-600 font-medium">
            {currentAd.price}
          </div>
        </div>

        {/* Ad content */}
        <div className="mb-4">
          <div className="flex items-start space-x-3">
            <div className="bg-white p-2 rounded-lg shadow-sm">
              <IconComponent className="w-5 h-5 text-gray-600" />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-gray-900 text-base mb-1 leading-tight">
                {currentAd.title}
              </h3>
              <p className="text-sm text-gray-700 mb-2 leading-relaxed">
                {currentAd.description}
              </p>
              <p className="text-xs text-gray-500 font-medium">
                {currentAd.brand}
              </p>
            </div>
          </div>
        </div>

        {/* CTA Button */}
        <button 
          onClick={handleAdClick}
          className={`${currentAd.ctaColor} text-white px-4 py-2.5 rounded-lg text-sm font-medium flex items-center justify-center w-full mb-4 transition-all hover:shadow-md transform hover:scale-105`}
        >
          <ExternalLink className="w-4 h-4 mr-2" />
          {currentAd.cta}
        </button>

        {/* Premium upgrade prompt */}
        <div className="pt-3 border-t border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center text-xs text-gray-600">
              <Crown className="w-3 h-3 mr-1 text-yellow-500" />
              <span>Usuń reklamy z Premium</span>
            </div>
            <button 
              onClick={handleUpgradeClick}
              className="text-xs text-blue-600 hover:text-blue-800 font-medium underline hover:no-underline transition-colors"
            >
              Uaktualnij
            </button>
          </div>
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