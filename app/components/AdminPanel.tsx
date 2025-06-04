import { useState, useEffect } from "react";
import {
  Shield,
  Users,
  FileText,
  MessageSquare,
  RefreshCw,
  AlertTriangle,
} from "lucide-react";
import Navbar from "./Navbar";
import { useAdminReports } from "./useReports";

interface ReportedUser {
  id: number;
  user_id: number;
  reporter_id: number;
  reason: string;
}

interface ReportedPost {
  id: number;
  post_id: number;
  reporter_id: number;
  reason: string;
}

interface ReportedComment {
  id: number;
  comment_id: number;
  reporter_id: number;
  reason: string;
}

export function AdminPanel() {
  const [activeTab, setActiveTab] = useState<"users" | "posts" | "comments">(
    "users"
  );
  const [userReports, setUserReports] = useState<ReportedUser[]>([]);
  const [postReports, setPostReports] = useState<ReportedPost[]>([]);
  const [commentReports, setCommentReports] = useState<ReportedComment[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const {
    fetchUserReports,
    fetchPostReports,
    fetchCommentReports,
    isLoading,
    error,
  } = useAdminReports();

  useEffect(() => {
    loadReports();
  }, []);

  const loadReports = async () => {
    setIsRefreshing(true);
    try {
      const [users, posts, comments] = await Promise.all([
        fetchUserReports(),
        fetchPostReports(),
        fetchCommentReports(),
      ]);

      setUserReports(users);
      setPostReports(posts);
      setCommentReports(comments);
    } catch (err) {
      console.error("Error loading reports:", err);
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleRefresh = () => {
    loadReports();
  };

  const getTotalReports = () => {
    return userReports.length + postReports.length + commentReports.length;
  };

  const getActiveReports = () => {
    switch (activeTab) {
      case "users":
        return userReports;
      case "posts":
        return postReports;
      case "comments":
        return commentReports;
      default:
        return [];
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <Shield className="w-8 h-8 text-red-600 mr-3" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Panel Administracyjny
                </h1>
                <p className="text-gray-600">
                  Zarządzanie zgłoszeniami i moderacja treści
                </p>
              </div>
            </div>

            <button
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              <RefreshCw
                className={`w-4 h-4 mr-2 ${isRefreshing ? "animate-spin" : ""}`}
              />
              Odśwież
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-lg p-4 shadow-sm border">
            <div className="flex items-center">
              <AlertTriangle className="w-5 h-5 text-orange-500 mr-2" />
              <div>
                <p className="text-sm text-gray-600">Wszystkie zgłoszenia</p>
                <p className="text-xl font-semibold">{getTotalReports()}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg p-4 shadow-sm border">
            <div className="flex items-center">
              <Users className="w-5 h-5 text-blue-500 mr-2" />
              <div>
                <p className="text-sm text-gray-600">Zgłoszenia użytkowników</p>
                <p className="text-xl font-semibold">{userReports.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg p-4 shadow-sm border">
            <div className="flex items-center">
              <FileText className="w-5 h-5 text-green-500 mr-2" />
              <div>
                <p className="text-sm text-gray-600">Zgłoszenia postów</p>
                <p className="text-xl font-semibold">{postReports.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg p-4 shadow-sm border">
            <div className="flex items-center">
              <MessageSquare className="w-5 h-5 text-purple-500 mr-2" />
              <div>
                <p className="text-sm text-gray-600">Zgłoszenia komentarzy</p>
                <p className="text-xl font-semibold">{commentReports.length}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-sm border">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              <button
                onClick={() => setActiveTab("users")}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === "users"
                    ? "border-blue-500 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                <Users className="w-4 h-4 inline mr-2" />
                Użytkownicy ({userReports.length})
              </button>

              <button
                onClick={() => setActiveTab("posts")}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === "posts"
                    ? "border-blue-500 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                <FileText className="w-4 h-4 inline mr-2" />
                Posty ({postReports.length})
              </button>

              <button
                onClick={() => setActiveTab("comments")}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === "comments"
                    ? "border-blue-500 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                <MessageSquare className="w-4 h-4 inline mr-2" />
                Komentarze ({commentReports.length})
              </button>
            </nav>
          </div>

          {/* Content */}
          <div className="p-6">
            {isLoading ? (
              <div className="flex justify-center items-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                <span className="ml-3 text-gray-600">
                  Ładowanie zgłoszeń...
                </span>
              </div>
            ) : getActiveReports().length === 0 ? (
              <div className="text-center py-8">
                <AlertTriangle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Brak zgłoszeń
                </h3>
                <p className="text-gray-600">
                  Nie ma żadnych zgłoszeń w tej kategorii.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {getActiveReports().map((report) => (
                  <ReportCard
                    key={report.id}
                    report={report}
                    type={activeTab}
                    onAction={loadReports}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

interface ReportCardProps {
  report: ReportedUser | ReportedPost | ReportedComment;
  type: "users" | "posts" | "comments";
  onAction: () => void;
}

function ReportCard({ report, type, onAction }: ReportCardProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const {
    dismissReport,
    deleteContent,
    error: apiError,
    isLoading,
  } = useAdminReports();

  const handleDismiss = async () => {
    setIsProcessing(true);
    try {
      await dismissReport(type, report.id);
      onAction(); // Refresh the list
    } catch (err) {
      console.error("Error dismissing report:", err);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleTakeAction = async () => {
    setIsProcessing(true);
    try {
      // Determine the ID to delete based on report type
      let targetId: number | string;
      if ("user_id" in report) {
        targetId = report.user_id;
      } else if ("post_id" in report) {
        targetId = report.post_id;
      } else if ("comment_id" in report) {
        targetId = report.comment_id;
      } else {
        throw new Error("Invalid report type");
      }

      // Delete the content
      await deleteContent(type, targetId);

      // Attempt to dismiss the report after deleting content
      try {
        await dismissReport(type, report.id);
      } catch (dismissErr) {
        console.warn("Failed to dismiss report after deletion:", dismissErr);
      }

      onAction(); // Refresh the list
    } catch (err) {
      console.error("Error taking action:", err);
    } finally {
      setIsProcessing(false);
    }
  };

  const getTargetId = () => {
    if ("user_id" in report) return `User ID: ${report.user_id}`;
    if ("post_id" in report) return `Post ID: ${report.post_id}`;
    if ("comment_id" in report) return `Comment ID: ${report.comment_id}`;
    return "";
  };

  return (
    <div className="bg-gray-50 rounded-lg p-4 border">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center mb-2">
            <span className="bg-red-100 text-red-800 text-xs font-medium px-2.5 py-0.5 rounded">
              {type.slice(0, -1).toUpperCase()}
            </span>
            <span className="text-sm text-gray-500 ml-2">#{report.id}</span>
          </div>

          <p className="text-sm font-medium text-gray-900 mb-1">
            {getTargetId()}
          </p>

          <p className="text-sm text-gray-700 mb-2">
            <span className="font-medium">Powód:</span> {report.reason}
          </p>

          <p className="text-xs text-gray-500">
            Zgłoszone przez: User ID {report.reporter_id}
          </p>

          {apiError && (
            <p className="text-xs text-red-600 mt-2">
              {apiError.includes("HTTP error: 404") && type === "users"
                ? "Odrzucanie zgłoszeń użytkowników nie jest obecnie obsługiwane."
                : apiError}
            </p>
          )}
        </div>

        <div className="flex space-x-2 ml-4">
          <button
            onClick={handleDismiss}
            disabled={isProcessing || isLoading}
            className="px-3 py-1 text-xs bg-gray-200 text-gray-700 rounded hover:bg-gray-300 disabled:opacity-50"
          >
            {isProcessing ? "..." : "Odrzuć"}
          </button>

          <button
            onClick={handleTakeAction}
            disabled={isProcessing || isLoading}
            className="px-3 py-1 text-xs bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50"
          >
            {isProcessing ? "..." : "Podejmij działanie"}
          </button>
        </div>
      </div>
    </div>
  );
}
