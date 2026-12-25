import { useState, useRef } from "react";
import { CloudUpload, CheckCircle, Loader2, X, FileVideo } from "lucide-react";
import { Button } from "@/components/ui/button";

export const VideoUpload = () => {
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState<'idle' | 'uploading' | 'success'>('idle');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) {
      startUpload(selectedFile);
    }
  };

  const startUpload = (selectedFile: File) => {
    setFile(selectedFile);
    setStatus('uploading');
    setProgress(0);

    // Mock Upload Progress Simulation
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setStatus('success');
          return 100;
        }
        return prev + 5;
      });
    }, 150);
  };

  const resetUpload = () => {
    setFile(null);
    setStatus('idle');
    setProgress(0);
  };

  return (
    <div className="bg-[#EBF5FF] p-8 rounded-[32px] mb-10 border border-blue-50 shadow-sm">
      <h2 className="text-lg font-bold text-gray-800 mb-1">Popup Video Upload</h2>
      <p className="text-sm text-gray-500 mb-6">Upload a video that will be shown in a popup when users enter the app</p>

      <div className="bg-white border-2 border-dashed border-blue-200 rounded-2xl p-8 min-h-[160px] flex flex-col items-center justify-center transition-all">
        <input 
          type="file" 
          accept="video/*" 
          className="hidden" 
          ref={fileInputRef} 
          onChange={handleFileChange} 
        />

        {status === 'idle' && (
          <Button 
            onClick={() => fileInputRef.current?.click()}
            className="bg-[#00AAFF] hover:bg-[#0099EE] gap-3 h-12 px-10 rounded-xl text-white font-bold border-none shadow-lg shadow-blue-100"
          >
            <CloudUpload size={22} />
            Choose Video File
          </Button>
        )}

        {status === 'uploading' && (
          <div className="w-full max-w-md space-y-4">
            <div className="flex items-center justify-between text-sm font-bold text-gray-600 mb-1">
              <span className="flex items-center gap-2">
                <Loader2 size={18} className="animate-spin text-[#00AAFF]" />
                Uploading Video...
              </span>
              <span>{progress}%</span>
            </div>
            <div className="w-full bg-gray-100 h-3 rounded-full overflow-hidden">
              <div 
                className="bg-[#00AAFF] h-full transition-all duration-300 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {status === 'success' && (
          <div className="flex flex-col items-center animate-in zoom-in duration-300">
            <div className="bg-green-50 p-4 rounded-full mb-3">
              <CheckCircle size={40} className="text-green-500" />
            </div>
            <p className="text-gray-800 font-bold mb-1">Upload Successful!</p>
            <p className="text-xs text-gray-400 mb-4 flex items-center gap-1">
              <FileVideo size={12} /> {file?.name}
            </p>
            <button 
              onClick={resetUpload}
              className="text-sm text-red-400 font-bold hover:text-red-500 flex items-center gap-1"
            >
              <X size={16} /> Remove and re-upload
            </button>
          </div>
        )}
      </div>
    </div>
  );
};