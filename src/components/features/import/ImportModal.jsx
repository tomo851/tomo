import React, { useState, useRef } from 'react';
import { X, FileText, Image as ImageIcon, Sparkles, Upload } from 'lucide-react';
import styles from './ImportModal.module.css';
import { generateFlashcards } from '../../../services/gemini';
import { db } from '../../../services/db';

const ImportModal = ({ isOpen, onClose, onComplete }) => {
    const [activeTab, setActiveTab] = useState('text'); // 'text' or 'file'
    const [deckName, setDeckName] = useState('');
    const [textContent, setTextContent] = useState('');
    const [file, setFile] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const fileInputRef = useRef(null);

    if (!isOpen) return null;

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    const fileToBase64 = (file) => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => {
                // Remove the "data:*/*;base64," prefix for Gemini
                const base64String = reader.result.split(',')[1];
                resolve(base64String);
            };
            reader.onerror = error => reject(error);
        });
    };

    const handleGenerate = async () => {
        if (activeTab === 'text' && !textContent.trim()) {
            alert('テキストを入力してください');
            return;
        }

        if (activeTab === 'file' && !file) {
            alert('ファイルを選択してください');
            return;
        }

        setIsLoading(true);

        try {
            let result = null;

            if (activeTab === 'text') {
                result = await generateFlashcards(textContent, 'text/plain');
            } else {
                const base64Data = await fileToBase64(file);
                result = await generateFlashcards(base64Data, file.type);
            }

            // Determine deck name: User input > AI Switch > Default
            const finalDeckName = deckName.trim() || result.deck_name || "未分類";
            const cardsData = result.cards || [];

            // Save to DB
            const cardsToSave = cardsData.map(card => ({
                type: 'text', // Standard text card
                front: card.front,
                back: card.back,
                tags: [finalDeckName], // Use deck name as tag
                createdAt: new Date()
            }));

            await db.cards.bulkAdd(cardsToSave);

            // Removed alert as requested
            // alert(`${cardsToSave.length}枚のカードを作成しました！`);

            onComplete && onComplete();
            onClose();
        } catch (error) {
            console.error(error);
            alert('生成に失敗しました: ' + error.message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className={styles.modalOverlay} onClick={onClose}>
            <div className={styles.modalContent} onClick={e => e.stopPropagation()}>
                <button className={styles.closeButton} onClick={onClose}>
                    <X size={24} />
                </button>

                <h2 style={{ marginBottom: '20px', fontSize: '1.5rem', background: 'linear-gradient(to right, #fff, #bbb)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                    AI単語帳作成
                </h2>

                <div className={styles.inputGroup}>
                    <label className={styles.label}>単語帳の名前 (タグ名)</label>
                    <input
                        type="text"
                        className={styles.input}
                        placeholder="例: 英単語, 薬理学テスト"
                        value={deckName}
                        onChange={e => setDeckName(e.target.value)}
                    />
                </div>

                <div className={styles.tabs}>
                    <button
                        className={`${styles.tab} ${activeTab === 'text' ? styles.active : ''}`}
                        onClick={() => setActiveTab('text')}
                    >
                        <FileText size={18} style={{ display: 'inline', marginRight: '6px', verticalAlign: 'middle' }} />
                        テキストから
                    </button>
                    <button
                        className={`${styles.tab} ${activeTab === 'file' ? styles.active : ''}`}
                        onClick={() => setActiveTab('file')}
                    >
                        <ImageIcon size={18} style={{ display: 'inline', marginRight: '6px', verticalAlign: 'middle' }} />
                        画像/PDFから
                    </button>
                </div>

                {activeTab === 'text' ? (
                    <div className={styles.inputGroup}>
                        <textarea
                            className={styles.textarea}
                            placeholder="ここにテキストを貼り付けてください..."
                            value={textContent}
                            onChange={e => setTextContent(e.target.value)}
                        />
                    </div>
                ) : (
                    <div
                        className={styles.fileArea}
                        onClick={() => fileInputRef.current.click()}
                    >
                        <input
                            type="file"
                            ref={fileInputRef}
                            style={{ display: 'none' }}
                            onChange={handleFileChange}
                            accept="image/*,application/pdf"
                        />
                        <Upload size={48} color="rgba(255,255,255,0.5)" style={{ marginBottom: '10px' }} />
                        <p style={{ color: 'rgba(255,255,255,0.7)', margin: 0 }}>
                            {file ? file.name : 'クリックしてファイルを選択 (画像/PDF)'}
                        </p>
                    </div>
                )}

                <button
                    className={styles.generateBtn}
                    onClick={handleGenerate}
                    disabled={isLoading}
                >
                    {isLoading ? (
                        <>
                            <div className={styles.loader}></div>
                            生成中...
                        </>
                    ) : (
                        <>
                            <Sparkles size={20} />
                            生成して追加
                        </>
                    )}
                </button>
            </div>
        </div>
    );
};

export default ImportModal;
