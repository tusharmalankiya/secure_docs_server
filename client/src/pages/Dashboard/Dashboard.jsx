import React, { useEffect, useState } from "react";
import axios from "axios";
import { getAlbumsAPI, deleteAlbumAPI } from "../../utils/APIs";
import styles from './Dashboard.module.css';

const Dashboard = () => {
  // const [files, setFiles] = useState([]);
  // const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [albums, setAlbums] = useState([]);
  const [loading, setLoading] = useState(false);

  //get albums from the server
  const getAlbums = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${getAlbumsAPI}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      return response.data; // Assuming the response contains an array of albums
    } catch (error) {
      console.error("Error fetching albums:", error);
      setError("Failed to fetch albums. Please try again later.");
      return [];
    } finally{
      setLoading(false);
    }
  };
  // Fetch albums when component mounts
  useEffect(() => {
    const fetchAlbums = async () => {
      const fetchedAlbums = await getAlbums();
      if (fetchedAlbums && fetchedAlbums.length > 0) {
        setAlbums([...albums, ...fetchedAlbums]); // Assuming albums is a state variable, you might want to use setState here
      } else {
        setError("No albums found.");
      }
    };
    fetchAlbums();
  }, []);


  // const handleFileChange = (e) => {
  //   setFiles(Array.from(e.target.files)); // Convert FileList to Array
  // };

  // const handleUpload = async () => {
  //   if (files.length === 0) {
  //     setError("Please select at least one file to upload.");
  //     return;
  //   }

  //   const formData = new FormData();
  //   files.forEach((file, index) => {
  //     formData.append("files", file); // Your server must handle multiple files under same key
  //   });

  //   setUploading(true);
  //   setError(null);
  //   setSuccess(null);

  //   try {
  //     const token = localStorage.getItem('token');
  //     const response = await axios.post(`${uploadDocumentsAPI}`, formData, {
  //       headers: {
  //         'Content-Type': 'multipart/form-data',
  //         Authorization: `Bearer ${token}`
  //       }
  //     });
  //     // console.log(response.data);
  //     setSuccess("Files uploaded successfully!");
  //   } catch (err) {
  //     setError("Error uploading files. Please try again.");
  //   } finally {
  //     setUploading(false);
  //     setFiles([]); // Clear files after upload
  //   }
  // };

  const handleDeleteAlbum = async (secureLink) => {
    if (!window.confirm("Are you sure you want to delete this album?")) {
      return;
    }

    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      // console.log("Deleting album with secureLink:", secureLink);
      await axios.delete(`${deleteAlbumAPI}`, {
        headers: {
          Authorization: `Bearer ${token}`
        },
        data: { secureLink } // Sending secureLink in the request body
      });
      setAlbums(albums.filter(album => album.secureLink !== secureLink));
      setSuccess("Album deleted successfully!");
    } catch (error) {
      console.error("Error deleting album:", error);
      setError("Failed to delete album. Please try again later.");
    } finally{
      setLoading(false);
    }

  }

  if (loading) {
        return <div className="loading">Loading...</div>;
    }

  return (<>
    <button className={styles.button} onClick={() => window.location.href = '/dashboard/create-album'}>
      Create a new Album
    </button>

    {/* <div className={styles.uploadContainer}>
      <h2 className={styles.heading}>Upload Documents</h2>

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
        onClick={handleUpload}
        className={styles.uploadBtn}
        disabled={uploading}
      >
        {uploading ? "Uploading..." : "Upload"}
      </button>

      {error && <p className={styles.errorMessage}>{error}</p>}
      {success && <p className={styles.successMessage}>{success}</p>}
    </div> */}

    {error && <p className={styles.errorMessage}>{error}</p>}
    {success && <p className={styles.successMessage}>{success}</p>}

    <div className={styles.album}>
      {albums && albums.map((album, index) => (
        <div key={album.secureLink} className={styles.documentCard}>
          <h4>{album.albumName}</h4>

          <div className={styles.buttonGroup}>
            <a
              href={`/view/docs/${album.secureLink}`}
              className={styles.viewBtn}
              target="_blank"
              rel="noopener noreferrer"
            >
              View
            </a>

            <a
              href={`/dashboard/albums/${album.secureLink}/edit`}
              className={styles.editBtn}
            >
              Edit
            </a>

            <div
              href={`${getAlbumsAPI}`}
              className={styles.deleteBtn}
              onClick={() => { handleDeleteAlbum(album.secureLink) }}
            >
              Delete
            </div>
          </div>
        </div>
      ))}
    </div>


  </>);
};

export default Dashboard;
