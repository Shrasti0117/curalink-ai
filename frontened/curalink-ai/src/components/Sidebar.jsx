import React from 'react';
import { BrainCircuit, Database, History, MessageSquarePlus, Microscope, ShieldCheck, Trash2 } from 'lucide-react';

const Sidebar = ({ historyItems = [], onNewConversation, onHistorySelect, onHistoryDelete }) => {
    return (
        <aside style={{ width: '260px', height: '100%', background: 'linear-gradient(180deg, #0f172a 0%, #111827 55%, #0b1220 100%)', color: '#e2e8f0', display: 'flex', flexDirection: 'column', padding: '24px 20px', position: 'relative', overflow: 'hidden' }}>
            <div style={{ marginBottom: '28px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
                    <div style={{ width: '42px', height: '42px', borderRadius: '14px', background: 'linear-gradient(135deg, #2563eb, #22c55e)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 12px 24px rgba(37, 99, 235, 0.28)' }}>
                        <BrainCircuit size={22} style={{ color: '#ffffff' }} />
                    </div>
                    <div>
                        <div style={{ fontSize: '16px', fontWeight: '700', color: '#ffffff' }}>Curalink AI</div>
                        <div style={{ fontSize: '12px', color: '#94a3b8' }}>Medical research intelligence</div>
                    </div>
                </div>

                <div style={{ fontSize: '12px', lineHeight: 1.6, color: '#cbd5e1' }}>
                    Real-time evidence retrieval, ranking, and local LLM reasoning for clinical research workflows.
                </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 14px', borderRadius: '14px', backgroundColor: 'rgba(37, 99, 235, 0.14)', border: '1px solid rgba(59, 130, 246, 0.2)' }}>
                    <Microscope size={16} style={{ color: '#93c5fd' }} />
                    <span style={{ fontSize: '13px', color: '#eff6ff' }}>Live research retrieval</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 14px', borderRadius: '14px', backgroundColor: 'rgba(16, 185, 129, 0.12)', border: '1px solid rgba(34, 197, 94, 0.18)' }}>
                    <Database size={16} style={{ color: '#86efac' }} />
                    <span style={{ fontSize: '13px', color: '#dcfce7' }}>Mongo memory enabled</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 14px', borderRadius: '14px', backgroundColor: 'rgba(148, 163, 184, 0.12)', border: '1px solid rgba(148, 163, 184, 0.18)' }}>
                    <ShieldCheck size={16} style={{ color: '#cbd5e1' }} />
                    <span style={{ fontSize: '13px', color: '#e2e8f0' }}>Structured evidence output</span>
                </div>
            </div>

            <div style={{ marginBottom: '20px' }}>
                <button
                    onClick={onNewConversation}
                    style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '10px 12px', borderRadius: '12px', border: '1px solid rgba(59, 130, 246, 0.4)', background: 'linear-gradient(135deg, rgba(37, 99, 235, 0.35), rgba(59, 130, 246, 0.2))', color: '#eff6ff', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
                >
                    <MessageSquarePlus size={15} />
                    New Conversation
                </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                <History size={14} style={{ color: '#93c5fd' }} />
                <span style={{ fontSize: '12px', color: '#cbd5e1', fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase' }}>History</span>
            </div>

            <div className="sidebar-history-scroll" style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '230px', overflowY: 'auto', paddingRight: '2px', marginBottom: '20px', scrollbarWidth: 'thin', scrollbarColor: 'rgba(148,163,184,0.5) transparent' }}>
                {historyItems.length === 0 && (
                    <div style={{ fontSize: '12px', color: '#94a3b8', border: '1px dashed rgba(148, 163, 184, 0.3)', borderRadius: '10px', padding: '10px 12px' }}>
                        No conversation history yet.
                    </div>
                )}

                {historyItems.map((item) => (
                    <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <button
                            onClick={() => onHistorySelect?.(item.query)}
                            style={{ flex: 1, textAlign: 'left', padding: '10px 12px', borderRadius: '10px', border: '1px solid rgba(148, 163, 184, 0.2)', background: 'rgba(15, 23, 42, 0.4)', color: '#dbeafe', cursor: 'pointer' }}
                            title={item.query}
                        >
                            <div style={{ fontSize: '12px', fontWeight: 500, lineHeight: 1.35 }}>{item.title}</div>
                        </button>

                        <button
                            onClick={() => onHistoryDelete?.(item.id)}
                            aria-label="Delete history item"
                            title="Delete"
                            style={{ width: '30px', height: '30px', borderRadius: '8px', border: '1px solid rgba(148, 163, 184, 0.2)', background: 'rgba(15, 23, 42, 0.55)', color: '#cbd5e1', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0 }}
                        >
                            <Trash2 size={14} />
                        </button>
                    </div>
                ))}
            </div>

            <div style={{ marginTop: 'auto', paddingTop: '16px', borderTop: '1px solid rgba(148, 163, 184, 0.2)', color: '#94a3b8', fontSize: '12px', lineHeight: 1.5 }}>
                Backend endpoint: <span style={{ color: '#e2e8f0' }}>/api/chat</span>
            </div>
        </aside>
    );
};

export default Sidebar;