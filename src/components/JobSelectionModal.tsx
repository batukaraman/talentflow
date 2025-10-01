import { useState } from "react";
import { Job } from "../types/user";

interface JobSelectionModalProps {
  jobs: Job[];
  onSelect: (jobId: string) => void;
  onClose: () => void;
}

export const JobSelectionModal = ({
  jobs,
  onSelect,
  onClose,
}: JobSelectionModalProps) => {
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);

  const handleSubmit = () => {
    if (selectedJobId) {
      onSelect(selectedJobId);
      onClose();
    } else {
      alert("Lütfen bir iş ilanı seçin.");
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-lg max-w-md w-full">
        <h2 className="text-xl font-bold mb-4">İş İlanı Seç</h2>
        <select
          className="w-full p-2 border rounded-md mb-4"
          value={selectedJobId || ""}
          onChange={(e) => setSelectedJobId(e.target.value)}
        >
          <option value="" disabled>
            İş İlanı Seç
          </option>
          {jobs.map((job) => (
            <option key={job.uid} value={job.uid}>
              {job.title || "Untitled Job"} - {job.position || "No position"}
            </option>
          ))}
        </select>
        <div className="flex space-x-2">
          <button
            onClick={handleSubmit}
            className="bg-blue-600 text-white px-4 py-2 rounded-md"
          >
            Gönder
          </button>
          <button
            onClick={onClose}
            className="bg-gray-500 text-white px-4 py-2 rounded-md"
          >
            İptal
          </button>
        </div>
      </div>
    </div>
  );
};
