import { useState } from "react";
import type { PostData } from "./Profile";

interface PostModalProps {
  post: PostData;
  isOwnPost: boolean;
  onClose: () => void;
  onPostUpdated: (updatedPost: PostData) => void;
  onPostDeleted: (postId: number) => void;
}

export function PostModal({
  post,
  isOwnPost,
  onClose,
  onPostUpdated,
  onPostDeleted,
}: PostModalProps) {
  const [description, setDescription] = useState(post.description);
  const [isEditing, setIsEditing] = useState(false);
  const [likesCount, setLikesCount] = useState(post.likes);
  const [isLiked, setIsLiked] = useState(post.already_liked || false);
  const [isLikeLoading, setIsLikeLoading] = useState(false);
  const [isEditLoading, setIsEditLoading] = useState(false);
  const [isDeleteLoading, setIsDeleteLoading] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSaveEdit = async () => {
    if (!description.trim()) {
      setError("Opis nie może być pusty");
      return;
    }

    setIsEditLoading(true);
    setError(null);

    try {
      const response = await fetch(`http://localhost:5069/posts/${post.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ description }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Nie udało się zaktualizować posta");
      }

      const updatedPost: PostData = {
        ...post,
        description,
        likes: likesCount,
        already_liked: isLiked,
      };
      onPostUpdated(updatedPost);
      setIsEditing(false);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Wystąpił błąd");
    } finally {
      setIsEditLoading(false);
    }
  };

  const handleDelete = async () => {
    setShowDeleteConfirm(true);
  };

  const confirmDelete = async () => {
    setIsDeleteLoading(true);
    setError(null);

    try {
      const response = await fetch(`http://localhost:5069/posts/${post.id}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Nie udało się usunąć posta");
      }

      onPostDeleted(post.id);
      setShowDeleteConfirm(false);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Wystąpił błąd");
    } finally {
      setIsDeleteLoading(false);
    }
  };

  const cancelDelete = () => {
    setShowDeleteConfirm(false);
  };

  const handleLikeToggle = async () => {
    setIsLikeLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `http://localhost:5069/posts/${post.id}/like`,
        {
          method: isLiked ? "DELETE" : "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.error ||
            `Nie udało się ${isLiked ? "cofnąć polubienia" : "polubić posta"}`
        );
      }

      const newLikesCount = isLiked ? likesCount - 1 : likesCount + 1;
      const newIsLiked = !isLiked;

      setLikesCount(newLikesCount);
      setIsLiked(newIsLiked);
      onPostUpdated({
        ...post,
        likes: newLikesCount,
        already_liked: newIsLiked,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Wystąpił błąd");
    } finally {
      setIsLikeLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4 font-sans">
      <div className="bg-white rounded-2xl p-6 w-full max-w-2xl flex flex-col md:flex-row gap-4">
        {/* Post Image */}
        <div className="md:w-1/2">
          <img
            src={post.image}
            alt={`Post ${post.id}`}
            className="w-full h-96 object-cover rounded-xl"
          />
        </div>

        {/* Post Details */}
        <div className="md:w-1/2 flex flex-col">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-900">
              Szczegóły posta
            </h2>
            <button
              type="button"
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700"
              disabled={isEditLoading || isDeleteLoading}
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

          {isEditing ? (
            <div className="flex-1">
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-200 resize-none"
                rows={4}
                placeholder="Edytuj opis..."
                disabled={isEditLoading}
              />
              <div className="flex justify-end gap-3 mt-2">
                <button
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 border rounded text-sm"
                  disabled={isEditLoading}
                >
                  Anuluj
                </button>
                <button
                  onClick={handleSaveEdit}
                  className={`px-4 py-2 bg-blue-500 text-white rounded text-sm ${
                    isEditLoading ? "opacity-70 cursor-not-allowed" : ""
                  }`}
                  disabled={isEditLoading}
                >
                  {isEditLoading ? "Zapisywanie..." : "Zapisz"}
                </button>
              </div>
            </div>
          ) : (
            <div className="flex-1">
              <p className="text-gray-600 text-sm mb-4">
                {description || "Brak opisu"}
              </p>
              <div className="flex items-center mb-4 space-x-4">
                <button
                  onClick={handleLikeToggle}
                  className={`flex items-center space-x-1 text-gray-600 hover:text-red-500 ${
                    isLikeLoading ? "opacity-70 cursor-not-allowed" : ""
                  }`}
                  disabled={isLikeLoading}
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
                <div className="flex items-center space-x-1 text-gray-600">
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
                  <span>{post.comments_count || 0}</span>
                </div>
              </div>
              {isOwnPost && (
                <div className="flex justify-end gap-3">
                  <button
                    onClick={() => setIsEditing(true)}
                    className="px-4 py-2 bg-blue-500 text-white rounded text-sm"
                    disabled={isEditLoading || isDeleteLoading}
                  >
                    Edytuj
                  </button>
                  <button
                    onClick={handleDelete}
                    className={`px-4 py-2 bg-red-500 text-white rounded text-sm ${
                      isDeleteLoading ? "opacity-70 cursor-not-allowed" : ""
                    }`}
                    disabled={isDeleteLoading}
                  >
                    {isDeleteLoading ? "Usuwanie..." : "Usuń"}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Custom Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-60 p-4 font-sans">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Potwierdź usunięcie
            </h3>
            <p className="text-gray-600 text-sm mb-6">
              Czy na pewno chcesz usunąć ten post? Tej akcji nie można cofnąć.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={cancelDelete}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded text-sm hover:bg-gray-100"
                disabled={isDeleteLoading}
              >
                Anuluj
              </button>
              <button
                onClick={confirmDelete}
                className={`px-4 py-2 bg-red-500 text-white rounded text-sm ${
                  isDeleteLoading
                    ? "opacity-70 cursor-not-allowed"
                    : "hover:bg-red-600"
                }`}
                disabled={isDeleteLoading}
              >
                {isDeleteLoading ? "Usuwanie..." : "Usuń"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
