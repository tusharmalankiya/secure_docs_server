// components/SecureCanvasRenderer.jsx
import React, { useEffect, useRef } from 'react';

const SecureCanvasRenderer = ({ base64, watermarkText }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.src = `data:image/jpeg;base64,${base64}`;

    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);

      // if (watermarkText) {
      //   // ctx.font = '20px Arial';
      //   // ctx.fillStyle = 'rgba(255, 0, 0, 0.3)';
      //   ctx.font = '48px Arial'; // Font size and family
      //   ctx.fillStyle = 'rgba(255, 0, 0, 0.15)'; // Black color with 50% opacity
      //   ctx.textAlign = 'center'; // Center text horizontally
      //   ctx.textBaseline = 'middle'; // Center text vertically

      //   // Save the current context state before rotation
      //   ctx.save();

      //   // Move to the center of the canvas
      //   ctx.translate(canvas.width / 2, canvas.height / 2);

      //   // Rotate the context by -45 degrees (diagonal effect)
      //   ctx.rotate(-Math.PI / 4); // -45 degrees for clockwise rotation

      //   // Draw the watermark text at the center after rotation
      //   ctx.fillText(watermarkText, 0, 0);

      //   // Restore the canvas to its original state
      //   ctx.restore();
      // }
    };

    const preventDefault = (e) => e.preventDefault();

    // Block interactions
    canvas.addEventListener('contextmenu', preventDefault);
    canvas.addEventListener('dragstart', preventDefault);
    canvas.addEventListener('selectstart', preventDefault);

    return () => {
      canvas.removeEventListener('contextmenu', preventDefault);
      canvas.removeEventListener('dragstart', preventDefault);
      canvas.removeEventListener('selectstart', preventDefault);
    };
  }, [base64, watermarkText]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        display: 'block',
        margin: '30px auto',
        maxWidth: '90vw',
        pointerEvents: 'none',
        userSelect: 'none',
        boxShadow: '0 0 10px rgba(0,0,0,0.5)',
      }}
    />
  );
};

export default SecureCanvasRenderer;
