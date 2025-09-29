import { useState } from "react";

interface ApiKeyModalProps {
  onClose: () => void;
}

export default function ApiKeyModal({ onClose }: ApiKeyModalProps) {
  const [apiKey, setApiKey] = useState("");

  const handleSave = () => {
    localStorage.setItem("cfb-api-key", apiKey);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
      <div className="bg-white p-8 rounded-lg">
        <h2 className="text-2xl font-bold mb-4">Enter API Key</h2>
        <input
          type="text"
          placeholder="Your API Key"
          className="w-full p-2 border border-gray-300 rounded mb-4 text-black"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
        />
        <button
          className="w-full bg-blue-500 text-white p-2 rounded"
          onClick={handleSave}
        >
          Save
        </button>
      </div>
    </div>
  );
}
