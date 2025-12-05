import React, { useRef, useEffect, useState } from 'react';
import { Camera } from 'lucide-react';

interface CameraCaptureProps {
  onCapture: (imageSrc: string) => void;
  onCancel: () => void;
}

export const CameraCapture: React.FC<CameraCaptureProps> = ({ onCapture, onCancel }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    const startCamera = async () => {
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({ 
          video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } } 
        });
        setStream(mediaStream);
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
      } catch (err) {
        setError('Unable to access camera. Please allow camera permissions.');
        console.error(err);
      }
    };

    startCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');
      
      if (context) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.translate(canvas.width, 0);
        context.scale(-1, 1); // Mirror effect
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const imageSrc = canvas.toDataURL('image/jpeg', 0.8);
        onCapture(imageSrc);
      }
    }
  };

  return (
    <div className="flex flex-col items-center justify-center w-full h-full relative p-4">
      <div className="relative w-full max-w-2xl aspect-video rounded-2xl overflow-hidden shadow-2xl border border-gray-700 bg-black">
        {error ? (
          <div className="flex items-center justify-center h-full text-red-400">
            {error}
          </div>
        ) : (
          <video 
            ref={videoRef} 
            autoPlay 
            playsInline 
            className="w-full h-full object-cover transform -scale-x-100"
          />
        )}
        
        {/* Overlays */}
        <div className="absolute inset-0 pointer-events-none border-[1px] border-white/10 rounded-2xl">
           <div className="absolute top-4 left-4 w-8 h-8 border-t-2 border-l-2 border-cyan-400/50"></div>
           <div className="absolute top-4 right-4 w-8 h-8 border-t-2 border-r-2 border-cyan-400/50"></div>
           <div className="absolute bottom-4 left-4 w-8 h-8 border-b-2 border-l-2 border-cyan-400/50"></div>
           <div className="absolute bottom-4 right-4 w-8 h-8 border-b-2 border-r-2 border-cyan-400/50"></div>
        </div>
      </div>

      <div className="flex gap-6 mt-8">
        <button 
          onClick={onCancel}
          className="px-6 py-3 rounded-full border border-gray-600 text-gray-300 hover:bg-gray-800 transition-colors flex items-center gap-2"
        >
          Back
        </button>
        <button 
          onClick={capturePhoto}
          className="group relative px-8 py-3 rounded-full bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-lg shadow-[0_0_20px_rgba(34,211,238,0.4)] transition-all hover:scale-105 flex items-center gap-2"
        >
          <Camera className="w-5 h-5" />
          Scan Emotion
        </button>
      </div>
      
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};