import React, { useEffect, useRef } from 'react';
import './styles.css';

interface ModernComponentProps {
  title: string;
}

export const ModernComponent: React.FC<ModernComponentProps> = ({ title }) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Using modern IntersectionObserver API
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          console.log('Component is visible');
        }
      });
    });

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    // Using ResizeObserver API
    const resizeObserver = new ResizeObserver((entries) => {
      entries.forEach((entry) => {
        console.log('Size changed:', entry.contentRect);
      });
    });

    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    return () => {
      observer.disconnect();
      resizeObserver.disconnect();
    };
  }, []);

  const openDialog = () => {
    dialogRef.current?.showModal();
  };

  return (
    <div 
      ref={containerRef}
      style={{
        aspectRatio: '16/9',
        gap: '1rem',
      }}
      className="container"
    >
      <h1>{title}</h1>
      
      <button onClick={openDialog}>Open Dialog</button>
      
      <dialog ref={dialogRef}>
        <p>This is a modern dialog element</p>
        <button onClick={() => dialogRef.current?.close()}>Close</button>
      </dialog>

      <div className="grid-container">
        <div className="grid-item">Item 1</div>
        <div className="grid-item">Item 2</div>
        <div className="grid-item">Item 3</div>
      </div>
    </div>
  );
};

