import { useEffect, useState, type JSX } from "react";

interface Post {
  author_profile_image_url: string;
  id: string;
  author_username: string;
  author_surname: string;
  image_url: string;
  description: string;
  create_timestamp: string;
  author_name: string;
  likes_count: number;
  is_liked: boolean;
  already_liked: boolean;
  comments_count: number;
}

interface PostFetcherProps {
  children: (props: { posts: Post[]; loading: boolean; refetch: () => void }) => JSX.Element;
  feedType?: "all" | "followed";
}

export default function PostFetcher({ children, feedType = "all" }: PostFetcherProps) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);


    const fetchPosts = async () => {
      try {

        const endpoint = feedType === "followed" 
        ? "http://localhost:5069/posts/followed"
        : "http://localhost:5069/posts";

        const response = await fetch(endpoint, {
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

  useEffect(() => {
    fetchPosts();
  }, [feedType]);

  return children({ posts, loading, refetch: fetchPosts });
}
