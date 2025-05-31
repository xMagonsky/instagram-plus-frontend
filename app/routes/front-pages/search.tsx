import { Search } from "../../components/Search";
import Navbar from "../../components/Navbar";

export default function SearchPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <Search />
    </div>
  );
}