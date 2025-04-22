export default function FeedPlaceholder() {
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
  