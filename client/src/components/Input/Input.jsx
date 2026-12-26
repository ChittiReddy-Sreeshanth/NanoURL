import React, { useState, useEffect } from 'react'
import apis from '../../api/api'
import './Input.scss'

function Input() {
    const [input, setInput] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [recentLinks, setRecentLinks] = useState([])
    const [copySuccess, setCopySuccess] = useState('')

    // New states for V2 features
    const [qrColor, setQrColor] = useState('000000') // Default black
    const [hoveredId, setHoveredId] = useState(null)

    // Stats Modal State
    const [statsModalOpen, setStatsModalOpen] = useState(false)
    const [currentStats, setCurrentStats] = useState(null)
    const [statsLoading, setStatsLoading] = useState(false)

    useEffect(() => {
        const saved = localStorage.getItem('nanourl_history')
        if (saved) {
            try {
                setRecentLinks(JSON.parse(saved))
            } catch (e) {}
        }
    }, [])

    const saveToHistory = (urlObj) => {
        const host = window.location.hostname
        const shortUrl = `http://${host}:4000/url/${urlObj.Hash}`
        const newLink = { 
            original: urlObj.OriginalUrl, 
            short: shortUrl, 
            id: Date.now(),
            title: urlObj.Title,
            description: urlObj.Description,
            hasPassword: !!urlObj.Password
        }
        const updated = [newLink, ...recentLinks].slice(0, 5)
        setRecentLinks(updated)
        localStorage.setItem('nanourl_history', JSON.stringify(updated))
    }

    const validateUrl = (value) => {
        try {
            new URL(value)
            return true
        } catch (_) {
            return /^(?:(?:(?:https?|ftp):)?\/\/)(?:\S+(?::\S*)?@)?(?:(?!(?:10|127)(?:\.\d{1,3}){3})(?!(?:169\.254|192\.168)(?:\.\d{1,3}){2})(?!172\.(?:1[6-9]|2\d|3[0-1])(?:\.\d{1,3}){2})(?:[1-9]\d?|1\d\d|2[01]\d|22[0-3])(?:\.(?:1?\d{1,2}|2[0-4]\d|25[0-5])){2}(?:\.(?:[1-9]\d?|1\d\d|2[0-4]\d|25[0-4]))|(?:(?:[a-z\u00a1-\uffff0-9]-*)*[a-z\u00a1-\uffff0-9]+)(?:\.(?:[a-z\u00a1-\uffff0-9]-*)*[a-z\u00a1-\uffff0-9]+)*(?:\.(?:[a-z\u00a1-\uffff]{2,})))(?::\d{2,5})?(?:[/?#]\S*)?$/i.test(value)
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        setCopySuccess('')
        
        if (!input) {
            setError('Please enter a URL')
            return
        }
        
        if (!validateUrl(input)) {
            setError('Please enter a valid URL')
            return
        }

        setLoading(true)
        try {
            const res = await apis.postURL(input, password)
            saveToHistory(res.data)
            setInput('')
            setPassword('')
        } catch (err) {
            console.error(err)
            setError('Failed to shorten URL.')
        } finally {
            setLoading(false)
        }
    }

    const copyToClipboard = (text, id) => {
        if (navigator.clipboard && window.isSecureContext) {
            navigator.clipboard.writeText(text);
        } else {
            // Fallback for HTTP connections (like 10.164.108.1)
            let textArea = document.createElement("textarea");
            textArea.value = text;
            textArea.style.position = "fixed";
            textArea.style.left = "-999999px";
            textArea.style.top = "-999999px";
            document.body.appendChild(textArea);
            textArea.focus();
            textArea.select();
            try {
                document.execCommand('copy');
            } catch (err) {
                console.error('Fallback: Oops, unable to copy', err);
            }
            document.body.removeChild(textArea);
        }
        
        if (id) {
            setCopySuccess(id);
            setTimeout(() => setCopySuccess(''), 2000);
        }
    }

    const shareLink = async (url) => {
        if (navigator.share && window.isSecureContext) {
            try {
                await navigator.share({
                    title: 'NanoURL Short Link',
                    url: url
                })
            } catch (err) {
                console.error("Error sharing:", err)
            }
        } else {
            copyToClipboard(url, null);
            alert('Link copied to clipboard! (Share menu requires HTTPS)');
        }
    }

    const downloadQR = (url, id) => {
        const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&color=${qrColor}&data=${encodeURIComponent(url)}`
        fetch(qrUrl)
            .then(response => response.blob())
            .then(blob => {
                const blobUrl = window.URL.createObjectURL(blob)
                const a = document.createElement('a')
                a.href = blobUrl
                a.download = `nanourl-qr-${id}.png`
                document.body.appendChild(a)
                a.click()
                document.body.removeChild(a)
                window.URL.revokeObjectURL(blobUrl)
            })
            .catch(() => alert('Failed to download QR code'))
    }

    const openAnalytics = async (shortUrl) => {
        setStatsModalOpen(true)
        setStatsLoading(true)
        setCurrentStats(null)

        const parts = shortUrl.split('/url/')
        if (parts.length > 1) {
            const identifier = parts[1]
            try {
                const res = await apis.getStats(identifier)
                setCurrentStats(res.data)
            } catch (err) {
                console.error("Failed to load stats", err)
            }
        }
        setStatsLoading(false)
    }

    const handleDelete = async (shortUrl, id) => {
        const parts = shortUrl.split('/url/')
        const identifier = parts.length > 1 ? parts[1] : null
        
        try {
            if (identifier && identifier !== 'undefined') {
                await apis.deleteURL(identifier)
            }
        } catch (err) {
            console.error("Failed to delete from server", err)
        } finally {
            // Always remove from local state so user can clear their history
            const updatedLinks = recentLinks.filter(link => link.id !== id)
            setRecentLinks(updatedLinks)
            localStorage.setItem('nanourl_history', JSON.stringify(updatedLinks))
        }
    }

    return (
        <main className="hero-section">
            <div className="hero-content">
                <div className="badge">✨ NanoURL 2.0 is here</div>
                <h1 className="title">
                    Shorten Your Links.<br/>
                    <span className="gradient-text">Expand Your Reach.</span>
                </h1>
                
                <div className="glass-card main-card">
                    <form className="input-group" onSubmit={handleSubmit}>
                        <div className="fields-stack">
                            <div className="input-wrapper">
                                <svg className="link-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                                </svg>
                                <input
                                    type="text"
                                    placeholder="Paste your long link here..."
                                    value={input}
                                    onChange={(e) => {
                                        setInput(e.target.value)
                                        if(error) setError('')
                                    }}
                                    disabled={loading}
                                />
                            </div>
                            <div className="input-wrapper password-input">
                                <svg className="link-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                                    <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                                </svg>
                                <input
                                    type="password"
                                    placeholder="Add optional password protection..."
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    disabled={loading}
                                />
                            </div>
                        </div>
                        <button type="submit" className="submit-btn" disabled={loading}>
                            {loading ? <span className="loader"></span> : 'Shorten Now'}
                        </button>
                    </form>
                    {error && <div className="error-message">{error}</div>}
                </div>

                {recentLinks.length > 0 && (
                    <div className="history-section">
                        <h3>Your Recent Links</h3>
                        <div className="history-list">
                            {recentLinks.map((item) => (
                                <div 
                                    key={item.id} 
                                    className="history-item"
                                    onMouseEnter={() => setHoveredId(item.id)}
                                    onMouseLeave={() => setHoveredId(null)}
                                >
                                    <div className="link-details">
                                        <div className="original-url">{item.original}</div>
                                        <div className="short-url">
                                            <a href={item.short} target="_blank" rel="noreferrer">{item.short}</a>
                                            {item.hasPassword && <span className="lock-badge" title="Password Protected">🔒</span>}
                                        </div>
                                    </div>
                                    
                                    {/* Smart Preview Tooltip */}
                                    {hoveredId === item.id && (
                                        <div className="smart-preview">
                                            <div className="preview-header">Website Preview</div>
                                            <h5>{item.title || 'Untitled'}</h5>
                                            <p>{item.description || 'No description available.'}</p>
                                        </div>
                                    )}

                                    <div className="actions">
                                        <button className="analytics-btn" onClick={() => openAnalytics(item.short)}>
                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                            </svg>
                                            Stats
                                        </button>
                                        
                                        <button className="icon-btn" title="Share" onClick={() => shareLink(item.short)}>
                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                <circle cx="18" cy="5" r="3"></circle>
                                                <circle cx="6" cy="12" r="3"></circle>
                                                <circle cx="18" cy="19" r="3"></circle>
                                                <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line>
                                                <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line>
                                            </svg>
                                        </button>

                                        <div className="qr-container">
                                            <button className="icon-btn" title="QR Code">
                                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                    <rect x="3" y="3" width="7" height="7"></rect>
                                                    <rect x="14" y="3" width="7" height="7"></rect>
                                                    <rect x="14" y="14" width="7" height="7"></rect>
                                                    <rect x="3" y="14" width="7" height="7"></rect>
                                                </svg>
                                            </button>
                                            <div className="qr-popover">
                                                <div className="qr-color-choice">
                                                    <button 
                                                        className={qrColor === '000000' ? 'active' : ''} 
                                                        onClick={() => setQrColor('000000')}
                                                    >B&W</button>
                                                    <button 
                                                        className={qrColor === '6366f1' ? 'active' : ''} 
                                                        onClick={() => setQrColor('6366f1')}
                                                    >Color</button>
                                                </div>
                                                <img src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&color=${qrColor}&data=${encodeURIComponent(item.short)}`} alt="QR" />
                                                <button className="download-qr-btn" onClick={() => downloadQR(item.short, item.id)}>
                                                    Download PNG
                                                </button>
                                            </div>
                                        </div>

                                        <button className="icon-btn delete-btn" title="Delete" onClick={() => handleDelete(item.short, item.id)}>
                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                <polyline points="3 6 5 6 21 6"></polyline>
                                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                            </svg>
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Analytics Modal */}
            {statsModalOpen && (
                <div className="modal-overlay" onClick={() => setStatsModalOpen(false)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <button className="close-modal" onClick={() => setStatsModalOpen(false)}>×</button>
                        <h2>Live Link Analytics</h2>
                        
                        {statsLoading ? (
                            <div className="modal-loading"><span className="loader"></span></div>
                        ) : currentStats ? (
                            <div className="stats-dashboard">
                                <div className="stat-card total-clicks">
                                    <span className="stat-label">Total Clicks</span>
                                    <span className="stat-number">{currentStats.Visits || 0}</span>
                                </div>
                                
                                <div className="clicks-timeline">
                                    <h4>Recent Clicks Timeline</h4>
                                    {currentStats.Clicks && currentStats.Clicks.length > 0 ? (
                                        <div className="timeline-bars">
                                            {currentStats.Clicks.slice(-10).map((clickTime, idx) => (
                                                <div key={idx} className="timeline-item">
                                                    <div className="time-dot"></div>
                                                    <div className="time-text">{new Date(clickTime).toLocaleString()}</div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="no-clicks">No clicks recorded yet. Share your link to get started!</p>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className="error-message">Could not load analytics. Ensure the backend is running.</div>
                        )}
                    </div>
                </div>
            )}
        </main>
    )
}

export default Input
