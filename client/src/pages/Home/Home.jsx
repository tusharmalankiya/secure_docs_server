import React, { useEffect } from 'react'
import gre from './gre.png';
import './Home.css';


const Home = () => {
    useEffect(() => {
        // Disable right-click
        const handleContextMenu = (event) => event.preventDefault();
        document.addEventListener("contextmenu", handleContextMenu);

        // Disable print and copy shortcuts
        const handleKeyDown = (e) => {
            if (
                e.key === "F12" ||
                (e.ctrlKey && ["s", "p", "c", "u"].includes(e.key.toLowerCase())) ||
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
            document.removeEventListener("contextmenu", handleContextMenu);
            document.removeEventListener("keydown", handleKeyDown);
            document.removeEventListener("visibilitychange", handleVisibilityChange);
            document.body.style.filter = "none"; // reset filter on unmount
        };
    }, []);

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

    return (
        <div style={styles.body}>
            {/* Example document pages as images */}
            <img
                className="doc-page"
                style={styles.docPage}
                src={gre}
                alt="Page 1"
            />
            <img
                className="doc-page"
                style={styles.docPage}
                src={gre}
                alt="Page 2"
            />
            <img
                className="doc-page"
                style={styles.docPage}
                src="/docs/page3.jpg"
                alt="Page 3"
            />
            {/* Transparent overlay blocks all mouse interactions */}
            <div style={overlayStyle} />
        </div>
    )
}

export default Home