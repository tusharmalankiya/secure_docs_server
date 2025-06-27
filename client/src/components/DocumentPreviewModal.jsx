import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { getConvertedDocAPI } from '../utils/APIs';
import styles from './DocumentPreviewModal.module.css';

const DocumentPreviewModal = ({ secureLink, docName, onClose, show }) => {
    const [docContent, setDocContent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (show && docName) {
            const fetchDocContent = async () => {
                setLoading(true);
                setError(null);
                try {
                    const response = await axios.get(`${getConvertedDocAPI}/${secureLink}/${docName}`, {
                        headers: {
                            Authorization: `Bearer ${localStorage.getItem('token')}`
                        },
                        responseType: 'json' // Expect JSON response with image data
                    });

                    const { imageData } = response.data;

                    if (imageData && imageData.length > 0) {
                        setDocContent(
                            <div className={styles.imageContainer}>
                                {imageData.map((dataUrl, index) => (
                                    <img key={index} src={dataUrl} alt={`${docName} page ${index + 1}`} className={styles.previewImage} />
                                ))}
                            </div>
                        );
                    } else {
                        setError('No preview images available.');
                    }
                } catch (err) {
                    console.error("Error fetching document for preview:", err.response || err);
                    setError('Failed to load document preview.');
                } finally {
                    setLoading(false);
                }
            };
            fetchDocContent();
        }
    }, [show, docName, secureLink]);

    if (!show) {
        return null;
    }

    return (
        <div className={styles.modalOverlay} onClick={onClose}>
            <div className={styles.modalContent} onClick={e => e.stopPropagation()}>
                <button className={styles.closeButton} onClick={onClose}>&times;</button>
                <h2 className={styles.modalTitle}>Preview: {docName}</h2>
                <div className={styles.previewArea}>
                    {loading && <div className="loading">Loading preview...</div>}
                    {error && <div className={styles.error}>{error}</div>}
                    {!loading && !error && docContent}
                </div>
            </div>
        </div>
    );
};

export default DocumentPreviewModal;
