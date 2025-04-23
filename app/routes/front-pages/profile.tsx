import { Profile } from "../../components/Profile";
import Navbar from "../../components/Navbar";
import { EditProfile } from "../../components/EditProfile";
import { AddPost } from "../../components/AddPost";

export default function ProfilePage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <Profile />
    </div>
  );
}
