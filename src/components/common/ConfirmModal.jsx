import React from 'react';
import { AlertTriangle, Check, X } from 'lucide-react';

const ConfirmModal = ({ isOpen, onClose, onConfirm, title, message, type = 'danger' }) => {
    if (!isOpen) return null;

    return (
        <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.8)', display: 'flex', justifyContent: 'center', alignItems: 'center',
            zIndex: 1000, backdropFilter: 'blur(4px)'
        }} onClick={onClose}>
            <div style={{
                background: '#1e1e1e', border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '20px', padding: '30px', width: '90%', maxWidth: '400px',
                boxShadow: '0 20px 50px rgba(0,0,0,0.5)', color: 'white',
                textAlign: 'center'
            }} onClick={e => e.stopPropagation()}>

                <div style={{
                    width: '60px', height: '60px', borderRadius: '50%',
                    background: type === 'danger' ? 'rgba(255, 23, 68, 0.1)' : 'rgba(0, 198, 255, 0.1)',
                    color: type === 'danger' ? '#FF1744' : '#00C6FF',
                    display: 'flex', justifyContent: 'center', alignItems: 'center', margin: '0 auto 20px'
                }}>
                    <AlertTriangle size={32} />
                </div>

                <h3 style={{ margin: '0 0 10px', fontSize: '1.2rem' }}>{title}</h3>
                <p style={{ margin: '0 0 25px', color: 'rgba(255,255,255,0.7)', lineHeight: '1.5' }}>
                    {message}
                </p>

                <div style={{ display: 'flex', gap: '10px' }}>
                    <button
                        onClick={onClose}
                        style={{
                            flex: 1, padding: '12px', background: 'rgba(255,255,255,0.1)', color: 'white',
                            border: 'none', borderRadius: '12px', fontWeight: 'bold', cursor: 'pointer',
                        }}
                    >
                        キャンセル
                    </button>
                    <button
                        onClick={() => {
                            onConfirm();
                            onClose();
                        }}
                        style={{
                            flex: 1, padding: '12px',
                            background: type === 'danger' ? '#FF1744' : '#00C6FF',
                            color: 'white',
                            border: 'none', borderRadius: '12px', fontWeight: 'bold', cursor: 'pointer',
                            display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px'
                        }}
                    >
                        {type === 'danger' ? '削除する' : 'OK'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ConfirmModal;
