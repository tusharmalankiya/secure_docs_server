import React, { useEffect, useState } from 'react';
import styles from './EditAlbum.module.css';
import axios from 'axios';
import { getAlbumDataAPI, updateAlbumNameAPI, deleteAlbumDocAPI, uploadDocumentsAPI, updateDocsOrderAPI } from '../../../../utils/APIs';
import DocumentPreviewModal from '../../../../components/DocumentPreviewModal';
import { useNavigate, useParams } from 'react-router-dom';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';

const MAX_FILE_SIZE_MB = Number(process.env.REACT_APP_MAX_FILE_SIZE);
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;


const EditAlbum = () => {
    const navigate = useNavigate();

    const { secureLink } = useParams(); // Assuming you get secureLink from URL params
    const [documents, setDocuments] = useState(null);
    const [selectedFiles, setSelectedFiles] = useState([]);
    const [message, setMessage] = useState(null);
    const [savedAlbumName, setSavedAlbumName] = useState("");
    const [albumName, setAlbumName] = useState(savedAlbumName);
    const [loading, setLoading] = useState(false);
    const [isUpdatingOrder, setIsUpdatingOrder] = useState(false);
    const [deletingDoc, setDeletingDoc] = useState(null);
    const [isUploading, setIsUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0); // New state for upload progress
    const [isSavingAlbumName, setIsSavingAlbumName] = useState(false);
    const [showPreviewModal, setShowPreviewModal] = useState(false);
    const [previewDocName, setPreviewDocName] = useState(null);


    // get album data from the server
    useEffect(() => {
        const fetchAlbumData = async () => {
            setLoading(true);
            try {
                const response = await axios.get(`${getAlbumDataAPI}/${secureLink}`, {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem('token')}`
                    }
                });
                if (response.status === 200) {
                    const albumData = response.data;
                    setAlbumName(albumData.albumName);
                    setSavedAlbumName(albumData.albumName);
                    // console.log("data:", response.data.filesInfo);
                    setDocuments(albumData.filesInfo);
                }
                else if (response.status === 404) {
                    setMessage({ type: 'error', text: 'Album not found.' });
                }
            } catch (error) {
                console.error("Error fetching album data:", error);
                setMessage({ type: 'error', text: 'Failed to fetch album data.' });
                return;
            } finally {
                setLoading(false);
            }
        }
        fetchAlbumData();
    }, [secureLink]);


    // Replace with actual API endpoint

    const saveAlbumName = async () => {
        if (!albumName.trim()) {
            showMessage('error', 'Album name cannot be empty.');
            return;
        }
        setIsSavingAlbumName(true);
        try {
            const response = await axios.put(updateAlbumNameAPI, {
                secureLink: secureLink,
                albumName: albumName.trim(),
            }, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('token')}`,
                },
            });
            if (response.status === 200) {
                setSavedAlbumName(albumName.trim());
                setAlbumName(albumName.trim());
                showMessage('success', 'Album name updated successfully.');

            } else if (response.status === 404) {
                showMessage('error', 'Failed to update album name.');
                return;
            }
        } catch (error) {
            console.error("Error updating album name:", error);
            showMessage('error', 'Failed to update album name.');
            return;
        } finally {
            setIsSavingAlbumName(false);
        }
        // Update the saved album name in state
        showMessage('success', 'Album name saved successfully.');
    };

    const isAlbumNameChanged = albumName?.trim() !== savedAlbumName?.trim();

    const showMessage = (type, text) => {
        setMessage({ type, text });
        setTimeout(() => setMessage(null), 3000);
    };

    const handleFileChange = (e) => {
        setSelectedFiles(Array.from(e.target.files));
    };

    const handleUpload = async () => {
        if (!albumName.trim()) {
            showMessage('error', 'Album name cannot be empty.');
            return;
        }

        if (selectedFiles.length === 0) {
            showMessage('error', 'No files selected to upload.');
            return;
        }

        const validFiles = [];
        const oversizedFiles = [];

        selectedFiles.forEach(file => {
            if (file.size <= MAX_FILE_SIZE_BYTES) {
                validFiles.push(file);
            } else {
                oversizedFiles.push(file.name);
            }
        });

        if (oversizedFiles.length > 0) {
            alert(`These files are too large (>${MAX_FILE_SIZE_MB}MB):\n${oversizedFiles.join('\n')}`);
            setSelectedFiles(validFiles);
            return;
        }



        setIsUploading(true);
        const formData = new FormData();
        formData.append("secureLink", secureLink);
        selectedFiles.forEach((file) => {
            formData.append("files", file); // same key for each file
        });
        try {
            const res = await axios.put(`${uploadDocumentsAPI}`, formData, {
                headers: {
                    "Content-Type": "multipart/form-data",
                    Authorization: `Bearer ${localStorage.getItem('token')}`,
                },
                onUploadProgress: (progressEvent) => {
                    const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                    setUploadProgress(percentCompleted);
                },
            });
            if (res.status === 200) {
                // console.log(res.data);
                setMessage("Files uploaded successfully.");
                const newDocs = res.data.files.map(file => (file.storedName));
                setDocuments(prev => [...prev, ...newDocs]);
                showMessage('success', `Uploaded to album "${savedAlbumName}" successfully.`);
            }
            else {
                throw new Error(`error with status code ${res.status}`);
            }
        } catch (error) {
            if (error.response && error.response.status === 413) {
                showMessage('error', error.response.data.error || "File too large");
            } else {
                console.log(error);
                showMessage('error', `Uploaded Failed`);
            }

        } finally {
            setSelectedFiles([]);
            setIsUploading(false);
        }

    };

    const handleDelete = async (docName) => {
        if (!docName) {
            showMessage('error', 'Document name is required for deletion.');
            return;
        }
        setDeletingDoc(docName);
        try {
            const response = await axios.delete(deleteAlbumDocAPI, {
                data: {
                    secureLink: secureLink,
                    docName: docName,
                },
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('token')}`,
                },
            });
            if (response.status === 200) {
                // console.log(response.data);
                showMessage('success', 'Document deleted successfully.');
                setDocuments(prev => prev.filter(doc => docName !== doc));
            } else if (response.status === 404) {
                showMessage('error', 'Document not found.');
                return;
            }
        } catch (error) {
            console.error("Error deleting document:", error);
            showMessage('error', 'Failed to delete document.');
            return;
        }
        finally {
            setDeletingDoc(null);
        }
    };

    const handleOnDragEnd = async (result) => {
        if (!result.destination) return;

        const items = Array.from(documents);
        const [reorderedItem] = items.splice(result.source.index, 1);
        items.splice(result.destination.index, 0, reorderedItem);

        setDocuments(items);
        setIsUpdatingOrder(true);

        try {
            await axios.put(updateDocsOrderAPI, {
                secureLink: secureLink,
                newOrder: items,
            }, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('token')}`,
                },
            });
            showMessage('success', 'Documents order updated successfully.');
        } catch (error) {
            console.error("Error updating documents order:", error);
            showMessage('error', 'Failed to update documents order.');
            // Optionally, revert the state change
            const oldItems = Array.from(documents);
            const [reorderedItem] = oldItems.splice(result.destination.index, 1);
            oldItems.splice(result.source.index, 0, reorderedItem);
            setDocuments(oldItems);
        } finally {
            setIsUpdatingOrder(false);
        }
    };

    const handlePreview = (docName) => {
        setPreviewDocName(docName);
        setShowPreviewModal(true);
    };

    if (loading) {
        return <div className="loading">Loading album data...</div>;
    }


    return (<>
        <DocumentPreviewModal
            secureLink={secureLink}
            docName={previewDocName}
            onClose={() => setShowPreviewModal(false)}
            show={showPreviewModal}
        />
        <button onClick={() => navigate('/dashboard/')} className={styles.backButton}>
            Back
        </button>
        <div className={styles.container}>
            <h1 className={styles.title}>Edit Album</h1>

            <div className={styles.albumInputSection}>
                <label htmlFor="albumName">Album Name:</label>
                <div className={styles.nameRow}>
                    <input
                        type="text"
                        id="albumName"
                        value={albumName}
                        onChange={(e) => setAlbumName(e.target.value)}
                        className={styles.albumInput}
                        placeholder="Enter album name"
                    />
                    {isAlbumNameChanged && (
                        <button
                            className={styles.saveNameBtn}
                            onClick={saveAlbumName}
                            disabled={!albumName.trim() || isSavingAlbumName}
                        >
                            Save
                        </button>
                    )}
                </div>
            </div>

            {message && (
                <div
                    className={`${styles.message} ${message.type === 'success' ? styles.success : styles.error
                        }`}
                >
                    {message.text}
                </div>
            )}

            <div className={styles.uploadSection}>
                <input
                    type="file"
                    id="fileInput"
                    accept="image/jpeg,image/png,image/webp,image/tiff,application/pdf"
                    multiple
                    onChange={handleFileChange}
                    className={styles.fileInput}
                />
                <label htmlFor="fileInput" className={styles.chooseBtn}>Choose Files</label>

                <button
                    className={styles.uploadBtn}
                    onClick={handleUpload}
                    disabled={selectedFiles.length === 0 || isUploading}
                >
                    {isUploading ? 'Uploading...' : 'Upload'}
                </button>
            </div>

            {isUploading && (
                <div className={styles.progressBarContainer}>
                    <div className={styles.progressBar} style={{ width: `${uploadProgress}%` }}>
                        {uploadProgress}%
                    </div>
                </div>
            )}

            {selectedFiles.length > 0 && (
                <div className={styles.previewBox}>
                    <strong>Selected:</strong>
                    <ul>
                        {selectedFiles.map((file, idx) => (
                            <li key={idx}>{file.name} ({(file.size / (1024 * 1024)).toFixed(2)} MB)</li>
                        ))
                    }
                    </ul>
                </div>
            )}

            <DragDropContext onDragEnd={handleOnDragEnd}>
                <Droppable droppableId="documents">
                    {(provided) => (
                        <div className={styles.documentList} {...provided.droppableProps} ref={provided.innerRef}>
                            {isUpdatingOrder && <div className="loading">Updating order...</div>}
                            {documents?.length === 0 && <p className={styles.empty}>No documents uploaded yet.</p>}
                            {documents && documents?.map((doc, index) => (
                                <Draggable key={doc} draggableId={doc} index={index}>
                                    {(provided) => (
                                        <div
                                            ref={provided.innerRef}
                                            {...provided.draggableProps}
                                            {...provided.dragHandleProps}
                                            className={styles.docCard}
                                        >
                                            <span className={styles.docName} onClick={() => handlePreview(doc)}>{doc}</span>
                                            {deletingDoc === doc ? (
                                                <div className="loading">Deleting...</div>
                                            ) : (
                                                <button className={styles.deleteBtn} onClick={() => handleDelete(doc)}>
                                                    🗑️
                                                </button>
                                            )}
                                        </div>
                                    )}
                                </Draggable>
                            ))}
                            {provided.placeholder}
                        </div>
                    )}
                </Droppable>
            </DragDropContext>
        </div>
    </>);
};

export default EditAlbum;
