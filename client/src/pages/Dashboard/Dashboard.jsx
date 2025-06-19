import React, { useEffect, useState } from "react";
import axios from "axios";
import { uploadAPI } from "../../utils/APIs";
import './Dashboard.css';
import { useNavigate } from "react-router-dom";

const Dashboard = () => {
  const navigate = useNavigate();
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // check if user if logged in
  // useEffect(() => {
  //   const token = localStorage.getItem("token");
  //   if (!token) {
  //     // window.location.href = "/dashboard/login"; // Redirect to login if not authenticated  
  //     navigate("/dashboard/login"); // Use Navigate from react-router-dom
  //   }
  // }, []);

  const handleFileChange = (e) => {
    setFiles(Array.from(e.target.files)); // Convert FileList to Array
  };

  const handleUpload = async () => {
    if (files.length === 0) {
      setError("Please select at least one file to upload.");
      return;
    }

    const formData = new FormData();
    files.forEach((file, index) => {
      formData.append("files", file); // Your server must handle multiple files under same key
    });

    setUploading(true);
    setError(null);
    setSuccess(null);

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`${uploadAPI}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}`
        }
      });
      console.log(response.data);
      setSuccess("Files uploaded successfully!");
    } catch (err) {
      setError("Error uploading files. Please try again.");
    } finally {
      setUploading(false);
      setFiles([]); // Clear files after upload
    }
  };

  return (
    <div className="upload-container">
      <h2>Upload Documents</h2>

      <input
        type="file"
        multiple
        onChange={handleFileChange}
        className="file-input"
      />

      {files.length > 0 && (
        <ul className="file-list">
          {files.map((file, index) => (
            <li key={index}>{file.name}</li>
          ))}
        </ul>
      )}

      <button
        onClick={handleUpload}
        className="upload-btn"
        disabled={uploading}
      >
        {uploading ? "Uploading..." : "Upload"}
      </button>

      {error && <p className="error-message">{error}</p>}
      {success && <p className="success-message">{success}</p>}
    </div>
  );
};

export default Dashboard;
