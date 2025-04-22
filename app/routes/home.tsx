import Navbar from "../components/Navbar";
import FeedPlaceholder from "../components/FeedPlaceholder";

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <FeedPlaceholder />
    </div>
  );
}
