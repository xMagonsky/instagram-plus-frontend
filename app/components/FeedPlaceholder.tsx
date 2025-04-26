import { useEffect, useState } from "react";

interface Post {
  author: string;
  content: string;
  image: string;
}

interface Comment {
  id: number;
  text: string;
  author: string;
}

interface PostState {
  likes: number;
  isLiked: boolean;
  comments: Comment[];
  newComment: string;
}

export default function Feed() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [postStates, setPostStates] = useState<Map<number, PostState>>(
    new Map()
  );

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
        const initialStates = new Map<number, PostState>();
        data.forEach((_, index) => {
          initialStates.set(index, {
            likes: 0,
            isLiked: false,
            comments: [],
            newComment: "",
          });
        });
        setPostStates(initialStates);
        setLoading(false);
      } catch (err) {
        console.error(err);
        setLoading(false);
      }
    };

    fetchPosts();
  }, []);

  const likePost = async (
    postIndex: number
  ): Promise<{ likes: number; isLiked: boolean }> => {
    // przyszly fetch
    // const response = await fetch(`http://localhost:5069/post/${postIndex}/like`, {
    //   method: "POST",
    //   headers: { "Content-Type": "application/json" },
    //   credentials: "include",
    // });
    // const data = await response.json();
    // return { likes: data.likes, isLiked: data.isLiked };

    // zeby zobaczyc jak to dziala
    return new Promise((resolve) => {
      setPostStates((prev) => {
        const newStates = new Map(prev);
        const currentState = newStates.get(postIndex) || {
          likes: 0,
          isLiked: false,
          comments: [],
          newComment: "",
        };
        const newLikes = currentState.isLiked
          ? currentState.likes - 1
          : currentState.likes + 1;
        const newIsLiked = !currentState.isLiked;
        newStates.set(postIndex, {
          ...currentState,
          likes: newLikes,
          isLiked: newIsLiked,
        });
        resolve({ likes: newLikes, isLiked: newIsLiked });
        return newStates;
      });
    });
  };

  const addComment = async (
    postIndex: number,
    commentText: string
  ): Promise<Comment> => {
    // przyszly fetch
    // const response = await fetch(`http://localhost:5069/post/${postIndex}/comment`, {
    //   method: "POST",
    //   headers: { "Content-Type": "application/json" },
    //   credentials: "include",
    //   body: JSON.stringify({ text: commentText }),
    // });
    // const data = await response.json();
    // return data;

    // zeby zobaczyc jak to dziala
    return new Promise((resolve) => {
      setPostStates((prev) => {
        const newStates = new Map(prev);
        const currentState = newStates.get(postIndex) || {
          likes: 0,
          isLiked: false,
          comments: [],
          newComment: "",
        };
        const newCommentObj: Comment = {
          id: currentState.comments.length + 1,
          text: commentText,
          author: "Anonymous",
        };
        newStates.set(postIndex, {
          ...currentState,
          comments: [...currentState.comments, newCommentObj],
          newComment: "",
        });
        resolve(newCommentObj);
        return newStates;
      });
    });
  };

  const handleLike = async (postIndex: number) => {
    try {
      await likePost(postIndex);
    } catch (err) {
      console.error("Failed to like post:", err);
    }
  };

  const handleCommentChange = (postIndex: number, value: string) => {
    setPostStates((prev) => {
      const newStates = new Map(prev);
      const currentState = newStates.get(postIndex) || {
        likes: 0,
        isLiked: false,
        comments: [],
        newComment: "",
      };
      newStates.set(postIndex, { ...currentState, newComment: value });
      return newStates;
    });
  };

  const handleCommentSubmit = async (postIndex: number, e: React.FormEvent) => {
    e.preventDefault();
    const currentState = postStates.get(postIndex);
    if (!currentState?.newComment.trim()) return;

    try {
      await addComment(postIndex, currentState.newComment);
    } catch (err) {
      console.error("Failed to add comment:", err);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center w-full space-y-6">
        {[...Array(5)].map((_, i) => (
          <div
            key={i}
            className="w-full max-w-[414px] aspect-[4/5] bg-gray-200 rounded-xl animate-pulse"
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
          className="w-full max-w-[414px] bg-white rounded-xl shadow-sm overflow-hidden"
        >
          <img
            src={post.image}
            alt="Post"
            className="w-full aspect-square object-cover"
          />
          <div className="p-4">
            <h3 className="text-lg font-semibold">{post.author}</h3>
            <p className="text-gray-600 text-sm">{post.content}</p>
            <div className="mt-2">
              <button
                onClick={() => handleLike(index)}
                className={`flex items-center space-x-1 transition-transform duration-100 ${
                  postStates.get(index)?.isLiked
                    ? "text-red-500 scale-110"
                    : "text-gray-500 scale-100"
                } hover:scale-110`}
              >
                <svg
                  className="w-6 h-6"
                  fill={
                    postStates.get(index)?.isLiked ? "currentColor" : "none"
                  }
                  stroke="currentColor"
                  viewBox="0 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
                  />
                </svg>
                <span>{postStates.get(index)?.likes || 0} Likes</span>
              </button>
            </div>
            <div className="mt-2">
              {postStates.get(index)?.comments.map((comment) => (
                <div key={comment.id} className="text-sm text-gray-600">
                  <span className="font-semibold">{comment.author}: </span>
                  {comment.text}
                </div>
              ))}
            </div>
            <form
              onSubmit={(e) => handleCommentSubmit(index, e)}
              className="mt-2 flex items-center space-x-2"
            >
              <input
                type="text"
                value={postStates.get(index)?.newComment || ""}
                onChange={(e) => handleCommentChange(index, e.target.value)}
                placeholder="Add a comment..."
                className="w-full p-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
              />
              <button
                type="submit"
                className="text-blue-500 font-semibold text-sm"
              >
                Post
              </button>
            </form>
          </div>
        </div>
      ))}
    </div>
  );
}
