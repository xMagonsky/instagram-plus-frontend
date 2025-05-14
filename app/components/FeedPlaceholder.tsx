import PostFetcher from "./PostFetcher";


//BRAK LAJKÓW I KOMENTARZY
export default function Feed() {
  return (
    <PostFetcher>
      {({ posts, loading }) => (
        <div className="flex flex-col items-center w-full space-y-6">
          {loading ? (
            [...Array(5)].map((_, i) => (
              <div
                key={i}
                className="w-full max-w-[414px] aspect-[4/5] bg-gray-200 rounded-xl animate-pulse"
              />
            ))
          ) : (
            posts.map((post) => (
              <div
                key={post.id}
                className="w-full max-w-[414px] bg-white rounded-xl shadow-sm overflow-hidden"
              >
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
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </PostFetcher>
  );
}