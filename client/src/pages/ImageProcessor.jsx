import React, { useState, useRef } from 'react';
import { Upload, Camera, RefreshCw, Save, Info } from 'lucide-react';

function ImageProcessor() {
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [processing, setProcessing] = useState(false);
    const [results, setResults] = useState([]);
    const [source, setSource] = useState('upload'); // 'upload' or 'camera'

    const fileInputRef = useRef(null);
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const [stream, setStream] = useState(null);

    const handleFileChange = (e) => {
        const selected = e.target.files[0];
        if (selected) {
            setFile(selected);
            setPreview(URL.createObjectURL(selected));
            setResults([]);
        }
    };

    const startCamera = async () => {
        try {
            const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true });
            setStream(mediaStream);
            if (videoRef.current) {
                videoRef.current.srcObject = mediaStream;
            }
        } catch (err) {
            alert("Error accessing camera: " + err.message);
        }
    };

    const stopCamera = () => {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            setStream(null);
        }
    };

    const captureImage = () => {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        if (video && canvas) {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            canvas.getContext('2d').drawImage(video, 0, 0);

            canvas.toBlob(blob => {
                const capturedFile = new File([blob], "capture.jpg", { type: "image/jpeg" });
                setFile(capturedFile);
                setPreview(URL.createObjectURL(capturedFile));
                setResults([]); // Clear previous results
                stopCamera();
                setSource('upload'); // Switch back to preview mode
            }, 'image/jpeg');
        }
    };

    const handleProcess = async () => {
        if (!file) return;

        setProcessing(true);
        const formData = new FormData();
        formData.append('image', file);

        try {
            const res = await fetch('http://localhost:5000/api/upload', {
                method: 'POST',
                body: formData,
            });
            const data = await res.json();

            if (data.success) {
                setResults(data.data);
            } else {
                alert('Error: ' + data.error);
            }
        } catch (err) {
            alert('Failed to process image');
            console.error(err);
        } finally {
            setProcessing(false);
        }
    };

    // Allow inline editing of results
    const updateResult = (index, field, value) => {
        const newResults = [...results];
        newResults[index][field] = value;
        setResults(newResults);
    };

    const saveToDatabase = async (item) => {
        try {
            const res = await fetch('http://localhost:5000/api/members', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: item.Name,
                    toa: item.TOA,
                    payment: item.Payment,
                    mode: item.Mode
                })
            });
            if (res.ok) alert(`Saved ${item.Name}`);
            else alert('Failed to save');
        } catch (err) {
            alert('Error saving');
        }
    };

    return (
        <div className="container">
            <h2>Image Processing</h2>
            <p className="subtitle">Upload or capture an image to extract member data</p>

            <div className="grid">
                {/* Input Section */}
                <div className="card">
                    <div className="tabs">
                        <button
                            className={source === 'upload' ? 'active' : ''}
                            onClick={() => { setSource('upload'); stopCamera(); }}
                        >
                            Upload File
                        </button>
                        <button
                            className={source === 'camera' ? 'active' : ''}
                            onClick={() => { setSource('camera'); startCamera(); }}
                        >
                            Camera
                        </button>
                    </div>

                    <div className="preview-area">
                        {source === 'upload' ? (
                            <>
                                {!preview ? (
                                    <div className="placeholder" onClick={() => fileInputRef.current.click()}>
                                        <Upload size={40} color="var(--primary)" />
                                        <p>Click to Upload Image</p>
                                    </div>
                                ) : (
                                    <div className="image-preview">
                                        <img src={preview} alt="Upload" />
                                        <button className="btn-secondary change-btn" onClick={() => fileInputRef.current.click()}>Change</button>
                                    </div>
                                )}
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    onChange={handleFileChange}
                                    accept="image/*"
                                    hidden
                                />
                            </>
                        ) : (
                            <div className="camera-view">
                                <video ref={videoRef} autoPlay playsInline muted />
                                <button className="btn-primary capture-btn" onClick={captureImage}>
                                    <Camera size={20} /> Capture
                                </button>
                                <canvas ref={canvasRef} hidden />
                            </div>
                        )}
                    </div>

                    {file && (
                        <button
                            className="btn-primary w-full mt-4"
                            onClick={handleProcess}
                            disabled={processing}
                        >
                            {processing ? (
                                <span className="flex-center"><RefreshCw className="spin" size={18} /> Processing...</span>
                            ) : 'Extract Data'}
                        </button>
                    )}
                </div>

                {/* Results Section */}
                <div className="card">
                    <h3>Extracted Data</h3>
                    {results.length === 0 ? (
                        <div className="empty-state">
                            <Info size={32} color="var(--text-light)" />
                            <p>No data extracted yet.</p>
                        </div>
                    ) : (
                        <div className="results-list">
                            {results.map((item, idx) => (
                                <div key={idx} className="result-item">
                                    <div className="form-grid">
                                        <div>
                                            <label>Name</label>
                                            <input value={item.Name} onChange={(e) => updateResult(idx, 'Name', e.target.value)} />
                                        </div>
                                        <div>
                                            <label>Payment</label>
                                            <input value={item.Payment} onChange={(e) => updateResult(idx, 'Payment', e.target.value)} />
                                        </div>
                                        <div>
                                            <label>TOA</label>
                                            <input value={item.TOA} onChange={(e) => updateResult(idx, 'TOA', e.target.value)} />
                                        </div>
                                        <div>
                                            <label>Mode</label>
                                            <input value={item.Mode} onChange={(e) => updateResult(idx, 'Mode', e.target.value)} />
                                        </div>
                                    </div>
                                    <button className="btn-secondary save-btn" onClick={() => saveToDatabase(item)}>
                                        <Save size={16} /> Save
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <style>{`
        .grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 2rem;
          margin-top: 1.5rem;
        }
        @media (max-width: 768px) {
           .grid { grid-template-columns: 1fr; }
        }
        .tabs {
          display: flex;
          border-bottom: 1px solid #e2e8f0;
          margin-bottom: 1rem;
        }
        .tabs button {
          flex: 1;
          padding: 1rem;
          background: none;
          color: var(--text-light);
          border-radius: 0;
        }
        .tabs button.active {
          color: var(--primary);
          border-bottom: 2px solid var(--primary);
        }
        .preview-area {
          min-height: 300px;
          background: #f7fafc;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          position: relative;
        }
        .placeholder {
          text-align: center;
          cursor: pointer;
        }
        .image-preview img {
          max-width: 100%;
          max-height: 400px;
        }
        .change-btn {
          position: absolute;
          bottom: 1rem;
          right: 1rem;
        }
        .camera-view {
          width: 100%;
          height: 100%;
          position: relative;
        }
        video {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .capture-btn {
          position: absolute;
          bottom: 1rem;
          left: 50%;
          transform: translateX(-50%);
          display: flex;
          gap: 0.5rem;
        }
        .mt-4 { margin-top: 1rem; }
        .flex-center { display: flex; align-items: center; justify-content: center; gap: 0.5rem; }
        .spin { animation: spin 1s linear infinite; }
        @keyframes spin { 100% { transform: rotate(360deg); } }
        
        .empty-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          height: 100%;
          color: var(--text-light);
          min-height: 200px;
        }
        .result-item {
          background: #f8f9fa;
          padding: 1rem;
          border-radius: 8px;
          margin-bottom: 1rem;
          border: 1px solid #e2e8f0;
        }
        .form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1rem;
          margin-bottom: 1rem;
        }
        .form-grid label {
          font-size: 0.8rem;
          color: var(--text-light);
          display: block;
        }
        .form-grid input {
          width: 100%;
          box-sizing: border-box;
          padding: 0.4rem;
        }
        .save-btn {
          width: 100%;
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 0.5rem;
        }
      `}</style>
        </div>
    );
}

export default ImageProcessor;
