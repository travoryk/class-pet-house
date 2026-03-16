const express = require('express');
const cors = require('cors');
const path = require('path');
const rateLimit = require('express-rate-limit');
const sanitize = require('./middleware/sanitize');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const app = express();

// 中间件
app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(sanitize);

// 速率限制：认证接口
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { error: '请求过于频繁，请稍后再试' }
});
app.use('/api/auth/register', authLimiter);
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/reset-password', authLimiter);

// 静态文件（宠物图片）- 使用项目根目录下的 assets/pets
// 从 backend/src/app.js 出发，向上两级到项目根目录
const projectRoot = path.resolve(__dirname, '../..');
const petsAssetsPath = path.join(projectRoot, 'assets', 'pets');
console.log('宠物图片目录:', petsAssetsPath);
console.log('目录是否存在:', require('fs').existsSync(petsAssetsPath));

const petImagesStatic = express.static(petsAssetsPath);
app.use('/pet-images', petImagesStatic);
app.use('/动物图片', petImagesStatic);

// 静态文件（3D模型）
const modelsPath = path.join(projectRoot, 'assets', 'models');
const modelsStatic = express.static(modelsPath);
app.use('/models', modelsStatic);

// API 路由
const authRoutes = require('./routes/auth');
const classRoutes = require('./routes/classes');
const studentRoutes = require('./routes/students');
const groupRoutes = require('./routes/groups');
const historyRoutes = require('./routes/history');
const shopRoutes = require('./routes/shop');
const scoreRuleRoutes = require('./routes/scoreRules');
const exportRoutes = require('./routes/export');
const adminRoutes = require('./routes/admin');
const { router: syncRouter } = require('./routes/sync');
const aiRoutes = require('./routes/ai');
const publicRoutes = require('./routes/public');
const petRoutes = require('./routes/pets');

app.use('/api/auth', authRoutes);
app.use('/api/classes', classRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/groups', groupRoutes);
app.use('/api/history', historyRoutes);
app.use('/api/shop', shopRoutes);
app.use('/api/score-rules', scoreRuleRoutes);
app.use('/api/export', exportRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/sync', syncRouter);
app.use('/api/ai', aiRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/pets', petRoutes);

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// 生产环境：serve前端静态文件
if (process.env.NODE_ENV === 'production') {
  const frontendDist = path.join(__dirname, '../../frontend/dist');
  app.use(express.static(frontendDist));
  // SPA fallback：所有非API请求返回index.html
  app.get(/(.*)/, (req, res) => {
    if (!req.path.startsWith('/api/')) {
      res.sendFile(path.join(frontendDist, 'index.html'));
    }
  });
}

module.exports = app;
