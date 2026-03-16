const router = require('express').Router();
const { Pet, PetStage } = require('../models');
const auth = require('../middleware/auth');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// 配置文件上传 - 使用项目根目录下的 assets/pets
const projectRoot = path.join(__dirname, '../../../');
const uploadDir = path.join(projectRoot, 'assets/pets');

// 确保上传目录存在
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
  console.log('创建上传目录:', uploadDir);
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage,
  limits: { 
    fileSize: 100 * 1024 * 1024, // 100MB
    fieldSize: 100 * 1024 * 1024
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|webp|gif|glb/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    if (extname) {
      return cb(null, true);
    }
    cb(new Error('只允许上传图片或GLB文件'));
  }
});

// 上传宠物图片
router.post('/upload', auth, upload.single('file'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: '没有上传文件' });
    }
    const url = `/pet-images/${req.file.filename}`;
    res.json({ url, filename: req.file.filename });
  } catch (err) {
    console.error('上传失败:', err);
    res.status(500).json({ error: '上传失败: ' + err.message });
  }
});

// 获取所有宠物
router.get('/', auth, async (req, res) => {
  try {
    const pets = await Pet.findAll({
      where: { is_active: true },
      order: [['sort_order', 'ASC'], ['id', 'ASC']],
      include: [{
        model: PetStage,
        as: 'stages',
        attributes: ['stage', 'type', 'url']
      }]
    });
    // 转换为纯 JSON 对象
    const petsJson = pets.map(p => p.toJSON ? p.toJSON() : p);
    console.log('返回宠物列表:', petsJson);
    res.json(petsJson);
  } catch (err) {
    console.error('获取宠物列表失败:', err);
    res.status(500).json({ error: '获取宠物列表失败' });
  }
});

// 获取单个宠物详情
router.get('/:id', auth, async (req, res) => {
  try {
    const pet = await Pet.findByPk(req.params.id, {
      include: [{
        model: PetStage,
        as: 'stages',
        attributes: ['stage', 'type', 'url', 'file_name']
      }]
    });
    if (!pet) {
      return res.status(404).json({ error: '宠物不存在' });
    }
    // 转换为纯 JSON 对象
    const petJson = pet.toJSON ? pet.toJSON() : pet;
    console.log('返回宠物数据:', petJson);
    res.json(petJson);
  } catch (err) {
    console.error('获取宠物详情失败:', err);
    res.status(500).json({ error: '获取宠物详情失败' });
  }
});

// 创建宠物
router.post('/', auth, async (req, res) => {
  try {
    console.log('收到创建宠物请求:', req.body);
    const { id, name, folder, has_3d, stages } = req.body;
    
    // 检查ID是否已存在
    const existing = await Pet.findByPk(id);
    if (existing) {
      return res.status(400).json({ error: '宠物ID已存在' });
    }
    
    // 创建宠物
    const pet = await Pet.create({
      id,
      name,
      folder,
      has_3d: has_3d || false,
      is_active: true
    });
    
    // 创建阶段数据
    if (stages && Object.keys(stages).length > 0) {
      const stageData = Object.entries(stages).map(([stage, data]) => ({
        pet_id: id,
        stage: parseInt(stage),
        type: data.type,
        url: data.url,
        file_name: data.file_name || null
      }));
      await PetStage.bulkCreate(stageData);
    }
    
    // 返回完整数据
    const result = await Pet.findByPk(id, {
      include: [{
        model: PetStage,
        as: 'stages'
      }]
    });
    
    res.status(201).json(result);
  } catch (err) {
    console.error('创建宠物失败:', err);
    res.status(500).json({ error: '创建宠物失败: ' + err.message });
  }
});

// 辅助函数：过滤掉 blob URL
function filterValidStages(stages) {
  if (!stages) return {};
  const validStages = {};
  for (const [stage, data] of Object.entries(stages)) {
    // 跳过 blob URL
    if (data.url && data.url.startsWith('blob:')) {
      console.log('跳过 blob URL:', stage, data.url);
      continue;
    }
    validStages[stage] = data;
  }
  return validStages;
}

// 更新宠物（如果不存在则创建）
router.put('/:id', auth, async (req, res) => {
  try {
    console.log('收到更新宠物请求:', req.params.id, req.body);
    const { id, name, folder, has_3d, is_active, stages } = req.body;
    
    // 验证必填字段
    if (!name || !folder) {
      return res.status(400).json({ error: '宠物名称和文件夹不能为空' });
    }
    
    // 过滤掉 blob URL
    const validStages = filterValidStages(stages);
    
    let pet = await Pet.findByPk(req.params.id);
    
    if (!pet) {
      // 宠物不存在，创建新宠物
      console.log('宠物不存在，创建新宠物:', req.params.id);
      try {
        pet = await Pet.create({
          id: req.params.id,
          name: name,
          folder: folder,
          has_3d: has_3d || false,
          is_active: true
        });
        console.log('宠物创建成功:', pet.id);
      } catch (createErr) {
        console.error('创建宠物失败:', createErr);
        return res.status(500).json({ error: '创建宠物失败: ' + createErr.message });
      }
    } else {
      // 更新宠物基本信息
      try {
        await pet.update({
          name: name,
          folder: folder,
          has_3d: has_3d !== undefined ? has_3d : pet.has_3d,
          is_active: is_active !== undefined ? is_active : pet.is_active
        });
        console.log('宠物更新成功:', pet.id);
      } catch (updateErr) {
        console.error('更新宠物基本信息失败:', updateErr);
        return res.status(500).json({ error: '更新宠物失败: ' + updateErr.message });
      }
    }
    
    // 更新阶段数据（使用过滤后的 validStages）
    if (validStages && Object.keys(validStages).length > 0) {
      console.log('更新阶段数据:', validStages);
      for (const [stage, data] of Object.entries(validStages)) {
        try {
          // 验证阶段数据
          if (!data.type || !data.url) {
            console.warn('阶段数据不完整:', stage, data);
            continue;
          }
          
          await PetStage.upsert({
            pet_id: req.params.id,
            stage: parseInt(stage),
            type: data.type,
            url: data.url,
            file_name: data.file_name || null
          });
          console.log('阶段更新成功:', stage);
        } catch (stageErr) {
          console.error('更新阶段失败:', stage, stageErr);
          // 继续处理其他阶段，不中断
        }
      }
    }
    
    // 返回完整数据
    const result = await Pet.findByPk(req.params.id, {
      include: [{
        model: PetStage,
        as: 'stages'
      }]
    });
    
    res.json(result);
  } catch (err) {
    console.error('更新宠物失败:', err);
    res.status(500).json({ error: '更新宠物失败: ' + err.message });
  }
});

// 删除宠物
router.delete('/:id', auth, async (req, res) => {
  try {
    const pet = await Pet.findByPk(req.params.id);
    if (!pet) {
      return res.status(404).json({ error: '宠物不存在' });
    }
    
    // 软删除，将 is_active 设为 false
    await pet.update({ is_active: false });
    
    res.json({ message: '宠物已删除' });
  } catch (err) {
    console.error('删除宠物失败:', err);
    res.status(500).json({ error: '删除宠物失败' });
  }
});

// 删除宠物阶段
router.delete('/:id/stages/:stage', auth, async (req, res) => {
  try {
    await PetStage.destroy({
      where: {
        pet_id: req.params.id,
        stage: req.params.stage
      }
    });
    res.json({ message: '阶段已删除' });
  } catch (err) {
    console.error('删除阶段失败:', err);
    res.status(500).json({ error: '删除阶段失败' });
  }
});

module.exports = router;
