
import { useEffect, useState } from "react";
import {
  Upload,
  FileText,
  Eye,
  RefreshCw,
  Cloud,
  CheckCircle,
  Clock,
  AlertCircle,
  ShieldCheck,
  ArrowUpRight,
  Database,
  Globe,
  HardDrive,
  X,
  Zap
} from "lucide-react";

import "./App.css";

const API = import.meta.env.VITE_API_URL;

function App() {
  const [files, setFiles] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [dragging, setDragging] = useState(false);

  const fetchFiles = async () => {
    try {
      setLoading(true);

      const response = await fetch(`${API}/api/files`);

      if (!response.ok) {
        throw new Error("Unable to fetch files");
      }

      const data = await response.json();
      setFiles(data);
    } catch (error) {
      setMessage(error.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFiles();
  }, []);

  const handleUpload = async () => {
    if (!selectedFile) {
      setMessage("Please select a file first");
      return;
    }

    try {
      setUploading(true);
      setMessage("");

      const formData = new FormData();
      formData.append("file", selectedFile);

      const response = await fetch(`${API}/api/files/upload`, {
        method: "POST",
        body: formData
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Upload failed");
      }

      setMessage("File uploaded successfully!");
      setSelectedFile(null);

      const input = document.getElementById("fileInput");
      if (input) input.value = "";

      await fetchFiles();
    } catch (error) {
      setMessage(error.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleView = async (key) => {
    try {
      const response = await fetch(
        `${API}/api/files/view?key=${encodeURIComponent(key)}`
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to open file");
      }

      window.open(result.url, "_blank", "noopener,noreferrer");
    } catch (error) {
      setMessage(error.message || "Unable to view file");
    }
  };

  const handleFileChange = (file) => {
    if (file) {
      setSelectedFile(file);
      setMessage("");
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);

    const file = e.dataTransfer.files?.[0];
    handleFileChange(file);
  };

  const getStatus = (status) => {
    if (status === "COMPLETED") {
      return (
        <span className="status completed">
          <CheckCircle size={15} />
          Replicated
        </span>
      );
    }

    if (status === "PENDING") {
      return (
        <span className="status pending">
          <Clock size={15} />
          Pending
        </span>
      );
    }

    if (status === "FAILED") {
      return (
        <span className="status failed">
          <AlertCircle size={15} />
          Failed
        </span>
      );
    }

    return (
      <span className="status unknown">
        <Clock size={15} />
        Checking
      </span>
    );
  };

  const formatSize = (bytes = 0) => {
    if (bytes < 1024) return `${bytes} B`;

    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(2)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const completedCount = files.filter(
    file => file.replicationStatus === "COMPLETED"
  ).length;

  const pendingCount = files.filter(
    file => file.replicationStatus === "PENDING"
  ).length;

  const totalSize = files.reduce(
    (total, file) => total + (Number(file.size) || 0),
    0
  );

  return (
    <div className="app">

      {/* HEADER */}

      <header className="header">
        <div className="brand">
          <div className="brand-icon">
            <Cloud size={25} />
          </div>

          <div>
            <h2>CloudVault</h2>
            <p>Intelligent Cloud Storage</p>
          </div>
        </div>

        <div className="header-right">
          <div className="connection">
            <span className="live-dot"></span>
            System Online
          </div>

          <div className="region">
            <Globe size={16} />
            <span>Mumbai</span>
            <ArrowUpRight size={13} />
            <span>US East</span>
          </div>
        </div>
      </header>

      <main className="container">

        {/* WELCOME */}

        <section className="welcome">
          <div>
            <div className="eyebrow">
              <Zap size={14} />
              CLOUD MANAGEMENT CENTER
            </div>

            <h1>
              Your files, <span>everywhere.</span>
            </h1>

            <p>
              Securely store your files and monitor
              real-time cross-region replication.
            </p>
          </div>

          <button
            className="refresh"
            onClick={fetchFiles}
            disabled={loading}
          >
            <RefreshCw
              size={16}
              className={loading ? "spin" : ""}
            />
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </section>

        {/* STATISTICS */}

        <section className="stats-grid">

          <div className="stat-card">
            <div className="stat-top">
              <span>Total Files</span>
              <div className="stat-icon blue">
                <FileText size={19} />
              </div>
            </div>

            <h2>{files.length}</h2>
            <p>Files in source storage</p>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span>Storage Used</span>
              <div className="stat-icon purple">
                <HardDrive size={19} />
              </div>
            </div>

            <h2>{formatSize(totalSize)}</h2>
            <p>Total uploaded data</p>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span>Replicated</span>
              <div className="stat-icon green">
                <CheckCircle size={19} />
              </div>
            </div>

            <h2>{completedCount}</h2>
            <p>Successfully replicated</p>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span>Pending</span>
              <div className="stat-icon orange">
                <Clock size={19} />
              </div>
            </div>

            <h2>{pendingCount}</h2>
            <p>Awaiting replication</p>
          </div>

        </section>

        {/* REGION OVERVIEW */}

        <section className="region-card">
          <div className="region-heading">
            <div>
              <h3>Replication Overview</h3>
              <p>Your data replication infrastructure</p>
            </div>

            <span className="secure-label">
              <ShieldCheck size={15} />
              Secure Connection
            </span>
          </div>

          <div className="region-flow">

            <div className="region-node">
              <div className="node-icon source">
                <Database size={24} />
              </div>

              <div>
                <span>PRIMARY REGION</span>
                <h3>Asia Pacific</h3>
                <p>Mumbai · ap-south-1</p>
              </div>
            </div>

            <div className="flow-line">
              <span className="flow-dot"></span>
              <span className="flow-text">S3 Replication</span>
              <ArrowUpRight size={18} />
            </div>

            <div className="region-node">
              <div className="node-icon destination">
                <Cloud size={24} />
              </div>

              <div>
                <span>DESTINATION REGION</span>
                <h3>US East</h3>
                <p>N. Virginia · us-east-1</p>
              </div>
            </div>

          </div>
        </section>

        {/* UPLOAD */}

        <section className="upload-section">

          <div className="section-title">
            <div>
              <h2>Upload Files</h2>
              <p>Add new files to your cloud storage</p>
            </div>

            <span className="s3-label">
              <Cloud size={15} />
              Amazon S3
            </span>
          </div>

          <div
            className={`upload-card ${dragging ? "dragging" : ""}`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
          >

            <div className="upload-icon">
              <Upload size={29} />
            </div>

            <h3>Upload your documents</h3>

            <p>
              Drag and drop your file here, or browse from your device.
            </p>

            <label htmlFor="fileInput" className="browse-button">
              Browse Files
            </label>

            <input
              id="fileInput"
              type="file"
              onChange={(e) =>
                handleFileChange(e.target.files?.[0] || null)
              }
            />

            {selectedFile && (
              <div className="selected-file">
                <FileText size={18} />

                <span>{selectedFile.name}</span>

                <button
                  className="remove-file"
                  onClick={() => {
                    setSelectedFile(null);
                    document.getElementById("fileInput").value = "";
                  }}
                  aria-label="Remove selected file"
                >
                  <X size={17} />
                </button>
              </div>
            )}

            <button
              className="upload-button"
              onClick={handleUpload}
              disabled={uploading || !selectedFile}
            >
              <Upload size={17} />
              {uploading ? "Uploading..." : "Upload to Cloud"}
            </button>

            <div className="upload-note">
              <ShieldCheck size={14} />
              Your files are stored securely in Amazon S3
            </div>

          </div>
        </section>

        {/* MESSAGE */}

        {message && (
          <div
            className={`message ${
              message.toLowerCase().includes("success")
                ? "success-message"
                : "error-message"
            }`}
            role="status"
          >
            {message.toLowerCase().includes("success") ? (
              <CheckCircle size={18} />
            ) : (
              <AlertCircle size={18} />
            )}

            <span>{message}</span>

            <button onClick={() => setMessage("")} aria-label="Dismiss">
              <X size={17} />
            </button>
          </div>
        )}

        {/* FILE TABLE */}

        <section className="files-section">

          <div className="section-title">
            <div>
              <h2>Your Cloud Files</h2>
              <p>Manage and monitor your stored documents</p>
            </div>

            <span className="file-count">
              {files.length} Files
            </span>
          </div>

          {loading ? (
            <div className="empty">
              <RefreshCw className="spin" size={28} />
              <p>Loading your files...</p>
            </div>
          ) : files.length === 0 ? (
            <div className="empty">
              <div className="empty-icon">
                <FileText size={30} />
              </div>
              <h3>No files yet</h3>
              <p>Upload your first file to get started.</p>
            </div>
          ) : (

            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>FILE NAME</th>
                    <th>FILE SIZE</th>
                    <th>REPLICATION STATUS</th>
                    <th>ACTION</th>
                  </tr>
                </thead>

                <tbody>
                  {files.map((file) => (
                    <tr key={file.key}>

                      <td>
                        <div className="file-name">
                          <div className="file-icon">
                            <FileText size={19} />
                          </div>

                          <span title={file.key}>
                            {file.key}
                          </span>
                        </div>
                      </td>

                      <td className="size-cell">
                        {formatSize(file.size)}
                      </td>

                      <td>
                        {getStatus(file.replicationStatus)}
                      </td>

                      <td>
                        <button
                          className="view-button"
                          onClick={() => handleView(file.key)}
                        >
                          <Eye size={16} />
                          View
                        </button>
                      </td>

                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

        </section>

        {/* FOOTER */}

        <footer className="footer">
          <div className="footer-brand">
            <Cloud size={17} />
            <span>CloudVault</span>
          </div>

          <p>
            Powered by Amazon S3 Cross-Region Replication
          </p>

          <span className="footer-status">
            <span className="live-dot"></span>
            Protected Storage
          </span>
        </footer>

      </main>
    </div>
  );
}

export default App;
