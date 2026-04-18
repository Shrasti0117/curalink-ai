import { FileSearch2, Lightbulb, Scale, Stethoscope } from 'lucide-react';

const features = [
    {
        icon: FileSearch2,
        title: 'Research Analysis',
        description: 'Reads and summarizes multiple studies with source-backed evidence.'
    },
    {
        icon: Stethoscope,
        title: 'Clinical Trial Tracking',
        description: 'Track global trial activity and emerging treatment cohorts in real time.'
    },
    {
        icon: Lightbulb,
        title: 'Smart Insights',
        description: 'Get actionable trends, limitations, and recommendations instantly.'
    },
    {
        icon: Scale,
        title: 'Compare Treatments',
        description: 'View side-by-side tradeoffs for safety, cost, and outcomes.'
    }
];

const FeatureSection = () => {
    return (
        <section id="features" className="landing-section landing-reveal" style={{ '--reveal-delay': '0.28s' }}>
            <div className="landing-section-head">
                <h2>Key Features</h2>
                <p>Discover the capabilities of Curalink AI</p>
            </div>

            <div className="landing-card-grid">
                {features.map((feature) => {
                    const IconComponent = feature.icon;

                    return (
                        <article key={feature.title} className="landing-info-card">
                            <div className="landing-card-icon">
                                <IconComponent size={22} />
                            </div>
                            <h3>{feature.title}</h3>
                            <p>{feature.description}</p>
                        </article>
                    );
                })}
            </div>
        </section>
    );
};

export default FeatureSection;
