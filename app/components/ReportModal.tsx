import { useState } from "react";
import { AlertTriangle, X } from "lucide-react";

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (reason: string) => Promise<void>;
  type: "user" | "post" | "comment";
  targetName: string;
}

const REPORT_REASONS = {
  user: [
    "Spam lub reklamy",
    "Nękanie lub przemoc",
    "Fałszywe konto",
    "Nieodpowiednie zdjęcie profilowe",
    "Mowa nienawiści",
    "Inne"
  ],
  post: [
    "Spam lub reklamy",
    "Naga lub częściowo naga treść",
    "Przemoc lub niebezpieczne organizacje",
    "Nękanie lub przemoc",
    "Mowa nienawiści",
    "Fałszywe informacje",
    "Inne"
  ],
  comment: [
    "Spam lub reklamy",
    "Nękanie lub przemoc",
    "Mowa nienawiści",
    "Fałszywe informacje",
    "Treść nieodpowiednia",
    "Inne"
  ]
};

export function ReportModal({ isOpen, onClose, onSubmit, type, targetName }: ReportModalProps) {
  const [selectedReason, setSelectedReason] = useState("");
  const [customReason, setCustomReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedReason) {
      setError("Wybierz powód zgłoszenia");
      return;
    }

    if (selectedReason === "Inne" && !customReason.trim()) {
      setError("Opisz powód zgłoszenia");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const reason = selectedReason === "Inne" ? customReason : selectedReason;
      await onSubmit(reason);
      handleClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Wystąpił błąd podczas zgłaszania");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setSelectedReason("");
    setCustomReason("");
    setError(null);
    onClose();
  };

  const typeLabels = {
    user: "użytkownika",
    post: "post",
    comment: "komentarz"
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-md max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <div className="flex items-center">
            <AlertTriangle className="w-5 h-5 text-red-500 mr-2" />
            <h2 className="text-lg font-semibold">Zgłoś {typeLabels[type]}</h2>
          </div>
          <button
            onClick={handleClose}
            className="text-gray-500 hover:text-gray-700"
            disabled={isSubmitting}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <div>
            <p className="text-sm text-gray-600 mb-3">
              Zgłaszasz: <span className="font-medium">{targetName}</span>
            </p>
            <p className="text-sm text-gray-500 mb-4">
              Dlaczego zgłaszasz t{type === "user" ? "ego użytkownika" : type === "post" ? "en post" : "en komentarz"}?
            </p>
          </div>

          {/* Error */}
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-3 py-2 rounded text-sm">
              {error}
            </div>
          )}

          {/* Reasons */}
          <div className="space-y-2">
            {REPORT_REASONS[type].map((reason) => (
              <label
                key={reason}
                className="flex items-center p-3 border rounded-lg hover:bg-gray-50 cursor-pointer"
              >
                <input
                  type="radio"
                  name="reason"
                  value={reason}
                  checked={selectedReason === reason}
                  onChange={(e) => setSelectedReason(e.target.value)}
                  className="mr-3"
                  disabled={isSubmitting}
                />
                <span className="text-sm">{reason}</span>
              </label>
            ))}
          </div>

          {/* Custom reason input */}
          {selectedReason === "Inne" && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Opisz problem:
              </label>
              <textarea
                value={customReason}
                onChange={(e) => setCustomReason(e.target.value)}
                placeholder="Opisz dlaczego zgłaszasz tę treść..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent resize-none"
                rows={3}
                maxLength={255}
                disabled={isSubmitting}
              />
              <p className="text-xs text-gray-500 mt-1">
                {customReason.length}/255 znaków
              </p>
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50"
              disabled={isSubmitting}
            >
              Anuluj
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isSubmitting || !selectedReason}
            >
              {isSubmitting ? "Zgłaszanie..." : "Zgłoś"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}