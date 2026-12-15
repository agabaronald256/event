import React, { useState, useRef, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import axios from 'axios';
import jsQR from 'jsqr';
import { 
  FiCamera, 
  FiCheck, 
  FiX, 
  FiAlertCircle,
  FiRefreshCw,
  FiUsers,
  FiGrid,
  FiClock,
  FiBarChart
} from 'react-icons/fi';
import LoadingSpinner from '../UI/LoadingSpinner';

interface ScanResult {
  success: boolean;
  message: string;
  ticket?: {
    _id: string;
    ticketNumber: string;
    customerInfo: {
      firstName: string;
      lastName: string;
      email: string;
    };
    ticketType: string;
    quantity: number;
    isUsed: boolean;
    usedAt?: string;
  };
  error?: string;
}

interface EventStats {
  totalTickets: number;
  scannedTickets: number;
  remainingTickets: number;
  scanRate: number;
}

const QRScanner: React.FC = () => {
  const { eventId } = useParams<{ eventId: string }>();
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [manualCode, setManualCode] = useState('');
  const [scanHistory, setScanHistory] = useState<ScanResult[]>([]);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scanInFlightRef = useRef(false);
  const lastScannedCodeRef = useRef<string | null>(null);

  // Fetch event stats
  const { data: stats, refetch: refetchStats } = useQuery<EventStats>({
    queryKey: ['eventStats', eventId],
    queryFn: async () => {
      const response = await axios.get(`/api/events/${eventId}/scan-stats`);
      return response.data.stats;
    },
    enabled: !!eventId,
    refetchInterval: 30000
  });

  // Scan ticket mutation
  const scanTicketMutation = useMutation({
    mutationFn: async (qrData: string) => {
      const response = await axios.post(
        `/api/events/${eventId}/scan-ticket`,
        { qrData }
      );
      return response.data;
    },
    onSuccess: (data) => {
      scanInFlightRef.current = false;
      setScanResult(data);
      setScanHistory(prev => [data, ...prev.slice(0, 9)]); // Keep last 10 scans
      refetchStats();
      
      // Auto-clear result after 3 seconds
      setTimeout(() => {
        setScanResult(null);
      }, 3000);
    },
    onError: (error: any) => {
      scanInFlightRef.current = false;
      setScanResult({
        success: false,
        message: error.response?.data?.message || 'Scan failed',
          error: error.message
        });
        
        setTimeout(() => {
          setScanResult(null);
          lastScannedCodeRef.current = null;
        }, 3000);
      }
    }
  );

  // Start camera
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' } // Use back camera on mobile
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => undefined);
        lastScannedCodeRef.current = null;
        setIsScanning(true);
      }
    } catch (error) {
      console.error('Camera access failed:', error);
      alert('Camera access is required for QR code scanning');
    }
  };

  // Stop camera
  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsScanning(false);
  };

  // Scan QR code from video
  const scanFromVideo = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');

    if (!context || video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA || !video.videoWidth || !video.videoHeight) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    context.drawImage(video, 0, 0);

    try {
      const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
      const decoded = jsQR(imageData.data, imageData.width, imageData.height, {
        inversionAttempts: 'attemptBoth',
      })?.data.trim();
      if (decoded && !scanInFlightRef.current && decoded !== lastScannedCodeRef.current) {
        scanInFlightRef.current = true;
        lastScannedCodeRef.current = decoded;
        scanTicketMutation.mutate(decoded);
      }
    } catch (error) {
      console.error('QR scan error:', error);
    }
  };

  // Manual code entry
  const handleManualScan = () => {
    if (manualCode.trim()) {
      scanInFlightRef.current = true;
      lastScannedCodeRef.current = manualCode.trim();
      scanTicketMutation.mutate(manualCode.trim());
      setManualCode('');
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  // Auto-scan when camera is active
  useEffect(() => {
    if (isScanning) {
      const interval = setInterval(scanFromVideo, 1000);
      return () => clearInterval(interval);
    }
  }, [isScanning]);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Ticket Scanner</h1>
          <p className="text-gray-600">Scan QR codes to validate event tickets</p>
        </div>

        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <FiGrid className="w-6 h-6 text-blue-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Tickets</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.totalTickets}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center">
                <div className="p-2 bg-green-100 rounded-lg">
                  <FiCheck className="w-6 h-6 text-green-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Scanned</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.scannedTickets}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center">
                <div className="p-2 bg-orange-100 rounded-lg">
                  <FiUsers className="w-6 h-6 text-orange-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Remaining</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.remainingTickets}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <FiBarChart className="w-6 h-6 text-purple-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Scan Rate</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.scanRate}%</p>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Scanner Section */}
          <div className="space-y-6">
            {/* Camera Scanner */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">QR Code Scanner</h2>
              
              <div className="space-y-4">
                {!isScanning ? (
                  <div className="text-center py-8">
                    <FiCamera className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Camera Scanner</h3>
                    <p className="text-gray-600 mb-4">
                      Use your device camera to scan ticket QR codes
                    </p>
                    <button
                      onClick={startCamera}
                      className="bg-orange-600 hover:bg-orange-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
                    >
                      Start Camera
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="relative bg-black rounded-lg overflow-hidden">
                      <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        className="w-full h-64 object-cover"
                      />
                      <div className="absolute inset-0 border-2 border-orange-500 border-dashed m-8 rounded-lg flex items-center justify-center">
                        <div className="text-white text-center">
                          <FiGrid className="w-8 h-8 mx-auto mb-2" />
                          <p className="text-sm">Position QR code here</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex gap-3">
                      <button
                        onClick={stopCamera}
                        className="flex-1 bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                      >
                        Stop Camera
                      </button>
                      <button
                        onClick={scanFromVideo}
                        className="flex-1 bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                      >
                        Manual Scan
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Manual Entry */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Manual Entry</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Ticket Code or QR Data
                  </label>
                  <input
                    type="text"
                    value={manualCode}
                    onChange={(e) => setManualCode(e.target.value)}
                    placeholder="Enter ticket code or paste QR data"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    onKeyPress={(e) => e.key === 'Enter' && handleManualScan()}
                  />
                </div>
                <button
                  onClick={handleManualScan}
                  disabled={!manualCode.trim() || scanTicketMutation.isPending}
                  className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                >
                  {scanTicketMutation.isPending ? 'Scanning...' : 'Scan Manually'}
                </button>
              </div>
            </div>
          </div>

          {/* Results Section */}
          <div className="space-y-6">
            {/* Current Scan Result */}
            {scanResult && (
              <div className={`rounded-lg p-6 ${
                scanResult.success 
                  ? 'bg-green-50 border border-green-200' 
                  : 'bg-red-50 border border-red-200'
              }`}>
                <div className="flex items-start gap-3">
                  {scanResult.success ? (
                    <FiCheck className="w-6 h-6 text-green-600 mt-0.5" />
                  ) : (
                    <FiX className="w-6 h-6 text-red-600 mt-0.5" />
                  )}
                  <div className="flex-1">
                    <h3 className={`text-lg font-semibold mb-2 ${
                      scanResult.success ? 'text-green-800' : 'text-red-800'
                    }`}>
                      {scanResult.success ? 'Valid Ticket' : 'Invalid Ticket'}
                    </h3>
                    <p className={`mb-3 ${
                      scanResult.success ? 'text-green-700' : 'text-red-700'
                    }`}>
                      {scanResult.message}
                    </p>
                    
                    {scanResult.ticket && (
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Ticket #:</span>
                          <span className="font-medium">{scanResult.ticket.ticketNumber}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Holder:</span>
                          <span className="font-medium">
                            {scanResult.ticket.customerInfo.firstName} {scanResult.ticket.customerInfo.lastName}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Type:</span>
                          <span className="font-medium">{scanResult.ticket.ticketType}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Quantity:</span>
                          <span className="font-medium">{scanResult.ticket.quantity}</span>
                        </div>
                        {scanResult.ticket.isUsed && scanResult.ticket.usedAt && (
                          <div className="flex justify-between">
                            <span className="text-gray-600">Used At:</span>
                            <span className="font-medium">
                              {new Date(scanResult.ticket.usedAt).toLocaleString()}
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Scan History */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Recent Scans</h3>
                <button
                  onClick={() => refetchStats()}
                  className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <FiRefreshCw className="w-5 h-5" />
                </button>
              </div>
              
              {scanHistory.length > 0 ? (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {scanHistory.map((scan, index) => (
                    <div
                      key={index}
                      className={`flex items-center gap-3 p-3 rounded-lg ${
                        scan.success ? 'bg-green-50' : 'bg-red-50'
                      }`}
                    >
                      {scan.success ? (
                        <FiCheck className="w-5 h-5 text-green-600" />
                      ) : (
                        <FiX className="w-5 h-5 text-red-600" />
                      )}
                      <div className="flex-1">
                        <p className={`font-medium ${
                          scan.success ? 'text-green-800' : 'text-red-800'
                        }`}>
                          {scan.ticket?.ticketNumber || 'Unknown Ticket'}
                        </p>
                        <p className="text-sm text-gray-600">
                          {scan.ticket?.customerInfo.firstName} {scan.ticket?.customerInfo.lastName}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-gray-500">
                          <FiClock className="w-3 h-3 inline mr-1" />
                          Just now
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <FiGrid className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No scans yet</p>
                  <p className="text-sm text-gray-500">Scanned tickets will appear here</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Hidden canvas for QR processing */}
        <canvas ref={canvasRef} style={{ display: 'none' }} />
      </div>
    </div>
  );
};

export default QRScanner;
