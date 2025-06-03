import { useState, useEffect } from "react";
import { EditProfile } from "./EditProfile";
import { AddPost } from "./AddPost";
import { PostModal } from "./PostModal";
import { UserListModal } from "./UserListModal";
import { ReportButton } from "./ReportButton";
import { Crown } from "lucide-react";
import { usePremiumStatus } from "./AdBanner";
import { AccountSettingsModal } from "./AccountSettingsModal";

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

interface User {
  username: string;
  name: string;
  surname: string;
  profile_image_url: string;
}

export interface PostData {
  id: number;
  image: string;
  description: string;
  likes: number;
  timestamp?: Date;
  already_liked?: boolean;
  comments_count?: number;
}

export function Profile({ username }: { username: string }) {
  const [userId, setUserId] = useState<string | null>(null);
  const [currentUsername, setCurrentUsername] = useState<string | null>(null);
  const [isOwnProfile, setIsOwnProfile] = useState<boolean>(false);
  const [isFollowing, setIsFollowing] = useState<boolean>(false);
  const [selectedPost, setSelectedPost] = useState<PostData | null>(null);
  const [showFollowersModal, setShowFollowersModal] = useState(false);
  const [showFollowingModal, setShowFollowingModal] = useState(false);
  const [showAccountSettings, setShowAccountSettings] = useState(false);
  const [followersList, setFollowersList] = useState<User[]>([]);
  const [followingList, setFollowingList] = useState<User[]>([]);
  const { isPremium, loading: premiumLoading } = usePremiumStatus();


  

  useEffect(() => {
    setUserId(localStorage.getItem("user_id"));
    setCurrentUsername(localStorage.getItem("username"));
  }, []);


  useEffect(() => {
    if (currentUsername && username) {
      setIsOwnProfile(currentUsername === username);
    }
  }, [currentUsername, username]);

  const [userData, setUserData] = useState<UserData>({
    username: username || "",
    fullName: "",
    bio: "",
    postsCount: 0,
    followers: 0,
    following: 0,
    profileImage: "/api/placeholder/150/150",
  });

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [posts, setPosts] = useState<PostData[]>([]);

  // stan do kontrolowania wyswietlania modali
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [showAddPost, setShowAddPost] = useState(false);

    // Nasłuchuj eventu z reklam do otwierania edycji profilu
  useEffect(() => {
    const handleOpenEditProfile = () => {
      if (isOwnProfile) {
        setShowEditProfile(true);
      }
    };

    window.addEventListener("openEditProfile", handleOpenEditProfile);
    return () => {
      window.removeEventListener("openEditProfile", handleOpenEditProfile);
    };
  }, [isOwnProfile]);



  // Pobieranie profilu użytkownika
  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        setIsLoading(true);
        const response = await fetch(
          `http://localhost:5069/profile/name/${username}`,
          {
            method: "GET",
            credentials: "include",
            headers: {
              Accept: "application/json",
            },
          }
        );

        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(
            `Nie udało się pobrać profilu użytkownika: ${response.status} ${response.statusText}`
          );
        }

        const profileData = await response.json();
        


        setUserData({
          username: profileData.username || username || "",
          fullName: `${profileData.name || ""} ${
            profileData.surname || ""
          }`.trim(),
          bio: profileData.description || "",
          postsCount: 0,
          followers: profileData.followers_count || 0,
          following: profileData.following_count || 0,
          profileImage: profileData.profile_image_url
            ? `http://localhost${profileData.profile_image_url}`
            : "/api/placeholder/150/150",
        });

        // Ustawienie statusu obserwowania na podstawie already_followed
        setIsFollowing(profileData.already_followed || false);

        fetchUserPosts();
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Wystąpił nieoczekiwany błąd"
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchUserProfile();
  }, [username, isOwnProfile]);

  // Funkcja do pobierania postów użytkownika
  const fetchUserPosts = async () => {
    try {
      const response = await fetch(
        `http://localhost:5069/posts/user/${username}`,
        {
          method: "GET",
          credentials: "include",
          headers: {
            Accept: "application/json",
          },
        }
      );

      if (!response.ok) {
        if (response.status === 404) {
          setPosts([]);
          setUserData((prev) => ({
            ...prev,
            postsCount: 0,
          }));
          return;
        }
        throw new Error("Nie udało się pobrać postów");
      }

      const userPosts = await response.json();
      const formattedPosts = userPosts.map((post: any) => ({
        id: post.id,
        image: post.image_url ? `http://localhost${post.image_url}` : "",
        description: post.description || "",
        likes: post.likes_count || 0,
        timestamp: post.creation_timestamp
          ? new Date(post.creation_timestamp)
          : undefined,
        already_liked: post.already_liked || false,
        comments_count: post.comments_count || 0,
      }));

      setPosts(formattedPosts);
      setUserData((prev) => ({
        ...prev,
        postsCount: formattedPosts.length,
      }));
    } catch (err) {
      console.error("Błąd podczas pobierania postów:", err);
    }
  };

  // Funkcja do pobierania pojedynczego posta
  const fetchSinglePost = async (postId: number) => {
    try {
      const response = await fetch(`http://localhost:5069/posts/${postId}`, {
        method: "GET",
        credentials: "include",
        headers: {
          Accept: "application/json",
        },
      });

      if (!response.ok) {
        throw new Error("Nie udało się pobrać danych posta");
      }

      const postData = await response.json();
      return {
        id: postData.id,
        image: postData.image_url
          ? `http://localhost${postData.image_url}`
          : "",
        description: postData.description || "",
        likes: postData.likes_count || 0,
        timestamp: postData.creation_timestamp
          ? new Date(postData.creation_timestamp)
          : undefined,
        already_liked: postData.already_liked || false,
        comments_count: postData.comments_count || 0,
      };
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Wystąpił nieoczekiwany błąd"
      );
      return null;
    }
  };

  // Funkcja do pobierania listy obserwujących
  const fetchFollowers = async () => {
    try {
      const response = await fetch(
        `http://localhost:5069/profile/name/${username}/followers`,
        {
          method: "GET",
          credentials: "include",
          headers: {
            Accept: "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error("Nie udało się pobrać listy obserwujących");
      }

      const followers = await response.json();
      setFollowersList(followers);
      setShowFollowersModal(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Wystąpił nieoczekiwany błąd"
      );
    }
  };

  // Funkcja do pobierania listy obserwowanych
  const fetchFollowing = async () => {
    try {
      const response = await fetch(
        `http://localhost:5069/profile/name/${username}/following`,
        {
          method: "GET",
          credentials: "include",
          headers: {
            Accept: "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error("Nie udało się pobrać listy obserwowanych");
      }

      const following = await response.json();
      setFollowingList(following);
      setShowFollowingModal(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Wystąpił nieoczekiwany błąd"
      );
    }
  };

  // Obsługa kliknięcia w przycisk obserwuj/przestań obserwować
  const handleFollowToggle = async () => {
    try {
      const method = isFollowing ? "DELETE" : "POST";
      const response = await fetch(
        `http://localhost:5069/profile/name/${username}/follow`,
        {
          method,
          credentials: "include",
          headers: {
            Accept: "application/json",
          },
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          `Nie udało się ${
            isFollowing ? "przestań obserwować" : "obserwować"
          } użytkownika: ${errorText}`
        );
      }

      // Aktualizacja licznika obserwujących i statusu obserwowania
      setUserData((prev) => ({
        ...prev,
        followers: isFollowing ? prev.followers - 1 : prev.followers + 1,
      }));
      setIsFollowing(!isFollowing);

      // Ponowne pobranie danych profilu dla pewności
      const profileResponse = await fetch(
        `http://localhost:5069/profile/name/${username}`,
        {
          method: "GET",
          credentials: "include",
          headers: {
            Accept: "application/json",
          },
        }
      );
      if (profileResponse.ok) {
        const profileData = await profileResponse.json();
        setUserData((prev) => ({
          ...prev,
          followers: profileData.followers_count || 0,
          following: profileData.following_count || 0,
        }));
        // Aktualizacja isFollowing na podstawie najnowszych danych
        setIsFollowing(profileData.already_followed || false);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Wystąpił błąd podczas zmiany statusu obserwowania"
      );
    }
  };

  // obsluga zapisywania zmian w profilu
  const handleProfileSave = async (editedUser: UserData) => {
    // Natychmiast aktualizuj dane użytkownika
    setUserData(editedUser);
    setShowEditProfile(false);

        if (response.ok) {
          const profileData = await response.json();
          const cacheBreaker = Math.random().toString(36).substring(7);
          const newImageUrl = profileData.profile_image_url
            ? `http://localhost${profileData.profile_image_url}?v=${cacheBreaker}`
            : "/api/placeholder/150/150";
            
          setUserData(prev => ({
            ...prev,
            profileImage: newImageUrl,
          }));
          
          if (editedUser.profileImage.startsWith('blob:')) {
            URL.revokeObjectURL(editedUser.profileImage);
    // Jeśli zostało zmienione zdjęcie profilowe, odśwież profil z serwera
    if (
      editedUser.profileImageFile !== undefined ||
      editedUser.profileImage.startsWith("blob:")
    ) {
      console.log("Odświeżam profil z serwera...");

      // Krótkie opóźnienie żeby serwer zdążył zapisać plik
      setTimeout(async () => {
        try {
          const response = await fetch(
            `http://localhost:5069/profile/name/${username}`,
            {
              method: "GET",
              credentials: "include",
              headers: {
                Accept: "application/json",
              },
            }
          );

          if (response.ok) {
            const profileData = await response.json();
            const cacheBreaker = Math.random().toString(36).substring(7);
            const newImageUrl = profileData.profile_image_url
              ? `http://localhost${profileData.profile_image_url}?v=${cacheBreaker}`
              : "/api/placeholder/150/150";

            setUserData((prev) => ({
              ...prev,
              profileImage: newImageUrl,
            }));

            // Jeśli używaliśmy blob URL, zwolnij go
            if (editedUser.profileImage.startsWith("blob:")) {
              URL.revokeObjectURL(editedUser.profileImage);
            }

            console.log("Profil odświeżony z nowym zdjęciem:", newImageUrl);
          }
        } catch (err) {
          console.error("Błąd podczas odświeżania profilu:", err);
        }
      }, 500);
    }
  };

  // obsluga dodawania nowego posta
  const handlePostAdded = (newPost: PostData) => {
    setPosts([newPost, ...posts]);
    setUserData((prev) => ({
      ...prev,
      postsCount: prev.postsCount + 1,
    }));
    setShowAddPost(false);
    fetchUserPosts();
  };

  // obsluga aktualizacji posta
  const handlePostUpdated = (updatedPost: PostData) => {
    setPosts((prev) =>
      prev.map((p) => (p.id === updatedPost.id ? updatedPost : p))
    );
    setSelectedPost(updatedPost);
  };

  // obsluga usuwania posta
  const handlePostDeleted = (postId: number) => {
    setPosts((prev) => prev.filter((p) => p.id !== postId));
    setUserData((prev) => ({
      ...prev,
      postsCount: prev.postsCount - 1,
    }));
    setSelectedPost(null);
  };

  // obsluga kliknięcia w post
  const handlePostClick = async (postId: number) => {
    const postData = await fetchSinglePost(postId);
    if (postData) {
      setSelectedPost(postData);
    }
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
            src={
              userData.profileImage
                ? userData.profileImage
                : "/default-profile-img.jpg"
            }
            alt={`Zdjęcie profilowe ${userData.username}`}
            className="w-full h-full object-cover"
          />
        </div>

        {/* informacje o uzytkowniku */}
        <div className="flex-1">
          <div className="flex flex-col md:flex-row md:items-center mb-4 gap-3">
            <h1 className="text-xl font-semibold">{userData.username}</h1>
            <div className="flex gap-3">
              {isOwnProfile ? (
                <>
                  <button
                    onClick={() => setShowEditProfile(true)}
                    className="px-4 py-1 bg-blue-500 text-white rounded font-medium text-sm"
                  >
                    Edytuj profil
                  </button>
                  <button
                    onClick={() => setShowAccountSettings(true)}
                    className="px-2 py-1 bg-gray-500 text-white rounded font-medium text-sm"
                    title="Ustawienia konta"
                  >
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      strokeWidth="2"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                    </svg>
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={handleFollowToggle}
                    className={`px-4 py-1 ${
                      isFollowing
                        ? "bg-gray-300 text-black"
                        : "bg-blue-500 text-white"
                    } rounded font-medium text-sm`}
                  >
                    {isFollowing ? "Przestań obserwować" : "Obserwuj"}
                  </button>

                  {/* Report button for non-own profiles */}
                  <ReportButton
                    type="user"
                    targetId={userData.username}
                    targetName={userData.username}
                    variant="button"
                    className="text-xs"
                  />
                </>
              )}
            </div>
          </div>

          {/* statystyki */}
          <div className="flex gap-6 mb-4 justify-center md:justify-start">
            <div>
              <span className="font-semibold">{userData.postsCount}</span> Posty
            </div>
            <div
              className="cursor-pointer hover:underline"
              onClick={fetchFollowers}
            >
              <span className="font-semibold">{userData.followers}</span>{" "}
              Obserwujących
            </div>
            <div
              className="cursor-pointer hover:underline"
              onClick={fetchFollowing}
            >
              <span className="font-semibold">{userData.following}</span>{" "}
              Obserwowani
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
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M12 6v6m0 0v6m0-6h6m-6 0H6"
              ></path>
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
            <p className="text-sm mt-2">
              Kliknij przycisk "Dodaj nowy post", aby dodać zdjęcie
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-1">
            {posts.map((post) => (
              <div
                key={post.id}
                className="aspect-square bg-gray-200 relative group cursor-pointer"
                onClick={() => handlePostClick(post.id)}
              >
                <img
                  src={post.image}
                  alt={`Post ${post.id}`}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black bg-opacity-30 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity pointer-events-none">
                  <span className="flex items-center mx-2">
                    <svg
                      className="w-5 h-5 mr-1"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                    </svg>
                    {post.likes}
                  </span>
                  <span className="flex items-center mx-2">
                    <svg
                      className="w-5 h-5 mr-1"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      strokeWidth="2"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                      />
                    </svg>
                    {post.comments_count || 0}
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
          onRefetch={fetchUserPosts}
        />
      )}

      {/* modal do wyświetlania szczegółów posta */}
      {selectedPost && (
        <PostModal
          post={selectedPost}
          isOwnPost={isOwnProfile}
          onClose={() => setSelectedPost(null)}
          onPostUpdated={handlePostUpdated}
          onPostDeleted={handlePostDeleted}
        />
      )}

      {/* modal ustawień konta */}
      {showAccountSettings && (
        <AccountSettingsModal
          userId={userId || ""}
          username={username}
          onClose={() => setShowAccountSettings(false)}
        />
      )}

      {/* modale dla obserwujących i obserwowanych */}
      <UserListModal
        isOpen={showFollowersModal}
        onClose={() => setShowFollowersModal(false)}
        users={followersList}
        title="Obserwujący"
      />
      <UserListModal
        isOpen={showFollowingModal}
        onClose={() => setShowFollowingModal(false)}
        users={followingList}
        title="Obserwowani"
      />
    </div>
  );
}
