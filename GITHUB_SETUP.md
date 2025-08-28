# GitHub Repository Setup Guide

Your WFS Predictor project has been initialized as a local git repository. Follow these steps to create and push to GitHub.

## Current Status ✅
- ✅ Git repository initialized
- ✅ .gitignore file created (excludes node_modules, build files, databases, etc.)
- ✅ Initial commit created with all project files
- ✅ Git user configured: Ryan Bennett (bennettp@amazon.com)

## Option 1: Create Repository via GitHub Web Interface (Recommended)

### Step 1: Create Repository on GitHub
1. Go to [GitHub.com](https://github.com) and sign in
2. Click the "+" icon in the top right corner
3. Select "New repository"
4. Fill in the repository details:
   - **Repository name**: `wfs-predictor` (or your preferred name)
   - **Description**: "WFS Node Predictor - React/Flask application for predicting workforce staffing node assignments"
   - **Visibility**: Choose Public or Private based on your needs
   - **DO NOT** initialize with README, .gitignore, or license (we already have these)
5. Click "Create repository"

### Step 2: Connect Local Repository to GitHub
After creating the repository, GitHub will show you commands. Use these in your terminal:

```bash
# Add the remote origin (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/wfs-predictor.git

# Push your code to GitHub
git branch -M main
git push -u origin main
```

## Option 2: Using GitHub CLI (if you install it)

### Install GitHub CLI
Download and install from: https://cli.github.com/

### Create and Push Repository
```bash
# Login to GitHub
gh auth login

# Create repository and push
gh repo create wfs-predictor --public --description "WFS Node Predictor - React/Flask application for predicting workforce staffing node assignments" --push
```

## Repository Structure

Your repository will include:

```
wfs-predictor/
├── .gitignore              # Git ignore rules
├── README.md               # Comprehensive project documentation
├── USER_GUIDE.md           # User guide
├── QUICK_REFERENCE.md      # Quick reference
├── package.json            # Node.js dependencies
├── package-lock.json       # Locked dependency versions
├── start.bat              # Windows startup script
├── harmony-config.json     # Harmony platform configuration
├── src/                   # React frontend source
│   ├── App.js
│   ├── App.css
│   ├── index.js
│   └── components/
│       ├── Navigation.js
│       ├── PredictorTab.js
│       ├── ModelDashboard.js
│       ├── SiteHistory.js
│       └── HowItWorks.js
├── public/                # Static assets
│   └── index.html
├── backend/               # Python Flask backend
│   ├── app.py
│   ├── real_app.py
│   ├── wfs_predictor.py
│   ├── requirements.txt
│   └── site_directory.csv
└── test_*.py             # Test files
```

## Files Excluded by .gitignore

The following are automatically excluded from the repository:
- `node_modules/` - Node.js dependencies
- `build/` - React build output
- `*.db` - Database files (including predictions.db)
- `__pycache__/` - Python cache files
- `.env*` - Environment variables
- `.harmony/` - Harmony metadata
- Various IDE and OS files

## Next Steps After Creating Repository

1. **Clone on other machines**:
   ```bash
   git clone https://github.com/YOUR_USERNAME/wfs-predictor.git
   cd wfs-predictor
   npm install
   cd backend && pip install -r requirements.txt
   ```

2. **Set up branch protection** (optional):
   - Go to repository Settings > Branches
   - Add protection rules for main branch

3. **Add collaborators** (if needed):
   - Go to repository Settings > Collaborators
   - Add team members

4. **Create issues/projects** for tracking:
   - Use GitHub Issues for bug tracking
   - Create GitHub Projects for feature planning

## Updating the Repository

For future changes:
```bash
# Stage changes
git add .

# Commit changes
git commit -m "Description of changes"

# Push to GitHub
git push
```

## Troubleshooting

**Authentication Issues:**
- Use personal access token instead of password
- Configure SSH keys for easier authentication

**Large File Issues:**
- Database files are excluded by .gitignore
- If you need to include large files, consider Git LFS

**Permission Issues:**
- Ensure you have write access to the repository
- Check if your organization has specific policies

## Repository URL

After creation, your repository will be available at:
`https://github.com/YOUR_USERNAME/wfs-predictor`

Replace `YOUR_USERNAME` with your actual GitHub username.
