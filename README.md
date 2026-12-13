# TAI PHOTOGRAPHY

> *"Capturing Moments, Creating Memories."* — *"प्रत्येक क्षण सुंदर... प्रत्येक आठवण खास!"*

Production frontend website for **TAI Photography (Gaurav Pawar)**, built with React, Vite, Framer Motion, and Lucide React. Features a Marathi-first bilingual interface (`मराठी / EN`), a cinematic studio welcome intro, a 3D rotating services carousel, an openable 3D physical wedding photo album (`AlbumViewer`), lightbox gallery, FAQ accordion, and direct WhatsApp click-to-chat booking.

---

## Technology Stack

- **Framework**: React 19 + Vite 8 (JavaScript ES modules, no TypeScript)
- **Animations**: Framer Motion (`<MotionConfig reducedMotion="user">`) + GPU-optimized CSS 3D
- **Icons**: Lucide React
- **Styling**: Modular CSS3 custom properties (`variables.css`, `global.css`, `responsive.css`, `animations.css`)
- **Architecture**: 100% frontend static web app (no backend, no Firebase, no database, direct WhatsApp integration)

---

## Folder Structure

```text
tai-photography/
├── .github/
│   └── workflows/
│       └── ci.yml              # GitHub Actions CI workflow (Node 22, lint + build)
├── public/
│   ├── images/                 # WebP brand logos & photography assets
│   ├── favicon.ico
│   ├── robots.txt
│   └── sitemap.xml
├── src/
│   ├── assets/
│   │   ├── fonts/
│   │   ├── icons/              # Brand monogram & Instagram SVG icons
│   │   └── images/
│   ├── components/
│   │   ├── BrandLogo/          # Official TAI Photography Marathi/English logos
│   │   ├── Buttons/            # Reusable primary/outline/ghost gold buttons
│   │   ├── CameraLens3D/       # Interactive Hero 3D lens & floating photo cards
│   │   ├── CustomCursor/       # Precision desktop cursor indicator
│   │   ├── Footer/             # Site footer + intro replay trigger
│   │   ├── GoldenParticles/    # Canvas golden bokeh particles
│   │   ├── Loader/             # Cinematic first-open studio welcome intro
│   │   ├── Navbar/             # Sticky responsive navigation + language toggle
│   │   ├── ScrollToTop/        # Floating back-to-top button
│   │   ├── SectionHeading/     # Reusable eyebrow & editorial section headings
│   │   ├── Tilt3D/             # Hardware-accelerated card tilt wrapper
│   │   └── WhatsAppButton/     # Floating direct WhatsApp booking CTA
│   ├── context/
│   │   ├── LanguageContext.jsx # Marathi default + English switcher state
│   │   └── useLanguage.js
│   ├── data/
│   │   ├── faqs.js
│   │   ├── gallery.js          # Portfolio albums & high-res local WebP paths
│   │   ├── services.js         # 8 photography service definitions
│   │   ├── studio.js           # Authentic business contact & brand details
│   │   ├── testimonials.js
│   │   └── translations.js     # Bilingual Marathi & English UI copy
│   ├── hooks/
│   │   └── useScrollReveal.js
│   ├── sections/
│   │   ├── About/
│   │   ├── Contact/            # Client booking form wired directly to WhatsApp
│   │   ├── CTA/
│   │   ├── Experience/
│   │   ├── FAQ/
│   │   ├── Hero/
│   │   ├── Portfolio/          # 3D openable Photo Album + Masonry Grid + Lightbox
│   │   ├── Services/           # Interactive 3D Rotating Services Ring
│   │   ├── Testimonials/
│   │   └── WhyChooseUs/
│   ├── styles/
│   │   ├── animations.css
│   │   ├── global.css
│   │   ├── responsive.css
│   │   └── variables.css
│   ├── utils/
│   │   ├── animations.js
│   │   └── whatsapp.js         # Pre-filled WhatsApp enquiry URL builders
│   ├── App.jsx
│   └── main.jsx
├── .dockerignore
├── .gitignore
├── docker-compose.yml
├── Dockerfile
├── eslint.config.js
├── index.html
├── package.json
└── vite.config.js
```

---

## Prerequisites

- **Node.js**: `v22.x` LTS (verified with `v22.22.2`)
- **npm**: `v10.x` or newer
- **Docker** (optional, for containerized builds/deployment)

---

## Installation & Local Development

1. **Clone the repository**

   ```bash
   git clone https://github.com/Sagar2372004/tai-photography.git
   cd tai-photography
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Start the local development server**

   ```bash
   npm run dev
   ```

4. **Preview the production build locally**

   ```bash
   npm run build
   npm run preview
   ```

---

## Lint & Build Commands

- **Run ESLint**:

  ```bash
  npm run lint
  ```

- **Create production bundle (`dist/`)**:

  ```bash
  npm run build
  ```

---

## Docker Deployment

The `Dockerfile` uses a multi-stage build (`node:22-alpine` to compile `dist/` and `nginx:1.27-alpine` to serve static files on port `80`).

### Using Docker CLI

```bash
# Build the image
docker build -t tai-photography .

# Run container on host port 8080 -> container port 80
docker run -d --name tai-photography-web -p 8080:80 --restart unless-stopped tai-photography
```

Open `http://localhost:8080` in your browser.

### Using Docker Compose

```bash
# Build and start in detached mode
docker compose up --build -d

# View container logs
docker compose logs -f

# Stop and remove containers
docker compose down
```

---

## GitHub Repository & CI/CD

- **Repository**: `https://github.com/Sagar2372004/tai-photography.git`
- **Workflow File**: `.github/workflows/ci.yml`

### How GitHub Actions CI Works

- Triggers automatically on every `push` to `main` and every `pull_request` targeting `main`.
- Uses `actions/setup-node@v4` with **Node.js 22** and built-in `npm` cache (`cache: npm`).
- Executes clean installs (`npm ci`), code quality checks (`npm run lint`), and production bundle verification (`npm run build`).
- Runs with minimal read-only permissions (`contents: read`) and requires zero repository secrets.

---

## Vercel Deployment

This site is a single-page anchor-navigated Vite app without `react-router-dom`, so **no custom `vercel.json` rewrites are needed**. Vercel automatically detects Vite and serves `dist/index.html` and static files under `public/` directly.

1. Import `https://github.com/Sagar2372004/tai-photography.git` in the [Vercel Dashboard](https://vercel.com/new).
2. Confirm build settings:
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Node.js Version**: `22.x`
3. Click **Deploy**. Every push to `main` will deploy automatically.

---

## Environment Configuration

No backend `.env` secrets or API keys are required. All studio contact numbers, WhatsApp configuration, and portfolio data live in frontend modules:

- **Studio phone numbers, email, Instagram**: `src/data/studio.js`
- **WhatsApp click-to-chat URLs**: `src/utils/whatsapp.js`
- **Gallery albums & image metadata**: `src/data/gallery.js`
- **Services**: `src/data/services.js`
