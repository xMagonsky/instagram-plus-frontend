import { useState, useEffect } from 'react';

export function usePremiumStatus() {
  const [isPremium, setIsPremium] = useState(false);
  const [loading, setLoading] = useState(true);

  const checkPremiumStatus = async () => {
    try {
      setLoading(true);
      const userId = localStorage.getItem("user_id");
      if (!userId) {
        setIsPremium(false);
        return;
      }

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
        
        window.dispatchEvent(new CustomEvent("premiumStatusChanged", {
          detail: { isPremium: premiumStatus }
        }));
      } else {
        const localStatus = localStorage.getItem("is_premium") === "true";
        setIsPremium(localStatus);
      }
    } catch (error) {
      console.error("Błąd podczas sprawdzania statusu premium:", error);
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