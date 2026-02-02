import React, { useState } from 'react';
import { Download, Upload, Smartphone, AlertTriangle, Check, X } from 'lucide-react';
import { downloadBackup, importData } from '../../../services/dataSync';

const DataSyncModal = ({ isOpen, onClose }) => {
    const [importing, setImporting] = useState(false);
    const [message, setMessage] = useState(null);
    const [progress, setProgress] = useState(0);

    if (!isOpen) return null;

    const handleExport = async () => {
        try {
            await downloadBackup();
            setMessage({ type: 'success', text: 'バックアップファイルをダウンロードしました。' });
        } catch (error) {
            setMessage({ type: 'error', text: 'エクスポートに失敗しました。' });
        }
    };

    const handleImport = async (event) => {
        const file = event.target.files[0];
        if (!file) return;

        if (!window.confirm('現在のデータはすべて上書きされます。よろしいですか？')) {
            event.target.value = null; // Reset input
            return;
        }

        setImporting(true);
        setProgress(0);
        setMessage(null);

        const reader = new FileReader();
        reader.onload = async (e) => {
            try {
                const json = JSON.parse(e.target.result);
                await importData(json, (percentage) => {
                    setProgress(percentage);
                });
                setMessage({ type: 'success', text: 'データのインポートが完了しました！ページをリロードします...' });
                setTimeout(() => {
                    window.location.reload();
                }, 1500);
            } catch (error) {
                console.error(error);
                setMessage({ type: 'error', text: 'インポートに失敗しました。ファイルを確認してください。' });
                setImporting(false);
            }
        };
        reader.readAsText(file);
    };

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            backdropFilter: 'blur(4px)'
        }} onClick={onClose}>
            <div style={{
                backgroundColor: 'var(--color-bg-surface)',
                padding: '2rem',
                borderRadius: 'var(--radius-lg)',
                boxShadow: 'var(--shadow-lg)',
                maxWidth: '500px',
                width: '90%',
                position: 'relative'
            }} onClick={e => e.stopPropagation()}>

                <button
                    onClick={onClose}
                    style={{
                        position: 'absolute',
                        top: '1rem',
                        right: '1rem',
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        color: 'var(--color-text-muted)'
                    }}
                >
                    <X size={24} />
                </button>

                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '1.5rem' }}>
                    <div style={{
                        padding: '10px',
                        borderRadius: '50%',
                        background: 'var(--color-primary-light)',
                        color: 'var(--color-primary)'
                    }}>
                        <Smartphone size={24} />
                    </div>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: '600' }}>データ同期・バックアップ</h2>
                </div>

                <p style={{ marginBottom: '1.5rem', color: 'var(--color-text-sub)', lineHeight: '1.6' }}>
                    PCとスマホで同じデータを使うには、データをエクスポートして移行してください。<br />
                    <small style={{ color: 'var(--color-warning)', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '8px' }}>
                        <AlertTriangle size={14} />
                        インポートすると現在のデータは上書きされます。
                    </small>
                </p>

                <div style={{ display: 'grid', gap: '1rem' }}>
                    <button
                        onClick={handleExport}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '8px',
                            padding: '12px',
                            backgroundColor: 'white',
                            border: '1px solid var(--color-primary)',
                            color: 'var(--color-primary)',
                            borderRadius: 'var(--radius-md)',
                            cursor: 'pointer',
                            fontWeight: '600',
                            transition: 'all 0.2s'
                        }}
                    >
                        <Download size={20} />
                        データを書き出す (Export)
                    </button>

                    <label style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '8px',
                        padding: '12px',
                        backgroundColor: 'var(--color-primary)',
                        color: 'white',
                        borderRadius: 'var(--radius-md)',
                        cursor: importing ? 'not-allowed' : 'pointer',
                        fontWeight: '600',
                        opacity: importing ? 0.7 : 1,
                        transition: 'all 0.2s',
                        position: 'relative',
                        overflow: 'hidden'
                    }}>
                        <div style={{ zIndex: 1, display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Upload size={20} />
                            {importing ? `インポート中... ${progress}%` : 'データを読み込む (Import)'}
                        </div>
                        {importing && (
                            <div style={{
                                position: 'absolute',
                                left: 0,
                                top: 0,
                                bottom: 0,
                                width: `${progress}%`,
                                backgroundColor: 'rgba(0,0,0,0.1)',
                                transition: 'width 0.2s ease-out'
                            }} />
                        )}
                        <input
                            type="file"
                            accept=".json"
                            onChange={handleImport}
                            disabled={importing}
                            style={{ display: 'none' }}
                        />
                    </label>
                </div>

                {message && (
                    <div style={{
                        marginTop: '1.5rem',
                        padding: '12px',
                        borderRadius: 'var(--radius-sm)',
                        backgroundColor: message.type === 'success' ? '#e8f5e9' : '#ffebee',
                        color: message.type === 'success' ? '#2e7d32' : '#c62828',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        fontSize: '0.9rem'
                    }}>
                        {message.type === 'success' ? <Check size={16} /> : <AlertTriangle size={16} />}
                        {message.text}
                    </div>
                )}
            </div>
        </div>
    );
};

export default DataSyncModal;
