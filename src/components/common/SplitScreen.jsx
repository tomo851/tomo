import React from 'react';
import styles from './SplitScreen.module.css';

const SplitScreen = ({ topContent, bottomContent, ratio = '50-50' }) => {
    return (
        <div className={`${styles.container} ${styles['ratio-' + ratio]}`}>
            <div className={styles.topPane}>
                {topContent}
            </div>
            <div className={`${styles.bottomPane} glass-panel`}>
                {bottomContent}
            </div>
        </div>
    );
};

export default SplitScreen;
