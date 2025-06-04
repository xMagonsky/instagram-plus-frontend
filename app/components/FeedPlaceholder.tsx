import { useState, useEffect } from "react";
import PostFetcher from "./PostFetcher";
import Post from "./Post";
import { PostModal } from "./PostModal";
import { AdBanner, usePremiumStatus } from "./AdBanner";

interface Post {
  id: string;
  author_username: string;
  author_surname: string;
  image_url: string;
  description: string;
  create_timestamp: string;
  author_name: string;
  likes_count: number;
  already_liked: boolean;
  author_profile_image_url: string;
  comments_count: number;
}

interface PostData {
  id: number;
  image: string;
  description: string;
  likes: number;
  timestamp?: Date;
  already_liked?: boolean;
  comments_count?: number;
}

export default function Feed() {
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [isOwnPost, setIsOwnPost] = useState(false);
  const [refetchFunction, setRefetchFunction] = useState<(() => void) | null>(
    null
  );

  const { isPremium, loading: premiumLoading } = usePremiumStatus();

  useEffect(() => {
    if (refetchFunction) {
      (window as any).feedRefetch = refetchFunction;
    }
    return () => {
      delete (window as any).feedRefetch;
    };
  }, [refetchFunction]);

  const handleCommentClick = async (postId: string) => {
    try {
      const response = await fetch(`http://localhost:5069/posts/${postId}`, {
        method: "GET",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
      });
      if (!response.ok) {
        throw new Error("Nie udało się pobrać danych posta");
      }
      const postData = await response.json();
      const currentUserId = localStorage.getItem("user_id");
      setSelectedPost({
        id: postData.id,
        author_username: postData.author_username,
        author_surname: postData.author_surname,
        image_url: `http://localhost${postData.image_url}`,
        description: postData.description,
        create_timestamp: postData.creation_timestamp,
        author_name: postData.author_name,
        author_profile_image_url: postData.author_profile_image_url,
        likes_count: postData.likes_count,
        already_liked: postData.already_liked,
        comments_count: postData.comments_count || 0,
      });
      setIsOwnPost(currentUserId === postData.author_id.toString());
    } catch (err) {
      console.error("Błąd podczas pobierania posta:", err);
    }
  };

  const handlePostUpdated = (updatedPost: PostData) => {
    setSelectedPost((prev) =>
      prev
        ? {
            ...prev,
            image_url: updatedPost.image,
            description: updatedPost.description,
            likes_count: updatedPost.likes,
            already_liked: updatedPost.already_liked || false,
            comments_count: updatedPost.comments_count || 0,
          }
        : null
    );
  };

  const handlePostDeleted = (postId: number) => {
    setSelectedPost(null);
  };

  const insertAdsInPosts = (
    posts: Post[]
  ): (Post | { id: string; isAd: boolean })[] => {
    if (premiumLoading || isPremium) return posts;

    const postsWithAds: (Post | { id: string; isAd: boolean })[] = [];
    posts.forEach((post, index) => {
      postsWithAds.push(post);

      if ((index + 1) % 4 === 0 && index < posts.length - 1) {
        postsWithAds.push({
          id: `ad-${index}`,
          isAd: true,
        });
      }
    });

    return postsWithAds;
  };

  return (
    <div className="flex flex-col items-center w-full space-y-6">
      {/*Top banner ad for non-premium users */}
      {!premiumLoading && !isPremium && (
        <div className="w-full max-w-[414px]">
          <AdBanner />
        </div>
      )}

      <PostFetcher feedType="followed">
        {({ posts, loading, refetch }) => {
          if (!refetchFunction) {
            setRefetchFunction(() => refetch);
          }

          const postsToRender = insertAdsInPosts(posts);

          return (
            <>
              {loading
                ? [...Array(5)].map((_, i) => (
                    <div
                      key={i}
                      className="w-full max-w-[414px] aspect-[4/5] bg-gray-200 rounded-xl animate-pulse"
                    />
                  ))
                : postsToRender.map((item) => {
                    // Render ad
                    if ("isAd" in item && item.isAd) {
                      return (
                        <div key={item.id} className="w-full max-w-[414px]">
                          <AdBanner />
                        </div>
                      );
                    }

                    // Render post
                    const post = item as Post;
                    return (
                      <Post
                        key={post.id}
                        post={post}
                        onCommentClick={handleCommentClick}
                      />
                    );
                  })}

              {/*Loading premium status */}
              {!loading && posts.length === 0 && premiumLoading && (
                <div className="w-full max-w-[414px] text-center py-12">
                  <div className="bg-gray-50 border border-gray-200 rounded-xl p-6">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-4"></div>
                    <p className="text-sm text-gray-600">
                      Sprawdzanie statusu premium...
                    </p>
                  </div>
                </div>
              )}

              {/*Show message if no posts and user has premium */}
              {!loading &&
                posts.length === 0 &&
                !premiumLoading &&
                isPremium && (
                  <div className="w-full max-w-[414px] text-center py-12">
                    <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-xl p-6">
                      <div className="text-4xl mb-4">👑</div>
                      <h3 className="text-lg font-semibold text-yellow-800 mb-2">
                        Witaj w Premium!
                      </h3>
                      <p className="text-sm text-yellow-700">
                        Ciesz się doświadczeniem bez reklam. Obserwuj więcej
                        użytkowników, aby zobaczyć ich posty tutaj.
                      </p>
                    </div>
                  </div>
                )}

              {/*Show message if no posts and user doesn't have premium */}
              {!loading &&
                posts.length === 0 &&
                !premiumLoading &&
                !isPremium && (
                  <div className="w-full max-w-[414px] text-center py-8">
                    <p className="text-gray-500">
                      Brak postów do wyświetlenia. Obserwuj więcej użytkowników!
                    </p>
                  </div>
                )}
            </>
          );
        }}
      </PostFetcher>

      {/* PostModal */}
      {selectedPost && (
        <PostModal
          post={{
            id: parseInt(selectedPost.id),
            image: selectedPost.image_url,
            description: selectedPost.description,
            likes: selectedPost.likes_count,
            already_liked: selectedPost.already_liked,
            comments_count: selectedPost.comments_count,
          }}
          isOwnPost={isOwnPost}
          onClose={() => setSelectedPost(null)}
          onPostUpdated={handlePostUpdated}
          onPostDeleted={handlePostDeleted}
        />
      )}
    </div>
  );
}
