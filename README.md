# CSE 6242 Team Nudibranch (84) - Chicago House Flipping Predictor

A predictive analysis application for house flipping activity in Chicago, visualizing predictions across different geographic boundaries (wards, ZIP codes, and census tracts) from 2008-2025.

## Quick Start (For TAs/Reviewers)

### Prerequisites

- Docker and Docker Compose installed
- Terminal/Command line access
- Ability to unzip files

### Running the Application

1. **Unzip the package:**

   ```bash
   unzip team84-house-flipping.zip
   cd team84-house-flipping
   ```

2. **Start the application:**

   ```bash
   docker-compose up --build
   ```

   This will:
   - Install all dependencies
   - Build the application
   - Start the server on port 3000

3. **Access the application:**

   Open your browser to: [http://localhost:3000](http://localhost:3000)

4. **Stop the application:**

   Press `Ctrl+C` in the terminal, or run:

   ```bash
   docker-compose down
   ```

### What to Expect

- The application shows a map of Chicago with various geographic boundaries
- Use the sidebar controls to:
  - Select geographic level (Wards, ZIP Codes, Census Tracts)
  - Select year (2006-2022)
- Click on any area to see detailed information
- Hover over areas for quick statistics
- ~~2022 shows predictions only; past years show both predictions and observed flips~~

---

## Development Setup (For Team Members)

### Development Prerequisites

- Node.js 22+ (specified in `.npmrc`)
- npm or pnpm
- Docker (optional, for containerized development)

### Local Development

1. **Clone and install:**

   ```bash
   git clone https://github.gatech.edu/mhayes76/Nudibranch
   cd Nudibranch/frontend
   npm install
   ```

2. **Generate mock data (if needed):**

   ```bash
   npm run generate-data
   ```

   This creates prediction files in `/static/api/`

3. **Start development server:**

   ```bash
   npm run dev
   ```

   Or open automatically in browser:

   ```bash
   npm run dev -- --open
   ```

### Docker Development

```bash
# Build and start
docker-compose up

# Build and start in detached mode (background)
docker-compose up -d

# Rebuild and start
docker-compose up --build

# Stop
docker-compose down
```

---

## Project Structure

```
.
├── src/
│   ├── lib/
│   │   ├── components/     # Svelte components
│   │   └── stores/         # State management
│   └── routes/             # SvelteKit pages
├── static/
│   ├── geojson/           # Geographic boundary files
│   └── api/               # Prediction data (JSON)
├── scripts/
│   └── package.sh             # Packaging script
└── docker-compose.yml
```

---

## Technology Stack

- **Framework:** SvelteKit (Svelte 5)
- **Styling:** Tailwind CSS v4
- **Mapping:** Leaflet
- **Data Visualization:** D3.js (scales, formatting)
- **Build Tool:** Vite
- **Container:** Docker + Node.js 22

---

## Package Creation (For Team Members)

To create a distribution package:

```bash
./scripts/package.sh
```

This creates `team84-house-flipping.zip` with all necessary files, excluding:

- `node_modules/` (installed during Docker build)
- `.git/` (version control)
- Build artifacts (`.svelte-kit/`, `build/`)
- Environment files (`.env`)

---

## Team

**CSE 6242: Data Analysis & Visualization (Fall 2025) Team 84**

- Julie Cha
- Mitch Hayes
- Alex Kane
- Emily McKee
- Chris Mears
- Lauren Uhler
