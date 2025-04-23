import { useState } from "react";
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
  description?: string;
  likes: number;
  timestamp?: Date;
}

export function Profile() {
  // stan z danymi uzytkownika
  const [userData, setUserData] = useState<UserData>({
    username: "user123",
    fullName: "Jakub Hapek",
    bio: "Pasjonat sportu i podróży.",
    postsCount: 0,
    followers: 843,
    following: 562,
    profileImage: "/api/placeholder/150/150" // placeholder dla zdjecia
  });

  // stan z postami uzytkownika (poczatkowo pusta tablica)
  const [posts, setPosts] = useState<PostData[]>([]);

  // stan do kontrolowania wyswietlania modali
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [showAddPost, setShowAddPost] = useState(false);

  // obsluga zapisywania zmian w profilu
  const handleProfileSave = (editedUser: UserData) => {
    // jesli mamy plik zdjecia tworzymy URL
    if (editedUser.profileImageFile) {
      const imageUrl = URL.createObjectURL(editedUser.profileImageFile);
      setUserData({
        ...editedUser,
        profileImage: imageUrl
      });
    } else {
      setUserData(editedUser);
    }
    setShowEditProfile(false);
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
            <button 
              onClick={() => setShowEditProfile(true)}
              className="px-4 py-1 bg-blue-500 text-white rounded font-medium text-sm"
            >
              Edytuj profil
            </button>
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
