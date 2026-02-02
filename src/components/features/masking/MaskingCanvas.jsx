import React, { useRef, useEffect, useState } from 'react';
import styles from './MaskingCanvas.module.css';

const MaskingCanvas = ({
    imageSrc,
    masks = [],
    onMasksChange,
    mode = 'edit' // 'edit' or 'study'
}) => {
    const canvasRef = useRef(null);
    const containerRef = useRef(null);
    const [img, setImg] = useState(null);
    const [scale, setScale] = useState(1);
    const [canvasDimensions, setCanvasDimensions] = useState({ width: 0, height: 0 });

    // Load image
    useEffect(() => {
        if (!imageSrc) return;
        const image = new Image();
        image.src = imageSrc;
        image.onload = () => {
            setImg(image);
        };
    }, [imageSrc]);

    // Handle Resize and Drawing
    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (!canvas || !img || !containerRef.current) return;

        // Calculate scaling to fit container width
        const containerWidth = containerRef.current.clientWidth;
        // Limit max height to viewport or reasonable size?
        // For now, fit width
        const s = containerWidth / img.width;
        setScale(s);

        const w = containerWidth;
        const h = img.height * s;
        setCanvasDimensions({ width: w, height: h });
        canvas.width = w;
        canvas.height = h;

        draw(ctx, w, h);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [img, masks, mode]); // Redraw when masks or mode changes

    const draw = (ctx, w, h) => {
        if (!img) return;
        // Clear
        ctx.clearRect(0, 0, w, h);

        // Draw Image
        ctx.drawImage(img, 0, 0, w, h);

        // Draw Masks
        masks.forEach(mask => {
            // mask coordinates are relative to original image size (0-1 range or pixels?)
            // Use 0-1 relative coordinates for responsiveness
            const x = mask.x * w;
            const y = mask.y * h;
            const mw = mask.width * w;
            const mh = mask.height * h;

            if (mode === 'study') {
                if (!mask.revealed) {
                    ctx.fillStyle = '#0a0a0c'; // Dark mask
                    ctx.fillRect(x, y, mw, mh);
                    // Add a border or pattern?
                    ctx.strokeStyle = 'var(--color-primary)';
                    ctx.lineWidth = 1;
                    ctx.strokeRect(x, y, mw, mh);
                } else {
                    // Revealed: maybe highlight slightly?
                    ctx.fillStyle = 'rgba(0, 229, 255, 0.1)';
                    ctx.fillRect(x, y, mw, mh);
                    ctx.strokeStyle = 'var(--color-success)';
                    ctx.lineWidth = 2;
                    ctx.strokeRect(x, y, mw, mh);
                }
            } else {
                // Edit mode
                ctx.fillStyle = 'rgba(255, 0, 122, 0.3)'; // Accent color transclucent
                ctx.fillRect(x, y, mw, mh);
                ctx.strokeStyle = 'var(--color-accent)';
                ctx.lineWidth = 2;
                ctx.strokeRect(x, y, mw, mh);
            }
        });
    };

    const handleCanvasClick = (e) => {
        if (!img || !canvasDimensions.width) return;

        const rect = canvasRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        // Normalize
        const normX = x / canvasDimensions.width;
        const normY = y / canvasDimensions.height;

        if (mode === 'edit') {
            // Add Mask centered at click
            // Default size 10% of width?
            const maskW = 0.15;
            const maskH = 0.05;

            const newMask = {
                id: Date.now(),
                x: normX - maskW / 2,
                y: normY - maskH / 2,
                width: maskW,
                height: maskH,
                revealed: false
            };
            onMasksChange([...masks, newMask]);
        } else {
            // Study mode: Toggle mask
            // Check collision
            const clickedMask = masks.find(mask => {
                const mx = mask.x * canvasDimensions.width;
                const my = mask.y * canvasDimensions.height;
                const mw = mask.width * canvasDimensions.width;
                const mh = mask.height * canvasDimensions.height;
                return x >= mx && x <= mx + mw && y >= my && y <= my + mh;
            });

            if (clickedMask) {
                e.stopPropagation();
                const newMasks = masks.map(m =>
                    m.id === clickedMask.id ? { ...m, revealed: !m.revealed } : m
                );
                onMasksChange(newMasks);
            }
        }
    };

    return (
        <div ref={containerRef} className={styles.container}>
            <canvas
                ref={canvasRef}
                onClick={handleCanvasClick}
                style={{ cursor: mode === 'edit' ? 'crosshair' : 'pointer' }}
            />
            {!imageSrc && <div className={styles.placeholder}>Select an image to start</div>}
        </div>
    );
};

export default MaskingCanvas;
