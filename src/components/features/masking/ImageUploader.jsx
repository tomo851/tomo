import React, { useRef } from 'react';
import { Upload } from 'lucide-react';

const ImageUploader = ({ onImageSelect }) => {
    const inputRef = useRef(null);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (ev) => {
                onImageSelect(ev.target.result);
            };
            reader.readAsDataURL(file);
        }
    };

    return (
        <div
            onClick={() => inputRef.current.click()}
            className="glass-panel"
            style={{
                padding: '20px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                cursor: 'pointer',
                gap: '10px',
                border: '1px dashed var(--color-text-sub)'
            }}
        >
            <Upload size={32} color="var(--color-primary)" />
            <span style={{ color: 'var(--color-text-sub)' }}>Tap to Upload Image</span>
            <input
                type="file"
                ref={inputRef}
                onChange={handleFileChange}
                accept="image/*"
                style={{ display: 'none' }}
            />
        </div>
    );
};

export default ImageUploader;
