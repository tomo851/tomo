import React, { useState } from 'react';
import { X, Plus, Save } from 'lucide-react';
import { db } from '../../../services/db';

const AddCardModal = ({ isOpen, onClose, defaultTag, onComplete }) => {
    const [front, setFront] = useState('');
    const [back, setBack] = useState('');

    if (!isOpen) return null;

    const handleSave = async () => {
        if (!front.trim() || !back.trim()) {
            alert('表面と裏面を入力してください');
            return;
        }

        try {
            await db.cards.add({
                type: 'text',
                front: front,
                back: back,
                tags: defaultTag ? [defaultTag] : [],
                createdAt: new Date(),
                isDifficult: false
            });
            setFront('');
            setBack('');
            onComplete && onComplete();
            onClose();
        } catch (error) {
            console.error(error);
            alert('保存に失敗しました');
        }
    };

    return (
        <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.8)', display: 'flex', justifyContent: 'center', alignItems: 'center',
            zIndex: 1000, backdropFilter: 'blur(4px)'
        }} onClick={onClose}>
            <div style={{
                background: '#1e1e1e', border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '20px', padding: '30px', width: '90%', maxWidth: '500px',
                boxShadow: '0 20px 50px rgba(0,0,0,0.5)', color: 'white'
            }} onClick={e => e.stopPropagation()}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <h3 style={{ margin: 0, fontSize: '1.2rem' }}>カードを追加</h3>
                    <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.5)', cursor: 'pointer' }}>
                        <X size={24} />
                    </button>
                </div>

                <div style={{ marginBottom: '15px' }}>
                    <label style={{ display: 'block', marginBottom: '8px', color: 'rgba(255,255,255,0.7)' }}>表面 (用語)</label>
                    <input
                        style={{
                            width: '100%', padding: '12px', background: 'rgba(255,255,255,0.05)',
                            border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: 'white'
                        }}
                        value={front}
                        onChange={e => setFront(e.target.value)}
                        placeholder="例: Apple"
                    />
                </div>

                <div style={{ marginBottom: '25px' }}>
                    <label style={{ display: 'block', marginBottom: '8px', color: 'rgba(255,255,255,0.7)' }}>裏面 (意味・定義)</label>
                    <textarea
                        style={{
                            width: '100%', padding: '12px', background: 'rgba(255,255,255,0.05)',
                            border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: 'white',
                            minHeight: '100px', resize: 'vertical'
                        }}
                        value={back}
                        onChange={e => setBack(e.target.value)}
                        placeholder="例: リンゴ"
                    />
                </div>

                <button
                    onClick={handleSave}
                    style={{
                        width: '100%', padding: '12px', background: '#2979FF', color: 'white',
                        border: 'none', borderRadius: '12px', fontWeight: 'bold', cursor: 'pointer',
                        display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px'
                    }}
                >
                    <Save size={18} />
                    保存する
                </button>
            </div>
        </div>
    );
};

export default AddCardModal;
