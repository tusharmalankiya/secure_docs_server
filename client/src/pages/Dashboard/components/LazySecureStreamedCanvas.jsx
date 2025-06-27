import React, { useRef, useEffect, useState } from 'react';
import axios from 'axios';
import { getSecureDocsAPI } from '../../../utils/APIs';

const LazySecureStreamedCanvas = ({ docId, folderName, pageNumber, pageCount }) => {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  // const [visible, setVisible] = useState(false);
  const [visible, setVisible] = useState(true);
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);

  // const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

  useEffect(() => {
    const setVh = () => {
      const vh = window.innerHeight * 0.01;
      document.documentElement.style.setProperty('--vh', `${vh}px`);
    };

    setVh(); // run on load
    window.addEventListener('resize', setVh); // run on resize (e.g., mobile rotate)

    return () => window.removeEventListener('resize', setVh); // cleanup
  }, []);

  //  useEffect(() => {
  //   const observer = new IntersectionObserver(
  //     ([entry]) => {
  //       if (entry.isIntersecting) {
  //         setVisible(true);
  //       }
  //     },
  //     { threshold: 0.05 }
  //   );

  //   const container = containerRef.current;

  //   if (container) {
  //     observer.observe(container);
  //   }

  //   return () => {
  //     if (container) observer.unobserve(container);
  //   };
  // }, []);

  useEffect(() => {
    if (!visible || loaded || loading) return;

    const loadImage = async () => {
      // await sleep(500);
      setLoading(true);
      try {
        const res = await axios.get(
          `${getSecureDocsAPI}/${docId}/${folderName}/page/${pageNumber}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem('token')}`,
            },
          }
        );

        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        const img = new Image();
        img.src = `data:image/jpeg;base64,${res.data.base64}`;

        img.onload = () => {
          canvas.width = img.width;
          canvas.height = img.height;
          ctx.drawImage(img, 0, 0);
          setLoaded(true);

          if (containerRef.current && canvas) {
            containerRef.current.style.minHeight = `auto`;
          }
        };

        img.onerror = () => {
          setError(true);
        };
      } catch (err) {
        console.error(`Error loading page ${pageCount}:`, err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    loadImage();
  }, [visible, loaded, loading, docId, folderName, pageNumber, pageCount]);

  return (
    <div ref={containerRef} style={{
      minHeight: 'calc(var(--vh, 1vh) * 100)',
      marginBottom: '40px',
      transition: 'min-height 0.4s ease',
      overflow: 'hidden',
    }}>
      {error && (
        <div style={{ color: 'red', textAlign: 'center' }}>
          ⚠️ Failed to load page {pageCount}
        </div>
      )}

      {!loaded && !error && (
        <div style={{ color: 'white', textAlign: 'center', padding: '40px 0' }}>
          <span>Loading Page {pageCount}...</span>
        </div>
      )}

      <canvas
        ref={canvasRef}
        style={{
          display: loaded ? 'block' : 'none',
          margin: '0 auto',
          maxWidth: '90vw',
          pointerEvents: 'none',
          userSelect: 'none',
          boxShadow: '0 0 10px rgba(0,0,0,0.5)',
        }}
      />
    </div>
  );
};

export default LazySecureStreamedCanvas;
