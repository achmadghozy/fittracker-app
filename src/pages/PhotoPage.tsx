import React, { useState, useRef } from 'react';
import { usePhotoStore } from '@stores/photoStore';
import { formatDate } from '@utils/dateUtils';

const PhotoPage: React.FC = () => {
  const [showCamera, setShowCamera] = useState(false);
  const [notes, setNotes] = useState('');
  const photos = usePhotoStore(state => state.photos);
  const addPhoto = usePhotoStore(state => state.addPhoto);
  const deletePhoto = usePhotoStore(state => state.deletePhoto);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      const imageData = e.target?.result as string;
      try {
        await addPhoto({
          date: Date.now(),
          imageData,
          notes,
        });
        setNotes('');
        event.target.value = '';
      } catch (error) {
        console.error('Failed to add photo:', error);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCameraCapture = async () => {
    if (canvasRef.current && videoRef.current) {
      const context = canvasRef.current.getContext('2d');
      if (context) {
        context.drawImage(videoRef.current, 0, 0);
        const imageData = canvasRef.current.toDataURL('image/jpeg');

        try {
          await addPhoto({
            date: Date.now(),
            imageData,
            notes,
          });
          setNotes('');
          setShowCamera(false);
        } catch (error) {
          console.error('Failed to add photo:', error);
        }
      }
    }
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setShowCamera(true);
    } catch (error) {
      console.error('Failed to access camera:', error);
      alert('Unable to access camera. Please check permissions.');
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
      tracks.forEach(track => track.stop());
      setShowCamera(false);
    }
  };

  // Group photos by month
  const photosByMonth: Record<string, typeof photos> = {};
  photos.forEach(photo => {
    const monthKey = formatDate(photo.date).split(', ')[0]; // e.g., "Jan 2024"
    if (!photosByMonth[monthKey]) photosByMonth[monthKey] = [];
    photosByMonth[monthKey].push(photo);
  });

  return (
    <div className="px-4 pt-6 pb-32">
      <h1 className="section-title">Progress Photos</h1>

      {/* Upload/Camera Controls */}
      <div className="flex gap-3 mb-6">
        <button
          onClick={() => fileInputRef.current?.click()}
          className="btn-primary flex-1"
        >
          📤 Upload Photo
        </button>
        <button onClick={startCamera} className="btn-primary flex-1">
          📷 Take Photo
        </button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
      />

      {/* Camera View */}
      {showCamera && (
        <div className="card p-4 mb-6">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            className="w-full rounded-lg mb-4 bg-black"
          />
          <canvas ref={canvasRef} className="hidden" />

          <textarea
            placeholder="Add notes (optional)"
            value={notes}
            onChange={e => setNotes(e.target.value)}
            className="input mb-4"
            rows={2}
          />

          <div className="flex gap-3">
            <button
              onClick={handleCameraCapture}
              className="btn-primary flex-1"
            >
              ✓ Capture
            </button>
            <button
              onClick={stopCamera}
              className="btn-secondary flex-1"
            >
              ✕ Cancel
            </button>
          </div>
        </div>
      )}

      {/* Photos Gallery */}
      <div>
        {Object.entries(photosByMonth).length > 0 ? (
          Object.entries(photosByMonth).map(([month, monthPhotos]) => (
            <div key={month} className="mb-8">
              <h3 className="section-subtitle text-primary-600">{month}</h3>
              <div className="grid grid-cols-2 gap-4">
                {monthPhotos.map(photo => (
                  <div
                    key={photo.id}
                    className="card overflow-hidden hover:shadow-lg transition-shadow group"
                  >
                    <div className="relative bg-gray-200 aspect-square">
                      <img
                        src={photo.imageData}
                        alt="Progress photo"
                        className="w-full h-full object-cover"
                      />
                      <button
                        onClick={() => deletePhoto(photo.id)}
                        className="absolute top-2 right-2 bg-danger-600 text-white rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity"
                        aria-label="Delete photo"
                      >
                        ✕
                      </button>
                    </div>
                    <div className="p-3">
                      <p className="text-xs text-gray-600">{formatDate(photo.date)}</p>
                      {photo.notes && (
                        <p className="text-sm text-gray-800 mt-1">{photo.notes}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        ) : (
          <div className="card p-12 text-center">
            <p className="text-gray-600">📸 No progress photos yet</p>
            <p className="text-sm text-gray-500 mt-2">
              Start uploading photos to track your visual transformation
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PhotoPage;
