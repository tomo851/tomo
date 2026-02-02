import React, { useState } from 'react';
import { Settings, BrainCircuit, Sparkles, Upload } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../services/db';
import DataSyncModal from '../components/features/sync/DataSyncModal';
import ImportModal from '../components/features/import/ImportModal';
import styles from './Dashboard.module.css';

const Dashboard = () => {
    const [isSyncModalOpen, setIsSyncModalOpen] = useState(false);
    const [isImportModalOpen, setIsImportModalOpen] = useState(false);
    const navigate = useNavigate();

    const cards = useLiveQuery(() => db.cards.toArray()) || [];
    const totalCards = cards.length;
    const difficultCards = cards.filter(card => card.isDifficult).length;
    const difficultPercentage = totalCards > 0 ? Math.round((difficultCards / totalCards) * 100) : 0;

    return (
        <div className={styles.container}>
            <div className={styles.topSection}>
                <button
                    className={styles.syncBtn}
                    onClick={() => setIsSyncModalOpen(true)}
                >
                    <Settings size={16} /> {/* Reduced icon size */}
                    データ同期
                </button>

                <div className={styles.statCard}>
                    <h2 className={styles.statLabel}>現在の達成率</h2>
                    <div className={styles.statValue}>
                        {(100 - difficultPercentage)}<span className={styles.statUnit}>%</span>
                    </div>
                </div>
            </div>

            <div className={styles.startBtnContainer}>
                <button
                    className={styles.startBtn}
                    onClick={() => totalCards > 0 && navigate('/study', { state: { mode: 'start_normal' } })}
                    disabled={totalCards === 0}
                    style={totalCards === 0 ? { opacity: 0.5, cursor: 'not-allowed', background: '#ccc', boxShadow: 'none' } : {}}
                >
                    <div style={{ background: 'white', color: '#0072FF', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <span style={{ fontSize: '1.2rem', marginLeft: '2px' }}>▶</span>
                    </div>
                    暗記スタート
                </button>
            </div>

            <div className={styles.bottomSection}>
                <div>
                    <h3 className={styles.sectionTitle}>クイックアクション</h3>
                    <div className={styles.actionGrid}>
                        <div
                            className={styles.actionCard}
                            onClick={() => setIsImportModalOpen(true)}
                        >
                            <div className={`${styles.actionIcon} ${styles.importIcon}`}>
                                <Sparkles size={28} />
                            </div>
                            <div className={styles.actionTitle}>AI単語帳作成</div>
                            {/* <div className={styles.actionDesc}>
                                テキストや画像から<br />自動で単語帳を生成
                            </div> -- Removed desc to save space for larger button */}
                        </div>

                        <div
                            className={`${styles.actionCard} ${difficultCards === 0 ? styles.disabled : ''}`}
                            onClick={() => difficultCards > 0 && navigate('/study', { state: { mode: 'difficult' } })}
                        >
                            <div className={`${styles.actionIcon} ${styles.studyIcon}`}>
                                <BrainCircuit size={28} />
                            </div>
                            <div className={styles.actionTitle}>弱点克服</div>
                            {/* <div className={styles.actionDesc}>
                                苦手な単語のみを<br />集中的に復習する
                            </div> */}
                        </div>
                    </div>
                </div>
            </div>

            <DataSyncModal
                isOpen={isSyncModalOpen}
                onClose={() => setIsSyncModalOpen(false)}
            />
            <ImportModal
                isOpen={isImportModalOpen}
                onClose={() => setIsImportModalOpen(false)}
            />
        </div>
    );
};

export default Dashboard;
