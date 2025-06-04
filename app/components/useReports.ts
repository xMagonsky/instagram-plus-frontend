import { useState } from "react";

export function useReports() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reportUser = async (username: string, reason: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`http://localhost:5069/reports/user/${username}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ reason }),
      });

      if (!response.ok) {
        const text = await response.text();
        let errorData;
        try {
          errorData = JSON.parse(text);
        } catch {
          errorData = { error: text || "Nie udało się zgłosić użytkownika" };
        }
        throw new Error(errorData.error || `HTTP error: ${response.status}`);
      }

      return true;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Wystąpił błąd";
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const reportPost = async (postId: number, reason: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`http://localhost:5069/reports/post/${postId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ reason }),
      });

      if (!response.ok) {
        const text = await response.text();
        let errorData;
        try {
          errorData = JSON.parse(text);
        } catch {
          errorData = { error: text || "Nie udało się zgłosić posta" };
        }
        throw new Error(errorData.error || `HTTP error: ${response.status}`);
      }

      return true;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Wystąpił błąd";
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const reportComment = async (commentId: number, reason: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`http://localhost:5069/reports/comment/${commentId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ reason }),
      });

      if (!response.ok) {
        const text = await response.text();
        let errorData;
        try {
          errorData = JSON.parse(text);
        } catch {
          errorData = { error: text || "Nie udało się zgłosić komentarza" };
        }
        throw new Error(errorData.error || `HTTP error: ${response.status}`);
      }

      return true;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Wystąpił błąd";
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    reportUser,
    reportPost,
    reportComment,
    isLoading,
    error,
  };
}

export function useAdminReports() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchUserReports = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("http://localhost:5069/reports/users", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
      });

      if (!response.ok) {
        const text = await response.text();
        let errorData;
        try {
          errorData = JSON.parse(text);
        } catch {
          errorData = { error: text || "Nie udało się pobrać zgłoszeń użytkowników" };
        }
        throw new Error(errorData.error || `HTTP error: ${response.status}`);
      }

      return await response.json();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Wystąpił błąd";
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const fetchPostReports = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("http://localhost:5069/reports/posts", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
      });

      if (!response.ok) {
        const text = await response.text();
        let errorData;
        try {
          errorData = JSON.parse(text);
        } catch {
          errorData = { error: text || "Nie udało się pobrać zgłoszeń postów" };
        }
        throw new Error(errorData.error || `HTTP error: ${response.status}`);
      }

      return await response.json();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Wystąpił błąd";
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const fetchCommentReports = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("http://localhost:5069/reports/comments", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
      });

      if (!response.ok) {
        const text = await response.text();
        let errorData;
        try {
          errorData = JSON.parse(text);
        } catch {
          errorData = { error: text || "Nie udało się pobrać zgłoszeń komentarzy" };
        }
        throw new Error(errorData.error || `HTTP error: ${response.status}`);
      }

      return await response.json();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Wystąpił błąd";
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const fetchCommentPostId = async (commentId: number): Promise<number> => {
    try {
      const response = await fetch(`http://localhost:5069/posts/comments/${commentId}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
      });

      if (!response.ok) {
        const text = await response.text();
        let errorData;
        try {
          errorData = JSON.parse(text);
        } catch {
          errorData = { error: text || "Nie udało się pobrać danych komentarza" };
        }
        throw new Error(errorData.error || `HTTP error: ${response.status}`);
      }

      const comment = await response.json();
      return comment.post_id;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Wystąpił błąd";
      setError(errorMessage);
      throw err;
    }
  };

  const dismissReport = async (type: "users" | "posts" | "comments", reportId: number) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`http://localhost:5069/reports/${type}/${reportId}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
      });

      if (!response.ok) {
        const text = await response.text();
        console.error(`Dismiss report failed: Status ${response.status}, Response: ${text}`);
        let errorData;
        try {
          errorData = JSON.parse(text);
        } catch {
          errorData = { error: text || `Nie udało się odrzucić zgłoszenia ${type}` };
        }
        throw new Error(errorData.error || `HTTP error: ${response.status}`);
      }

      return true;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Wystąpił błąd";
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const deleteContent = async (type: "users" | "posts" | "comments", id: number | string) => {
    setIsLoading(true);
    setError(null);

    try {
      let url: string;
      if (type === "users") {
        url = `http://localhost:5069/profile/${id}`;
      } else if (type === "posts") {
        url = `http://localhost:5069/posts/${id}`;
      } else {
        // Fetch post_id for comment
        const postId = await fetchCommentPostId(Number(id));
        url = `http://localhost:5069/posts/${postId}/comments/${id}`;
      }

      const response = await fetch(url, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
      });

      if (!response.ok) {
        const text = await response.text();
        console.error(`Delete content failed: Status ${response.status}, Response: ${text}`);
        let errorData;
        try {
          errorData = JSON.parse(text);
        } catch {
          errorData = { error: text || `Nie udało się usunąć ${type}` };
        }
        throw new Error(errorData.error || `HTTP error: ${response.status}`);
      }

      return true;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Wystąpił błąd";
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    fetchUserReports,
    fetchPostReports,
    fetchCommentReports,
    dismissReport,
    deleteContent,
    isLoading,
    error,
  };
}