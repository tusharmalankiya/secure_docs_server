// src/pages/CreateAlbum.jsx
import { useState } from "react";
import { createAlbumAPI } from "./../../../../utils/APIs";
import styles from "./CreateAlbum.module.css"; // Make sure this CSS file exists or adapt accordingly

const CreateAlbum = () => {
    const [albumName, setAlbumName] = useState("");
    const [files, setFiles] = useState([]);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [albumLink, setAlbumLink] = useState("");


    const handleFileChange = (e) => {
        setFiles(Array.from(e.target.files));
        setError("");
        setSuccess("");
        setAlbumLink("");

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

        const formData = new FormData();
        formData.append("albumName", albumName);
        files.forEach((file) => formData.append("files", file));

        setUploading(true);
        setError("");
        setSuccess("");
        setAlbumLink("");


        try {
            // Replace with your actual API endpoint
            const response = await fetch(`${createAlbumAPI}`, {
                method: "POST",
                body: formData,
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("token")}`, // if using auth
                },
            });

            if (!response.ok){
                 const errorMessage = "Album with this name already exists. Please choose a different name.";
                throw new Error(errorMessage);
            }

            const data = await response.json();
            console.log("Upload response:", data);

            setSuccess("Album created successfully!");
            setAlbumLink(data.secureLink);
            setAlbumName("");
            setFiles([]);
        } catch (err) {
            console.error("Upload error:", err);
            setError(err.message || "Upload failed. Please try again.");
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
                multiple
                onChange={handleFileChange}
                className={styles.fileInput}
            />

            {files.length > 0 && (
                <ul className={styles.fileList}>
                    {files.map((file, index) => (
                        <li key={index}>{file.name}</li>
                    ))}
                </ul>
            )}

            <button
                type="submit"
                onClick={handleUpload}
                className={styles.uploadBtn}
                disabled={uploading}
            >
                {uploading ? "Uploading..." : "Upload"}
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
