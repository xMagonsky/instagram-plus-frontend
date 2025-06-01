import { useState } from "react";
import { NavLink } from "react-router";
import { ReportButton } from "./ReportButton";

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

interface PostProps {
  post: Post;
  onCommentClick?: (postId: string) => void; // Updated to pass postId
}

export default function Post({ post, onCommentClick }: PostProps) {
  const [likesCount, setLikesCount] = useState(post.likes_count);
  const [isLiked, setIsLiked] = useState(post.already_liked);
  const currentUsername = localStorage.getItem("username");
  const isOwnPost = currentUsername === post.author_username;

  const handleHeartClick = async () => {
    if (isLiked) {
      try {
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
          throw new Error(error.error || "Nie udało się cofnąć polubienia");
        }
        setLikesCount((prev) => prev - 1);
        setIsLiked(false);
      } catch (err) {
        const error = err as Error;
        alert(error.message);
      }
    } else {
      try {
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
          throw new Error(error.error || "Nie udało się polubić posta");
        }
        setLikesCount((prev) => prev + 1);
        setIsLiked(true);
      } catch (err) {
        const error = err as Error;
        alert(error.message);
      }
    }
  };

  return (
    <div className="w-full max-w-[414px] bg-white rounded-xl shadow-sm overflow-hidden">
      {/* Profile picture and username as a single clickable area */}
      <div className="flex items-center justify-between p-4">
        <NavLink
          to={`/profile/${post.author_username}`}
          className="flex items-center hover:bg-gray-100 transition-colors rounded-lg p-1 -m-1"
        >
          <img
            src={
              post.author_profile_image_url
                ? `http://localhost${post.author_profile_image_url}`
                : "https://via.placeholder.com/32"
            }
            alt={`${post.author_username}'s profile`}
            className="w-8 h-8 rounded-full object-cover mr-2"
          />
          <span className="font-semibold text-sm">{post.author_username}</span>
        </NavLink>
        
        {/* Report button - only show if not own post */}
        {!isOwnPost && (
          <ReportButton
            type="post"
            targetId={parseInt(post.id)}
            targetName={`${post.author_username}: ${post.description.slice(0, 30)}${post.description.length > 30 ? '...' : ''}`}
            variant="menu"
          />
        )}
      </div>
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
        <div className="flex items-center mt-2 space-x-4">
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
            <span>{likesCount}</span>
          </button>
          <button
            onClick={() => onCommentClick?.(post.id)}
            className="flex items-center space-x-1 text-gray-600 hover:text-blue-500"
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
                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
              />
            </svg>
            <span>{post.comments_count}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
