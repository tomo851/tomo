import React, { useState } from 'react';
import { X, ChevronRight, ChevronLeft, RotateCcw, Check, SkipForward } from 'lucide-react';
import { db } from '../../../services/db';
import MaskingCanvas from '../masking/MaskingCanvas';
import styles from './StudySession.module.css';

const StudySession = ({ cards, onFinish }) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isFlipped, setIsFlipped] = useState(false);
    const currentCard = cards[currentIndex];

    // Manage masks state locally to allow revealing without affecting DB/other cards
    const [currentMasks, setCurrentMasks] = useState([]);

    // Control transition to prevent peeking answer on next card
    const [allowTransition, setAllowTransition] = useState(true);

    React.useEffect(() => {
        if (currentCard) {
            setCurrentMasks(currentCard.masks ? JSON.parse(JSON.stringify(currentCard.masks)) : []);
            setIsFlipped(false);
        }
    }, [currentCard]);

    if (!currentCard) return null;

    const handleEvaluation = async (status) => {
        if (status === 'difficult') {
            await db.cards.update(currentCard.id, { isDifficult: true });
        } else if (status === 'correct') {
            await db.cards.update(currentCard.id, { isDifficult: false });
        }
        handleNext();
    };

    const handleNext = () => {
        if (currentIndex < cards.length - 1) {
            setAllowTransition(false); // Disable transition temporarily
            setIsFlipped(false);
            setCurrentIndex(currentIndex + 1);

            // Re-enable transition after a short delay
            setTimeout(() => {
                setAllowTransition(true);
            }, 50);
        } else {
            onFinish();
        }
    };

    return (
        <div className={styles.overlay}>
            <div className={styles.header}>
                <span className={styles.progress}>{currentIndex + 1} / {cards.length}</span>
                <button onClick={onFinish} className={styles.closeBtn}><X /></button>
            </div>

            <div className={styles.cardContainer}>
                <div
                    className={`${styles.flashcard} ${isFlipped ? styles.flipped : ''} ${!allowTransition ? styles.noTransition : ''}`}
                    onClick={() => setIsFlipped(!isFlipped)}
                >
                    {/* Front Side */}
                    <div className={styles.front}>
                        <div className={styles.text}>{currentCard.front}</div>
                        {currentCard.image && (
                            <div className={styles.imageWrapper}>
                                <MaskingCanvas
                                    imageSrc={currentCard.image}
                                    masks={currentMasks}
                                    onMasksChange={setCurrentMasks}
                                    mode="study"
                                />
                                <p className={styles.imageHint}>マスクをタップして確認</p>
                            </div>
                        )}
                        <p className={styles.flipHint}>タップして裏面を表示</p>
                    </div>

                    {/* Back Side */}
                    <div className={styles.back}>
                        <div className={styles.text}>{currentCard.back}</div>
                        <div className={styles.tags}>
                            {currentCard.tags?.map(t => <span key={t} className={styles.tag}>#{t}</span>)}
                        </div>
                    </div>
                </div>
            </div>

            <div className={styles.controls}>
                {isFlipped ? (
                    <div className={styles.evaluationGroup}>
                        <button
                            className={`${styles.evalBtn} ${styles.hard}`}
                            onClick={() => handleEvaluation('difficult')}
                        >
                            むずかしい
                        </button>
                        <button
                            className={`${styles.evalBtn} ${styles.good}`}
                            onClick={() => handleEvaluation('correct')}
                        >
                            正解！
                        </button>
                    </div>
                ) : (
                    <button className={styles.flipBtn} onClick={() => setIsFlipped(true)}>答えを確認</button>
                )}
            </div>
        </div>
    );
};

export default StudySession;
