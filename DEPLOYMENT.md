# Deployment Instructions for HMS Project

## Backend Deployment

1. Set environment variables:
   - `MONGODB_URI`: MongoDB connection string for production database.
   - `PORT`: Port number for backend server (default 5000).
   - `FRONTEND_ORIGIN`: URL of the frontend application (e.g., https://your-frontend-domain.com).

2. Install dependencies:
   ```
   cd backend
   npm install
   ```

3. Start the backend server:
   ```
   npm start
   ```
   or use a process manager like PM2 for production.

4. Ensure backend server is accessible on the network and MongoDB is reachable.

## Frontend Deployment

1. Set environment variable for API base URL:
   - Create `.env.production` in `frontend/workspace/shadcn-ui` with:
     ```
     VITE_API_BASE_URL=https://your-backend-domain.com/api
     ```

2. Install dependencies and build:
   ```
   cd frontend/workspace/shadcn-ui
   pnpm install
   pnpm run build
   ```

3. Serve the built files in `dist/` using a static file server or integrate with backend server.

4. Ensure frontend is accessible and can communicate with backend API.

## CORS Configuration

- Backend CORS is configured to allow requests from `FRONTEND_ORIGIN`.
- Make sure `FRONTEND_ORIGIN` matches the deployed frontend URL.

## Additional Notes

- Use HTTPS in production for security.
- Configure environment variables securely on your hosting platform.
- Monitor logs and performance after deployment.

---

This completes the deployment setup for the HMS project.
