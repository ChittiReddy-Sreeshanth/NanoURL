# NanoURL: Distributed & Highly Available URL Shortener 🔗

<p align="center">
  <a href="https://nodejs.org/"><img src="https://img.shields.io/badge/Node.js-Backend-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js"></a>
  <a href="https://react.dev/"><img src="https://img.shields.io/badge/React-Frontend-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React"></a>
  <a href="https://www.mongodb.com/"><img src="https://img.shields.io/badge/MongoDB-Database-47A248?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB"></a>
  <a href="https://redis.io/"><img src="https://img.shields.io/badge/Redis-Caching-DC382D?style=for-the-badge&logo=redis&logoColor=white" alt="Redis"></a>
  <a href="https://zookeeper.apache.org/"><img src="https://img.shields.io/badge/ZooKeeper-Coordination-FFD600?style=for-the-badge&logo=apache&logoColor=black" alt="ZooKeeper"></a>
  <a href="https://www.nginx.com/"><img src="https://img.shields.io/badge/Nginx-Load%20Balancer-009639?style=for-the-badge&logo=nginx&logoColor=white" alt="Nginx"></a>
  <a href="https://www.docker.com/"><img src="https://img.shields.io/badge/Docker-Container-2496ED?style=for-the-badge&logo=docker&logoColor=white" alt="Docker"></a>
</p>

<p align="center">
  <b>A distributed, fault-tolerant, and high-performance URL shortening ecosystem.</b>
  <br>
  <i>Engineered for massive scale with eventual consistency and real-time observability.</i>
</p>

<p align="center">
  <img src="./Assets/Screenshot/HomePage.jpeg" alt="NanoURL Home Page" width="100%">
  <br>
  <i>Figure 1: NanoURL Modern Glassmorphic Interface</i>
</p>

---

## 📌 | Table of Contents
- [📖 Introduction](#-introduction)
- [✨ Key Features](#-key-features)
- [🛠️ Tech Stack](#-tech-stack)
- [🏗️ System Architecture](#-system-architecture)
- [🧠 How It Works](#-how-it-works)
- [🆔 Distributed ID Generation](#-distributed-id-generation)
- [📂 Folder Structure](#-folder-structure)
- [🚀 Installation & Setup](#-installation--setup)
- [🌐 API Documentation](#-api-documentation)
- [📸 Screenshots](#-screenshots)
- [🤝 Contributing](#-contributing)
- [📝 License](#-license)

---

## 📖 Introduction

**NanoURL** is more than just a URL shortener; it's a demonstration of distributed system design. Built using the **MERN stack**, it addresses the core challenges of scalability, concurrency, and high availability. By leveraging **Apache ZooKeeper** for distributed coordination and **Redis** for sub-millisecond redirections, NanoURL can handle millions of requests with ease.

---

## ✨ Key Features

- 💎 **Glassmorphic Design:** A premium, dark-mode UI built with React and SASS.
- 📊 **Real-time Analytics:** Click tracking with interactive timelines using modern charting libraries.
- 🔒 **Enterprise Security:** Password-protected links and secure hashing.
- 🖼️ **Dynamic Previews:** Intelligent metadata scraping for instant website previews.
- 📱 **Custom QR Codes:** Themed QR codes that automatically adapt to your local network IP for mobile testing.
- 📤 **One-Click Sharing:** Native integration with system sharing APIs.
- 🧠 **Optimized Performance:** Bloom filters for fast existence checks and Redis for caching.
- 🐳 **Cloud Ready:** Fully containerized with Docker and ready for Kubernetes orchestration.

---

## 🛠️ Tech Stack

| Layer | Technology | Role & Description |
| :--- | :--- | :--- |
| **Frontend** | ![React](https://img.shields.io/badge/React-61DAFB?style=flat-square&logo=react&logoColor=black) ![SASS](https://img.shields.io/badge/SASS-CC6699?style=flat-square&logo=sass&logoColor=white) | Responsive UI with Glassmorphic aesthetics. |
| **Backend** | ![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white) ![Express](https://img.shields.io/badge/Express-000000?style=flat-square&logo=express&logoColor=white) | Highly concurrent API and event-driven logic. |
| **Caching** | ![Redis](https://img.shields.io/badge/Redis-DC382D?style=flat-square&logo=redis&logoColor=white) | Sub-millisecond URL lookup and redirection. |
| **Database** | ![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=flat-square&logo=mongodb&logoColor=white) | Scalable document storage for URL mappings. |
| **Coordination** | ![ZooKeeper](https://img.shields.io/badge/ZooKeeper-FFD600?style=flat-square&logo=apache&logoColor=black) | Distributed range locking and node coordination. |
| **Proxy** | ![Nginx](https://img.shields.io/badge/Nginx-009639?style=flat-square&logo=nginx&logoColor=white) | Load balancing and secure reverse proxying. |
| **DevOps** | ![Docker](https://img.shields.io/badge/Docker-2496ED?style=flat-square&logo=docker&logoColor=white) | Multi-container orchestration and deployment. |

---

## 🏗️ System Architecture

### 📐 High-Level Blueprint
<p align="center">
  <img src="./Assets/architecturediagram.png" alt="Architecture Diagram" width="90%">
  <br>
  <i>Figure 2: Distributed Infrastructure Overview</i>
</p>

### 🔄 Data Flow
<p align="center">
  <img src="./Assets/FlowDiagram.jpeg" alt="Flow Diagram" width="85%">
  <br>
  <i>Figure 3: Sequential request handling logic</i>
</p>

---

## 🧠 How It Works

### 1. The Hashing Logic
NanoURL uses a **Base62 encoding** algorithm. Unlike standard hashing (MD5/SHA) which can cause collisions, we use a counter-based approach:
- A unique integer ID is converted to a Base62 string (0-9, a-z, A-Z).
- Example: ID `12345` becomes `3d7`.

### 2. The Caching Strategy (Cache-Aside)
- When a user clicks a short link, the system first checks **Redis**.
- **Cache Hit:** Immediate redirect.
- **Cache Miss:** Query **MongoDB**, update **Redis**, then redirect.
- This ensures that popular links stay in memory for maximum speed.

---

## 🆔 Distributed ID Generation

To solve the "Distributed ID" problem without a single point of failure:
1. **ZooKeeper** maintains a global counter.
2. Each **Node.js** instance requests a "Token Range" (e.g., 10,001 to 20,000).
3. The instance generates IDs locally within that range.
4. This removes the need to hit the database for every new URL creation, drastically increasing throughput.

---

## 📂 Folder Structure

```text
NanoURL-master/
├── client/                # React Frontend
│   ├── src/               # UI Components & Logic
│   └── public/            # Static Assets
├── server/                # Node.js Backend
│   ├── src/
│   │   ├── controllers/   # Business Logic
│   │   ├── helpers/       # Redis, ZK, Mongo Connectors
│   │   └── models/        # Mongoose Schemas
│   └── server.js          # Entry Point
├── nginx/                 # Nginx Configuration
├── Assets/                # Documentation & Screenshots
└── docker-compose.yml     # Orchestration Script
```

---

## 🚀 Installation & Setup

### ⚙️ Prerequisites
- Docker & Docker Compose
- Node.js v16+ (for local testing)

### 🛠️ Quick Start
1. **Clone & Navigate:**
   ```bash
   git clone https://github.com/Sanjanadharanikota/NanoURL-master.git
   cd NanoURL-master
   ```

2. **Environment Setup:**
   Create a `.env` file:
   ```env
   REACT_APP_MONGODB_URI="mongodb://host.docker.internal:27017/shorturl"
   REACT_APP_REDIS_PORT=6379
   REACT_APP_REDIS_HOST=redis-server
   ```

3. **Deploy with Docker:**
   ```bash
   docker-compose up --build
   ```

---

## 🌐 API Documentation

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/url` | Shorten a URL. Body: `{"OriginalUrl": "..."}` |
| `GET` | `/url/:id` | Redirect to the destination. |
| `GET` | `/stats/:id` | Fetch click analytics and timeline. |

---

---

## 📸 Screenshots

### 🏠 Home Page
<img src="./Assets/Screenshot/HomePage.jpeg" alt="Home Page" width="100%">
<p align="center"><i>Main landing page featuring the URL shortening input and neon aesthetic.</i></p>

### 🔒 Password Protection
<img src="./Assets/Screenshot/Password.jpeg" alt="Password Protection" width="100%">
<p align="center"><i>Securely creating a link with an optional password for restricted access.</i></p>

### 🔗 Recent Links Dashboard
<img src="./Assets/Screenshot/RecentLinnksDashBoard.jpeg" alt="Recent Links" width="100%">
<p align="center"><i>Management dashboard showing recently created links and quick actions.</i></p>

### 📊 Performance Analytics
<img src="./Assets/Screenshot/LiveAnalytics.jpeg" alt="Analytics" width="100%">
<p align="center"><i>Real-time tracking of clicks with an interactive timeline chart.</i></p>

### 🖼️ Smart Preview Feature
<img src="./Assets/Screenshot/WebsitePreviewFeature.jpeg" alt="Website Preview" width="100%">
<p align="center"><i>On-hover metadata preview showing website title and description.</i></p>

### 📱 QR Code Generation
<img src="./Assets/Screenshot/BlackandWhiteQR.jpeg" alt="QR Code" width="100%">
<p align="center"><i>Themed QR codes for instant mobile sharing and local network testing.</i></p>

### 🐳 Docker Infrastructure
<img src="./Assets/Screenshot/DockerContainers.jpeg" alt="Docker Containers" width="100%">
<p align="center"><i>Microservices running in containerized environments via Docker Desktop.</i></p>

---

## 🤝 Contributing

Contributions are what make the open-source community such an amazing place to learn, inspire, and create. Any contributions you make are **greatly appreciated**.

### 🛠️ How to Contribute

1.  **Fork** the Project.
2.  **Create** your Feature Branch:
    ```bash
    git checkout -b feature/AmazingFeature
    ```
3.  **Commit** your Changes:
    ```bash
    git commit -m 'feat: add some amazing feature'
    ```
4.  **Push** to the Branch:
    ```bash
    git push origin feature/AmazingFeature
    ```
5.  **Open** a Pull Request.

### 📝 Guidelines
- Ensure your code follows the existing style of the project.
- Write clear, descriptive commit messages.
- Update the documentation if you're adding new features or changing existing ones.
- Check for existing issues before opening a new one.

---

## 🧑‍💻 Author

**Sanjana Dharanikota**
- [GitHub](https://github.com/Sanjanadharanikota)
- [LinkedIn](https://www.linkedin.com/in/sanjanadharanikota/)

## 📝 License

Distributed under the **MIT License**. See `LICENSE` for more information.

---
<p align="center">Made with ❤️ for Scalable Systems</p>
