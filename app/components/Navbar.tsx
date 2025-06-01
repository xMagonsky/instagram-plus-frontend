import { User, PlusSquare, Compass, Home, Search, Shield} from "lucide-react";
import { useNavigate } from "react-router";
import { useState, useEffect } from "react";
import { AddPost } from "./AddPost";
import { LogoutButton } from "./LogoutButton";

export default function Navbar() {
  const navigate = useNavigate();
  const [showAddPost, setShowAddPost] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);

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

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
    }
  };

  const handleSearchIconClick = () => {
    navigate("/search");
  };

  useEffect(() => {
    const checkAdminStatus = () => {
      const adminStatus = localStorage.getItem("is_admin");
      setIsAdmin(adminStatus === "true");
    };

    checkAdminStatus();
  }, []);

  
  return (
    <div className="flex items-center justify-between px-4 py-3 bg-white shadow">
      <div className="flex items-center">
        <h1 
          className="text-xl font-bold mr-4 cursor-pointer" 
          onClick={() => navigate("/")}
        >
          Instagram+
        </h1>
    </div>

      <div className="flex space-x-4 items-center">
        <Home
          className="cursor-pointer hover:text-blue-500"
          onClick={() => navigate("/")}
        />
        {/* Desktop Search Icon\*/}
        <Search
          className="cursor-pointer hover:text-blue-500 transition-colors hidden md:block"
          onClick={handleSearchIconClick}
        />
        <Compass
          className="cursor-pointer hover:text-blue-500"
          onClick={() => navigate("/explore")}
        />
        <PlusSquare
          className="cursor-pointer hover:text-blue-500"
          onClick={() => setShowAddPost(true)}
        />
        {/* Admin Panel - only show for admins */}
        {isAdmin && (
          <Shield
            className="cursor-pointer hover:text-red-500 transition-colors w-6 h-6"
            onClick={() => navigate("/admin")}
          />
        )}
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
            if ((window as any).feedRefetch) {
              (window as any).feedRefetch();
            }
          }}
        />
      )}
    </div>
  );
}