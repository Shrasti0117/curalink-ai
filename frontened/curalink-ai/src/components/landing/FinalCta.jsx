import { SendHorizonal } from 'lucide-react';

const FinalCta = ({ onStart }) => {
    return (
        <section id="pricing" className="landing-final-cta landing-reveal" style={{ '--reveal-delay': '0.58s' }}>
            <h2>Start exploring medical intelligence today</h2>
            <button className="landing-primary-btn" onClick={onStart}>
                Get Started
                <SendHorizonal size={16} />
            </button>
        </section>
    );
};

export default FinalCta;
