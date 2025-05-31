import { useState, useEffect } from "react";
import { Search as SearchIcon, User, Image, Clock, X } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router";

interface SearchUser {
  username: string;
  name: string;
  surname: string;
  description: string;
  profile_image_url: string;
  gender: string;
  birth_date: string;
  creation_timestamp: string;
  followers_count: number;
  following_count: number;
  already_followed: boolean;
}

interface SearchPost {
  id: number;
  author_username: string;
  image_url: string;
  description: string;
  create_timestamp: string;
  author_name: string;
  author_surname: string;
  author_profile_image_url: string;
  likes_count: number;
  already_liked: boolean;
  comments_count: number;
}

interface SearchResponse {
  users: SearchUser[];
  posts: SearchPost[];
}

interface PostData {
  id: number;
  image: string;
  description: string;
  likes: number;
  timestamp?: Date;
  already_liked?: boolean;
  comments_count?: number;
}

import { PostModal } from "./PostModal";

export function Search() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [results, setResults] = useState<SearchResponse>({ users: [], posts: [] });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"all" | "users" | "posts">("all");
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [selectedPost, setSelectedPost] = useState<PostData | null>(null);
  const [isOwnPost, setIsOwnPost] = useState(false);
  const [isLoadingPost, setIsLoadingPost] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const savedHistory = localStorage.getItem("searchHistory");
    if (savedHistory) {
      try {
        setSearchHistory(JSON.parse(savedHistory));
      } catch (error) {
        console.error("Error loading search history:", error);
      }
    }
  }, []);

  useEffect(() => {
    const urlQuery = searchParams.get("q");
    if (urlQuery && urlQuery !== query) {
      setQuery(urlQuery);
    }
  }, [searchParams]);

  useEffect(() => {
    if (query.trim().length === 0) {
      setResults({ users: [], posts: [] });
      setShowHistory(true);
      setError(null);
      if (searchParams.get("q")) {
        setSearchParams({});
      }
      return;
    }

    setShowHistory(false);

    setSearchParams({ q: query });

    const timeoutId = setTimeout(() => {
      performSearch(query);
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [query]);

  const performSearch = async (searchQuery: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `http://localhost:5069/search?q=${encodeURIComponent(searchQuery)}`,
        {
          method: "GET",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Błąd podczas wyszukiwania");
      }

      const data: SearchResponse = await response.json();
      setResults(data);

      if (data.users.length > 0 || data.posts.length > 0) {
        addToSearchHistory(searchQuery);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Wystąpił błąd podczas wyszukiwania");
      setResults({ users: [], posts: [] });
    } finally {
      setIsLoading(false);
    }
  };

  const addToSearchHistory = (searchQuery: string) => {
    const trimmedQuery = searchQuery.trim();
    if (trimmedQuery.length === 0) return;

    setSearchHistory((prev) => {
      const filtered = prev.filter(item => item.toLowerCase() !== trimmedQuery.toLowerCase());
      const newHistory = [trimmedQuery, ...filtered].slice(0, 10);
      
      localStorage.setItem("searchHistory", JSON.stringify(newHistory));
      
      return newHistory;
    });
  };

  const removeFromHistory = (itemToRemove: string) => {
    setSearchHistory((prev) => {
      const newHistory = prev.filter(item => item !== itemToRemove);
      localStorage.setItem("searchHistory", JSON.stringify(newHistory));
      return newHistory;
    });
  };

  const clearHistory = () => {
    setSearchHistory([]);
    localStorage.removeItem("searchHistory");
  };

  const handleHistoryClick = (historyItem: string) => {
    setQuery(historyItem);
    setShowHistory(false);
  };

  const handleUserClick = (username: string) => {
    navigate(`/profile/${username}`);
  };

  const handlePostClick = async (postId: number) => {
    setError(null);
    setIsLoadingPost(true);
    
    try {
      const response = await fetch(`http://localhost:5069/posts/${postId}`, {
        method: "GET",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Nie udało się pobrać danych posta");
      }
      
      const postData = await response.json();
      const currentUserId = localStorage.getItem("user_id");
      
      console.log("Post data received:", postData);
      
      setSelectedPost({
        id: postData.id,
        image: `http://localhost${postData.image_url}`,
        description: postData.description,
        likes: postData.likes_count,
        timestamp: new Date(postData.creation_timestamp),
        already_liked: postData.already_liked,
        comments_count: postData.comments_count || 0,
      });
      
      const authorId = postData.author_id || postData.creator_id || postData.user_id;
      console.log("Author ID:", authorId, "Current User ID:", currentUserId);
      
      if (authorId && currentUserId) {
        setIsOwnPost(currentUserId === authorId.toString());
      } else {
        setIsOwnPost(false);
        console.warn("Missing author_id or currentUserId", { authorId, currentUserId });
      }
    } catch (err) {
      console.error("Błąd podczas pobierania posta:", err);
      setError(err instanceof Error ? err.message : "Nie udało się otworzyć posta");
    } finally {
      setIsLoadingPost(false);
    }
  };

  const handlePostUpdated = (updatedPost: PostData) => {
    setSelectedPost(updatedPost);
    setError(null);
    if (query.trim().length > 0) {
      performSearch(query);
    }
  };

  const handlePostDeleted = (postId: number) => {
    setSelectedPost(null);
    setError(null);
    if (query.trim().length > 0) {
      performSearch(query);
    }
  };

  const handleModalClose = () => {
    setSelectedPost(null);
  };

  const handleQueryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value);
    if (error && error.includes("post")) {
      setError(null);
    }
  };

  const filteredUsers = results.users;
  const filteredPosts = results.posts;

  const hasResults = filteredUsers.length > 0 || filteredPosts.length > 0;
  const showUsers = activeTab === "all" || activeTab === "users";
  const showPosts = activeTab === "all" || activeTab === "posts";

  return (
    <div className="max-w-4xl mx-auto p-4">
      {/* Search Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-4">Wyszukiwanie</h1>
        
        {/* Search Input */}
        <div className="relative">
          <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Wyszukaj użytkowników i posty..."
            value={query}
            onChange={handleQueryChange}
            onFocus={() => {
              if (query.trim().length === 0 && searchHistory.length > 0) {
                setShowHistory(true);
              }
            }}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            autoFocus
          />
          
          {/* Clear button */}
          {query.length > 0 && (
            <button
              onClick={() => {
                setQuery("");
                setShowHistory(searchHistory.length > 0);
                setError(null); // Clear errors when clearing search
              }}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Search History */}
        {showHistory && searchHistory.length > 0 && (
          <div className="mt-2 bg-white border border-gray-200 rounded-lg shadow-lg">
            <div className="flex items-center justify-between p-3 border-b border-gray-100">
              <h3 className="text-sm font-medium text-gray-900 flex items-center">
                <Clock className="w-4 h-4 mr-2" />
                Historia wyszukiwań
              </h3>
              <button
                onClick={clearHistory}
                className="text-xs text-blue-600 hover:text-blue-800"
              >
                Wyczyść wszystkie
              </button>
            </div>
            <div className="max-h-48 overflow-y-auto">
              {searchHistory.map((item, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between px-3 py-2 hover:bg-gray-50 cursor-pointer"
                  onClick={() => handleHistoryClick(item)}
                >
                  <div className="flex items-center">
                    <Clock className="w-4 h-4 mr-3 text-gray-400" />
                    <span className="text-sm text-gray-700">{item}</span>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      removeFromHistory(item);
                    }}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tabs */}
        {hasResults && !showHistory && (
          <div className="flex space-x-1 mt-4 bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setActiveTab("all")}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                activeTab === "all"
                  ? "bg-white text-blue-600 shadow-sm"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              Wszystko ({filteredUsers.length + filteredPosts.length})
            </button>
            <button
              onClick={() => setActiveTab("users")}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                activeTab === "users"
                  ? "bg-white text-blue-600 shadow-sm"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              <User className="w-4 h-4 inline mr-1" />
              Użytkownicy ({filteredUsers.length})
            </button>
            <button
              onClick={() => setActiveTab("posts")}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                activeTab === "posts"
                  ? "bg-white text-blue-600 shadow-sm"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              <Image className="w-4 h-4 inline mr-1" />
              Posty ({filteredPosts.length})
            </button>
          </div>
        )}
      </div>

      {/* Loading State */}
      {(isLoading || isLoadingPost) && (
        <div className="flex justify-center items-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          <span className="ml-3 text-gray-600">
            {isLoadingPost ? "Ładowanie posta..." : "Wyszukiwanie..."}
          </span>
        </div>
      )}

      {/* Error State - Only show if not loading and error exists */}
      {error && !isLoading && !isLoadingPost && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4 flex items-center justify-between">
          <span>{error}</span>
          <button
            onClick={() => setError(null)}
            className="text-red-700 hover:text-red-900 ml-4"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Empty State */}
      {query.trim().length === 0 && !showHistory && (
        <div className="text-center py-12">
          <SearchIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Zacznij wyszukiwanie
          </h3>
          <p className="text-gray-600">
            Wpisz tekst, aby wyszukać użytkowników i posty
          </p>
        </div>
      )}

      {/* No Results */}
      {query.trim().length > 0 && !isLoading && !hasResults && !error && !showHistory && (
        <div className="text-center py-12">
          <SearchIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Brak wyników
          </h3>
          <p className="text-gray-600">
            Nie znaleziono żadnych użytkowników ani postów dla "{query}"
          </p>
        </div>
      )}

      {/* Results */}
      {hasResults && !isLoading && !showHistory && (
        <div className="space-y-6">
          {/* Users Section */}
          {showUsers && filteredUsers.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold mb-4 flex items-center">
                <User className="w-5 h-5 mr-2" />
                Użytkownicy
                {activeTab !== "users" && filteredUsers.length > 3 && (
                  <button
                    onClick={() => setActiveTab("users")}
                    className="ml-auto text-sm text-blue-600 hover:text-blue-800"
                  >
                    Zobacz wszystkich
                  </button>
                )}
              </h2>
              <div className="space-y-3">
                {(activeTab === "users" ? filteredUsers : filteredUsers.slice(0, 3)).map((user) => (
                  <div
                    key={user.username}
                    onClick={() => handleUserClick(user.username)}
                    className="flex items-center p-4 bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow cursor-pointer border"
                  >
                    <img
                      src={
                        user.profile_image_url
                          ? `http://localhost${user.profile_image_url}`
                          : "https://via.placeholder.com/48"
                      }
                      alt={`Zdjęcie profilowe ${user.username}`}
                      className="w-12 h-12 rounded-full object-cover mr-4"
                    />
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900">
                        {user.username}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {user.name} {user.surname}
                      </p>
                      {user.description && (
                        <p className="text-sm text-gray-500 mt-1 truncate">
                          {user.description}
                        </p>
                      )}
                      <p className="text-xs text-gray-400 mt-1">
                        {user.followers_count} obserwujących
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Posts Section */}
          {showPosts && filteredPosts.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold mb-4 flex items-center">
                <Image className="w-5 h-5 mr-2" />
                Posty
                {activeTab !== "posts" && filteredPosts.length > 6 && (
                  <button
                    onClick={() => setActiveTab("posts")}
                    className="ml-auto text-sm text-blue-600 hover:text-blue-800"
                  >
                    Zobacz wszystkie
                  </button>
                )}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {(activeTab === "posts" ? filteredPosts : filteredPosts.slice(0, 6)).map((post) => (
                  <div
                    key={post.id}
                    onClick={() => handlePostClick(post.id)}
                    className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow cursor-pointer border overflow-hidden"
                  >
                    <img
                      src={`http://localhost${post.image_url}`}
                      alt={`Post od ${post.author_username}`}
                      className="w-full h-48 object-cover"
                    />
                    <div className="p-3">
                      <div className="flex items-center mb-2">
                        <img
                          src={
                            post.author_profile_image_url
                              ? `http://localhost${post.author_profile_image_url}`
                              : "https://via.placeholder.com/24"
                          }
                          alt={`${post.author_username} avatar`}
                          className="w-6 h-6 rounded-full object-cover mr-2"
                        />
                        <span className="text-sm font-medium text-gray-900">
                          {post.author_username}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 truncate mb-2">
                        {post.description}
                      </p>
                      <div className="flex items-center text-xs text-gray-500">
                        <span>{post.likes_count} polubień</span>
                        <span className="mx-1">•</span>
                        <span>{post.comments_count} komentarzy</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Post Modal */}
      {selectedPost && (
        <PostModal
          post={selectedPost}
          isOwnPost={isOwnPost}
          onClose={handleModalClose}
          onPostUpdated={handlePostUpdated}
          onPostDeleted={handlePostDeleted}
        />
      )}
    </div>
  );
}