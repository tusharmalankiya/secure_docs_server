import React, { useEffect, useState } from "react";
import axios from "axios";
import { getAlbumsAPI, deleteAlbumAPI, updateActiveStatusAPI } from "../../utils/APIs";
import styles from './Dashboard.module.css';
import { useAuth } from "../../contexts/AuthContext";

const Dashboard = () => {
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [albums, setAlbums] = useState([]);
  const [loading, setLoading] = useState(false);
  const {role} = useAuth();

  // Get albums from server
  const getAlbums = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(getAlbumsAPI, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      return response.data;
    } catch (error) {
      console.error("Error fetching albums:", error);
      setError("Failed to fetch albums. Please try again later.");
      return [];
    } finally {
      setLoading(false);
    }
  };

  // Fetch on mount
  useEffect(() => {
    const fetchAlbums = async () => {
      const fetchedAlbums = await getAlbums();
      if (fetchedAlbums && fetchedAlbums.length > 0) {
        setAlbums(fetchedAlbums);
      } else {
        setError("No albums found.");
      }
    };
    fetchAlbums();
  }, []);

  const handleDeleteAlbum = async (secureLink) => {
    if (!window.confirm("Are you sure you want to delete this album?")) {
      return;
    }

    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      await axios.delete(deleteAlbumAPI, {
        headers: {
          Authorization: `Bearer ${token}`
        },
        data: { secureLink }
      });
      setAlbums(albums.filter(album => album.secureLink !== secureLink));
      setSuccess("Album deleted successfully!");
    } catch (error) {
      console.error("Error deleting album:", error);
      setError("Failed to delete album. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (album) => {
    const secureLink = album.secureLink;
    const newAlbums = albums.map(a =>
      a.secureLink === secureLink ? { ...a, _toggling: true } : a
    );
    setAlbums(newAlbums);

    try {
      const token = localStorage.getItem("token");
      const response = await axios.put(updateActiveStatusAPI, {
        secureLink: secureLink,
        active: !album.active,
      }, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const updatedActive = response.data?.active;

      setAlbums(prev =>
        prev.map(a =>
          a.secureLink === secureLink
            ? { ...a, active: updatedActive, _toggling: false }
            : a
        )
      );
    } catch (error) {
      console.error("Error toggling status:", error);
      alert(`Failed to update status of album named "${album.albumName}"`);
      setAlbums(prev =>
        prev.map(a =>
          a.secureLink === secureLink
            ? { ...a, _toggling: false }
            : a
        )
      );
    }
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <>
       {role === 'admin' && <button
        className={styles.button}
        onClick={() => window.location.href = '/dashboard/activate-users'}
      >
        Activate Users
      </button>}
      <button
        className={styles.button}
        onClick={() => window.location.href = '/dashboard/create-album'}
      >
        Create a new Album
      </button>

      {error && <p className={styles.errorMessage}>{error}</p>}
      {success && <p className={styles.successMessage}>{success}</p>}

      <div className={styles.album}>
        {albums && albums.map((album) => (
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
                className={styles.deleteBtn}
                onClick={() => handleDeleteAlbum(album.secureLink)}
              >
                Delete
              </div>

              <button
                className={
                  album.active ? styles.deactivateBtn : styles.activateBtn
                }
                disabled={album._toggling}
                onClick={() => handleToggleStatus(album)}
              >
                {album._toggling
                  ? "Processing..."
                  : album.active
                    ? "Deactivate"
                    : "Activate"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
};

export default Dashboard;
