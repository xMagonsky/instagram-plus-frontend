import { useState } from "react";
import { Grid } from "lucide-react";
import Navbar from "../../components/Navbar";
import { useNavigate } from "react-router";
import PostFetcher from "../../components/PostFetcher";

interface Post {
  id: string;
  author_id: string;
  image_url: string;
  description: string;
  create_timestamp: string;
  author_name: string;
}

export default function Explore() {
  const navigate = useNavigate();

  return (
    <PostFetcher>
      {({ posts, loading }) => (
        <div className="flex flex-col min-h-screen bg-gray-100">
          <Navbar />
          <div className="flex-1 py-6 px-4 max-w-7xl mx-auto w-full">
            {/* Header */}
            <div className="flex items-center mb-6">
              <Grid className="mr-2 text-gray-700" />
              <h1 className="text-2xl font-semibold text-gray-900">Odkrywaj</h1>
            </div>

            {/* Masonry Grid */}
            {loading ? (
              <div className="columns-2 md:columns-3 lg:columns-4 gap-4">
                {[...Array(12)].map((_, index) => (
                  <div
                    key={index}
                    className="mb-4 w-full aspect-square bg-gray-200 rounded-lg animate-pulse"
                  />
                ))}
              </div>
            ) : (
              <div className="columns-2 md:columns-3 lg:columns-4 gap-4">
                {posts.map((post) => (
                  <div
                    key={post.id}
                    className="mb-4 w-full aspect-square rounded-lg overflow-hidden cursor-pointer group break-inside-avoid"
                    onClick={() => navigate(`/post/${post.id}`)}
                  >
                    <div className="relative w-full h-full">
                      <img
                        src={`http://localhost:5069${post.image_url}`}
                        alt={`Post by ${post.author_name}`}
                        className="object-cover w-full h-full"
                      />
                      {/* Hover Overlay */}
                      <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all flex flex-col items-center justify-center opacity-0 group-hover:opacity-100">
                        <p
                          className="text-white text-sm font-medium hover:underline"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/profile/${post.author_id}`);
                          }}
                        >
                          @{post.author_name}
                        </p>
                        <p className="text-white text-xs mt-1 text-center px-2 line-clamp-2">
                          {post.description}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Empty State */}
            {posts.length === 0 && !loading && (
              <div className="flex justify-center items-center h-40">
                <p className="text-gray-500 text-lg">Brak postów do wyświetlenia</p>
              </div>
            )}
          </div>
        </div>
      )}
    </PostFetcher>
  );
}