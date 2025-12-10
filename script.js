// 3D数据可视化脚本
class Visualization3D {
    constructor() {
        this.barColors = ['#3498db', '#e74c3c', '#2ecc71', '#f39c12', '#9b59b6'];
        this.peaksColors = ['viridis', 'plasma', 'hot', 'electric'];
        this.currentBarColorIndex = 0;
        this.currentPeaksColorIndex = 0;
        this.isWireframe = false;
        this.waveAnimation = null;
        this.isPlaying = false;
        this.waveSpeed = 50;
        this.geoStyle = 'normal';
        
        this.init();
    }

    init() {
        this.initAllCharts();
        this.initScrollEvents();
        this.initCanvasEvents();
    }

    // 初始化所有图表
    initAllCharts() {
        this.init3DBarChart();
        this.initWaveAnimation();
        this.initGeoMap();
        this.initPeaksSurface();
    }

    // 3D柱状图 - 基于Python代码的精确实现
    init3DBarChart() {
        const canvas = document.getElementById('bar3d-canvas');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;
        
        // 精确还原Python代码中的数据
        this.barData = {
            x_pos: [1, 2, 3, 4],  // X坐标
            y_pos: [1, 2, 3, 4],  // Y坐标  
            z_pos: [0, 0, 0, 0],   // 柱子底部位置
            dx: 0.6,               // 柱子宽度
            dy: 0.6,               // 柱子深度
            dz: [6, 8, 3, 9],      // 柱子高度 (基于np.random.seed(42))
            color: 'skyblue',      // 填充颜色
            edgecolor: 'navy',     // 边缘颜色
            alpha: 0.8,            // 透明度
            linewidth: 1           // 边缘线宽
        };

        this.draw3DBarChart(ctx, width, height);
    }

    draw3DBarChart(ctx, width, height) {
        ctx.clearRect(0, 0, width, height);
        
        // 白色背景 (类似matplotlib默认背景)
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);

        // 设置视角 - 精确匹配matplotlib的视角
        const centerX = width / 2;
        const centerY = height / 2 + 50;
        const scale = 60;
        const elev = 30 * Math.PI / 180;  // 仰角30度
        const azim = -60 * Math.PI / 180;  // 方位角-60度

        // 3D到2D投影函数 - 恢复立体感
        const project3D = (x, y, z) => {
            // 应用旋转变换以创建3D效果
            const x1 = x * Math.cos(azim) - y * Math.sin(azim);
            const y1 = x * Math.sin(azim) + y * Math.cos(azim);
            
            // 应用仰角变换
            const y2 = y1 * Math.cos(elev) - z * Math.sin(elev);
            const z2 = y1 * Math.sin(elev) + z * Math.cos(elev);
            
            // 透视投影以增强立体感
            const perspective = 1 / (1 + z2 * 0.05);
            
            return {
                x: centerX + x1 * scale * perspective,
                y: centerY - y2 * scale * perspective,
                z: z2
            };
        };

        // 深度排序 - 确保正确的遮挡关系
        const bars = [];
        for (let i = 0; i < this.barData.dz.length; i++) {
            const x = this.barData.x_pos[i];
            const y = this.barData.y_pos[i];
            const z = this.barData.dz[i];
            
            // 计算柱子中心的深度
            const center = project3D(x, y, z/2);
            bars.push({
                index: i,
                x: x,
                y: y,
                z: z,
                depth: center.z
            });
        }
        
        // 按深度排序（从远到近）
        bars.sort((a, b) => a.depth - b.depth);

        // 绘制网格地板
        ctx.strokeStyle = '#e0e0e0';
        ctx.lineWidth = 0.5;
        
        for (let i = 0; i <= 5; i++) {
            // X方向网格线
            const start = project3D(0, i, 0);
            const end = project3D(5, i, 0);
            ctx.beginPath();
            ctx.moveTo(start.x, start.y);
            ctx.lineTo(end.x, end.y);
            ctx.stroke();
            
            // Y方向网格线
            const start2 = project3D(i, 0, 0);
            const end2 = project3D(i, 5, 0);
            ctx.beginPath();
            ctx.moveTo(start2.x, start2.y);
            ctx.lineTo(end2.x, end2.y);
            ctx.stroke();
        }

        // 绘制排序后的柱子
        bars.forEach(bar => {
            const x = bar.x;
            const y = bar.y;
            const z = bar.z;
            
            // 绘制柱子的8个顶点
            const x0 = x - this.barData.dx/2;
            const x1 = x + this.barData.dx/2;
            const y0 = y - this.barData.dy/2;
            const y1 = y + this.barData.dy/2;
            const z0 = this.barData.z_pos[bar.index];
            const z1 = z;
            
            // 8个顶点的3D坐标
            const vertices = [
                project3D(x0, y0, z0), project3D(x1, y0, z0),
                project3D(x1, y1, z0), project3D(x0, y1, z0),
                project3D(x0, y0, z1), project3D(x1, y0, z1),
                project3D(x1, y1, z1), project3D(x0, y1, z1)
            ];
            
            // 计算每个面的亮度（模拟光照）
            const brightness = 0.8 + (bar.index / this.barData.dz.length) * 0.2;
            const depthFade = Math.max(0.3, 1 - (bar.depth + 3) / 10); // 深度淡化
            
            // 绘制柱子的面（只绘制可见的面）
            ctx.globalAlpha = this.barData.alpha * depthFade;
            
            // 顶面
            const topColor = this.barData.color === 'skyblue' ? 
                `rgba(135, 206, 235, ${this.barData.alpha * depthFade})` : 
                this.barData.color;
            ctx.fillStyle = topColor;
            ctx.beginPath();
            ctx.moveTo(vertices[4].x, vertices[4].y);
            ctx.lineTo(vertices[5].x, vertices[5].y);
            ctx.lineTo(vertices[6].x, vertices[6].y);
            ctx.lineTo(vertices[7].x, vertices[7].y);
            ctx.closePath();
            ctx.fill();
            
            // 前面
            const frontColor = this.barData.color === 'skyblue' ? 
                `rgba(100, 180, 220, ${this.barData.alpha * depthFade})` : 
                this.darkenColor(this.barData.color, 10);
            ctx.fillStyle = frontColor;
            ctx.beginPath();
            ctx.moveTo(vertices[0].x, vertices[0].y);
            ctx.lineTo(vertices[1].x, vertices[1].y);
            ctx.lineTo(vertices[5].x, vertices[5].y);
            ctx.lineTo(vertices[4].x, vertices[4].y);
            ctx.closePath();
            ctx.fill();
            
            // 右面
            const rightColor = this.barData.color === 'skyblue' ? 
                `rgba(70, 150, 200, ${this.barData.alpha * depthFade})` : 
                this.darkenColor(this.barData.color, 25);
            ctx.fillStyle = rightColor;
            ctx.beginPath();
            ctx.moveTo(vertices[1].x, vertices[1].y);
            ctx.lineTo(vertices[2].x, vertices[2].y);
            ctx.lineTo(vertices[6].x, vertices[6].y);
            ctx.lineTo(vertices[5].x, vertices[5].y);
            ctx.closePath();
            ctx.fill();
            
            // 绘制边缘线
            ctx.globalAlpha = 1.0;
            ctx.strokeStyle = this.barData.edgecolor;
            ctx.lineWidth = this.barData.linewidth;
            
            // 只绘制可见的边
            const visibleEdges = [
                [0,1], [1,2], [2,3], [3,0],  // 底面
                [4,5], [5,6], [6,7], [7,4],  // 顶面
                [0,4], [1,5], [2,6], [3,7]   // 垂直边
            ];
            
            visibleEdges.forEach(edge => {
                ctx.beginPath();
                ctx.moveTo(vertices[edge[0]].x, vertices[edge[0]].y);
                ctx.lineTo(vertices[edge[1]].x, vertices[edge[1]].y);
                ctx.stroke();
            });
        });
        
        ctx.globalAlpha = 1.0;

        // 绘制坐标轴
        ctx.strokeStyle = '#333333';
        ctx.lineWidth = 2;
        
        // X轴
        const xAxisStart = project3D(-0.5, 0, 0);
        const xAxisEnd = project3D(5.5, 0, 0);
        ctx.beginPath();
        ctx.moveTo(xAxisStart.x, xAxisStart.y);
        ctx.lineTo(xAxisEnd.x, xAxisEnd.y);
        ctx.stroke();
        
        // Y轴
        const yAxisStart = project3D(0, -0.5, 0);
        const yAxisEnd = project3D(0, 5.5, 0);
        ctx.beginPath();
        ctx.moveTo(yAxisStart.x, yAxisStart.y);
        ctx.lineTo(yAxisEnd.x, yAxisEnd.y);
        ctx.stroke();
        
        // Z轴
        const zAxisStart = project3D(0, 0, 0);
        const zAxisEnd = project3D(0, 0, 10);
        ctx.beginPath();
        ctx.moveTo(zAxisStart.x, zAxisStart.y);
        ctx.lineTo(zAxisEnd.x, zAxisEnd.y);
        ctx.stroke();

        // 坐标轴标签
        ctx.fillStyle = '#333333';
        ctx.font = 'bold 14px Arial';
        
        // X轴标签
        for (let i = 1; i <= 4; i++) {
            const pos = project3D(i, -0.3, 0);
            ctx.fillText(i.toString(), pos.x - 5, pos.y + 5);
        }
        
        // Y轴标签
        for (let i = 1; i <= 4; i++) {
            const pos = project3D(-0.3, i, 0);
            ctx.fillText(i.toString(), pos.x - 15, pos.y + 3);
        }
        
        // Z轴标签
        for (let i = 2; i <= 8; i += 2) {
            const pos = project3D(-0.3, -0.3, i);
            ctx.fillText(i.toString(), pos.x - 20, pos.y + 3);
        }

        // 轴标题
        ctx.font = 'bold 16px Arial';
        const xLabel = project3D(2.5, -0.8, 0);
        ctx.fillText('X轴', xLabel.x, xLabel.y);
        
        const yLabel = project3D(-0.8, 2.5, 0);
        ctx.fillText('Y轴', yLabel.x, yLabel.y);
        
        const zLabel = project3D(-0.8, -0.8, 10);
        ctx.fillText('Z轴（高度）', zLabel.x, zLabel.y);
        
        // 标题
        ctx.fillStyle = '#000000';
        ctx.font = 'bold 18px Arial';
        ctx.fillText('习题1：3D柱形图', width/2 - 70, 30);
    }

    // 波动动画
    initWaveAnimation() {
        const canvas = document.getElementById('wave-canvas');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;
        
        this.waveData = {
            points: 200,
            x: [],
            y: [],
            frame: 0
        };

        // 初始化x数据
        for (let i = 0; i < this.waveData.points; i++) {
            this.waveData.x.push(i * 0.15);
        }

        this.drawWaveAnimation(ctx, width, height);
    }

    drawWaveAnimation(ctx, width, height) {
        ctx.clearRect(0, 0, width, height);
        
        // 白色背景
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);

        // 计算波形
        this.waveData.y = [];
        for (let i = 0; i < this.waveData.points; i++) {
            const t = this.waveData.x[i];
            const y = Math.exp(-0.1 * t) * Math.sin(t - this.waveData.frame / 10.0);
            this.waveData.y.push(y);
        }

        // 绘制网格
        ctx.strokeStyle = '#cccccc';
        ctx.lineWidth = 0.5;
        
        // 水平网格线
        for (let i = -10; i <= 10; i += 5) {
            ctx.beginPath();
            ctx.moveTo(50, height/2 + i * 20);
            ctx.lineTo(width - 50, height/2 + i * 20);
            ctx.stroke();
        }

        // 垂直网格线
        for (let i = 0; i <= 10; i += 2) {
            const x = 50 + i * 70;
            ctx.beginPath();
            ctx.moveTo(x, height/2 - 150);
            ctx.lineTo(x, height/2 + 150);
            ctx.stroke();
        }

        // 绘制波形
        ctx.strokeStyle = '#0066cc';
        ctx.lineWidth = 3;
        
        ctx.beginPath();
        for (let i = 0; i < this.waveData.points; i++) {
            const x = 50 + (i / this.waveData.points) * (width - 100);
            const y = height/2 - this.waveData.y[i] * 150;
            
            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }
        ctx.stroke();

        // 坐标轴
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 2;
        
        // X轴
        ctx.beginPath();
        ctx.moveTo(50, height/2);
        ctx.lineTo(width - 50, height/2);
        ctx.stroke();
        
        // Y轴
        ctx.beginPath();
        ctx.moveTo(50, height/2 - 150);
        ctx.lineTo(50, height/2 + 150);
        ctx.stroke();

        // 标签
        ctx.fillStyle = '#000000';
        ctx.font = '14px Arial';
        ctx.fillText('时间 t', width - 100, height/2 + 25);
        ctx.fillText('振幅', 20, height/2 - 155);
        
        // 标题
        ctx.font = 'bold 16px Arial';
        ctx.fillText('习题2：衰减正弦波动画', width/2 - 80, 30);
    }

    animateWave() {
        if (!this.isPlaying) return;
        
        const canvas = document.getElementById('wave-canvas');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;
        
        this.waveData.frame++;
        this.drawWaveAnimation(ctx, width, height);
        
        this.waveAnimation = requestAnimationFrame(() => this.animateWave());
    }

    // 地理地图 - 基于Python Basemap代码的精确实现
    initGeoMap() {
        const canvas = document.getElementById('geo-canvas');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;
        
        // 精确还原Python代码中的参数
        this.geoData = {
            projection: 'cyl',          // 圆柱投影
            llcrnrlat: -10,              // 左下角纬度
            urcrnrlat: 55,               // 右上角纬度  
            llcrnrlon: 60,               // 左下角经度
            urcrnrlon: 150,              // 右上角经度
            resolution: 'i',             // 中等分辨率
            cities: {
                '北京': { lon: 116.40, lat: 39.90 },
                '吉隆坡': { lon: 101.68, lat: 3.13 }
            },
            fill_color: {
                ocean: 'lightblue',
                land: 'lightgray',
                lake: 'lightblue'
            }
        };

        this.drawGeoMap(ctx, width, height);
    }

    drawGeoMap(ctx, width, height) {
        ctx.clearRect(0, 0, width, height);
        
        // 白色背景
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);

        // 地图投影参数
        const mapWidth = width * 0.8;
        const mapHeight = height * 0.7;
        const mapX = (width - mapWidth) / 2;
        const mapY = (height - mapHeight) / 2 + 20;
        
        // 经纬度到像素的转换
        const lonToX = (lon) => {
            return mapX + ((lon - this.geoData.llcrnrlon) / (this.geoData.urcrnrlon - this.geoData.llcrnrlon)) * mapWidth;
        };
        
        const latToY = (lat) => {
            return mapY + mapHeight - ((lat - this.geoData.llcrnrlat) / (this.geoData.urcrnrlat - this.geoData.llcrnrlat)) * mapHeight;
        };

        // 绘制海洋背景
        ctx.fillStyle = this.geoData.fill_color.ocean;
        ctx.fillRect(mapX, mapY, mapWidth, mapHeight);

        // 绘制简化的大陆轮廓 (模拟Basemap的drawcontinents)
        ctx.fillStyle = this.geoData.fill_color.land;
        
        // 绘制亚洲大陆简化轮廓
        ctx.beginPath();
        // 中国东部
        ctx.moveTo(lonToX(110), latToY(40));
        ctx.lineTo(lonToX(125), latToY(45));
        ctx.lineTo(lonToX(130), latToY(35));
        ctx.lineTo(lonToX(135), latToY(25));
        // 东南亚
        ctx.lineTo(lonToX(120), latToY(15));
        ctx.lineTo(lonToX(105), latToY(5));
        ctx.lineTo(lonToX(100), latToY(0));
        // 南亚
        ctx.lineTo(lonToX(80), latToY(5));
        ctx.lineTo(lonToX(70), latToY(15));
        ctx.lineTo(lonToX(75), latToY(30));
        // 中亚
        ctx.lineTo(lonToX(85), latToY(45));
        ctx.lineTo(lonToX(95), latToY(50));
        ctx.lineTo(lonToX(110), latToY(40));
        ctx.fill();

        // 绘制海岸线
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 1;
        ctx.stroke();

        // 绘制国家边界 (简化版)
        ctx.strokeStyle = '#666666';
        ctx.lineWidth = 0.5;
        
        // 中国边界简化
        ctx.beginPath();
        ctx.moveTo(lonToX(110), latToY(40));
        ctx.lineTo(lonToX(125), latToY(45));
        ctx.lineTo(lonToX(130), latToY(35));
        ctx.lineTo(lonToX(120), latToY(20));
        ctx.stroke();

        // 绘制城市标记
        const beijing = this.geoData.cities['北京'];
        const kualaLumpur = this.geoData.cities['吉隆坡'];
        
        // 北京标记 (r*, markersize=12)
        const beijingX = lonToX(beijing.lon);
        const beijingY = latToY(beijing.lat);
        
        // 绘制红色星形
        ctx.fillStyle = '#ff0000';
        this.drawStar(ctx, beijingX, beijingY, 5, 12, 6);
        
        // 城市文字标签
        ctx.font = '12px Arial';
        const beijingText = '北京';
        const beijingTextWidth = ctx.measureText(beijingText).width;
        
        // 白色背景框
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.beginPath();
        ctx.roundRect(beijingX + 10, beijingY - 8, beijingTextWidth + 6, 16, 3);
        ctx.fill();
        
        // 文字
        ctx.fillStyle = '#000000';
        ctx.fillText(beijingText, beijingX + 13, beijingY + 4);

        // 吉隆坡标记
        const klX = lonToX(kualaLumpur.lon);
        const klY = latToY(kualaLumpur.lat);
        
        ctx.fillStyle = '#ff0000';
        this.drawStar(ctx, klX, klY, 4, 10, 5);
        
        // 吉隆坡标签
        const klText = '吉隆坡';
        const klTextWidth = ctx.measureText(klText).width;
        
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.beginPath();
        ctx.roundRect(klX + 10, klY - 8, klTextWidth + 6, 16, 3);
        ctx.fill();
        
        ctx.fillStyle = '#000000';
        ctx.fillText(klText, klX + 13, klY + 4);

        // 绘制大圆航线
        ctx.strokeStyle = '#0000ff';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([]);
        
        this.drawGreatCircle(ctx, beijing.lon, beijing.lat, kualaLumpur.lon, kualaLumpur.lat, lonToX, latToY);

        // 绘制网格线
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.lineWidth = 0.5;
        ctx.setLineDash([2, 2]);
        
        // 纬线
        const parallels = [-10, 10, 30, 50];
        parallels.forEach(lat => {
            const y = latToY(lat);
            ctx.beginPath();
            ctx.moveTo(mapX, y);
            ctx.lineTo(mapX + mapWidth, y);
            ctx.stroke();
            
            // 标签
            if (lat === -10) {
                ctx.fillStyle = '#000000';
                ctx.font = '10px Arial';
                ctx.fillText(lat.toString(), mapX - 25, y + 3);
            }
        });
        
        // 经线
        const meridians = [60, 80, 100, 120, 140];
        meridians.forEach(lon => {
            const x = lonToX(lon);
            ctx.beginPath();
            ctx.moveTo(x, mapY);
            ctx.lineTo(x, mapY + mapHeight);
            ctx.stroke();
            
            // 标签
            if (lon === 140) {
                ctx.fillStyle = '#000000';
                ctx.font = '10px Arial';
                ctx.fillText(lon.toString(), x - 10, mapY + mapHeight + 15);
            }
        });
        
        ctx.setLineDash([]);

        // 添加图例
        this.drawLegend(ctx, width, height);

        // 标题
        ctx.fillStyle = '#000000';
        ctx.font = 'bold 14px Arial';
        ctx.fillText('习题3: 北京 → 吉隆坡 航线图', width/2 - 80, 25);
    }

    // 绘制星形
    drawStar(ctx, x, y, innerRadius, outerRadius, points) {
        ctx.beginPath();
        for (let i = 0; i < points * 2; i++) {
            const radius = i % 2 === 0 ? outerRadius : innerRadius;
            const angle = (i * Math.PI) / points - Math.PI / 2;
            const px = x + Math.cos(angle) * radius;
            const py = y + Math.sin(angle) * radius;
            
            if (i === 0) {
                ctx.moveTo(px, py);
            } else {
                ctx.lineTo(px, py);
            }
        }
        ctx.closePath();
        ctx.fill();
    }

    // 绘制大圆航线
    drawGreatCircle(ctx, lon1, lat1, lon2, lat2, lonToX, latToY) {
        const numPoints = 100;
        
        ctx.beginPath();
        for (let i = 0; i <= numPoints; i++) {
            const f = i / numPoints;
            
            // 大圆航线插值
            const lat = lat1 * (1 - f) + lat2 * f;
            const lon = lon1 * (1 - f) + lon2 * f;
            
            // 添加一些曲线效果
            const offset = Math.sin(f * Math.PI) * 10;
            const lonWithOffset = lon + offset;
            
            const x = lonToX(lonWithOffset);
            const y = latToY(lat);
            
            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }
        ctx.stroke();
    }

    // 绘制图例
    drawLegend(ctx, width, height) {
        const legendX = width - 150;
        const legendY = height - 80;
        
        // 图例背景
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 1;
        
        ctx.beginPath();
        ctx.roundRect(legendX, legendY, 140, 60, 5);
        ctx.fill();
        ctx.stroke();
        
        // 航线示例
        ctx.strokeStyle = '#0000ff';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(legendX + 10, legendY + 20);
        ctx.lineTo(legendX + 40, legendY + 20);
        ctx.stroke();
        
        // 图例文字
        ctx.fillStyle = '#000000';
        ctx.font = '12px Arial';
        ctx.fillText('北京-吉隆坡航线', legendX + 50, legendY + 25);
    }

    // Peaks曲面 - 基于Python代码的精确实现
    initPeaksSurface() {
        const canvas = document.getElementById('peaks-canvas');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;
        
        // 精确还原Python代码中的参数
        this.peaksData = {
            x: [],           // x坐标数组
            y: [],           // y坐标数组  
            z: [],           // z值数组
            X: [],           // 网格X坐标
            Y: [],           // 网格Y坐标
            Z: [],           // 网格Z值
            size: 100,       // 100x100网格
            x_range: [-3, 3], // X范围
            y_range: [-3, 3], // Y范围
            z_range: [-8, 8], // Z范围
            cmap: 'viridis',  // 颜色映射
            alpha: 0.9,       // 透明度
            linewidth: 0.1,   // 网格线宽
            antialiased: true, // 抗锯齿
            rstride: 1,       // 行步长
            cstride: 1,       // 列步长
            elev: 30,         // 仰角30度
            azim: -60         // 方位角-60度
        };

        this.calculatePeaksData();
        this.drawPeaksSurface(ctx, width, height);
    }

    calculatePeaksData() {
        // 基于Python代码的精确实现
        // x = np.linspace(-3, 3, 100)
        this.peaksData.x = [];
        for (let i = 0; i < this.peaksData.size; i++) {
            this.peaksData.x.push(this.peaksData.x_range[0] + 
                (this.peaksData.x_range[1] - this.peaksData.x_range[0]) * i / (this.peaksData.size - 1));
        }
        
        // y = np.linspace(-3, 3, 100)
        this.peaksData.y = [];
        for (let i = 0; i < this.peaksData.size; i++) {
            this.peaksData.y.push(this.peaksData.y_range[0] + 
                (this.peaksData.y_range[1] - this.peaksData.y_range[0]) * i / (this.peaksData.size - 1));
        }
        
        // X, Y = np.meshgrid(x, y)
        for (let i = 0; i < this.peaksData.size; i++) {
            this.peaksData.X[i] = [];
            this.peaksData.Y[i] = [];
            this.peaksData.Z[i] = [];
            
            for (let j = 0; j < this.peaksData.size; j++) {
                this.peaksData.X[i][j] = this.peaksData.x[j];
                this.peaksData.Y[i][j] = this.peaksData.y[i];
                
                // Peaks函数计算
                const x = this.peaksData.X[i][j];
                const y = this.peaksData.Y[i][j];
                
                // term1 = 3 * (1 - x)**2 * np.exp(-x**2 - (y + 1)**2)
                const term1 = 3 * Math.pow(1 - x, 2) * Math.exp(-Math.pow(x, 2) - Math.pow(y + 1, 2));
                
                // term2 = -10 * (x/5 - x**3 - y**5) * np.exp(-x**2 - y**2)
                const term2 = -10 * (x/5 - Math.pow(x, 3) - Math.pow(y, 5)) * Math.exp(-Math.pow(x, 2) - Math.pow(y, 2));
                
                // term3 = -1/3 * np.exp(-(x + 1)**2 - y**2)
                const term3 = -1/3 * Math.exp(-Math.pow(x + 1, 2) - Math.pow(y, 2));
                
                this.peaksData.Z[i][j] = term1 + term2 + term3;
            }
        }
    }

    drawPeaksSurface(ctx, width, height) {
        ctx.clearRect(0, 0, width, height);
        
        // 白色背景
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);

        // 3D视角参数 - 精确匹配matplotlib视角
        const centerX = width / 2;
        const centerY = height / 2;
        const scale = 50;
        const elev = this.peaksData.elev * Math.PI / 180;
        const azim = this.peaksData.azim * Math.PI / 180;

        // 3D到2D投影函数 - 恢复立体感
        const project3D = (x, y, z) => {
            // 应用旋转变换以创建3D效果
            const x1 = x * Math.cos(azim) - y * Math.sin(azim);
            const y1 = x * Math.sin(azim) + y * Math.cos(azim);
            
            // 应用仰角变换
            const y2 = y1 * Math.cos(elev) - z * Math.sin(elev);
            const z2 = y1 * Math.sin(elev) + z * Math.cos(elev);
            
            // 透视投影以增强立体感
            const perspective = 1 / (1 + z2 * 0.05);
            
            return {
                x: centerX + x1 * scale * perspective,
                y: centerY - y2 * scale * perspective,
                z: z2
            };
        };

        // 高分辨率Peaks函数曲面
        const gridSize = 50;
        const gridData = [];
        let minZ = Infinity, maxZ = -Infinity;
        
        // 计算网格数据
        for (let i = 0; i <= gridSize; i++) {
            gridData[i] = [];
            for (let j = 0; j <= gridSize; j++) {
                const x = -3 + (6 * i) / gridSize;
                const y = -3 + (6 * j) / gridSize;
                
                // 计算Peaks函数值
                const term1 = 3 * Math.pow(1 - x, 2) * Math.exp(-Math.pow(x, 2) - Math.pow(y + 1, 2));
                const term2 = -10 * (x/5 - Math.pow(x, 3) - Math.pow(y, 5)) * Math.exp(-Math.pow(x, 2) - Math.pow(y, 2));
                const term3 = -1/3 * Math.exp(-Math.pow(x + 1, 2) - Math.pow(y, 2));
                const z = term1 + term2 + term3;
                
                gridData[i][j] = {
                    x: x,
                    y: y,
                    z: z,
                    projected: project3D(x, y, z)
                };
                
                minZ = Math.min(minZ, z);
                maxZ = Math.max(maxZ, z);
            }
        }

        // 深度排序四边形
        const quads = [];
        for (let i = 0; i < gridSize; i++) {
            for (let j = 0; j < gridSize; j++) {
                const tl = gridData[i][j];      // 左上
                const tr = gridData[i+1][j];    // 右上
                const br = gridData[i+1][j+1];  // 右下
                const bl = gridData[i][j+1];    // 左下
                
                const avgZ = (tl.projected.z + tr.projected.z + br.projected.z + bl.projected.z) / 4;
                const avgValue = (tl.z + tr.z + br.z + bl.z) / 4;
                
                quads.push({
                    points: [tl.projected, tr.projected, br.projected, bl.projected],
                    z: avgZ,
                    value: avgValue
                });
            }
        }
        
        // 按深度排序（从远到近）
        quads.sort((a, b) => a.z - b.z);

        // 绘制曲面
        quads.forEach(quad => {
            const normalizedValue = (quad.value - minZ) / (maxZ - minZ);
            const color = this.getViridisColor(normalizedValue);
            
            if (!this.isWireframe) {
                // 填充四边形
                ctx.fillStyle = color;
                ctx.globalAlpha = this.peaksData.alpha;
                
                ctx.beginPath();
                ctx.moveTo(quad.points[0].x, quad.points[0].y);
                ctx.lineTo(quad.points[1].x, quad.points[1].y);
                ctx.lineTo(quad.points[2].x, quad.points[2].y);
                ctx.lineTo(quad.points[3].x, quad.points[3].y);
                ctx.closePath();
                ctx.fill();
            }
            
            // 绘制网格线
            if (this.isWireframe || Math.random() < 0.2) { // 稀疏网格线
                ctx.globalAlpha = 0.3;
                ctx.strokeStyle = '#666666';
                ctx.lineWidth = 0.5;
                
                ctx.beginPath();
                ctx.moveTo(quad.points[0].x, quad.points[0].y);
                ctx.lineTo(quad.points[1].x, quad.points[1].y);
                ctx.lineTo(quad.points[2].x, quad.points[2].y);
                ctx.lineTo(quad.points[3].x, quad.points[3].y);
                ctx.closePath();
                ctx.stroke();
            }
        });
        
        ctx.globalAlpha = 1.0;

        // 绘制坐标轴
        ctx.strokeStyle = '#333333';
        ctx.lineWidth = 2;
        
        // X轴
        const xStart = project3D(this.peaksData.x_range[0], 0, 0);
        const xEnd = project3D(this.peaksData.x_range[1], 0, 0);
        ctx.beginPath();
        ctx.moveTo(xStart.x, xStart.y);
        ctx.lineTo(xEnd.x, xEnd.y);
        ctx.stroke();
        
        // Y轴
        const yStart = project3D(0, this.peaksData.y_range[0], 0);
        const yEnd = project3D(0, this.peaksData.y_range[1], 0);
        ctx.beginPath();
        ctx.moveTo(yStart.x, yStart.y);
        ctx.lineTo(yEnd.x, yEnd.y);
        ctx.stroke();
        
        // Z轴
        const zStart = project3D(0, 0, this.peaksData.z_range[0]);
        const zEnd = project3D(0, 0, this.peaksData.z_range[1]);
        ctx.beginPath();
        ctx.moveTo(zStart.x, zStart.y);
        ctx.lineTo(zEnd.x, zEnd.y);
        ctx.stroke();

        // 坐标轴刻度
        ctx.fillStyle = '#333333';
        ctx.font = 'bold 12px Arial';
        
        // X轴刻度
        for (let i = -3; i <= 3; i += 3) {
            const pos = project3D(i, 0, 0);
            ctx.fillText(i.toString(), pos.x - 5, pos.y + 15);
        }
        
        // Y轴刻度
        for (let i = -3; i <= 3; i += 3) {
            const pos = project3D(0, i, 0);
            ctx.fillText(i.toString(), pos.x - 15, pos.y + 3);
        }
        
        // Z轴刻度
        for (let i = -8; i <= 8; i += 8) {
            const pos = project3D(0, 0, i);
            ctx.fillText(i.toString(), pos.x - 20, pos.y + 3);
        }

        // 轴标签
        ctx.font = 'bold 16px Arial';
        const xLabel = project3D(3.5, 0, 0);
        ctx.fillText('X', xLabel.x, xLabel.y);
        
        const yLabel = project3D(0, 3.5, 0);
        ctx.fillText('Y', yLabel.x, yLabel.y);
        
        const zLabel = project3D(0, 0, 9);
        ctx.fillText('Z', zLabel.x, zLabel.y);

        // 绘制颜色条
        this.drawColorBar(ctx, width, height, minZ, maxZ);

        // 标题
        ctx.fillStyle = '#000000';
        ctx.font = 'bold 18px Arial';
        ctx.fillText('习题4：Peaks函数3D曲面图', width/2 - 100, 30);
    }

    // Viridis颜色映射
    getViridisColor(value) {
        // 简化的Viridis映射
        const colors = [
            { r: 68, g: 1, b: 84 },      // 深紫
            { r: 59, g: 82, b: 139 },    // 紫蓝
            { r: 33, g: 145, b: 140 },   // 青绿
            { r: 94, g: 201, b: 98 },    // 绿
            { r: 253, g: 231, b: 37 }    // 黄
        ];
        
        const index = value * (colors.length - 1);
        const i = Math.floor(index);
        const f = index - i;
        
        if (i >= colors.length - 1) {
            const c = colors[colors.length - 1];
            return `rgb(${c.r}, ${c.g}, ${c.b})`;
        }
        
        const c1 = colors[i];
        const c2 = colors[i + 1];
        
        const r = Math.round(c1.r + (c2.r - c1.r) * f);
        const g = Math.round(c1.g + (c2.g - c1.g) * f);
        const b = Math.round(c1.b + (c2.b - c1.b) * f);
        
        return `rgb(${r}, ${g}, ${b})`;
    }

    // 绘制颜色条
    drawColorBar(ctx, width, height) {
        const barWidth = 20;
        const barHeight = 200;
        const barX = width - 50;
        const barY = (height - barHeight) / 2;
        
        // 绘制颜色渐变
        const gradient = ctx.createLinearGradient(0, barY, 0, barY + barHeight);
        gradient.addColorStop(0, this.getViridisColor(1));
        gradient.addColorStop(0.5, this.getViridisColor(0.5));
        gradient.addColorStop(1, this.getViridisColor(0));
        
        ctx.fillStyle = gradient;
        ctx.fillRect(barX, barY, barWidth, barHeight);
        
        // 边框
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 1;
        ctx.strokeRect(barX, barY, barWidth, barHeight);
        
        // 刻度标签
        ctx.fillStyle = '#000000';
        ctx.font = '12px Arial';
        ctx.textAlign = 'left';
        
        ctx.fillText('8', barX + 25, barY + 5);
        ctx.fillText('0', barX + 25, barY + barHeight/2);
        ctx.fillText('-8', barX + 25, barY + barHeight - 5);
        
        // 标签
        ctx.save();
        ctx.translate(barX - 10, barY + barHeight/2);
        ctx.rotate(-Math.PI/2);
        ctx.textAlign = 'center';
        ctx.fillText('Z值', 0, 0);
        ctx.restore();
    }

    darkenColor(color, percent) {
        if (color.startsWith('rgba')) {
            // 处理 rgba 颜色
            const match = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
            if (match) {
                const [_, r, g, b, a = '1'] = match;
                const darken = (val) => Math.max(0, Math.floor(parseInt(val) * (1 - percent / 100)));
                return `rgba(${darken(r)}, ${darken(g)}, ${darken(b)}, ${a})`;
            }
            return color;
        } else {
            // 处理 hex 颜色
            const num = parseInt(color.replace("#", ""), 16);
            const amt = Math.round(2.55 * percent);
            const R = (num >> 16) - amt;
            const G = (num >> 8 & 0x00FF) - amt;
            const B = (num & 0x0000FF) - amt;
            return "#" + (0x1000000 + (R > 0 ? R : 0) * 0x10000 +
                (G > 0 ? G : 0) * 0x100 +
                (B > 0 ? B : 0))
                .toString(16).slice(1);
        }
    }

    // 事件处理
    initScrollEvents() {
        const backToTop = document.getElementById('backToTop');

        window.addEventListener('scroll', () => {
            if (window.pageYOffset > 300) {
                backToTop.classList.add('visible');
            } else {
                backToTop.classList.remove('visible');
            }
        });

        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                e.preventDefault();
                const target = document.querySelector(anchor.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth' });
                }
            });
        });
    }

    initCanvasEvents() {
        // 添加鼠标交互
        const canvases = document.querySelectorAll('canvas');
        canvases.forEach(canvas => {
            let isDragging = false;
            let startX, startY;
            
            canvas.addEventListener('mousedown', (e) => {
                isDragging = true;
                startX = e.clientX;
                startY = e.clientY;
            });
            
            canvas.addEventListener('mousemove', (e) => {
                if (!isDragging) return;
                // 可以添加拖拽旋转功能
            });
            
            canvas.addEventListener('mouseup', () => {
                isDragging = false;
            });
        });
    }

    // 控制函数
    resetBarView() {
        this.currentBarColorIndex = 0;
        this.init3DBarChart();
    }

    changeBarColor() {
        this.currentBarColorIndex = (this.currentBarColorIndex + 1) % this.barColors.length;
        this.init3DBarChart();
    }

    randomizeBarData() {
        // 随机生成2-11之间的整数
        this.barData.dz = this.barData.dz.map(() => Math.floor(Math.random() * 10) + 2);
        this.init3DBarChart();
    }

    toggleWave() {
        this.isPlaying = !this.isPlaying;
        const btn = document.getElementById('wave-play');
        
        if (this.isPlaying) {
            btn.textContent = '⏸️ 暂停';
            this.animateWave();
        } else {
            btn.textContent = '▶️ 播放';
            if (this.waveAnimation) {
                cancelAnimationFrame(this.waveAnimation);
            }
        }
    }

    resetWave() {
        this.isPlaying = false;
        this.waveData.frame = 0;
        document.getElementById('wave-play').textContent = '▶️ 播放';
        
        if (this.waveAnimation) {
            cancelAnimationFrame(this.waveAnimation);
        }
        
        this.initWaveAnimation();
    }

    changeWaveSpeed() {
        const speeds = [30, 50, 80, 100];
        const currentIndex = speeds.indexOf(this.waveSpeed);
        this.waveSpeed = speeds[(currentIndex + 1) % speeds.length];
    }

    resetGeo() {
        this.geoStyle = 'normal';
        this.initGeoMap();
    }

    toggleGeoStyle() {
        this.geoStyle = this.geoStyle === 'normal' ? 'satellite' : 'normal';
        this.initGeoMap();
    }

    resetPeaksView() {
        this.currentPeaksColorIndex = 0;
        this.isWireframe = false;
        this.initPeaksSurface();
    }

    changePeaksColor() {
        this.currentPeaksColorIndex = (this.currentPeaksColorIndex + 1) % this.peaksColors.length;
        this.initPeaksSurface();
    }

    togglePeaksWireframe() {
        this.isWireframe = !this.isWireframe;
        this.initPeaksSurface();
    }
}

// 全局函数（供HTML调用）
let visualization;

function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function resetBarView() {
    visualization.resetBarView();
}

function changeBarColor() {
    visualization.changeBarColor();
}

function randomizeBarData() {
    visualization.randomizeBarData();
}

function toggleWave() {
    visualization.toggleWave();
}

function resetWave() {
    visualization.resetWave();
}

function changeWaveSpeed() {
    visualization.changeWaveSpeed();
}

function resetGeo() {
    visualization.resetGeo();
}

function toggleGeoStyle() {
    visualization.toggleGeoStyle();
}

function resetPeaksView() {
    visualization.resetPeaksView();
}

function changePeaksColor() {
    visualization.changePeaksColor();
}

function togglePeaksWireframe() {
    visualization.togglePeaksWireframe();
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    visualization = new Visualization3D();
});