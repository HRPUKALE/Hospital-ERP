# Deployment Guide

## Production Build

1. Build the application:
```bash
npm run build
```

2. The `dist` folder contains the production-ready static files.

## Environment Variables

Create a `.env.production` file:

```env
VITE_API_BASE_URL=https://api.hospital-erp.com
VITE_ENABLE_MOCK_API=false
VITE_APP_VERSION=1.0.0
VITE_SENTRY_DSN=your-sentry-dsn
VITE_GOOGLE_ANALYTICS_ID=UA-XXXXX-Y
```

## Deployment Options

### Static Hosting (Vercel, Netlify, AWS S3)

1. Build the application
2. Deploy the `dist` folder to your static host
3. Configure environment variables
4. Set up redirects for SPA routing

### Docker

```dockerfile
FROM node:18-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### Nginx Configuration

```nginx
server {
    listen 80;
    server_name hospital-erp.com;
    root /usr/share/nginx/html;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api {
        proxy_pass http://backend:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

## Security Checklist

- [ ] Enable HTTPS
- [ ] Set secure headers (CSP, HSTS)
- [ ] Configure CORS properly
- [ ] Enable rate limiting
- [ ] Set up monitoring (Sentry, etc.)
- [ ] Configure backup strategy
- [ ] Set up audit log storage
- [ ] Enable MFA for all users
- [ ] Regular security audits

## Performance Monitoring

- Set up performance monitoring (e.g., Google Analytics, Sentry)
- Monitor bundle size
- Track Core Web Vitals
- Monitor API response times
- Set up error tracking

## Backup Strategy

- Daily database backups
- Audit log retention (10 years for HIPAA)
- Configuration backups
- Disaster recovery plan

