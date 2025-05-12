
import { useState, useRef } from "react";
import type { ChangeEvent, FormEvent } from "react";

// definicja typow
interface PostData {
  id: number;
  image: string;
  description: string;
  likes: number;
  timestamp: Date;
}

interface AddPostProps {
  onPostAdded: (post: PostData) => void;
  onCancel: () => void;
}

export function AddPost({ onPostAdded, onCancel }: AddPostProps) {
  const [image, setImage] = useState<File | null>(null);
  const [description, setDescription] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // tworzenie URL dla podgladu zdjecia
      const imageUrl = URL.createObjectURL(file);
      setPreviewUrl(imageUrl);
      setImage(file);
    }
  };

  //obsluga wyslania formluarza
  const handleSubmit = (e:  FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (!image) {
      setError("Wybierz zdjęcie.");
      return;
    }
    
    // tutaj normalnie bylby kod do wyslania zdjecia i opisu na serwer
    // obiekt symulujacy nowy post
    const newPost: PostData = {
      id: Date.now(), // tymczasowy unikalny identyfikator
      image: previewUrl,
      description: description,
      likes: 0,
      timestamp: new Date()
    };
    
    onPostAdded(newPost);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg p-6 w-full max-w-lg">
        <h2 className="text-xl font-semibold mb-4">Dodaj nowy post</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Wybór zdjęcia */}
          {!previewUrl ? (
            <div
              className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
            >
              <div className="flex flex-col items-center">
                <svg
                  className="w-12 h-12 text-gray-400 mb-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                  />
                </svg>
                <p className="text-sm text-gray-500">
                  Kliknij, aby wybrać zdjęcie do dodania
                </p>
              </div>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImageSelect}
                accept="image/*"
                className="hidden"
              />
            </div>
          ) : (
            <div className="relative">
              <img
                src={previewUrl}
                alt="Podgląd zdjęcia"
                className="w-full h-64 object-contain bg-gray-100 rounded"
              />
              <button
                type="button"
                onClick={() => {
                  setPreviewUrl("");
                  setImage(null);
                }}
                className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full"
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
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
          )}

          {/* Opis */}
          <div>
            <label className="block text-sm font-medium mb-1">Opis</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 border rounded"
              rows={3}
              placeholder="Dodaj opis..."
            />
          </div>

          {/* Błąd */}
          {error && <p className="text-red-500 text-sm">{error}</p>}

          {/* Przyciski akcji */}
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 border rounded text-sm"
            >
              Anuluj
            </button>
            <button
              type="submit"
              disabled={!image}
              className={`px-4 py-2 text-white rounded text-sm ${
                image
                  ? "bg-blue-500 hover:bg-blue-600"
                  : "bg-blue-300 cursor-not-allowed"
              }`}
            >
              Opublikuj
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}