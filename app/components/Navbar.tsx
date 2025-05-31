import { User, PlusSquare, Compass, Home} from "lucide-react";
import { useNavigate } from "react-router";
import { useState } from "react";
import { AddPost } from "./AddPost";
import { LogoutButton } from "./LogoutButton";

export default function Navbar() {
  const navigate = useNavigate();
  const [showAddPost, setShowAddPost] = useState(false);

  const handlePostAdded = (newPost: any) => {
    setShowAddPost(false);

    // Odśwież listę postów jeśli jesteśmy na stronie głównej
    if ((window as any).feedRefetch) {
      (window as any).feedRefetch();
    }

    if (window.location.pathname !== "/") {
      navigate("/");
    }
  };

  return (
    <div className="flex items-center justify-between px-4 py-3 bg-white shadow">
      <div className="flex items-center">
        <h1 
          className="text-xl font-bold mr-4 cursor-pointer" 
          onClick={() => navigate("/")}
        >
          Instagram+
        </h1>
        <input
          type="text"
          placeholder="Szukaj"
          className="px-4 py-2 border rounded-md max-w-xs hidden md:block"
        />
      </div>
      <div className="flex space-x-4 items-center">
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
        <LogoutButton variant="icon" />
      </div>
      
      {/* Modal do dodawania posta */}
      {showAddPost && (
        <AddPost
          onPostAdded={handlePostAdded}
          onCancel={() => setShowAddPost(false)}
          onRefetch={() => {
            // Dodatkowe wywołanie refetch jeśli dostępne
            if ((window as any).feedRefetch) {
              (window as any).feedRefetch();
            }
          }}
        />
      )}
    </div>
  );
}