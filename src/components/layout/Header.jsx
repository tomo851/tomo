import React from 'react';
import styles from './Header.module.css';
// import { Menu } from 'lucide-react';

const Header = () => {
    return (
        <header className={`${styles.header} glass-panel`}>
            <div className={styles.logoAndTitle}>
                <h1 className="text-gradient">単語帳アプリ</h1>
            </div>
            {/* <button className={styles.menuButton}>
        <Menu size={24} color="var(--color-text-main)" />
      </button> */}
        </header>
    );
};

export default Header;
