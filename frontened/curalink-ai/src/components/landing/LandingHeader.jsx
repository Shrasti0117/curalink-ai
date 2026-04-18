import { FlaskConical, Moon, Sun } from 'lucide-react';

const navItems = [
    { label: 'Home', targetId: 'home' },
    { label: 'Features', targetId: 'features' },
    { label: 'How It Works', targetId: 'how-it-works' },
    { label: 'Pricing', targetId: 'pricing' }
];

const scrollToSection = (targetId) => {
    const section = document.getElementById(targetId);
    if (section) {
        section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
};

const LandingHeader = ({ onStart, theme, onToggleTheme }) => {
    return (
        <header className="landing-header landing-reveal" style={{ '--reveal-delay': '0.05s' }}>
            <div className="landing-brand">
                <div className="landing-brand-icon">
                    <FlaskConical size={18} />
                </div>
                <div className="landing-brand-text">Curalink AI</div>
            </div>

            <nav className="landing-nav">
                {navItems.map((item) => (
                    <a
                        href={`#${item.targetId}`}
                        key={item.label}
                        className="landing-nav-link"
                        onClick={(event) => {
                            event.preventDefault();
                            scrollToSection(item.targetId);
                        }}
                    >
                        {item.label}
                    </a>
                ))}
            </nav>

            <div className="landing-header-actions">
                <button
                    type="button"
                    className="landing-theme-toggle"
                    onClick={onToggleTheme}
                    aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
                    title={theme === 'light' ? 'Dark theme' : 'Light theme'}
                >
                    {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
                </button>

                <button className="landing-primary-btn" onClick={onStart}>
                    Get Started
                </button>
            </div>
        </header>
    );
};

export default LandingHeader;
