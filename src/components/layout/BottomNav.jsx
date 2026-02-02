import React from 'react';
import { Home, Search, BookOpen, Layers, Settings } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import styles from './BottomNav.module.css';

const BottomNav = () => {
    return (
        <nav className={`${styles.bottomNav} glass-panel`}>
            <NavLink to="/" className={({ isActive }) => `${styles.navItem} ${isActive ? styles.active : ''}`}>
                <Home size={24} />
                <span>ホーム</span>
            </NavLink>
            <NavLink to="/study" className={({ isActive }) => `${styles.navItem} ${isActive ? styles.active : ''}`}>
                <Layers size={24} />
                <span>学習</span>
            </NavLink>
            <NavLink to="/search" className={({ isActive }) => `${styles.navItem} ${isActive ? styles.active : ''}`}>
                <Search size={24} />
                <span>検索</span>
            </NavLink>
            <NavLink to="/library" className={({ isActive }) => `${styles.navItem} ${isActive ? styles.active : ''}`}>
                <BookOpen size={24} />
                <span>ライブラリ</span>
            </NavLink>
        </nav>
    );
};

export default BottomNav;
