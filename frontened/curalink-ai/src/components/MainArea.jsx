import React, { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Activity, Clock, Database, Send, Sparkles, TrendingUp, User } from 'lucide-react';
import { sendChatMessage } from '../services/chatApi';

const placeholders = [
    'Search disease...',
    'Try: Lung cancer treatment...',
    'Find clinical trials...',
    'Ask about symptoms...'
];

const suggestionCards = [
    'Latest immunotherapy treatments for melanoma',
    'Clinical trials for Type 2 diabetes',
    "Novel approaches in Alzheimer's research",
    'CAR-T cell therapy success rates'
];

const createErrorResponse = (query) => ({
    title: 'Evidence unavailable',
    details: `The backend request failed while processing "${query}".`,
    overview: `I could not retrieve a grounded evidence summary for "${query}".`,
    keyFindings: ['The backend request failed or returned no structured evidence.'],
    promisingTreatments: [],
    risks: [],
    trends: [],
    research: [],
    trials: [],
    followUps: ['What are the side effects?', 'Success rate?', 'Cost of treatment?'],
    confidenceScore: 0,
    evidence: { studies: 0, trials: 0 }
});

const formatEvidenceCards = (response) => {
    if (!response) {
        return null;
    }

    return {
        title: 'Clinical evidence overview',
        details: `Synthesized from ${response.evidence?.studies ?? 0} studies and ${response.evidence?.trials ?? 0} trials.`,
        overview: response.overview,
        keyFindings: response.keyFindings || [],
        promisingTreatments: response.promisingTreatments || [],
        risks: response.risks || [],
        trends: response.trends || [],
        research: response.research || [],
        trials: response.trials || [],
        followUps: response.followUps || [],
        confidenceScore: response.confidenceScore ?? 0,
        evidence: response.evidence || { studies: 0, trials: 0 }
    };
};

const MainArea = forwardRef(({ onResponse, onContextChange, onUserMessage }, ref) => {
    const [input, setInput] = useState('');
    const [placeholderIndex, setPlaceholderIndex] = useState(0);
    const [messages, setMessages] = useState([]);
    const [isThinking, setIsThinking] = useState(false);
    const chatBottomRef = useRef(null);
    const currentContextRef = useRef({ disease: '', intent: 'general_research' });
    const userId = useMemo(() => {
        if (typeof crypto !== 'undefined' && crypto.randomUUID) {
            return crypto.randomUUID();
        }

        return `user-${Date.now()}`;
    }, []);

    const handleSendMessage = async (messageText) => {
        const trimmed = messageText.trim();
        if (!trimmed || isThinking) {
            return;
        }

        const userMessage = {
            id: Date.now(),
            role: 'user',
            text: trimmed,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };

        setMessages((prev) => [...prev, userMessage]);
        onUserMessage?.(trimmed);
        setInput('');
        setIsThinking(true);

        try {
            const requestContext = {
                userId,
                detectedDisease: currentContextRef.current.disease || '',
                intent: currentContextRef.current.intent || 'general_research'
            };

            const response = await sendChatMessage({
                message: trimmed,
                context: requestContext
            });

            currentContextRef.current = {
                disease: response?.detectedDisease || requestContext.detectedDisease || '',
                intent: response?.intent || requestContext.intent || 'general_research'
            };

            const normalized = formatEvidenceCards(response);
            setMessages((prev) => [
                ...prev,
                {
                    id: Date.now() + 1,
                    role: 'assistant',
                    ...normalized,
                    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                }
            ]);

            onResponse?.(response);
            onContextChange?.({
                disease: currentContextRef.current.disease,
                intent: currentContextRef.current.intent
            });
        } catch {
            const fallback = createErrorResponse(trimmed);
            setMessages((prev) => [
                ...prev,
                {
                    id: Date.now() + 1,
                    role: 'assistant',
                    ...fallback,
                    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                }
            ]);

            onResponse?.(fallback);
        } finally {
            setIsThinking(false);
        }
    };

    useImperativeHandle(ref, () => ({
        setInputAndSend: (text) => {
            setInput(text);
            setTimeout(() => {
                handleSendMessage(text);
            }, 100);
        },
        startNewConversation: () => {
            setMessages([]);
            setInput('');
            setIsThinking(false);
            currentContextRef.current = { disease: '', intent: 'general_research' };
            onResponse?.(null);
            onContextChange?.({ disease: '', intent: '' });
        }
    }));

    useEffect(() => {
        if (input) {
            return;
        }

        const timer = setInterval(() => {
            setPlaceholderIndex((prev) => (prev + 1) % placeholders.length);
        }, 2000);

        return () => clearInterval(timer);
    }, [input]);

    useEffect(() => {
        chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isThinking]);

    const canSend = input.trim().length > 0 && !isThinking;

    const handleSend = async () => {
        await handleSendMessage(input);
    };

    const handleInputKeyDown = (event) => {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            handleSend();
        }
    };

    const isConversationStarted = useMemo(() => messages.length > 0 || isThinking, [messages.length, isThinking]);
    const MotionInput = motion.input;

    return (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%', backgroundColor: '#f8fafc' }}>
            <div style={{ height: '56px', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', paddingLeft: '45%', paddingRight: '24px', gap: '24px', backgroundColor: '#ffffff' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}>
                    <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#cbd5e1' }}></div>
                    <span style={{ color: '#475569', fontWeight: '500' }}>System Ready</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '24px', marginLeft: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: '#64748b' }}>
                        <Database size={16} style={{ color: '#3b82f6' }} />
                        <span>3 <span style={{ color: '#94a3b8' }}>Connected</span></span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: '#64748b' }}>
                        <TrendingUp size={16} style={{ color: '#10b981' }} />
                        <span>0 <span style={{ color: '#94a3b8' }}>Today</span></span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: '#64748b' }}>
                        <Clock size={16} style={{ color: '#a855f7' }} />
                        <span>~2s <span style={{ color: '#94a3b8' }}>Average</span></span>
                    </div>
                </div>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', padding: '28px' }}>
                {!isConversationStarted && (
                    <div style={{ maxWidth: '860px', width: '100%', margin: 'auto', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        <div style={{ width: '80px', height: '80px', backgroundColor: '#2563eb', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', marginBottom: '24px', boxShadow: '0 10px 25px rgba(37, 99, 235, 0.2)', animation: 'logoPulse 2.2s ease-in-out infinite', willChange: 'transform, box-shadow', overflow: 'hidden' }}>
                            <svg width="44" height="44" viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                                <path d="M3 23H12L16 15L21 30L25 19L28 23H41" stroke="rgba(255,255,255,0.35)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                                <path d="M3 23H12L16 15L21 30L25 19L28 23H41" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="ecg-trace" />
                            </svg>
                        </div>
                        <h2 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1e293b', margin: '0 0 12px 0' }}>Welcome to Curalink AI</h2>
                        <p style={{ color: '#64748b', fontSize: '16px', margin: '0 0 40px 0' }}>Your medical research intelligence companion</p>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', width: '100%' }}>
                            {suggestionCards.map((suggestion) => (
                                <button
                                    key={suggestion}
                                    onClick={() => setInput(suggestion)}
                                    style={{ backgroundColor: '#ffffff', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0', textAlign: 'left', color: '#475569', fontSize: '14px', minHeight: '88px', cursor: 'pointer', transition: 'all 0.2s', fontWeight: '400' }}
                                >
                                    {suggestion}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {isConversationStarted && (
                    <div style={{ maxWidth: '920px', width: '100%', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '18px' }}>
                        {messages.map((message) => (
                            <div key={message.id}>
                                {message.role === 'user' && (
                                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                                            <div style={{ background: '#2563eb', color: '#fff', padding: '14px 18px', borderRadius: '14px', fontSize: '15px', lineHeight: 1.35, maxWidth: '560px' }}>
                                                {message.text}
                                            </div>
                                            <span style={{ color: '#94a3b8', marginTop: '6px', fontSize: '12px' }}>{message.time}</span>
                                        </div>
                                        <div style={{ width: '48px', height: '48px', borderRadius: '14px', backgroundColor: '#e5e7eb', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <User size={20} style={{ color: '#4b5563' }} />
                                        </div>
                                    </div>
                                )}

                                {message.role === 'assistant' && (
                                    <div style={{ display: 'flex', gap: '14px', marginTop: '6px' }}>
                                        <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'linear-gradient(135deg, #2563eb, #6366f1)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 20px rgba(59, 130, 246, 0.25)' }}>
                                            <Sparkles size={20} style={{ color: '#fff' }} />
                                        </div>
                                        <div style={{ flex: 1 }}>
                                            <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '16px 20px', color: '#1f2937', fontSize: '15px', lineHeight: 1.55, boxShadow: '0 2px 8px rgba(0,0,0,0.04)', maxWidth: '720px' }}>
                                                <div style={{ fontSize: '16px', fontWeight: '600', color: '#0f172a', marginBottom: '10px' }}>Evidence Summary</div>
                                                <p style={{ margin: 0, color: '#334155' }}>{message.overview}</p>

                                                {message.keyFindings?.length > 0 && (
                                                    <div style={{ marginTop: '14px' }}>
                                                        <div style={{ fontSize: '13px', fontWeight: '600', color: '#0f172a', marginBottom: '8px' }}>Key findings</div>
                                                        <ul style={{ paddingLeft: '18px', margin: 0, color: '#334155' }}>
                                                            {message.keyFindings.slice(0, 4).map((finding) => (
                                                                <li key={finding} style={{ marginBottom: '6px' }}>{finding}</li>
                                                            ))}
                                                        </ul>
                                                    </div>
                                                )}

                                                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginTop: '14px' }}>
                                                    <div style={{ padding: '10px 12px', borderRadius: '12px', background: '#eff6ff', border: '1px solid #bfdbfe' }}>
                                                        <div style={{ fontSize: '11px', color: '#2563eb', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Confidence</div>
                                                        <div style={{ fontSize: '18px', fontWeight: '700', color: '#0f172a' }}>{message.confidenceScore ?? 0}</div>
                                                    </div>
                                                    <div style={{ padding: '10px 12px', borderRadius: '12px', background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                                                        <div style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Studies</div>
                                                        <div style={{ fontSize: '18px', fontWeight: '700', color: '#0f172a' }}>{message.evidence?.studies ?? 0}</div>
                                                    </div>
                                                    <div style={{ padding: '10px 12px', borderRadius: '12px', background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                                                        <div style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Trials</div>
                                                        <div style={{ fontSize: '18px', fontWeight: '700', color: '#0f172a' }}>{message.evidence?.trials ?? 0}</div>
                                                    </div>
                                                </div>
                                            </div>
                                            <span style={{ color: '#94a3b8', marginTop: '8px', fontSize: '12px', display: 'block' }}>{message.time}</span>

                                            <div style={{ marginTop: '14px', background: 'linear-gradient(180deg, #eff6ff, #eaf2ff)', border: '1px solid #bfdbfe', borderRadius: '14px', padding: '22px 24px' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                                                    <Activity size={24} style={{ color: '#2563eb' }} />
                                                    <h3 style={{ margin: 0, fontSize: '26px', color: '#0f172a' }}>{message.title}</h3>
                                                </div>
                                                <p style={{ margin: 0, color: '#334155', fontSize: '15px', lineHeight: 1.55 }}>{message.details}</p>
                                            </div>

                                            {message.promisingTreatments?.length > 0 && (
                                                <div style={{ marginTop: '14px', background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '18px 20px' }}>
                                                    <div style={{ fontSize: '13px', fontWeight: '600', color: '#0f172a', marginBottom: '8px' }}>Promising treatments</div>
                                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                                        {message.promisingTreatments.slice(0, 4).map((item) => (
                                                            <span key={item} style={{ padding: '7px 10px', borderRadius: '999px', background: '#ecfeff', color: '#0f766e', border: '1px solid #99f6e4', fontSize: '13px' }}>{item}</span>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}

                        {isThinking && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#64748b', fontSize: '14px' }}>
                                <div style={{ width: '10px', height: '10px', borderRadius: '999px', backgroundColor: '#3b82f6', animation: 'logoPulse 1.1s ease-in-out infinite' }}></div>
                                Curalink AI is thinking...
                            </div>
                        )}

                        <div ref={chatBottomRef} />
                    </div>
                )}
            </div>

            <div style={{ padding: '24px', backgroundColor: '#ffffff', borderTop: '1px solid #e2e8f0' }}>
                <div style={{ maxWidth: '1024px', marginLeft: 'auto', marginRight: 'auto', position: 'relative', display: 'flex', gap: '12px' }}>
                    <div style={{ flex: 1, position: 'relative' }}>
                        <AnimatePresence mode="wait">
                            <MotionInput
                                key={placeholderIndex}
                                type="text"
                                placeholder={placeholders[placeholderIndex]}
                                value={input}
                                onChange={(event) => setInput(event.target.value)}
                                onKeyDown={handleInputKeyDown}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                transition={{ duration: 0.4 }}
                                style={{ width: '100%', height: '60px', backgroundColor: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '12px', padding: '12px 16px', fontSize: '14px', fontFamily: 'inherit', outline: 'none', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}
                            />
                        </AnimatePresence>
                        <div style={{ position: 'absolute', bottom: '-17px', left: '0', fontSize: '11px', color: '#94a3b8' }}>
                            Press <kbd style={{ padding: '2px 4px', backgroundColor: '#f1f5f9', border: '1px solid #e2e8f0', borderRadius: '4px', fontFamily: 'monospace', color: '#64748b', fontSize: '11px' }}>Enter</kbd> to send, <kbd style={{ padding: '2px 4px', backgroundColor: '#f1f5f9', border: '1px solid #e2e8f0', borderRadius: '4px', fontFamily: 'monospace', color: '#64748b', fontSize: '11px' }}>Shift+Enter</kbd> for new line
                        </div>
                    </div>

                    <button
                        onClick={handleSend}
                        disabled={!canSend}
                        style={{
                            backgroundColor: canSend ? '#60a5fa' : '#bfdbfe',
                            color: 'white',
                            height: '60px',
                            width: '60px',
                            borderRadius: '12px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: canSend ? 'pointer' : 'not-allowed',
                            border: 'none',
                            boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
                            transition: 'background 0.2s'
                        }}
                    >
                        <Send size={20} style={{ marginLeft: '4px' }} />
                    </button>
                </div>
            </div>
        </div>
    );
});

MainArea.displayName = 'MainArea';

export default MainArea;
