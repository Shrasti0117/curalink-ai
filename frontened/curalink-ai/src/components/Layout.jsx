import React from 'react';
import { ArrowLeft, Moon, Sun } from 'lucide-react';
import Sidebar from './Sidebar';
import MainArea from './MainArea';
import RightSidebar from './RightSidebar';

const Layout = ({ onBack, theme = 'light', onToggleTheme }) => {
    const [latestResponse, setLatestResponse] = React.useState(null);
    const [latestContext, setLatestContext] = React.useState({ disease: '', intent: '' });
    const [historyItems, setHistoryItems] = React.useState(() => {
        try {
            const stored = localStorage.getItem('curalink-history-items');
            const parsed = stored ? JSON.parse(stored) : [];
            return Array.isArray(parsed) ? parsed : [];
        } catch {
            return [];
        }
    });
    const mainAreaRef = React.useRef(null);
    const isDark = theme === 'dark';

    React.useEffect(() => {
        localStorage.setItem('curalink-history-items', JSON.stringify(historyItems));
    }, [historyItems]);

    const handleUserMessage = (query) => {
        const trimmed = String(query || '').trim();
        if (!trimmed) {
            return;
        }

        setHistoryItems((prev) => {
            const withoutDuplicate = prev.filter((item) => item.query.toLowerCase() !== trimmed.toLowerCase());
            const nextItem = {
                id: `${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
                query: trimmed,
                title: trimmed.length > 34 ? `${trimmed.slice(0, 34)}...` : trimmed,
                createdAt: new Date().toISOString()
            };

            return [nextItem, ...withoutDuplicate].slice(0, 12);
        });
    };

    const handleNewConversation = () => {
        mainAreaRef.current?.startNewConversation?.();
    };

    const handleHistorySelect = (query) => {
        mainAreaRef.current?.setInputAndSend?.(query);
    };

    const handleHistoryDelete = (historyId) => {
        setHistoryItems((prev) => prev.filter((item) => item.id !== historyId));
    };

    const handleFollowUpClick = (followUpText) => {
        if (mainAreaRef.current?.setInputAndSend) {
            mainAreaRef.current.setInputAndSend(followUpText);
        }
    };

    return (
        <div style={{ display: 'flex', height: '100vh', width: '100%', overflow: 'hidden', position: 'relative', background: isDark ? '#0b1220' : '#ffffff' }}>
            {onBack && (
                <button
                    onClick={onBack}
                    aria-label="Back to landing"
                    style={{
                        position: 'absolute',
                        top: '18px',
                        left: '270px',
                        zIndex: 20,
                        border: 'none',
                        background: 'transparent',
                        color: isDark ? '#e2e8f0' : '#1e293b',
                        padding: 0,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}
                >
                    <ArrowLeft size={18} strokeWidth={2.4} />
                </button>
            )}

            {onToggleTheme && (
                <button
                    onClick={onToggleTheme}
                    aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
                    title={isDark ? 'Light theme' : 'Dark theme'}
                    style={{
                        position: 'absolute',
                        top: '14px',
                        right: '16px',
                        zIndex: 20,
                        width: '34px',
                        height: '34px',
                        borderRadius: '10px',
                        border: isDark ? '1px solid #334155' : '1px solid #cbd5e1',
                        background: isDark ? '#0f172a' : '#ffffff',
                        color: isDark ? '#e2e8f0' : '#334155',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}
                >
                    {isDark ? <Sun size={16} /> : <Moon size={16} />}
                </button>
            )}

            {/* Left Sidebar */}
            <Sidebar
                historyItems={historyItems}
                onNewConversation={handleNewConversation}
                onHistorySelect={handleHistorySelect}
                onHistoryDelete={handleHistoryDelete}
            />

            {/* Main Content Area */}
            <main style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%', borderLeft: isDark ? '1px solid #1e293b' : '1px solid #e2e8f0', borderRight: isDark ? '1px solid #1e293b' : '1px solid #e2e8f0' }}>
                <MainArea ref={mainAreaRef} onResponse={setLatestResponse} onContextChange={setLatestContext} onUserMessage={handleUserMessage} />
            </main>

            {/* Right Sidebar (Insights) */}
            <RightSidebar latestResponse={latestResponse} latestContext={latestContext} onFollowUpClick={handleFollowUpClick} />
        </div>
    );
};

export default Layout;
