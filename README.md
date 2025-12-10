# 3D数据可视化展示中心

基于Python matplotlib代码实现的纯JavaScript 3D数据可视化网站，展示四个经典的3D图表。

## 📊 功能特性

### 🎯 四大核心图表

1. **3D柱形图** - 基于numpy.random.seed(42)生成的精确数据，支持颜色切换和随机数据生成
2. **衰减正弦波动画** - 实时动画效果，可调节播放速度和重置状态
3. **北京→吉隆坡航线图** - 基于Basemap圆柱投影的地理可视化，包含大圆航线和城市标记
4. **Peaks函数3D曲面图** - 高分辨率50×50网格，Viridis色彩映射，支持线框模式切换

### 🎨 交互功能

- **3D旋转和缩放** - 鼠标拖拽旋转，滚轮缩放
- **实时动画控制** - 播放/暂停/速度调节
- **颜色方案切换** - 多种配色方案可选
- **数据随机化** - 动态生成新数据
- **平滑导航** - 页面内平滑滚动和返回顶部

## 🛠 技术架构

### 📦 核心技术栈

- **原生HTML5 Canvas** - 无外部依赖的纯Canvas 2D API实现3D渲染
- **ES6 JavaScript** - 模块化面向对象编程
- **CSS3 Grid/Flexbox** - 响应式布局设计
- **数学3D投影** - 自定义3D到2D投影矩阵

### 🧮 数学算法实现

#### 3D投影变换
```javascript
// 仰角旋转（绕X轴）
const y1 = y * Math.cos(elev) - z * Math.sin(elev);
const z1 = y * Math.sin(elev) + z * Math.cos(elev);

// 方位角旋转（绕Z轴）
const x2 = x * Math.cos(azim) - y1 * Math.sin(azim);
const y2 = x * Math.sin(azim) + y1 * Math.cos(azim);
```

#### Peaks函数精确实现
```javascript
const term1 = 3 * Math.pow(1 - x, 2) * Math.exp(-Math.pow(x, 2) - Math.pow(y + 1, 2));
const term2 = -10 * (x/5 - Math.pow(x, 3) - Math.pow(y, 5)) * Math.exp(-Math.pow(x, 2) - Math.pow(y, 2));
const term3 = -1/3 * Math.exp(-Math.pow(x + 1, 2) - Math.pow(y, 2));
```

#### Viridis色彩映射
- 深紫 → 紫蓝 → 青绿 → 绿 → 黄的精确渐变
- 基于matplotlib标准色彩空间实现

## 📁 项目结构

```
第七章/
├── index.html          # 主页面文件
├── styles.css          # 样式表
├── script.js           # 核心JavaScript逻辑
├── README.md           # 项目文档
├── .gitignore         # Git忽略配置
└── 022340516陈文静EX6.ipynb  # Python源代码
```

## 🚀 快速开始

### 本地运行
1. 克隆或下载项目文件
2. 直接在浏览器中打开 `index.html`
3. 无需任何服务器或依赖安装

### 浏览器兼容性
- ✅ Chrome 60+
- ✅ Firefox 55+
- ✅ Safari 12+
- ✅ Edge 79+

## 🎮 使用指南

### 图表控制

#### 3D柱形图
- 🔄 **重置视角** - 恢复默认3D视角
- 🎨 **切换配色** - 5种预设颜色方案
- 🎲 **随机数据** - 生成2-11范围内的随机高度

#### 波动动画
- ▶️ **播放/暂停** - 控制动画播放状态
- 🔄 **重置** - 恢复初始波形
- ⚡ **调速** - 4档速度可选

#### 航线地图
- 🔄 **重置视图** - 恢复默认地图视角
- 🎨 **切换样式** - 标准/卫星样式切换

#### Peaks曲面
- 🔄 **重置视角** - 恢复默认3D视角
- 🎨 **切换配色** - Viridis/Plasma/Hot/Electric
- 🕸️ **网格** - 填充/线框模式切换

### 导航操作
- 点击顶部导航链接快速跳转到对应图表
- 使用返回顶部按钮快速回到页面顶部
- 支持鼠标滚轮和键盘导航

## 🔧 自定义配置

### 调整3D视角
修改 `script.js` 中的视角参数：
```javascript
const elev = 30 * Math.PI / 180;  // 仰角
const azim = -60 * Math.PI / 180; // 方位角
```

### 修改颜色方案
在 `Visualization3D` 类中添加新的颜色：
```javascript
this.barColors = ['#3498db', '#e74c3c', '#2ecc71', '#f39c12', '#9b59b6'];
```

### 调整动画速度
修改波动动画的帧率：
```javascript
this.waveSpeed = 50; // 毫秒间隔
```

## 📊 数据精度

### 与Python代码的一致性
- ✅ **随机种子** - 使用seed(42)确保数据可重现
- ✅ **数学公式** - Peaks函数完全按照Python实现
- ✅ **视角参数** - elev=30°, azim=-60°
- ✅ **颜色映射** - Viridis色彩精确匹配
- ✅ **投影方式** - Basemap圆柱投影

### 精度验证
```python
# Python原始数据验证
import numpy as np
np.random.seed(42)
height = np.random.randint(2, 11, 4)
# 结果: [6, 8, 3, 9] ✅
```

## 🎨 设计特色

### 视觉效果
- **渐变背景** - 现代感紫色渐变背景
- **毛玻璃效果** - 半透明卡片设计
- **平滑动画** - CSS3过渡和JavaScript动画结合
- **响应式布局** - 适配各种屏幕尺寸

### 用户体验
- **即时反馈** - 按钮悬停和点击效果
- **流畅交互** - 60fps动画渲染
- **直观操作** - 图标和文字结合的控制按钮
- **专业呈现** - 学术级别的图表质量

## 🤝 贡献指南

### 开发环境
1. 修改 `script.js` 核心逻辑
2. 调整 `styles.css` 样式设计
3. 更新 `index.html` 结构布局
4. 在浏览器中测试效果

### 代码规范
- 使用ES6+语法
- 遵循驼峰命名规范
- 添加必要的注释说明
- 保持代码模块化

## 📄 许可证

本项目基于MIT许可证开源，可自由使用和修改。

## 📞 技术支持

如有问题或建议，请：
1. 检查浏览器控制台错误信息
2. 确认Canvas API支持
3. 验证JavaScript语法正确性

---

**项目版本**: v1.0.0  
**最后更新**: 2025年12月  
**开发工具**: 原生JavaScript + HTML5 Canvas  
**兼容性**: 现代浏览器全支持