import { useEffect, useState } from "react";
import { Grid, Heart } from "lucide-react";
import Navbar from "../../components/Navbar";
import { useNavigate } from "react-router-dom";

interface ExplorePost {
  id: number;
  imageUrl: string;
  author: string;
  likes: number;
}

interface PostState {
  isLiked: boolean;
  likes: number;
}

export default function Explore() {
  const navigate = useNavigate();
  const [posts, setPosts] = useState<ExplorePost[]>([]);
  const [loading, setLoading] = useState(true);
  const [postStates, setPostStates] = useState<Map<number, PostState>>(
    new Map()
  );
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const fetchExplorePosts = async () => {
      try {
        const response = await fetch("http://localhost:5069/explore/posts", {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
        });

        if (!response.ok) {
          throw new Error("Failed to fetch explore posts");
        }

        const data = await response.json();
        setPosts(data);
      } catch (err) {
        console.error("Error fetching explore posts:", err);
        setLoading(false);
      }
    };

    fetchExplorePosts();
  }, []);

  const handleLike = async (postId: number) => {
    try {
      fetch;
      const response = await fetch(
        `http://localhost:5069/post/${postId}/like`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
        }
      );
      const data = await response.json();
      setPostStates((prev) => {
        const newStates = new Map(prev);
        newStates.set(postId, {
          likes: data.likes,
          isLiked: data.isLiked,
        });
        return newStates;
      });
    } catch (err) {
      console.error("Nie udało się polubić:", err);
    }
  };

  const filteredPosts = searchQuery
    ? posts.filter((post) =>
        post.author.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : posts;

  if (loading) {
    return (
      <div className="flex flex-col min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex-1 p-4">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {[...Array(9)].map((_, index) => (
              <div
                key={index}
                className="aspect-square bg-gray-200 rounded-md animate-pulse"
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <Navbar />

      <div className="flex-1 p-4 max-w-6xl mx-auto">
        <div className="flex items-center mb-4">
          <Grid className="mr-2" />
          <h1 className="text-xl font-semibold">Odkrywaj</h1>
        </div>

        {/* FEED PLACE - Siatka ze zdjęciami */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {filteredPosts.map((post) => (
            <div
              key={post.id}
              className="relative aspect-square overflow-hidden rounded-md group cursor-pointer"
              onClick={() => navigate(`/post/${post.id}`)}
            >
              <img
                src={post.imageUrl}
                alt={`Post by ${post.author}`}
                className="object-cover w-full h-full"
              />

              <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-all flex items-center justify-center opacity-0 group-hover:opacity-100">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleLike(post.id);
                  }}
                  className="flex items-center space-x-2 text-white"
                >
                  <Heart
                    className="w-6 h-6 transition-transform duration-100 hover:scale-110"
                    fill={postStates.get(post.id)?.isLiked ? "white" : "none"}
                  />
                  <span>{postStates.get(post.id)?.likes || 0}</span>
                </button>
              </div>

              <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/60 to-transparent">
                <p
                  className="text-white text-sm font-medium cursor-pointer hover:underline"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/profile/${post.author}`);
                  }}
                >
                  @{post.author}
                </p>
              </div>
            </div>
          ))}
        </div>

        {filteredPosts.length === 0 && (
          <div className="flex justify-center items-center h-40">
            <p className="text-gray-500">Brak postów do wyświetlenia</p>
          </div>
        )}
      </div>
    </div>
  );
}
