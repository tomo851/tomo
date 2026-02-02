import React, { useState } from 'react';
import styles from './Deck.module.css';

const DeckEditModal = ({ isOpen, onClose, currentName, onSave }) => {
    const [newName, setNewName] = useState(currentName);

    if (!isOpen) return null;

    return (
        <div className={styles.modalOverlay} onClick={onClose}>
            <div className={styles.modalContent} onClick={e => e.stopPropagation()}>
                <h3>単語帳の名前を編集</h3>
                <input
                    className={styles.input}
                    value={newName}
                    onChange={e => setNewName(e.target.value)}
                    autoFocus
                />
                <div className={styles.buttonGroup}>
                    <button className={`${styles.btn} ${styles.btnCancel}`} onClick={onClose}>キャンセル</button>
                    <button className={`${styles.btn} ${styles.btnSave}`} onClick={() => onSave(newName)}>保存</button>
                </div>
            </div>
        </div>
    );
};

export default DeckEditModal;
