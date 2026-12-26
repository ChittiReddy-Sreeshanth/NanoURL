import React, { useState } from 'react'
import { useParams } from 'react-router-dom'
import apis from '../api/api'
import './Unlock.scss'

function Unlock() {
    const { identifier } = useParams()
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    const handleUnlock = async (e) => {
        e.preventDefault()
        setError('')
        setLoading(true)
        try {
            const res = await apis.verifyPassword(identifier, password)
            if (res.data.success) {
                window.location.href = res.data.originalUrl
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Verification failed')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="unlock-container">
            <div className="glass-card unlock-card">
                <div className="lock-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                        <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                    </svg>
                </div>
                <h2>Restricted Link</h2>
                <p>This link is password protected. Please enter the password to proceed.</p>
                <form onSubmit={handleUnlock}>
                    <input 
                        type="password" 
                        placeholder="Enter password..." 
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        autoFocus
                    />
                    <button type="submit" disabled={loading}>
                        {loading ? 'Unlocking...' : 'Unlock & Proceed'}
                    </button>
                </form>
                {error && <div className="error-message">{error}</div>}
            </div>
        </div>
    )
}

export default Unlock
