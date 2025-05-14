import PostFetcher from "./PostFetcher";
import Post from "./Post";

export default function Feed() {
  return (
    <PostFetcher>
      {({ posts, loading }) => (
        <div className="flex flex-col items-center w-full space-y-6">
          {loading
            ? [...Array(5)].map((_, i) => (
                <div
                  key={i}
                  className="w-full max-w-[414px] aspect-[4/5] bg-gray-200 rounded-xl animate-pulse"
                />
              ))
            : posts.map((post) => <Post key={post.id} post={post} />)}
        </div>
      )}
    </PostFetcher>
  );
}
