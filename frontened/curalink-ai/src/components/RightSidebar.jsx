import React from 'react';
import { Lightbulb, HelpCircle, FileText, FlaskConical, ArrowRight } from 'lucide-react';

const RightSidebar = ({ latestResponse, latestContext, onFollowUpClick }) => {
    const hasInsights = Boolean(latestResponse);
    const sources = latestResponse?.research?.slice(0, 3) || [];
    const followUps = latestResponse?.followUps?.slice(0, 3) || ['What are side effects?', 'Success rate?', 'Cost of treatment?'];

    return (
        <aside style={{ width: '320px', height: '100%', backgroundColor: '#ffffff', display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden' }}>
            <div style={{ padding: '28px 24px 20px', borderBottom: '1px solid #e2e8f0', background: 'linear-gradient(180deg, #eff6ff 0%, #ffffff 100%)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                    <Lightbulb size={20} style={{ color: '#2563eb', strokeWidth: 2 }} />
                    <h3 style={{ color: '#0f172a', fontWeight: '700', fontSize: '15px', margin: 0 }}>Research Intelligence</h3>
                </div>
                <p style={{ color: '#64748b', fontSize: '13px', margin: 0 }}>
                    {hasInsights ? 'Grounded evidence surfaced from the latest response.' : 'Ask a research question to begin.'}
                </p>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <section style={{ padding: '16px', border: '1px solid #e2e8f0', borderRadius: '16px', background: '#ffffff' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                        <FileText size={16} style={{ color: '#2563eb' }} />
                        <div style={{ fontSize: '13px', fontWeight: '700', color: '#0f172a' }}>Current context</div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px', color: '#334155' }}>
                        <div><strong style={{ color: '#0f172a' }}>Disease:</strong> {latestContext?.disease || 'Not detected yet'}</div>
                        <div><strong style={{ color: '#0f172a' }}>Intent:</strong> {latestContext?.intent || 'General research'}</div>
                        <div><strong style={{ color: '#0f172a' }}>Confidence:</strong> {latestResponse?.confidenceScore ?? 0}</div>
                    </div>
                </section>

                <section style={{ padding: '16px', border: '1px solid #e2e8f0', borderRadius: '16px', background: '#ffffff' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                        <FlaskConical size={16} style={{ color: '#10b981' }} />
                        <div style={{ fontSize: '13px', fontWeight: '700', color: '#0f172a' }}>Evidence snapshot</div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                        <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '12px', padding: '12px' }}>
                            <div style={{ fontSize: '11px', color: '#2563eb', textTransform: 'uppercase' }}>Studies</div>
                            <div style={{ fontSize: '20px', fontWeight: '700', color: '#0f172a' }}>{latestResponse?.evidence?.studies ?? 0}</div>
                        </div>
                        <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '12px', padding: '12px' }}>
                            <div style={{ fontSize: '11px', color: '#16a34a', textTransform: 'uppercase' }}>Trials</div>
                            <div style={{ fontSize: '20px', fontWeight: '700', color: '#0f172a' }}>{latestResponse?.evidence?.trials ?? 0}</div>
                        </div>
                    </div>
                </section>

                <section style={{ padding: '16px', border: '1px solid #e2e8f0', borderRadius: '16px', background: '#ffffff' }}>
                    <div style={{ fontSize: '13px', fontWeight: '700', color: '#0f172a', marginBottom: '10px' }}>Top follow-ups</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {followUps.map((item) => (
                            <button key={item} onClick={() => onFollowUpClick?.(item)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', width: '100%', textAlign: 'left', padding: '12px 14px', borderRadius: '12px', border: '1px solid #e2e8f0', background: '#f8fafc', color: '#334155', cursor: 'pointer' }}>
                                <span style={{ fontSize: '13px' }}>{item}</span>
                                <ArrowRight size={14} style={{ color: '#94a3b8', flexShrink: 0 }} />
                            </button>
                        ))}
                    </div>
                </section>

                {sources.length > 0 && (
                    <section style={{ padding: '16px', border: '1px solid #e2e8f0', borderRadius: '16px', background: '#ffffff' }}>
                        <div style={{ fontSize: '13px', fontWeight: '700', color: '#0f172a', marginBottom: '10px' }}>Recent papers</div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            {sources.map((paper) => (
                                <a
                                    key={`${paper.title}-${paper.url || 'no-url'}`}
                                    href={paper.url || '#'}
                                    target={paper.url ? '_blank' : undefined}
                                    rel={paper.url ? 'noopener noreferrer' : undefined}
                                    onClick={(event) => {
                                        if (!paper.url) {
                                            event.preventDefault();
                                        }
                                    }}
                                    style={{
                                        borderRadius: '12px',
                                        background: '#ffffff',
                                        border: '1px solid #e2e8f0',
                                        padding: '12px',
                                        textDecoration: 'none',
                                        display: 'block',
                                        cursor: paper.url ? 'pointer' : 'not-allowed',
                                        opacity: paper.url ? 1 : 0.7
                                    }}
                                    title={paper.url ? 'Open paper website' : 'Paper URL is unavailable'}
                                >
                                    <div style={{ fontSize: '13px', fontWeight: '600', color: '#0f172a', marginBottom: '4px' }}>{paper.title}</div>
                                    <div style={{ fontSize: '12px', color: '#64748b' }}>
                                        {paper.source} {paper.year ? `· ${paper.year}` : ''}
                                    </div>
                                </a>
                            ))}
                        </div>
                    </section>
                )}
            </div>

            {/* Help Icon */}
            <button style={{ position: 'absolute', bottom: '24px', right: '24px', width: '32px', height: '32px', backgroundColor: '#1f2937', color: 'white', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', border: 'none', boxShadow: '0 4px 6px rgba(0,0,0,0.1)', transition: 'background 0.2s' }}>
                <HelpCircle size={16} />
            </button>
        </aside>
    );
};

export default RightSidebar;
