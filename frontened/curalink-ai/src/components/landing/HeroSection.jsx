import { Activity, Play } from 'lucide-react';

const HeroSection = ({ onStart }) => {
    return (
        <section id="home" className="landing-hero landing-reveal" style={{ '--reveal-delay': '0.18s' }}>
            <div className="landing-hero-copy">
                <h1>AI-Powered Medical Research Intelligence</h1>
                <p>
                    Analyze clinical trials, research papers, and treatment pathways instantly with
                    evidence-backed summaries.
                </p>
                <div className="landing-hero-actions">
                    <button className="landing-primary-btn" onClick={onStart}>
                        Get Started
                    </button>
                    <button className="landing-secondary-btn" type="button">
                        <Play size={18} />
                        Watch Demo
                    </button>
                </div>
            </div>

            <div className="landing-hero-visual">
                <div className="dashboard-shell">
                    <div className="dashboard-topbar">
                        <div className="dashboard-logo-chip">Curalink AI</div>
                        <div className="dashboard-status">
                            <span>Model: Active</span>
                            <span>PubMed: Fresh</span>
                        </div>
                    </div>
                    <div className="dashboard-grid">
                        <aside className="dashboard-left-menu">
                            <button>Clinical Trials</button>
                            <button>Research Papers</button>
                            <button>Drug Lookup</button>
                        </aside>
                        <main className="dashboard-main">
                            <div className="dashboard-activity-badge">
                                <Activity size={16} />
                                <span>Live Evidence Scan</span>
                            </div>
                            <h3>Welcome to Curalink AI</h3>
                            <p>Begin your clinical query and receive structured medical insights in seconds.</p>
                            <div className="dashboard-tags">
                                <span>Liver immunotherapy</span>
                                <span>Type 2 diabetes</span>
                                <span>CAR-T updates</span>
                            </div>
                        </main>
                        <aside className="dashboard-right-panel">
                            <h4>AI Insights</h4>
                            <ul>
                                <li>Key Findings</li>
                                <li>Top Treatment</li>
                                <li>Risks</li>
                                <li>Trends</li>
                            </ul>
                        </aside>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default HeroSection;
