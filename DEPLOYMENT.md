# Guide de déploiement - SecondeVie

Ce guide vous explique comment déployer la plateforme SecondeVie en production.

## 🚀 Déploiement sur Heroku

### Prérequis
- Compte Heroku
- Git installé
- Heroku CLI installé

### Étapes

1. **Préparer l'application**
   ```bash
   # Initialiser git si ce n'est pas déjà fait
   git init
   git add .
   git commit -m "Initial commit"
   ```

2. **Créer l'application Heroku**
   ```bash
   heroku create secondevie-senegal
   ```

3. **Configurer les variables d'environnement**
   ```bash
   heroku config:set NODE_ENV=production
   heroku config:set MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/secondevie
   heroku config:set JWT_SECRET=your-super-secret-jwt-key
   heroku config:set CLOUDINARY_CLOUD_NAME=your-cloud-name
   heroku config:set CLOUDINARY_API_KEY=your-api-key
   heroku config:set CLOUDINARY_API_SECRET=your-api-secret
   ```

4. **Déployer**
   ```bash
   git push heroku main
   ```

5. **Initialiser la base de données**
   ```bash
   heroku run npm run seed
   ```

## 🌐 Déploiement sur Vercel

### Prérequis
- Compte Vercel
- MongoDB Atlas

### Étapes

1. **Installer Vercel CLI**
   ```bash
   npm i -g vercel
   ```

2. **Configurer le projet**
   ```bash
   vercel
   ```

3. **Configurer les variables d'environnement dans le dashboard Vercel**

4. **Déployer**
   ```bash
   vercel --prod
   ```

## 🐳 Déploiement avec Docker

### Dockerfile
```dockerfile
FROM node:16-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 3000

CMD ["npm", "start"]
```

### docker-compose.yml
```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - MONGODB_URI=mongodb://mongo:27017/secondevie
    depends_on:
      - mongo

  mongo:
    image: mongo:4.4
    ports:
      - "27017:27017"
    volumes:
      - mongo_data:/data/db

volumes:
  mongo_data:
```

### Commandes Docker
```bash
# Construire et démarrer
docker-compose up -d

# Arrêter
docker-compose down

# Voir les logs
docker-compose logs -f
```

## ☁️ Déploiement sur AWS

### Avec Elastic Beanstalk

1. **Préparer l'application**
   ```bash
   # Créer un fichier .ebextensions/01_nodejs.config
   option_settings:
     aws:elasticbeanstalk:container:nodejs:
       NodeCommand: "npm start"
       NodeVersion: "16.x"
   ```

2. **Déployer**
   ```bash
   eb init
   eb create production
   eb deploy
   ```

### Avec EC2

1. **Lancer une instance EC2 Ubuntu**
2. **Installer Node.js et MongoDB**
   ```bash
   # Node.js
   curl -fsSL https://deb.nodesource.com/setup_16.x | sudo -E bash -
   sudo apt-get install -y nodejs

   # MongoDB
   wget -qO - https://www.mongodb.org/static/pgp/server-4.4.asc | sudo apt-key add -
   echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/4.4 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-4.4.list
   sudo apt-get update
   sudo apt-get install -y mongodb-org
   ```

3. **Cloner et configurer l'application**
   ```bash
   git clone https://github.com/votre-repo/secondevie.git
   cd secondevie
   npm install
   cp .env.example .env
   # Modifier .env avec vos configurations
   ```

4. **Configurer PM2**
   ```bash
   npm install -g pm2
   pm2 start server.js --name secondevie
   pm2 startup
   pm2 save
   ```

## 🔧 Configuration de production

### Variables d'environnement requises

```env
NODE_ENV=production
PORT=3000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/secondevie
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRE=7d
CLOUDINARY_CLOUD_NAME=your-cloudinary-cloud-name
CLOUDINARY_API_KEY=your-cloudinary-api-key
CLOUDINARY_API_SECRET=your-cloudinary-api-secret
FRONTEND_URL=https://secondevie.sn
```

### Optimisations de performance

1. **Activer la compression**
   ```javascript
   app.use(compression());
   ```

2. **Configurer le cache**
   ```javascript
   app.use(express.static('public', {
     maxAge: '1d'
   }));
   ```

3. **Rate limiting**
   ```javascript
   const rateLimit = require('express-rate-limit');
   const limiter = rateLimit({
     windowMs: 15 * 60 * 1000, // 15 minutes
     max: 100 // limit each IP to 100 requests per windowMs
   });
   app.use(limiter);
   ```

## 🔒 Sécurité en production

### Headers de sécurité
```javascript
const helmet = require('helmet');
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      imgSrc: ["'self'", "data:", "https://res.cloudinary.com"],
      scriptSrc: ["'self'"],
      connectSrc: ["'self'"]
    }
  }
}));
```

### Configuration CORS
```javascript
const cors = require('cors');
app.use(cors({
  origin: process.env.FRONTEND_URL,
  credentials: true
}));
```

## 📊 Monitoring et logs

### Avec PM2
```bash
# Voir les logs
pm2 logs secondevie

# Monitoring en temps réel
pm2 monit

# Redémarrer l'application
pm2 restart secondevie
```

### Avec Winston (recommandé)
```javascript
const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' })
  ]
});

if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.simple()
  }));
}
```

## 🔄 CI/CD avec GitHub Actions

### .github/workflows/deploy.yml
```yaml
name: Deploy to Production

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v2
    
    - name: Setup Node.js
      uses: actions/setup-node@v2
      with:
        node-version: '16'
        
    - name: Install dependencies
      run: npm ci
      
    - name: Run tests
      run: npm test
      
    - name: Deploy to Heroku
      uses: akhileshns/heroku-deploy@v3.12.12
      with:
        heroku_api_key: ${{secrets.HEROKU_API_KEY}}
        heroku_app_name: "secondevie-senegal"
        heroku_email: "your-email@example.com"
```

## 🚨 Sauvegarde et récupération

### Sauvegarde MongoDB
```bash
# Sauvegarde complète
mongodump --uri="mongodb+srv://username:password@cluster.mongodb.net/secondevie" --out=backup/

# Restauration
mongorestore --uri="mongodb+srv://username:password@cluster.mongodb.net/secondevie" backup/secondevie/
```

### Sauvegarde automatique
```bash
# Script de sauvegarde quotidienne
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
mongodump --uri="$MONGODB_URI" --out="backup_$DATE"
aws s3 cp "backup_$DATE" s3://secondevie-backups/ --recursive
```

## 📈 Scaling

### Horizontal scaling avec PM2
```bash
# Démarrer plusieurs instances
pm2 start server.js -i max

# Ou spécifier le nombre d'instances
pm2 start server.js -i 4
```

### Load balancer avec Nginx
```nginx
upstream secondevie {
    server 127.0.0.1:3000;
    server 127.0.0.1:3001;
    server 127.0.0.1:3002;
}

server {
    listen 80;
    server_name secondevie.sn;
    
    location / {
        proxy_pass http://secondevie;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

## 🔍 Debugging en production

### Outils de debugging
```javascript
// Ajouter dans server.js
if (process.env.NODE_ENV === 'production') {
  process.on('uncaughtException', (err) => {
    console.error('Uncaught Exception:', err);
    process.exit(1);
  });
  
  process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  });
}
```

### Health check endpoint
```javascript
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage()
  });
});
```

---

**Note** : Assurez-vous de tester votre déploiement dans un environnement de staging avant de déployer en production.