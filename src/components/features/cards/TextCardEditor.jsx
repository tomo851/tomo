import React, { useState, useRef } from 'react';
import { Type, Image as ImageIcon, Save, X, Trash2 } from 'lucide-react';
import MaskingCanvas from '../masking/MaskingCanvas';
import styles from './TextCardEditor.module.css';

const TextCardEditor = ({ onSave, onCancel }) => {
    const [frontText, setFrontText] = useState('');
    const [backText, setBackText] = useState('');
    const [tags, setTags] = useState('');

    // Image & Masking State
    const [imageSrc, setImageSrc] = useState(null);
    const [masks, setMasks] = useState([]);
    const [imageMode, setImageMode] = useState('edit');
    const fileInputRef = useRef(null);

    const handleImageSelect = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (ev) => {
                setImageSrc(ev.target.result);
            };
            reader.readAsDataURL(file);
        }
    };

    // Tag History State
    const [recentTags, setRecentTags] = useState([]);

    // Load recent tags on mount
    React.useEffect(() => {
        const savedTags = localStorage.getItem('pharma_master_recent_tags');
        if (savedTags) {
            setRecentTags(JSON.parse(savedTags));
        }
    }, []);

    const saveToTagHistory = (newTags) => {
        if (!newTags || newTags.length === 0) return;
        setRecentTags(prev => {
            const updated = Array.from(new Set([...newTags, ...prev])).slice(0, 20);
            localStorage.setItem('pharma_master_recent_tags', JSON.stringify(updated));
            return updated;
        });
    };

    const handleAddTag = (tag) => {
        const currentTags = tags.split(',').map(t => t.trim()).filter(Boolean);
        if (!currentTags.includes(tag)) {
            const newTagsStr = tags ? `${tags}, ${tag}` : tag;
            setTags(newTagsStr);
        }
    };

    const handleSave = () => {
        if (!frontText.trim()) {
            alert('問題文を入力してください');
            return;
        }

        const tagList = tags.split(',').map(t => t.trim()).filter(Boolean);
        saveToTagHistory(tagList);

        onSave({
            type: imageSrc ? 'mixed' : 'text',
            front: frontText,
            back: backText,
            tags: tagList,
            image: imageSrc,
            masks: masks, // Save masks if image exists
            createdAt: new Date()
        });

        // Reset all fields after save
        setFrontText('');
        setBackText('');
        setTags('');
        setImageSrc(null);
        setMasks([]);
    };

    return (
        <div className={`${styles.editorContainer} glass-panel`}>
            <div className={styles.header}>
                <h3>新規カード作成</h3>
                <button onClick={onCancel} className={styles.closeBtn}><X size={20} /></button>
            </div>

            <div className={styles.scrollArea}>
                <div className={styles.inputGroup}>
                    <label>問題文 (表面)</label>
                    <textarea
                        value={frontText}
                        onChange={(e) => setFrontText(e.target.value)}
                        placeholder="暗記したい用語や問題を入力..."
                        rows={3}
                    />
                </div>

                {/* Image Attachment Section */}
                <div className={styles.imageSection}>
                    <div className={styles.sectionHeader}>
                        <label>図解・画像 (オプション)</label>
                        {!imageSrc ? (
                            <button
                                className={styles.iconBtn}
                                onClick={() => fileInputRef.current.click()}
                            >
                                <ImageIcon size={18} /> 画像を追加
                            </button>
                        ) : (
                            <button
                                className={styles.deleteBtn}
                                onClick={() => { setImageSrc(null); setMasks([]); }}
                            >
                                <Trash2 size={16} /> 削除
                            </button>
                        )}
                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleImageSelect}
                            accept="image/*"
                            style={{ display: 'none' }}
                        />
                    </div>

                    {imageSrc && (
                        <div className={styles.canvasWrapper}>
                            <MaskingCanvas
                                imageSrc={imageSrc}
                                masks={masks}
                                onMasksChange={setMasks}
                                mode="edit"
                            />
                            <p className={styles.hint}>画像タップでマスクを追加できます</p>
                        </div>
                    )}
                </div>

                <div className={styles.inputGroup}>
                    <label>答え・解説 (裏面)</label>
                    <textarea
                        value={backText}
                        onChange={(e) => setBackText(e.target.value)}
                        placeholder="正解や解説を入力..."
                        rows={4}
                    />
                </div>

                <div className={styles.inputGroup}>
                    <label>タグ (カンマ区切り)</label>
                    <input
                        type="text"
                        value={tags}
                        onChange={(e) => setTags(e.target.value)}
                        placeholder="例: 薬理, 重要, 中間テスト"
                    />
                    {recentTags.length > 0 && (
                        <div className={styles.tagSuggestions}>
                            <span className={styles.tagLabel}>履歴:</span>
                            <div className={styles.tagList}>
                                {recentTags.map(tag => (
                                    <button
                                        key={tag}
                                        className={styles.tagChip}
                                        onClick={() => handleAddTag(tag)}
                                    >
                                        + {tag}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <div className={styles.actions}>
                <button className={styles.saveBtn} onClick={handleSave}>
                    <Save size={18} /> 保存する
                </button>
            </div>
        </div>
    );
};

export default TextCardEditor;
