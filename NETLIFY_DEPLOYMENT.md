# Environment Variables for Netlify (Frontend)

When deploying to Netlify, add this environment variable in the Netlify dashboard:

## Required Variable:

```
VITE_API_URL=https://ride-deck-backend.onrender.com
```

## Important Notes:

1. **VITE_API_URL**: This should be your Render backend URL (without trailing slash)
   - Get this URL from your Render dashboard after deploying the backend
   - Example: `https://ride-deck-backend.onrender.com`
   - **IMPORTANT**: DO NOT add a trailing slash `/` at the end

2. **Build Settings**:
   - Build command: `npm run build`
   - Publish directory: `dist`

## Steps to Deploy on Netlify:

1. Go to https://netlify.com
2. Click "Add new site" → "Import an existing project"
3. Connect your GitHub repository: `Ride-deck`
4. Configure:
   - **Site name**: ride-deck-frontend (or your preferred name)
   - **Branch to deploy**: main
   - **Build command**: `npm run build`
   - **Publish directory**: dist
5. Click "Show advanced" → "New variable"
6. Add the environment variable:
   - **Key**: `VITE_API_URL`
   - **Value**: `https://ride-deck-backend.onrender.com` (your Render URL)
7. Click "Deploy site"
8. **Note your frontend URL**: `https://ride-deck-frontend.netlify.app` (example)

## After Deployment:

1. Copy your Netlify URL: `https://ride-deck-frontend.netlify.app`
2. Go back to Render dashboard
3. Update the `FRONTEND_URL` environment variable in Render with your Netlify URL
4. Render will automatically redeploy with the updated CORS settings

## Testing:

- Open your Netlify URL in a browser
- Try booking a ride
- The frontend should connect to your Render backend
- Check browser console (F12) for any CORS or connection errors
