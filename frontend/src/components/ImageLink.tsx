import React, { useState, useEffect } from 'react';
import { Eye, MapPin } from 'lucide-react';
import ImageModal from './ImageModal';
import { convertGoogleDriveLink, isImageUrl } from '../utils/answerTemplateUtils';
import { apiClient } from '../api/client';

interface ImageLinkProps {
  text: string;
  showImage?: boolean;
}

export default function ImageLink({ text, showImage = true }: ImageLinkProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [imageUrl, setImageUrl] = useState<string>('');
  const [isConverting, setIsConverting] = useState(false);
  
  // Hover preview states
  const [isHovered, setIsHovered] = useState(false);
  const [coords, setCoords] = useState({ x: 0, y: 0 });

  const trimmedText = String(text).trim();

  // Parse JSON if the input is a JSON string representation
  let urlToUse = trimmedText;
  let metadata: {
    location?: { latitude: number; longitude: number; accuracy?: number };
    timestamp?: string;
  } | null = null;

  if (trimmedText.startsWith("{")) {
    try {
      const parsed = JSON.parse(trimmedText);
      if (parsed && typeof parsed.url === "string") {
        urlToUse = parsed.url.trim();
        metadata = {
          location: parsed.location,
          timestamp: parsed.timestamp,
        };
      }
    } catch (e) {
      // Ignore parsing errors
    }
  }

  useEffect(() => {
    const convertImage = async () => {
      if (urlToUse.includes('drive.google.com')) {
        setIsConverting(true);
        try {
          const result = await apiClient.convertImageUrl(urlToUse);
          setImageUrl(result.cloudinaryUrl);
        } catch (error) {
          console.warn('Image conversion failed, using original:', error);
          setImageUrl(urlToUse);
        } finally {
          setIsConverting(false);
        }
      } else {
        setImageUrl(urlToUse);
      }
    };

    if (urlToUse) {
      convertImage();
    }
  }, [urlToUse]);

  if (!trimmedText) {
    return null;
  }

  const isImage = isImageUrl(trimmedText);

  if (!isImage) {
    return <span>{trimmedText}</span>;
  }

  if (!showImage) {
    return <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded text-sm">📷 Image</span>;
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    // Show preview 15px to the bottom-right of the cursor
    let x = e.clientX + 15;
    let y = e.clientY + 15;
    
    // Boundary check so preview doesn't go offscreen
    const previewWidth = 340;
    const previewHeight = 400;
    if (x + previewWidth > window.innerWidth) {
      x = e.clientX - previewWidth - 15;
    }
    if (y + previewHeight > window.innerHeight) {
      y = e.clientY - previewHeight - 15;
    }

    setCoords({ x, y });
  };

  return (
    <>
      <div 
        className="relative group inline-block"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onMouseMove={handleMouseMove}
      >
        <img
          src={imageUrl}
          alt="Response image"
          onClick={() => setIsModalOpen(true)}
          className="w-20 h-20 object-cover rounded-lg border border-gray-200 dark:border-gray-600 cursor-pointer hover:shadow-md transition-shadow duration-200"
        />
        <button
          onClick={() => setIsModalOpen(true)}
          className="absolute inset-0 w-full h-full bg-black/0 group-hover:bg-black/20 rounded-lg transition-colors duration-200 flex items-center justify-center opacity-0 group-hover:opacity-100"
        >
          <Eye className="w-4 h-4 text-white" />
        </button>
      </div>

      {isHovered && imageUrl && (
        <div 
          style={{ 
            position: 'fixed', 
            left: `${coords.x}px`, 
            top: `${coords.y}px`,
            zIndex: 99999,
            pointerEvents: 'none'
          }}
          className="bg-white dark:bg-gray-800 p-2 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 max-w-sm flex flex-col gap-2 transition-all duration-200 ease-out animate-fadeIn pointer-events-none"
        >
          <img
            src={imageUrl}
            alt="Preview"
            className="max-w-[320px] max-h-[320px] object-contain rounded-lg"
          />
          {metadata && (
            <div className="text-[11px] text-gray-500 dark:text-gray-400 border-t border-gray-100 dark:border-gray-700 pt-1.5 flex flex-col gap-0.5 max-w-[320px]">
              {metadata.timestamp && (
                <div>Captured: {new Date(metadata.timestamp).toLocaleString()}</div>
              )}
              {metadata.location && (
                <div className="flex items-center gap-1 flex-wrap">
                  <MapPin className="w-3.5 h-3.5 text-red-500 flex-shrink-0" />
                  <span>Lat: {metadata.location.latitude.toFixed(6)}, Lng: {metadata.location.longitude.toFixed(6)}</span>
                  {metadata.location.accuracy !== undefined && (
                    <span className="text-gray-400"> (±{metadata.location.accuracy}m)</span>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      <ImageModal 
        isOpen={isModalOpen}
        imageUrl={imageUrl}
        onClose={() => setIsModalOpen(false)}
      />
    </>
  );
}
