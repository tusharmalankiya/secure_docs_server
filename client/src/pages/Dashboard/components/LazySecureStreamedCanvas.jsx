import React, { useRef, useEffect, useState } from 'react';
import axios from 'axios';
import { getSecureDocsAPI } from '../../../utils/APIs';

const LazySecureStreamedCanvas = ({ docId, folderName, pageNumber, pageCount }) => {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
        }
      },
      { threshold: 0.2 }
    );

    const container = containerRef.current;

    if (container) {
      observer.observe(container);
    }

    return () => {
      if (container) observer.unobserve(container);
    };
  }, []);

  useEffect(() => {
    if (!visible || loaded || loading) return;

    const loadImage = async () => {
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
    <div ref={containerRef} style={{ minHeight: '400px', marginBottom: '40px' }}>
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
