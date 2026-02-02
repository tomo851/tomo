import React, { useState, useEffect } from 'react';
import TextCardEditor from '../components/features/cards/TextCardEditor';
import SplitScreen from '../components/common/SplitScreen';
import { db } from '../services/db';
import { useLiveQuery } from 'dexie-react-hooks';
import StudySession from '../components/features/study/StudySession';
import { useLocation, useNavigate } from 'react-router-dom';

const MaskingTestPage = () => {
    // Default to show editor for demo purposes
    const [isCreating, setIsCreating] = useState(false);
    const [isStudying, setIsStudying] = useState(false);
    const [studyCards, setStudyCards] = useState([]);

    const location = useLocation();
    const navigate = useNavigate();

    // Fisher-Yates Shuffle
    const shuffleArray = (array) => {
        const newArray = [...array];
        for (let i = newArray.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
        }
        return newArray;
    };

    // Fetch saved cards live
    const savedCards = useLiveQuery(async () => {
        try {
            return await db.cards.orderBy('createdAt').reverse().toArray();
        } catch (e) {
            console.error("Query failed", e);
            return [];
        }
    }) || [];

    // Check for "Difficult Mode" trigger from Dashboard
    useEffect(() => {
        if (savedCards.length === 0) return;

        if (location.state?.mode === 'difficult') {
            const difficultCards = savedCards.filter(card => card.isDifficult);
            if (difficultCards.length > 0) {
                setStudyCards(shuffleArray(difficultCards));
                setIsStudying(true);
            } else {
                navigate('/');
            }
            window.history.replaceState({}, document.title);
        } else if (location.state?.mode === 'start_normal') {
            setStudyCards(shuffleArray(savedCards));
            setIsStudying(true);
            window.history.replaceState({}, document.title);
        }
    }, [location.state, savedCards, navigate]);


    const handleSaveCard = async (cardData) => {
        try {
            await db.cards.add(cardData);
            console.log('Card saved successfully');
        } catch (error) {
            console.error('Failed to save card:', error);
            if (error.name === 'QuotaExceededError') {
                alert('保存容量がいっぱいです。不要なデータを削除してください。');
            } else {
                alert(`保存に失敗しました: ${error.message}`);
            }
        }
    };

    if (isStudying) {
        return <StudySession cards={studyCards} onFinish={() => { setIsStudying(false); navigate('/'); }} />;
    }

    const topContent = (
        <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {isCreating ? (
                <TextCardEditor onSave={handleSaveCard} onCancel={() => setIsCreating(false)} />
            ) : (
                <div className="flex-center" style={{ flexDirection: 'column', gap: '20px' }}>
                    <h2 className="text-gradient" style={{ fontSize: '2rem' }}>学習準備</h2>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', width: '90%' }}>
                        <button
                            onClick={() => setIsCreating(true)}
                            style={{
                                padding: '20px',
                                borderRadius: 'var(--radius-md)',
                                background: 'white',
                                color: 'var(--color-primary)',
                                border: '2px solid var(--color-primary)',
                                cursor: 'pointer',
                                fontSize: '1rem',
                                fontWeight: 700,
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                gap: '10px'
                            }}
                        >
                            <span style={{ fontSize: '1.5rem' }}>+</span>
                            カードを作る
                        </button>
                        <button
                            onClick={() => {
                                if (savedCards.length > 0) {
                                    setStudyCards(shuffleArray(savedCards));
                                    setIsStudying(true);
                                }
                            }}
                            disabled={savedCards.length === 0}
                            style={{
                                padding: '20px',
                                borderRadius: 'var(--radius-md)',
                                background: savedCards.length > 0 ? 'var(--color-primary)' : '#ccc',
                                color: 'white',
                                border: 'none',
                                cursor: savedCards.length > 0 ? 'pointer' : 'default',
                                fontSize: '1rem',
                                fontWeight: 700,
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                gap: '10px',
                                boxShadow: savedCards.length > 0 ? '0 4px 12px rgba(0, 188, 212, 0.3)' : 'none'
                            }}
                        >
                            <span style={{ fontSize: '1.5rem' }}>▷</span>
                            暗記を始める
                        </button>
                    </div>
                </div>
            )}
        </div>
    );

    const bottomContent = (
        <div style={{ padding: '20px', height: '100%', display: 'flex', flexDirection: 'column' }}>
            <h3 style={{ marginBottom: '10px' }}>最近作成したカード ({savedCards?.length || 0})</h3>
            <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {!savedCards || savedCards.length === 0 ? (
                    <div className="glass-panel" style={{ padding: '20px', textAlign: 'center', color: 'var(--color-text-sub)' }}>
                        まだカードがありません
                    </div>
                ) : (
                    savedCards.map(card => (
                        <div key={card.id} className="glass-panel" style={{ padding: '12px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{card.front}</div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--color-text-sub)' }}>{card.back}</div>
                            <div style={{ display: 'flex', gap: '4px', marginTop: '4px' }}>
                                {card.tags?.map(tag => (
                                    <span key={tag} style={{ fontSize: '0.7rem', padding: '2px 8px', borderRadius: '10px', background: 'var(--color-primary-light)', color: 'var(--color-primary)' }}>
                                        {tag}
                                    </span>
                                ))}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );

    return (
        <SplitScreen
            ratio="70-30"
            topContent={topContent}
            bottomContent={bottomContent}
        />
    );
};

export default MaskingTestPage;
