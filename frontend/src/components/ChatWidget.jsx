import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send } from 'lucide-react';
import { sendChatMessage } from '../api';

export const ChatWidget = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([{ text: "Hi! I'm your HR AI Assistant. Ask me anything about the employee dataset.", isBot: true }]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const chatEndRef = useRef(null);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, loading]);

    const handleSend = async () => {
        if (!input.trim()) return;
        
        const userMsg = input.trim();
        
        // Format last 5 messages for history, excluding the initial greeting
        const historyToSend = messages
            .filter((msg, idx) => !(idx === 0 && msg.isBot))
            .slice(-5)
            .map(msg => ({ role: msg.isBot ? 'assistant' : 'user', content: msg.text }));

        setMessages(prev => [...prev, { text: userMsg, isBot: false }]);
        setInput('');
        setLoading(true);

        try {
            const res = await sendChatMessage(userMsg, historyToSend);
            setMessages(prev => [...prev, { text: res.answer || "I couldn't process that.", isBot: true }]);
        } catch (e) {
            setMessages(prev => [...prev, { text: "Error connecting to AI backend.", isBot: true }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ position: 'fixed', bottom: '1.5rem', right: '1.5rem', zIndex: 200 }}>
            {!isOpen ? (
                <button 
                    onClick={() => setIsOpen(true)}
                    className="pulse-green"
                    style={{ 
                        borderRadius: '50%', width: '56px', height: '56px', padding: 0, 
                        display: 'flex', alignItems: 'center', justifyContent: 'center', 
                        background: '#12a04e', color: 'white', border: 'none', cursor: 'pointer',
                        boxShadow: '0 4px 20px rgba(18, 160, 78, 0.4)'
                    }}
                >
                    <MessageSquare size={24} />
                </button>
            ) : (
                <div style={{ 
                    width: '380px', height: '520px', display: 'flex', flexDirection: 'column', 
                    borderRadius: '16px', overflow: 'hidden', border: '1px solid var(--border)',
                    boxShadow: '0 20px 60px rgba(0,0,0,0.5)', background: 'var(--bg-secondary)'
                }}>
                    {/* Header */}
                    <div style={{ 
                        background: '#12a04e', padding: '1rem 1.25rem', 
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center' 
                    }}>
                        <h3 style={{ margin: 0, color: 'white', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.95rem', fontWeight: 600 }}>
                            <MessageSquare size={18} /> AI HR Assistant
                        </h3>
                        <button onClick={() => setIsOpen(false)} style={{ background: 'transparent', color: 'white', border: 'none', cursor: 'pointer' }}>
                            <X size={18} />
                        </button>
                    </div>

                    {/* Chat Area */}
                    <div style={{ 
                        flex: 1, overflowY: 'auto', padding: '1rem', 
                        display: 'flex', flexDirection: 'column', gap: '0.75rem', 
                        background: 'var(--bg-primary)' 
                    }}>
                        {messages.map((msg, i) => (
                            <div key={i} style={{ alignSelf: msg.isBot ? 'flex-start' : 'flex-end', maxWidth: '85%' }}>
                                <div style={{ 
                                    background: msg.isBot ? 'var(--bg-card)' : '#12a04e',
                                    color: 'var(--text-primary)',
                                    padding: '0.65rem 0.9rem',
                                    borderRadius: '12px',
                                    borderBottomLeftRadius: msg.isBot ? '4px' : '12px',
                                    borderBottomRightRadius: msg.isBot ? '12px' : '4px',
                                    fontSize: '0.85rem',
                                    lineHeight: '1.4',
                                    border: msg.isBot ? '1px solid var(--border)' : 'none'
                                }}>
                                    {msg.text}
                                </div>
                            </div>
                        ))}
                        {loading && (
                            <div style={{ alignSelf: 'flex-start', color: 'var(--text-muted)', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <div className="loading-spinner" style={{ width: '14px', height: '14px', borderWidth: '2px' }} />
                                Analyzing data...
                            </div>
                        )}
                        <div ref={chatEndRef} />
                    </div>

                    {/* Input Area */}
                    <div style={{ 
                        padding: '0.75rem', borderTop: '1px solid var(--border)', 
                        display: 'flex', gap: '0.5rem', background: 'var(--bg-secondary)' 
                    }}>
                        <input 
                            type="text" 
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                            placeholder="Ask a question..."
                            style={{ 
                                flex: 1, background: 'var(--bg-input)', border: '1px solid var(--border)', 
                                padding: '0.6rem 0.85rem', borderRadius: '8px', color: 'var(--text-primary)',
                                fontFamily: 'var(--font-family)', fontSize: '0.85rem'
                            }}
                        />
                        <button 
                            onClick={handleSend} 
                            style={{ 
                                padding: '0.6rem', borderRadius: '8px', display: 'flex', alignItems: 'center', 
                                justifyContent: 'center', background: '#12a04e', color: 'white', 
                                border: 'none', cursor: 'pointer' 
                            }}
                        >
                            <Send size={16} />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};
