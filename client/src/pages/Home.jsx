import React, { useState } from 'react'
import Header from '../components/Header/Header'
import Input from '../components/Input/Input'
import Footer from '../components/Footer/Footer'
import './Home.scss'

function Home() {
	const [showFeatures, setShowFeatures] = useState(false);

	const features = [
		{ icon: '📊', title: 'Live Analytics', desc: 'Real-time tracking of link clicks with an interactive timeline dashboard.' },
		{ icon: '🔒', title: 'Password Protection', desc: 'Secure your short links with custom passwords for restricted access.' },
		{ icon: '🖼️', title: 'Smart Previews', desc: 'See website titles and descriptions instantly by hovering over any link.' },
		{ icon: '🎨', title: 'QR Customization', desc: 'Generate and download QR codes with custom colors to match your brand.' },
		{ icon: '🗑️', title: 'URL Management', desc: 'Easily delete unwanted URLs from both the database and your local history.' },
		{ icon: '🏗️', title: 'Distributed Core', desc: 'Enterprise architecture using ZooKeeper and Redis for high availability.' }
	];

	return (
		<div className="home-body">
			<Header onFeaturesClick={() => setShowFeatures(true)} />
			<Input />
			<Footer />

			{showFeatures && (
				<div className="modal-overlay" onClick={() => setShowFeatures(false)}>
					<div className="modal-content features-modal" onClick={e => e.stopPropagation()}>
						<button className="close-modal" onClick={() => setShowFeatures(false)}>×</button>
						<h2 className="modal-title">Advanced Features</h2>
						<div className="features-grid">
							{features.map((f, i) => (
								<div key={i} className="feature-card">
									<div className="feature-icon">{f.icon}</div>
									<div className="feature-info">
										<h4>{f.title}</h4>
										<p>{f.desc}</p>
									</div>
								</div>
							))}
						</div>
						<button className="got-it-btn" onClick={() => setShowFeatures(false)}>Got it!</button>
					</div>
				</div>
			)}
		</div>
	)
}

export default Home
