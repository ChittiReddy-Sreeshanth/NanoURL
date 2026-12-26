import React from 'react'
import './Header.scss'

function Header({ onFeaturesClick }) {
	return (
		<header className="modern-header">
			<div className="header-container">
				<div className="logo">
					<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
						<path strokeLinecap="round" strokeLinejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
					</svg>
					<span>NanoURL</span>
				</div>
				<nav className="nav-links">
					<button className="nav-link-btn" onClick={onFeaturesClick}>Features</button>
					<a href="#api">API</a>
					<button className="login-btn">Sign In</button>
				</nav>
			</div>
		</header>
	)
}

export default Header
