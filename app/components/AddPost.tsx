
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

  // Sprawdzenie, czy przycisk powinien być aktywny
  const isButtonEnabled = image && description.trim();
  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4 font-sans">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-lg">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Nowy post</h2>
          <button
            type="button"
            onClick={onCancel}
            className="text-gray-500 hover:text-gray-700"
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

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Wybór zdjęcia */}
          {!previewUrl ? (
            <div
              className="border border-gray-200 rounded-xl p-8 text-center cursor-pointer bg-gray-50 hover:bg-gray-100 transition"
              onClick={() => fileInputRef.current?.click()}
            >
              <div className="flex flex-col items-center">
                <svg
                  className="w-16 h-16 text-gray-400 mb-3"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.5"
                    d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.5"
                    d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
                <p className="text-sm text-gray-600 font-medium">
                  Wybierz zdjęcie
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
                className="w-full h-80 object-cover rounded-xl"
              />
              <button
                type="button"
                onClick={() => {
                  setPreviewUrl("");
                  setImage(null);
                }}
                className="absolute top-3 right-3 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-70 transition"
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
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-200 resize-none"
              rows={4}
              placeholder="Napisz podpis..."
            />
          </div>

          {/* Błąd */}
          {error && <p className="text-red-500 text-sm font-medium">{error}</p>}

          {/* Przyciski akcji */}
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="submit"
              disabled={!isButtonEnabled}
              className={`flex-1 py-2 text-sm font-semibold text-white rounded-xl transition ${
                isButtonEnabled
                  ? "bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700"
                  : "bg-gray-300 cursor-not-allowed"
              }`}
            >
              Udostępnij
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}