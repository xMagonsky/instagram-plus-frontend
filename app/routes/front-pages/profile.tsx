import { Profile } from "../../components/Profile";
import Navbar from "../../components/Navbar";
import { EditProfile } from "../../components/EditProfile";
import { AddPost } from "../../components/AddPost";
import type { Route } from "./+types/profile";

export default function ProfilePage({ params }: Route.ComponentProps) {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <Profile username={params.username} />
    </div>
  );
}
