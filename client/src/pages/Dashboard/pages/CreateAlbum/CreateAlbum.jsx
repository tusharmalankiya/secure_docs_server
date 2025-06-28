import { useState, useRef } from "react";
import { createAlbumAPI } from "./../../../../utils/APIs";
import styles from "./CreateAlbum.module.css"; // Make sure this CSS file exists or adapt accordingly
import axios from "axios";

const CreateAlbum = () => {
    const [albumName, setAlbumName] = useState("");
    const [files, setFiles] = useState([]);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [albumLink, setAlbumLink] = useState("");
    const [removingFile, setRemovingFile] = useState(null);
    const [isDragging, setIsDragging] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0); // New state for upload progress
    const fileInputRef = useRef(null);


    const addFiles = (newFiles) => {
        const uniqueNewFiles = newFiles.filter(
            (newFile) => !files.some((file) => file.name === newFile.name && file.size === newFile.size)
        );
        setFiles((prev) => [...prev, ...uniqueNewFiles]);
        setError("");
        setSuccess("");
        setAlbumLink("");
    };

    const handleFileChange = (e) => {
        const newFiles = Array.from(e.target.files);
        addFiles(newFiles);
    };

    const handleRemoveFile = (indexToRemove) => {
        setRemovingFile(indexToRemove); // Set the file to be removed
        setTimeout(() => {
            setFiles((prevFiles) =>
                prevFiles.filter((_, index) => index !== indexToRemove)
            );
            setRemovingFile(null); // Reset after removal
        }, 1000); // Simulate a 1-second delay
    };


    const handleNameChange = (e) => {
        setAlbumName(e.target.value);
        setError("");
        setSuccess("");
        setAlbumLink("");

    };

    const handleUpload = async () => {
        if (!albumName.trim()) {
            setError("Album name is required.");
            return;
        }

        if (files.length === 0) {
            setError("Please select at least one file.");
            return;
        }
        setUploading(true);
        setUploadProgress(0); // Reset progress
        setError("");
        setSuccess("");
        setAlbumLink("");

        console.log(files);
        const formData = new FormData();
        formData.append("albumName", albumName);
        files.forEach((file) => formData.append("files", file));



        try {
            const res = await axios.post(`${createAlbumAPI}`, formData,
                {
                    headers: {
                        "Content-Type": "multipart/form-data",
                        Authorization: `Bearer ${localStorage.getItem("token")}`,
                    },
                    onUploadProgress: (progressEvent) => {
                        const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                        setUploadProgress(percentCompleted);
                    },
                });
            if (res.status === 200) {
                setSuccess("Album created successfully!");
                setAlbumLink(res.data.secureLink);
                setAlbumName("");
                setFiles([]);
            }
            else {
                throw new Error(`error with status code ${res.status}`);
            }

            // if (!response.ok) {
            //     const errorMessage = "Album with this name already exists. Please choose a different name.";
            //     throw new Error(errorMessage);
            // }



        } catch (err) {
            console.log(err);
            if (err.response && err.response.status === 409) {
                setError(err.response.data.message);
            }
            else if (err.response && err.response.status === 413) {
                setError(err.response.data.error);
            }
            else {
                console.error("Upload error:", err.response);
                setError(err.message || "Upload failed. Please try again.");
            }
        } finally {
            setUploading(false);
            setUploadProgress(0); // Reset progress after upload completes or fails
        }
    };

    const handleDragEnter = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        e.stopPropagation(); // Necessary to allow dropping
        e.dataTransfer.dropEffect = 'copy';
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        const newFiles = Array.from(e.dataTransfer.files);

        console.log("Dropped files:", newFiles);

        if (!newFiles.length) {
            console.warn("Drop event triggered, but no files found.");
            return;
        }
        addFiles(newFiles);
    };

    const handleDropZoneClick = () => {
        fileInputRef.current.click();
    };

    return (<>
        <div className={styles.uploadContainer}>
            <h2 className={styles.heading}>Create Album</h2>

            <input
                type="text"
                placeholder="Album name"
                value={albumName}
                onChange={handleNameChange}
                className={styles.textInput}
                required
            />

            <div
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragEnter={handleDragEnter}
                onDragLeave={handleDragLeave}
                onClick={handleDropZoneClick}
                className={`${styles.dropZone} ${isDragging ? styles.dragging : ''}`}>
                <p>Drag and drop files here, or click to select files</p>
                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/tiff,application/pdf"
                    multiple
                    onChange={handleFileChange}
                    className={styles.fileInput}
                />
            </div>

            {uploading && (
                <div className={styles.progressBarContainer}>
                    <div className={styles.progressBar} style={{ width: `${uploadProgress}%` }}>
                        {uploadProgress}%
                    </div>
                </div>
            )}


            {files.length > 0 && (
                <ul className={styles.fileList}>
                    {files.map((file, index) => (
                        <li key={index} className={styles.fileItem}>
                            <span>{file.name}</span>
                            <button
                                type="button"
                                onClick={() => handleRemoveFile(index)}
                                className={styles.deleteButton}
                                disabled={removingFile === index} // Disable button when removing
                                aria-label="Remove file"
                            >
                                {removingFile === index ? "Removing..." : "❌"}
                            </button>
                        </li>
                    ))}
                </ul>
            )}


            <button
                type="submit"
                onClick={handleUpload}
                className={styles.uploadBtn}
                disabled={uploading}
            >
                {uploading ? "Creating..." : "Create"}
            </button>

            {error && <p className={styles.errorMessage}>{error}</p>}
            {success && <p className={styles.successMessage}>{success}</p>}


        </div>
        {albumLink && (
            <p className={styles.albumLink}>
                View Album:{" "}
                <a href={`/view/docs/${albumLink}`} target="_blank" rel="noopener noreferrer">
                    {`/view/docs/${albumLink}`}
                </a>
            </p>
        )}
        <a href="/dashboard" className={styles.redirectLink}>
            Go to Albums
        </a>
    </>);
};

export default CreateAlbum;


