import React, { useEffect, useState } from 'react'
import axios from 'axios';
import { getSecureDocsAPI } from '../../utils/APIs'; // Adjust the import path as necessary
import { useNavigate, useParams } from 'react-router-dom';
// import SecureCanvasRenderer from '../Dashboard/components/SecureCanvaRenderer';
import LazySecureStreamedCanvas from '../Dashboard/components/LazySecureStreamedCanvas';

const DocsPage = () => {
    const { docId } = useParams();
    const [loading, setLoading] = useState(true);
    const [folderPages, setFolderPages] = useState([]);
    // const [imagesData, setImagesData] = useState({});

    const navigate = useNavigate();

    useEffect(() => {
        // Block print styles
        const style = document.createElement("style");
        style.innerHTML = `@media print { body { display: none !important; } }`;
        document.head.appendChild(style);

        // Disable right-click
        const handleContextMenu = (event) => event.preventDefault();
        document.addEventListener("contextmenu", handleContextMenu);

        // Disable print and copy shortcuts
        const handleKeyDown = (e) => {
            if (
                e.key === "F12" ||
                (e.ctrlKey && ["s", "p", "c", "u", "i", "j", "k"].includes(e.key.toLowerCase())) ||
                (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "i") // Ctrl+Shift+I
            ) {
                e.preventDefault();
            }
        };

        // Blur screen when user switches tab
        const handleVisibilityChange = () => {
            if (document.hidden) {
                document.body.style.filter = "blur(20px)";
            } else {
                document.body.style.filter = "none";
            }
        };

        document.addEventListener("contextmenu", handleContextMenu);
        document.addEventListener("keydown", handleKeyDown);
        document.addEventListener("visibilitychange", handleVisibilityChange);

        // Cleanup event listeners on unmount
        return () => {
            document.head.removeChild(style);
            document.removeEventListener("contextmenu", handleContextMenu);
            document.removeEventListener("keydown", handleKeyDown);
            document.removeEventListener("visibilitychange", handleVisibilityChange);
            document.body.style.filter = "none"; // reset filter on unmount
        };
    }, []);

    // useEffect(() => {
    //     const fetchImagesData = async () => {
    //         try {
    //             const res = await axios.get(`${getSecureImagesAPI}`, {
    //                 params: {
    //                     docId: docId
    //                 }
    //             });
    //             setImagesData(res.data);
    //         } catch (err) {
    //             if (err.status === 404) {
    //                 navigate("/not-sound");
    //             }
    //             console.error("Error fetching images data", err.status);
    //         } finally {
    //             setLoading(false);
    //         }
    //     };

    //     fetchImagesData();
    // }, [navigate, docId]);

    useEffect(() => {
        const loadStructure = async () => {
            try {
                const res = await axios.get(`${getSecureDocsAPI}/${docId}/structure`);
                const folders = res.data.folders;

                // Convert to flat array like: [{folderName, pageNumber}]
                const pages = [];
                Object.entries(folders).forEach(([folder, count]) => {
                    for (let i = 1; i <= count; i++) {
                        pages.push({ folderName: folder, pageNumber: i });
                    }
                });
                
                setFolderPages(pages);
            } catch (err) {
                if (err.status === 404) {
                    navigate("/not-found");
                }
                console.error("Error fetching images data", err.status);
            } finally {
                setLoading(false);
            }

        };

        loadStructure();
    }, [docId, navigate]);

    // Styles object (CSS-in-JS)
    const styles = {
        body: {
            backgroundColor: "#1e1e1e",
            margin: 0,
            padding: "30px 0",
            overflowY: "scroll",
            userSelect: "none",
            WebkitUserSelect: "none",
            MozUserSelect: "none",
            msUserSelect: "none",
            minHeight: "100vh",
            position: "relative",

        },
        docPage: {
            display: "block",
            margin: "30px auto",
            maxWidth: "90vw",
            boxShadow: "0 0 10px rgba(0, 0, 0, 0.5)",
            pointerEvents: "none",
        },
    };

    const overlayStyle = {
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 1000,
    }

    // console.log(imagesData);

    if (loading) {
        return (
            <div style={styles.body}>
                <h1 style={{ color: "white", textAlign: "center" }}>Loading...</h1>
            </div>
        );
    }

    return (
        <div style={styles.body}>
            {/* {Object.keys(imagesData).map(folder => (
                <div key={folder}>
                    {imagesData[folder].map((base64, idx) => (
                        <SecureCanvasRenderer
                            key={idx}
                            base64={base64} // Optional watermark
                        />
                    ))}
                </div>
            ))} */}

            {folderPages.map(({ folderName, pageNumber }, idx) => (
                <LazySecureStreamedCanvas
                    key={`${folderName}-${pageNumber}`}
                    docId={docId}
                    folderName={folderName}
                    pageNumber={pageNumber}
                    pageCount={idx + 1}
                />
            ))}

            {/* Transparent overlay blocks all mouse interactions */}
            <div style={overlayStyle} />
        </div>
    )
}

export default DocsPage