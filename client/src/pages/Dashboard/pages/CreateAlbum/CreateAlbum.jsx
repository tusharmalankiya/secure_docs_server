// src/pages/CreateAlbum.jsx
import { useState } from "react";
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

    const handleFileChange = (e) => {
        setFiles(prev => [...prev, ...Array.from(e.target.files)]);
        setError("");
        setSuccess("");
        setAlbumLink("");

    };

    const handleRemoveFile = (indexToRemove) => {
    setFiles((prevFiles) =>
        prevFiles.filter((_, index) => index !== indexToRemove)
    );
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
        }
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

            <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/tiff,application/pdf"
                multiple
                onChange={handleFileChange}
                className={styles.fileInput}
            />


            {files.length > 0 && (
                <ul className={styles.fileList}>
                    {files.map((file, index) => (
                        <li key={index} className={styles.fileItem}>
                            <span>{file.name}</span>
                            <button
                                type="button"
                                onClick={() => handleRemoveFile(index)}
                                className={styles.deleteButton}
                                aria-label="Remove file"
                            >
                                ❌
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
