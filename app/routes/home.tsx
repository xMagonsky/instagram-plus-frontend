import Navbar from "../components/Navbar";
import FeedPlaceholder from "../components/FeedPlaceholder";

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="py-6 px-1 max-w-4xl mx-auto w-full">
        <FeedPlaceholder />
      </div>
    </div>
  );
}
