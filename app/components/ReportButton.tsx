import { useState } from "react";
import { Flag, MoreHorizontal } from "lucide-react";
import { ReportModal } from "./ReportModal";
import { useReports } from "./useReports";

interface ReportButtonProps {
  type: "user" | "post" | "comment";
  targetId: string | number;
  targetName: string;
  variant?: "icon" | "menu" | "button";
  className?: string;
}

export function ReportButton({ 
  type, 
  targetId, 
  targetName, 
  variant = "icon",
  className = "" 
}: ReportButtonProps) {
  const [showModal, setShowModal] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  
  const { reportUser, reportPost, reportComment } = useReports();

  const handleReport = async (reason: string) => {
    try {
      switch (type) {
        case "user":
          await reportUser(targetId as string, reason);
          break;
        case "post":
          await reportPost(targetId as number, reason);
          break;
        case "comment":
          await reportComment(targetId as number, reason);
          break;
      }
      
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (err) {
      // Error handling is done in the hook
      throw err;
    }
  };

  const handleClick = () => {
    if (variant === "menu") {
      setShowMenu(!showMenu);
    } else {
      setShowModal(true);
    }
  };

  if (showSuccess) {
    return (
      <div className="text-green-600 text-sm font-medium">
        ✓ Zgłoszono
      </div>
    );
  }

  if (variant === "button") {
    return (
      <>
        <button
          onClick={handleClick}
          className={`flex items-center px-3 py-2 text-red-600 hover:text-red-700 hover:bg-red-50 rounded transition-colors ${className}`}
        >
          <Flag className="w-4 h-4 mr-2" />
          Zgłoś
        </button>
        
        <ReportModal
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          onSubmit={handleReport}
          type={type}
          targetName={targetName}
        />
      </>
    );
  }

  if (variant === "menu") {
    return (
      <div className="relative">
        <button
          onClick={handleClick}
          className={`p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full ${className}`}
        >
          <MoreHorizontal className="w-5 h-5" />
        </button>
        
        {showMenu && (
          <>
            {/* Backdrop */}
            <div
              className="fixed inset-0 z-10"
              onClick={() => setShowMenu(false)}
            />
            
            {/* Menu */}
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border z-20">
              <button
                onClick={() => {
                  setShowMenu(false);
                  setShowModal(true);
                }}
                className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50"
              >
                <Flag className="w-4 h-4 mr-2" />
                Zgłoś {type === "user" ? "użytkownika" : type === "post" ? "post" : "komentarz"}
              </button>
            </div>
          </>
        )}
        
        <ReportModal
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          onSubmit={handleReport}
          type={type}
          targetName={targetName}
        />
      </div>
    );
  }

  return (
    <>
      <button
        onClick={handleClick}
        className={`p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors ${className}`}
        title={`Zgłoś ${type === "user" ? "użytkownika" : type === "post" ? "post" : "komentarz"}`}
      >
        <Flag className="w-4 h-4" />
      </button>
      
      <ReportModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onSubmit={handleReport}
        type={type}
        targetName={targetName}
      />
    </>
  );
}