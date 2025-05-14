import { useState } from "react";

interface Post {
  id: string;
  author_id: string;
  image_url: string;
  description: string;
  create_timestamp: string;
  author_name: string;
  likes_count: number;
}

interface PostProps {
  post: Post;
}

export default function Post({ post }: PostProps) {
  const [likesCount, setLikesCount] = useState(post.likes_count);
  const [isLiked, setIsLiked] = useState(false);

  const handleHeartClick = async () => {
    if (isLiked) {
      // Unlike the post (already confirmed as liked)
      try {
        console.log(`Unliking post ${post.id}`);
        const response = await fetch(
          `http://localhost:5069/posts/${post.id}/like`,
          {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
          }
        );
        if (!response.ok) {
          const error = await response.json();
          console.error("Unlike error response:", error);
          throw new Error(error.error || "Nie udało się cofnąć polubienia");
        }
        setLikesCount(likesCount - 1);
        setIsLiked(false);
        console.log(`Unliked post ${post.id}, new count: ${likesCount - 1}`);
      } catch (err) {
        const error = err as Error;
        console.error("Unlike catch error:", error.message);
        alert(error.message);
      }
    } else {
      // Check like status or like the post
      try {
        console.log(`Checking/liking post ${post.id}`);
        const response = await fetch(
          `http://localhost:5069/posts/${post.id}/like`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
          }
        );
        if (!response.ok) {
          const error = await response.json();
          if (error.error === "you already liked this post") {
            setIsLiked(true); // Old or existing like (red heart)
            console.log(`Post ${post.id} already liked, setting isLiked: true`);
            return;
          }
          console.error("Like error response:", error);
          throw new Error(error.error || "Nie udało się polubić posta");
        }
        setLikesCount(likesCount + 1);
        setIsLiked(true); // New like (red heart)
        console.log(`Liked post ${post.id}, new count: ${likesCount + 1}`);
      } catch (err) {
        const error = err as Error;
        console.error("Like catch error:", error.message);
        // Suppress alert for "you already liked" to avoid confusion
        if (error.message !== "you already liked this post") {
          alert(error.message);
        }
      }
    }
  };

  return (
    <div className="w-full max-w-[414px] bg-white rounded-xl shadow-sm overflow-hidden">
      <img
        src={`http://localhost${post.image_url}`}
        alt="Post"
        className="w-full aspect-square object-cover"
      />
      <div className="p-4">
        <h3 className="text-lg font-semibold">{post.author_name}</h3>
        <p className="text-gray-600 text-sm">{post.description}</p>
        <p className="text-gray-400 text-xs mt-2">
          {new Date(post.create_timestamp).toLocaleDateString()}
        </p>
        <div className="flex items-center mt-2">
          <button
            onClick={handleHeartClick}
            className="flex items-center space-x-1 text-gray-600 hover:text-red-500"
          >
            {isLiked ? (
              <svg
                className="w-5 h-5 text-red-500"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
            ) : (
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
                  d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
                />
              </svg>
            )}
            <span>{likesCount} </span>
          </button>
        </div>
      </div>
    </div>
  );
}
