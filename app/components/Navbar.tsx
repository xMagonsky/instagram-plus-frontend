import { User, PlusSquare, Compass, Home} from "lucide-react";
import { useNavigate } from "react-router";
import { useState } from "react";
import { AddPost } from "./AddPost";

export default function Navbar() {
  const navigate = useNavigate();
  const [showAddPost, setShowAddPost] = useState(false);

  const handlePostAdded = (newPost: any) => {
    setShowAddPost(false);
    navigate("/"); // Nawigacja do strony głównej po dodaniu posta
  };

  return (
    <div className="flex items-center justify-between px-4 py-3 bg-white shadow">
      <input
        type="text"
        placeholder="Szukaj"
        className="flex-1 px-4 py-2 border rounded-md max-w-xs"
      />
      <div className="flex space-x-4 ml-4">
        <Home
          className="cursor-pointer hover:text-blue-500"
          onClick={() => navigate("/")}
        />
        <Compass
          className="cursor-pointer hover:text-blue-500"
          onClick={() => navigate("/explore")}
        />
        <PlusSquare
          className="cursor-pointer hover:text-blue-500"
          onClick={() => setShowAddPost(true)}
        />
        <User
          className="cursor-pointer hover:text-blue-500"
          onClick={() => {
            const username = localStorage.getItem("username");
            navigate(`/profile/${username}`);
          }}
        />
      </div>
      {/* Modal do dodawania posta */}
      {showAddPost && (
        <AddPost
          onPostAdded={handlePostAdded}
          onCancel={() => setShowAddPost(false)}
        />
      )}
    </div>
  );
}
