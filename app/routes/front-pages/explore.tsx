import { useState } from "react";
import { Grid } from "lucide-react";
import Navbar from "../../components/Navbar";
import { NavLink } from "react-router";
import PostFetcher from "../../components/PostFetcher";
import { PostModal } from "../../components/PostModal";
import { ReportButton } from "../../components/ReportButton";

interface Post {
  id: string;
  author_username: string;
  author_surname: string;
  image_url: string;
  description: string;
  create_timestamp: string;
  author_name: string;
  author_profile_image_url: string;
  likes_count: number;
  already_liked: boolean;
  comments_count: number;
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

export default function Explore() {
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [isOwnPost, setIsOwnPost] = useState(false);

  const handlePostClick = async (postId: string) => {
    try {
      const response = await fetch(`http://localhost:5069/posts/${postId}`, {
        method: "GET",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
      });
      if (!response.ok) {
        throw new Error("Nie udało się pobrać danych posta");
      }
      const postData = await response.json();
      const currentUserId = localStorage.getItem("user_id");
      setSelectedPost({
        id: postData.id,
        author_username: postData.author_username,
        author_surname: postData.author_surname,
        image_url: `http://localhost${postData.image_url}`,
        description: postData.description,
        create_timestamp: postData.creation_timestamp,
        author_name: postData.author_name,
        author_profile_image_url: postData.author_profile_image_url,
        likes_count: postData.likes_count,
        already_liked: postData.already_liked,
        comments_count: postData.comments_count || 0,
      });
      setIsOwnPost(currentUserId === postData.author_id.toString());
    } catch (err) {
      console.error("Błąd podczas pobierania posta:", err);
    }
  };

  const handlePostUpdated = (updatedPost: PostData) => {
    setSelectedPost((prev) =>
      prev
        ? {
            ...prev,
            image_url: updatedPost.image,
            description: updatedPost.description,
            likes_count: updatedPost.likes,
            already_liked: updatedPost.already_liked || false,
            comments_count: updatedPost.comments_count || 0,
          }
        : null
    );
  };

  const handlePostDeleted = (postId: number) => {
    setSelectedPost(null);
  };

  const isCurrentUserPost = (post: Post) => {
    const currentUsername = localStorage.getItem("username");
    return currentUsername === post.author_username;
  };

  return (
    <PostFetcher>
      {({ posts, loading }) => (
        <div className="flex flex-col min-h-screen bg-gray-100">
          <Navbar />
          <div className="flex-1 py-6 px-1 max-w-full mx-auto w-full">
            <div className="flex items-center mb-6">
              <Grid className="mr-2 text-gray-700" />
              <h1 className="text-2xl font-semibold text-gray-900">Odkrywaj</h1>
            </div>
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                {[...Array(8)].map((_, index) => (
                  <div
                    key={index}
                    className="aspect-square bg-gray-200 rounded-lg animate-pulse"
                  />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                {posts.map((post) => (
                  <div
                    key={post.id}
                    className="aspect-square rounded-lg overflow-hidden cursor-pointer group"
                    onClick={() => handlePostClick(post.id)}
                  >
                    <div className="relative w-full h-full">
                      <img
                        src={`http://localhost${post.image_url}`}
                        alt={`Post by ${post.author_name}`}
                        className="object-cover w-full h-full"
                      />
                      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm bg-opacity-0 group-hover:bg-opacity-50 transition-all flex flex-col items-center justify-center opacity-0 group-hover:opacity-100">
                        {/* Report button - top right corner */}
                        {!isCurrentUserPost(post) && (
                          <div 
                            className="absolute top-2 right-2"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <ReportButton
                              type="post"
                              targetId={parseInt(post.id)}
                              targetName={`${post.author_username}: ${post.description.slice(0, 30)}${post.description.length > 30 ? '...' : ''}`}
                              variant="icon"
                              className="bg-white bg-opacity-20 hover:bg-opacity-40 text-white hover:text-red-300"
                            />
                          </div>
                        )}
                        
                        {/* Profile link */}
                        <NavLink
                          to={`/profile/${post.author_username}`}
                          className="flex items-center mb-2 hover:bg-gray-800 hover:bg-opacity-20 transition-colors rounded-lg p-2"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <img
                            src={
                              post.author_profile_image_url
                                ? `http://localhost${post.author_profile_image_url}`
                                : "/default-profile-img.jpg"
                            }
                            alt={`${post.author_username}'s profile`}
                            className="w-8 h-8 rounded-full object-cover mr-2"
                          />
                          <p className="text-white text-sm font-medium hover:underline">
                            {post.author_username}
                          </p>
                        </NavLink>
                        
                        {/* Description */}
                        <p className="text-white text-xs text-center px-2 line-clamp-2">
                          {post.description}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {posts.length === 0 && !loading && (
              <div className="flex justify-center items-center h-40">
                <p className="text-gray-500 text-lg">
                  Brak postów do wyświetlenia
                </p>
              </div>
            )}
          </div>
          {selectedPost && (
            <PostModal
              post={{
                id: parseInt(selectedPost.id),
                image: selectedPost.image_url,
                description: selectedPost.description,
                likes: selectedPost.likes_count,
                already_liked: selectedPost.already_liked,
                comments_count: selectedPost.comments_count,
              }}
              isOwnPost={isOwnPost}
              onClose={() => setSelectedPost(null)}
              onPostUpdated={handlePostUpdated}
              onPostDeleted={handlePostDeleted}
            />
          )}
        </div>
      )}
    </PostFetcher>
  );
}
