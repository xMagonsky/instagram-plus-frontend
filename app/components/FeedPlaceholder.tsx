import { useEffect, useState } from "react";

interface Post {
  author: string;
  content: string;
  image: string;
}

export default function Feed() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const response = await fetch("http://localhost:5069/post/all", {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
        });

        if (!response.ok) {
          throw new Error("Failed to fetch posts");
        }

        const data: Post[] = await response.json();
        setPosts(data);
        setLoading(false);
      } catch (err) {
        console.error(err);
        setLoading(false);
      }
    };

    fetchPosts();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center w-full space-y-6">
        {[...Array(5)].map((_, i) => (
          <div
            key={i}
            className="w-full max-w-md h-64 bg-gray-200 rounded-xl animate-pulse"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center w-full space-y-6">
      {posts.map((post, index) => (
        <div
          key={index}
          className="w-full max-w-md bg-white rounded-xl shadow-md"
        >
          <img
            src={post.image}
            alt="Post"
            className="w-full h-40 object-cover rounded-t-xl"
          />
          <div className="p-4">
            <h3 className="text-lg font-semibold">{post.author}</h3>
            <p className="text-gray-600">{post.content}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
