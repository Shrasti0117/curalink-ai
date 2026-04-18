import LandingHeader from './landing/LandingHeader';
import HeroSection from './landing/HeroSection';
import FeatureSection from './landing/FeatureSection';
import HowItWorksSection from './landing/HowItWorksSection';
import AnalyticsSection from './landing/AnalyticsSection';
import FinalCta from './landing/FinalCta';
import '../styles/landing.css';

const LandingPage = ({ onStart, theme, onToggleTheme }) => {
    return (
        <div className={`landing-page theme-${theme}`}>
            <div className="landing-background-glow" />
            <div className="landing-container">
                <LandingHeader onStart={onStart} theme={theme} onToggleTheme={onToggleTheme} />
                <HeroSection onStart={onStart} />
                <FeatureSection />
                <HowItWorksSection />
                <AnalyticsSection onStart={onStart} />
                <FinalCta onStart={onStart} />
            </div>
        </div>
    );
};

export default LandingPage;
