import { useEffect, useState } from 'react';
import '../styles/loader.css';

const Loader = ({ onFinish }) => {
    const [showText, setShowText] = useState(false);
    const [isExiting, setIsExiting] = useState(false);

    useEffect(() => {
        const textTimer = setTimeout(() => {
            setShowText(true);
        }, 1200);

        // Start a brief fade-out before handing off to the app.
        const exitTimer = setTimeout(() => {
            setIsExiting(true);
        }, 3650);

        const finishTimer = setTimeout(() => {
            onFinish?.();
        }, 4000);

        return () => {
            clearTimeout(textTimer);
            clearTimeout(exitTimer);
            clearTimeout(finishTimer);
        };
    }, [onFinish]);

    return (
        <div className={`loader-screen ${isExiting ? 'is-exiting' : ''}`} role="status" aria-live="polite" aria-label="Starting CuraLink AI">
            <div className="loader-content">
                <div className="loader-line-wrap" aria-hidden="true">
                    <svg className="ecg-svg" viewBox="0 0 1600 120" preserveAspectRatio="none">
                        <g className="ecg-track">
                            <polyline
                                className="ecg-line"
                                points="0,60 240,60 280,60 310,22 332,104 356,42 380,60 520,60 560,60 590,22 612,104 636,42 660,60 820,60 860,60 890,22 912,104 936,42 960,60 1120,60 1160,60 1190,22 1212,104 1236,42 1260,60 1420,60 1460,60 1490,22 1512,104 1536,42 1560,60 1600,60"
                            />
                            <polyline
                                className="ecg-line ecg-line-secondary"
                                points="0,60 240,60 280,60 310,22 332,104 356,42 380,60 520,60 560,60 590,22 612,104 636,42 660,60 820,60 860,60 890,22 912,104 936,42 960,60 1120,60 1160,60 1190,22 1212,104 1236,42 1260,60 1420,60 1460,60 1490,22 1512,104 1536,42 1560,60 1600,60"
                            />
                        </g>
                    </svg>

                    <div className="loader-title-wrap">
                        <div className={`loader-title ${showText ? 'show' : ''}`}>
                            <span>CuraLink AI</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Loader;
