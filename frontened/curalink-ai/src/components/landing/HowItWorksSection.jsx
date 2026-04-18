import { Cpu, MessageSquare, Sparkles } from 'lucide-react';

const steps = [
    {
        icon: MessageSquare,
        title: 'Ask a Question',
        description: 'Ask about diseases, therapies, biomarkers, or ongoing studies.'
    },
    {
        icon: Cpu,
        title: 'AI Analyzes Research',
        description: 'The system scans PubMed, trial data, and trusted evidence sources.'
    },
    {
        icon: Sparkles,
        title: 'Get Insights Instantly',
        description: 'Receive key findings, risk notes, and treatment options in seconds.'
    }
];

const HowItWorksSection = () => {
    return (
        <section id="how-it-works" className="landing-section landing-reveal" style={{ '--reveal-delay': '0.38s' }}>
            <div className="landing-section-head">
                <h2>How It Works</h2>
                <p>Get actionable insights in just a few easy steps</p>
            </div>

            <div className="landing-step-grid">
                {steps.map((step) => {
                    const IconComponent = step.icon;

                    return (
                        <article key={step.title} className="landing-step-card">
                            <IconComponent size={24} />
                            <h3>{step.title}</h3>
                            <p>{step.description}</p>
                        </article>
                    );
                })}
            </div>
        </section>
    );
};

export default HowItWorksSection;
