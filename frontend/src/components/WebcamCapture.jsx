import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Camera, CameraOff, Upload, RefreshCw, AlertCircle, Check } from 'lucide-react';

function formatCameraError(err) {
  if (!err) return 'Unable to access camera. Please check permissions or upload an image.';
  switch (err.name) {
    case 'NotAllowedError':
    case 'PermissionDeniedError':
      return 'Camera permission was denied. Allow camera access in your browser settings and try again, or upload an image.';
    case 'NotFoundError':
    case 'DevicesNotFoundError':
      return 'No camera device was detected. Connect a webcam and retry, or upload an image file.';
    case 'NotReadableError':
    case 'TrackStartError':
      return 'Camera is currently in use by another app or tab. Close the other camera app and retry.';
    case 'OverconstrainedError':
      return 'Camera does not support the requested resolution. Please retry or upload an image.';
    default:
      return 'Camera could not be started. Verify permissions or upload an image file.';
  }
}

export function WebcamCapture({ onCapture, initialPreview = null, title = "Facial Input" }) {
  const [streamActive, setStreamActive] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [capturedUrl, setCapturedUrl] = useState(initialPreview);
  const [cameraError, setCameraError] = useState(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const fileInputRef = useRef(null);
  const mountedRef = useRef(true);
  const createdUrlRef = useRef(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => {
        track.onended = null;
        track.stop();
      });
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setVideoReady(false);
    setStreamActive(false);
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      stopCamera();
    };
  }, [stopCamera]);

  // Bind the active MediaStream after <video> mounts into the DOM
  useEffect(() => {
    if (!streamActive || !videoRef.current || !streamRef.current) return;
    const video = videoRef.current;
    if (video.srcObject !== streamRef.current) {
      video.srcObject = streamRef.current;
    }
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch((err) => {
        console.warn('Webcam autoplay prevented:', err);
      });
    }
  }, [streamActive]);

  const replaceCapturedUrl = (nextUrl) => {
    const prevUrl = createdUrlRef.current;
    createdUrlRef.current = nextUrl;
    setCapturedUrl(nextUrl);
    if (prevUrl && prevUrl !== nextUrl) {
      // Defer revocation slightly so parent preview/canvas renders settle before release
      setTimeout(() => URL.revokeObjectURL(prevUrl), 500);
    }
  };

  const startCamera = async () => {
    setCameraError(null);
    stopCamera();

    if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
      setCameraError('Webcam access requires a supported browser on localhost or HTTPS. You can still upload an image.');
      return;
    }

    try {
      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' },
          audio: false,
        });
      } catch (constraintErr) {
        // Fallback to default video constraint if facingMode/resolution constraints are rejected
        if (constraintErr?.name === 'OverconstrainedError') {
          stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        } else {
          throw constraintErr;
        }
      }

      if (!mountedRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      const [videoTrack] = stream.getVideoTracks();
      if (videoTrack) {
        videoTrack.onended = () => {
          if (mountedRef.current) {
            stopCamera();
          }
        };
      }

      streamRef.current = stream;
      setVideoReady(false);
      setCapturedUrl(null);
      setStreamActive(true);
    } catch (err) {
      console.error('Webcam error:', err);
      setCameraError(formatCameraError(err));
      setStreamActive(false);
      setVideoReady(false);
    }
  };

  const takeSnapshot = () => {
    const video = videoRef.current;
    if (!video || video.readyState < 2 || !video.videoWidth || !video.videoHeight) {
      setCameraError('Camera stream is still initializing. Wait a moment and try capturing again.');
      return;
    }

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setCameraError('Could not initialize snapshot canvas.');
      return;
    }

    // Match the mirrored selfie preview so capture matches what the user sees
    ctx.save();
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    ctx.restore();

    canvas.toBlob((blob) => {
      if (!blob) {
        setCameraError('Failed to capture webcam frame. Please try again.');
        return;
      }
      const url = URL.createObjectURL(blob);
      replaceCapturedUrl(url);
      stopCamera();
      if (onCapture) {
        onCapture(blob, url);
      }
    }, 'image/jpeg', 0.95);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setCameraError(null);
    stopCamera();
    const url = URL.createObjectURL(file);
    replaceCapturedUrl(url);
    if (onCapture) {
      onCapture(file, url);
    }
  };

  const clearCapture = () => {
    setCameraError(null);
    if (onCapture) {
      onCapture(null, null);
    }
    replaceCapturedUrl(null);
  };

  return (
    <div className="w-full space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-xs font-heading font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {title}
        </label>
        <div className="flex items-center gap-2">
          {!streamActive ? (
            <button
              type="button"
              onClick={startCamera}
              className="btn-press flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-cyan-500/50 shadow-xs cursor-pointer"
            >
              <Camera className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
              <span>Use Webcam</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={stopCamera}
              className="btn-press flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 shadow-xs cursor-pointer"
            >
              <CameraOff className="w-3.5 h-3.5" />
              <span>Turn Off</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="btn-press flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-cyan-500/50 shadow-xs cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
            <span>Upload</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileUpload}
          />
        </div>
      </div>

      {/* Camera Error Alert */}
      {cameraError && (
        <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800/80 text-amber-900 dark:text-amber-200 text-xs flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
          <span>{cameraError}</span>
        </div>
      )}

      {/* Media Viewport */}
      <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-[#090D14] border border-slate-200 dark:border-slate-800 shadow-inner flex items-center justify-center group">
        {streamActive ? (
          <>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              onLoadedMetadata={() => setVideoReady(true)}
              onCanPlay={() => setVideoReady(true)}
              className="w-full h-full object-cover mirror"
            />
            <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-md text-white text-[11px] font-mono font-semibold flex items-center gap-1.5 border border-white/20">
              <span className={`w-2 h-2 rounded-full ${videoReady ? 'bg-cyan-400' : 'bg-amber-400 animate-pulse'}`} />
              <span>{videoReady ? 'Live Video Stream' : 'Starting Camera...'}</span>
            </div>
            <div className="absolute bottom-4 inset-x-0 flex justify-center">
              <button
                type="button"
                onClick={takeSnapshot}
                disabled={!videoReady}
                className={`btn-press px-5 py-2.5 rounded-full text-xs font-heading font-black shadow-lg flex items-center gap-2 ${
                  videoReady
                    ? 'bg-cyan-400 hover:bg-cyan-300 text-slate-950 shadow-cyan-500/20 cursor-pointer'
                    : 'bg-slate-700 text-slate-300 cursor-wait opacity-80'
                }`}
              >
                <Camera className="w-4 h-4" />
                <span>{videoReady ? 'Capture Snapshot' : 'Initializing...'}</span>
              </button>
            </div>
          </>
        ) : capturedUrl ? (
          <div className="relative w-full h-full group">
            <img
              src={capturedUrl}
              alt="Captured face preview"
              className="w-full h-full object-cover"
            />
            <div className="absolute top-3 right-3 flex gap-1.5">
              <button
                type="button"
                onClick={clearCapture}
                className="btn-press p-2 rounded-xl bg-black/70 text-white hover:bg-rose-600 shadow-md cursor-pointer transition-colors"
                title="Remove photo"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
            <div className="absolute bottom-3 left-3 px-3 py-1 rounded-full bg-slate-900/90 backdrop-blur-md text-white text-xs font-mono font-semibold flex items-center gap-1.5 border border-slate-700">
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              <span>Face Frame Ready</span>
            </div>
          </div>
        ) : (
          <div className="text-center p-6 text-slate-400">
            <div className="w-14 h-14 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center mx-auto mb-3 text-slate-500 group-hover:text-slate-300 transition-colors duration-200">
              <Camera className="w-7 h-7" />
            </div>
            <p className="text-xs font-heading font-bold text-slate-200 mb-1">
              No face frame loaded
            </p>
            <p className="text-[11px] text-slate-400 max-w-xs mx-auto">
              Click <strong>Use Webcam</strong> to preview & capture, or <strong>Upload</strong> an image.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
