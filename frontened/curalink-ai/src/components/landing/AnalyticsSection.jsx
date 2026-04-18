import { BarChart3 } from 'lucide-react';

const AnalyticsSection = ({ onStart }) => {
    return (
        <section className="landing-analytics landing-reveal" style={{ '--reveal-delay': '0.48s' }}>
            <div className="landing-analytics-copy">
                <h2>Visual Intelligence for Medical Research</h2>
                <p>Get data insights through interactive visualizations and trend panels.</p>
                <button className="landing-primary-btn" onClick={onStart}>
                    Get Started
                </button>
            </div>

            <div className="landing-analytics-visual">
                <div className="analytics-surface">
                    <div className="analytics-header">
                        <span>Research Map</span>
                        <span className="analytics-confidence">Confidence 89%</span>
                    </div>

                    <div className="analytics-map-area">
                        <div className="analytics-dot dot-a" />
                        <div className="analytics-dot dot-b" />
                        <div className="analytics-dot dot-c" />
                        <div className="analytics-dot dot-d" />
                        <div className="analytics-dot dot-e" />
                    </div>

                    <div className="analytics-chart-row">
                        <BarChart3 size={18} />
                        <div className="analytics-bars">
                            <span style={{ height: '22%' }} />
                            <span style={{ height: '38%' }} />
                            <span style={{ height: '55%' }} />
                            <span style={{ height: '74%' }} />
                            <span style={{ height: '86%' }} />
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default AnalyticsSection;
