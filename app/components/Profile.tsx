import { useState, useEffect } from "react";
import { EditProfile } from "./EditProfile";
import { AddPost } from "./AddPost";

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

interface PostData {
  id: number;
  image: string;
  description: string;
  likes: number;
  timestamp?: Date;
}

export function Profile({ username }: { username: string }) {

  const [userId, setUserId] = useState<string | null>(null);
  const [currentUsername, setCurrentUsername] = useState<string | null>(null);
  const [isOwnProfile, setIsOwnProfile] = useState<boolean>(false);

    // Pobieranie danych z localStorage w useEffect
  useEffect(() => {
    // localStorage jest dostępne tylko po stronie klienta
    setUserId(localStorage.getItem("user_id"));
    setCurrentUsername(localStorage.getItem("username"));
  }, []);

    // Sprawdzenie czy profil należy do zalogowanego użytkownika
  useEffect(() => {
    if (currentUsername && username) {
      setIsOwnProfile(currentUsername === username);
    }
  }, [currentUsername, username]);
  
  // stan z danymi uzytkownika
  const [userData, setUserData] = useState<UserData>({
    username: username || "",
    fullName: "",
    bio: "",
    postsCount: 0,
    followers: 0,
    following: 0,
    profileImage: "/api/placeholder/150/150" // placeholder dla zdjecia
  });
  
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // stan z postami uzytkownika (poczatkowo pusta tablica)
  const [posts, setPosts] = useState<PostData[]>([]);

  // stan do kontrolowania wyswietlania modali
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [showAddPost, setShowAddPost] = useState(false);

  // Pobieranie profilu użytkownika
  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        setIsLoading(true);
        
        // Ważne: upewnij się, że ten endpoint jest poprawny zgodnie z backendem
        // Na podstawie błędu 404, wygląda na to, że URL mógł się zmienić
        const response = await fetch(`http://localhost:5069/profile/name/${username}`, {
          method: 'GET',
          credentials: 'include',
          headers: {
            'Accept': 'application/json'
          }
        });
        
        console.log("Status odpowiedzi:", response.status);
        
        if (!response.ok) {
          const errorText = await response.text();
          console.error("Błąd odpowiedzi API:", errorText);
          throw new Error(`Nie udało się pobrać profilu użytkownika: ${response.status} ${response.statusText}`);
        }
        
        const profileData = await response.json();
        console.log("Pobrane dane profilu:", profileData);
        
        // Przekształcamy dane z formatu backendowego na format używany w komponencie
        setUserData({
          username: profileData.username || username || "",
          fullName: `${profileData.name || ""} ${profileData.surname || ""}`.trim(),
          bio: profileData.description || "",
          postsCount: 0, // To będzie później zaktualizowane po pobraniu postów
          followers: profileData.followers_count || 0,
          following: profileData.following_count || 0,
          profileImage: profileData.profile_image_url ? `http://localhost${profileData.profile_image_url}` : "/api/placeholder/150/150"
        });
        
        // Pobieranie postów użytkownika
        fetchUserPosts();
      } catch (err) {
        console.error('Błąd podczas pobierania profilu:', err);
        setError(err instanceof Error ? err.message : 'Wystąpił nieoczekiwany błąd');
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchUserProfile();
  }, [username]);
  
  // Funkcja do pobierania postów użytkownika
  const fetchUserPosts = async () => {
    try {
      console.log("Pobieranie postów użytkownika");


      // Dostosuj URL zgodnie z Twoim backendem
      const response = await fetch(`http://localhost:5069/posts/user/${username}`, {
        method: 'GET',
        credentials: 'include',
        headers: {
          'Accept': 'application/json'
        }
      });
      
      console.log("Status odpowiedzi postów:", response.status);
      


      
      if (!response.ok) {
        if (response.status === 404) {
          // Jeśli nie znaleziono postów, po prostu ustawiamy pustą tablicę
          setPosts([]);
          setUserData(prev => ({
            ...prev,
            postsCount: 0
          }));
          return;
        }
        
        const errorText = await response.text();
        console.error("Błąd odpowiedzi API postów:", errorText);
        throw new Error('Nie udało się pobrać postów');
      }
      

      
      const userPosts = await response.json();
      console.log("Pobrane posty użytkownika:", userPosts);
      
      // Przekształcamy posty z formatu backendowego na format używany w komponencie
      const formattedPosts = userPosts.map((post: any) => ({
        id: post.id,
        image: post.image_url ? `http://localhost${post.image_url}` : "",
        description: post.description || "",
        likes: post.likes_count || 0,
        timestamp: post.creation_timestamp ? new Date(post.creation_timestamp) : undefined
      }));
      
      setPosts(formattedPosts);
      
      // Aktualizujemy licznik postów
      setUserData(prev => ({
        ...prev,
        postsCount: formattedPosts.length
      }));
    } catch (err) {
      console.error('Błąd podczas pobierania postów:', err);
    }
  };

  // obsluga zapisywania zmian w profilu
  const handleProfileSave = (editedUser: UserData) => {
    setUserData(editedUser);
    setShowEditProfile(false);
    
    // Odświeżamy dane po zapisie, aby mieć pewność, że wszystko jest aktualne
    fetchUserPosts();
  };

  // obsluga dodawania nowego posta
  const handlePostAdded = (newPost: PostData) => {
    setPosts([newPost, ...posts]);
    setUserData(prev => ({
      ...prev,
      postsCount: prev.postsCount + 1
    }));
    setShowAddPost(false);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto p-4 mt-10 text-center">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          <p className="font-bold">Błąd</p>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-4">
      {/* sekcja z informacjami o profilu */}
      <div className="flex flex-col md:flex-row items-center md:items-start gap-8 mb-10 mt-6">
        {/* zdjecie profilowe */}
        <div className="w-24 h-24 md:w-32 md:h-32 rounded-full bg-gray-300 overflow-hidden">
          <img 
            src={userData.profileImage} 
            alt={`Zdjęcie profilowe ${userData.username}`}
            className="w-full h-full object-cover"
          />
        </div>
        
        {/* informacje o uzytkowniku */}
        <div className="flex-1">
          <div className="flex flex-col md:flex-row md:items-center mb-4 gap-3">
            <h1 className="text-xl font-semibold">{userData.username}</h1>
              {isOwnProfile && (
                <button 
                  onClick={() => setShowEditProfile(true)}
                  className="px-4 py-1 bg-blue-500 text-white rounded font-medium text-sm"
                >
                  Edytuj profil
                </button>
              )}
          </div>
          
          {/* statystyki */}
          <div className="flex gap-6 mb-4 justify-center md:justify-start">
            <div>
              <span className="font-semibold">{userData.postsCount}</span> Posty
            </div>
            <div>
              <span className="font-semibold">{userData.followers}</span> Obserwujących
            </div>
            <div>
              <span className="font-semibold">{userData.following}</span> Obserwowani
            </div>
          </div>
          
          {/* bio */}
          <div>
            <p className="font-medium">{userData.fullName}</p>
            <p className="text-sm">{userData.bio}</p>
          </div>
        </div>
      </div>
      
      {/* przycisk do dodawania posta */}
      {isOwnProfile && (
        <div className="flex justify-center mb-6">
          <button 
            onClick={() => setShowAddPost(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
            </svg>
            Dodaj nowy post
          </button>
        </div>
      )}
      
      {/* sekcja z postami */}
      <div className="border-t pt-6">
        {posts.length === 0 ? (
          <div className="text-center text-gray-500 py-12">
            <p>Nie masz jeszcze żadnych postów</p>
            <p className="text-sm mt-2">Kliknij przycisk "Dodaj nowy post", aby dodać zdjęcie</p>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-1">
            {posts.map(post => (
              <div key={post.id} className="aspect-square bg-gray-200 relative group">
                <img 
                  src={post.image} 
                  alt={`Post ${post.id}`}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black bg-opacity-30 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity">
                  <span className="flex items-center mx-2">
                    <svg className="w-5 h-5 mr-1" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                    </svg>
                    {post.likes}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      
      {/* modal do edycji profilu */}
      {showEditProfile && (
        <EditProfile 
          userId={userId || ""} 
          userData={userData} 
          onSave={handleProfileSave} 
          onCancel={() => setShowEditProfile(false)} 
        />
      )}
      
      {/* modal do dodawania nowego posta */}
      {showAddPost && (
        <AddPost 
          onPostAdded={handlePostAdded} 
          onCancel={() => setShowAddPost(false)} 
        />
      )}
    </div>
  );
}