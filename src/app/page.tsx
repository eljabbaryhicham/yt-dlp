'use client';

import { useState, useEffect } from 'react';
import { getVideoInfo } from './actions';

interface Format {
  format_id: string;
  format_note: string;
  filesize: number | null;
  resolution: string; // For videos
  abr: number | null; // For audio bitrates
}

export default function Home() {
  const [url, setUrl] = useState('');
  const [videoInfo, setVideoInfo] = useState<{ title: string; formats: Format[] } | null>(null);
  const [selectedFormat, setSelectedFormat] = useState('');
  const [filename, setFilename] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isPreparing, setIsPreparing] = useState(false);
  const [downloadType, setDownloadType] = useState('video'); // 'video' or 'audio'

  // Debounce effect for fetching video info
  useEffect(() => {
    const handler = setTimeout(async () => {
      if (url) {
        try {
          new URL(url);
        } catch (_) {
          setError("Please enter a valid video URL.");
          return;
        }

        setIsLoading(true);
        setError(null);
        setVideoInfo(null);

        const result = await getVideoInfo(url);

        if (result.error) {
          setError(result.error);
        } else if (result.title) {
          setVideoInfo(result);
          // Preserve Unicode characters, only remove invalid filename chars
          setFilename(result.title.replace(/[^\p{L}\p{N}_.-]/gu, '_'));
          // Auto-select best format based on initial download type
          updateFormatSelection(result.formats, downloadType);
        }
        setIsLoading(false);
      }
    }, 800);

    return () => clearTimeout(handler);
  }, [url]);

  const updateFormatSelection = (formats: Format[], type: string) => {
    let bestFormat;
    if (type === 'video') {
      bestFormat = formats.find(f => f.format_note === 'best') || formats.filter(f => f.resolution !== 'audio only').pop();
    } else { // audio
      bestFormat = formats.filter(f => f.abr).sort((a, b) => (b.abr || 0) - (a.abr || 0))[0];
    }
    if (bestFormat) {
      setSelectedFormat(bestFormat.format_id);
    }
  };

  const handleDownloadTypeChange = (type: string) => {
    setDownloadType(type);
    if (videoInfo) {
        updateFormatSelection(videoInfo.formats, type);
    }
  };
  

  const handleDownload = () => {
    if (!videoInfo || !selectedFormat) {
      setError('Please fetch video info first and select a format.');
      return;
    }
    setIsPreparing(true);
    const extension = downloadType === 'audio' ? 'mp3' : 'mp4';
    const downloadUrl = `/api/download?url=${encodeURIComponent(url)}&formatId=${selectedFormat}&type=${downloadType}&filename=${encodeURIComponent(filename)}.${extension}`;
    window.location.href = downloadUrl;

    // Reset the preparing state after a delay
    setTimeout(() => {
        setIsPreparing(false);
    }, 4000);
  };

  const currentFormats = videoInfo?.formats.filter(f => {
      return downloadType === 'video' ? f.resolution !== 'audio only' : f.abr > 0;
  }) || [];

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gray-900 text-gray-100 p-4 sm:p-8 md:p-12 font-sans">
      <div className="w-full max-w-3xl mx-auto bg-gray-800 shadow-2xl rounded-2xl overflow-hidden">
        <div className="px-6 py-8 sm:px-10 sm:py-10">
          <h1 className="text-3xl sm:text-4xl font-bold text-center text-white mb-2">Universal Video & Audio Downloader</h1>
          <p className="text-center text-gray-400 mb-8">Download video or audio from almost any site.</p>

          <div className="bg-blue-900/50 border border-blue-700/50 text-blue-200 px-4 py-3 rounded-lg mb-6 text-sm" role="alert">
            <p><span className="font-bold">Note:</span> Some sites like Vimeo may block downloads. If you see an error, please try another site like YouTube.</p>
          </div>

          <div className="flex flex-col gap-5">
            <input type="text" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://..." className="w-full p-4 rounded-lg bg-gray-900/70 border-2 border-gray-700 focus:outline-none focus:ring-4 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-300 text-lg"/>

            {isLoading && <div className="flex justify-center items-center gap-2 text-gray-400"><svg className="animate-spin h-5 w-5 text-blue-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg><span>Fetching details...</span></div>}
            {error && <p className="text-red-400 text-center bg-red-900/50 p-3 rounded-lg">{error}</p>}

            {videoInfo && (
              <div className="flex flex-col gap-4 mt-2 bg-gray-900/50 p-5 rounded-lg border border-gray-700/50">
                <h2 dir="auto" className="text-xl font-semibold text-white truncate">{videoInfo.title}</h2>

                <div className="grid grid-cols-2 gap-4">
                    <button onClick={() => handleDownloadTypeChange('video')} className={`p-3 rounded-md font-semibold text-center transition-colors ${downloadType === 'video' ? 'bg-blue-600 text-white' : 'bg-gray-700/50 hover:bg-gray-600/50'}`}>Video</button>
                    <button onClick={() => handleDownloadTypeChange('audio')} className={`p-3 rounded-md font-semibold text-center transition-colors ${downloadType === 'audio' ? 'bg-blue-600 text-white' : 'bg-gray-700/50 hover:bg-gray-600/50'}`}>Audio (MP3)</button>
                </div>
                
                <div className="flex flex-col sm:flex-row gap-4">
                    <input type="text" value={filename} onChange={(e) => setFilename(e.target.value)} placeholder="Save as..." className="flex-grow p-3 rounded-md bg-gray-700/50 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"/>
                    <select value={selectedFormat} onChange={(e) => setSelectedFormat(e.target.value)} className="p-3 rounded-md bg-gray-700/50 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 min-w-[150px]">
                        {currentFormats.map((format) => (
                          <option key={format.format_id} value={format.format_id}>
                              {downloadType === 'video' ? `${format.resolution} (${format.format_note})` : `${Math.round(format.abr || 0)}kbps`}
                              {format.filesize ? ` - ${(format.filesize / 1024 / 1024).toFixed(2)}MB` : ''}
                          </option>
                        ))}
                    </select>
                </div>

                <button onClick={handleDownload} disabled={isPreparing} className="w-full px-4 py-3 bg-green-600 rounded-lg font-bold text-white text-lg hover:bg-green-700 active:bg-green-800 transition-all duration-300 shadow-lg hover:shadow-green-500/30 disabled:bg-gray-500 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                    {isPreparing ? (
                        <>
                        <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                        <span>Preparing...</span>
                        </>
                    ) : (
                        <span>Download</span>
                    )}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
