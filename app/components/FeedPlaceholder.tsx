import { useState, useEffect } from "react";
import PostFetcher from "./PostFetcher";
import Post from "./Post";
import { PostModal } from "./PostModal";

interface Post {
  id: string;
  author_username: string;
  author_surname: string;
  image_url: string;
  description: string;
  create_timestamp: string;
  author_name: string;
  likes_count: number;
  already_liked: boolean;
  author_profile_image_url: string;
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

export default function Feed() {
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [isOwnPost, setIsOwnPost] = useState(false);
  const [refetchFunction, setRefetchFunction] = useState<(() => void) | null>(null);

    useEffect(() => {
    if (refetchFunction) {
      (window as any).feedRefetch = refetchFunction;
    }
    return () => {
      delete (window as any).feedRefetch;
    };
  }, [refetchFunction]);

  const handleCommentClick = async (postId: string) => {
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
        likes_count: postData.likes_count,
        already_liked: postData.already_liked,
        author_profile_image_url: postData.author_profile_image_url,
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

  return (
    <div className="flex flex-col items-center w-full space-y-6">
      <PostFetcher>
        {({ posts, loading, refetch }) => {
          // Ustaw funkcję refetch po pierwszym renderze
          if (!refetchFunction) {
            setRefetchFunction(() => refetch);
          }
          
          return (
            <>
              {loading
                ? [...Array(5)].map((_, i) => (
                    <div
                      key={i}
                      className="w-full max-w-[414px] aspect-[4/5] bg-gray-200 rounded-xl animate-pulse"
                    />
                  ))
                : posts.map((post) => (
                    <Post
                      key={post.id}
                      post={post}
                      onCommentClick={handleCommentClick}
                    />
                  ))}
            </>
          );
        }}
      </PostFetcher>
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
  );
}
