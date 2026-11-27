# DEPLOYMENT GUIDE — RENDER & NETLIFY

This guide explains how to deploy the **PRIME TAXI ONE WAY** backend to [Render](https://render.com) (free tier) and connect it with your frontend hosted on [Netlify](https://pritaxioneway.netlify.app).

---

## PART 1: Deploying Backend to Render

### Option A: Automatic Deployment using Render Blueprint (`render.yaml`)

1. **Create a GitHub Repository**:
   - Create a new repository on [GitHub](https://github.com), for example: `prime-taxi-backend`.
   - Push the contents of `PRIME_TAXI_ONE_WAY_BACKEND` to that repository:
     ```bash
     cd PRIME_TAXI_ONE_WAY_BACKEND
     git init
     git add .
     git commit -m "Initial commit of PRIME TAXI ONE WAY backend"
     git branch -M main
     git remote add origin https://github.com/<YOUR_USERNAME>/prime-taxi-backend.git
     git push -u origin main
     ```

2. **Log into Render**:
   - Go to [dashboard.render.com](https://dashboard.render.com) and sign in.

3. **Deploy with Blueprint**:
   - Click **New +** > **Blueprint**.
   - Connect your `prime-taxi-backend` GitHub repository.
   - Render will automatically read `render.yaml` and configure the Web Service with:
     - **Runtime**: Node
     - **Build Command**: `npm install && npm run build`
     - **Start Command**: `npm run start`
     - **Health Check Path**: `/api/health`
     - **Plan**: Free

4. **Click "Apply"**:
   - Render will build and deploy your service.
   - Once deployed, Render provides your unique live backend URL (e.g. `https://prime-taxi-backend.onrender.com`).

---

### Option B: Manual Web Service Setup on Render

If you prefer to configure manually:

1. Click **New +** > **Web Service**.
2. Connect your GitHub repository.
3. Configure the following fields:
   - **Name**: `prime-taxi-backend`
   - **Region**: Oregon (US West) or Singapore / Frankfurt
   - **Branch**: `main`
   - **Root Directory**: *(leave blank if root of repository)*
   - **Runtime**: `Node`
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm run start`
   - **Instance Type**: `Free`
4. Expand **Advanced** > **Environment Variables** and add:

   | Key | Value | Notes |
   | :--- | :--- | :--- |
   | `NODE_ENV` | `production` | Production mode |
   | `JWT_SECRET` | *(Generate a 32+ character random string)* | Secure token signing key |
   | `ADMIN_PASSWORD_HASH` | `$2a$10$c2/eCPb6kCJ7qmM8VQmSTut1.iJOxPb46Bjxkt04Q358cRwkS9hFS` | Bcrypt hash for `Rapak@123` |
   | `CLIENT_ORIGIN` | `https://pritaxioneway.netlify.app` | Netlify frontend origin |
   | `EVOLUTION_AUTO_NOTIFY` | `false` | Set to true only if Evolution Go is active |

5. Under **Health Check Path**, enter:
   ```text
   /api/health
   ```
6. Click **Create Web Service**.

---

## PART 2: Connecting Netlify Frontend to Render Backend

Once your backend is live on Render (e.g. `https://prime-taxi-backend.onrender.com`), connect your Netlify frontend:

### Step 1: Update Netlify Environment Variable
1. Open your Netlify Dashboard at [app.netlify.com](https://app.netlify.com).
2. Click on your site: **pritaxioneway** (`https://pritaxioneway.netlify.app`).
3. Navigate to **Site configuration** > **Environment variables**.
4. Click **Add a variable** (or edit existing):
   - **Key**: `VITE_API_URL`
   - **Value**: `https://your-render-backend-name.onrender.com` *(replace with your actual Render URL, without trailing slash)*
5. Click **Save**.

### Step 2: Trigger Netlify Re-deploy
1. In Netlify, go to **Deploys**.
2. Click **Trigger deploy** > **Clear cache and deploy site** (or re-upload the `client/dist` folder).
3. The frontend will now automatically direct all `/api/bookings`, `/api/admin/login`, and `/api/vehicles` requests to your Render backend!

---

## PART 3: Verifying the Live Connection

1. **Verify Health Check**:
   Open in your browser:
   `https://your-render-backend-name.onrender.com/api/health`
   You should see:
   ```json
   {
     "status": "healthy",
     "service": "PRIME TAXI ONE WAY API",
     "owners": ["Rajeev Kumar", "Deepak Kumar"]
   }
   ```

2. **Test Customer Booking from Netlify**:
   - Visit `https://pritaxioneway.netlify.app`.
   - Fill in the booking form and click **Confirm Booking**.
   - The booking will be recorded in the Render database, and WhatsApp will open with the pre-filled enquiry for Rajeev Kumar and Deepak Kumar.

3. **Test Owner Portal Login from Netlify**:
   - Visit `https://pritaxioneway.netlify.app/admin.html`.
   - Log in with:
     - Mobile Number: `9153711640` or `9327367770`
     - Password: `Rapak@123`
   - You will be redirected to the Owner Dashboard where you can manage customer bookings, vehicles, and settings!

---

## 💡 Important Note About Render Free Tier
Render free tier Web Services go to sleep after 15 minutes of inactivity. When a new request arrives, it may take 30–50 seconds to wake up.
Because our frontend includes **Zero-Failure WhatsApp Fallback**, if Render is still waking up, the customer's booking enquiry will **still succeed immediately** and connect them directly to both owners on WhatsApp without waiting!
