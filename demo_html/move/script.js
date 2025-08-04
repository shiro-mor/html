const svg = document.getElementById('svg');

// 创建连接左侧立方体的线
const leftLine = document.createElementNS("http://www.w3.org/2000/svg", "line");
leftLine.setAttribute("x1", "15%"); // 起点x坐标
leftLine.setAttribute("y1", "40%"); // 起点y坐标
leftLine.setAttribute("x2", "35%"); // 终点x坐标
leftLine.setAttribute("y2", "40%"); // 终点y坐标
leftLine.setAttribute("stroke", "#ffffff");
leftLine.setAttribute("stroke-width", "2");
svg.appendChild(leftLine);

// 创建连接右侧球体的线
const rightLine = document.createElementNS("http://www.w3.org/2000/svg", "line");
rightLine.setAttribute("x1", "65%"); // 起点x坐标
rightLine.setAttribute("y1", "40%"); // 起点y坐标
rightLine.setAttribute("x2", "85%"); // 终点x坐标
rightLine.setAttribute("y2", "40%"); // 终点y坐标
rightLine.setAttribute("stroke", "#ffffff");
rightLine.setAttribute("stroke-width", "2");
svg.appendChild(rightLine);

// 动画效果
function createMovingPoint(cx, cy) {
    const point = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    point.setAttribute("r", 5); // 半径
    point.setAttribute("cx", cx); // 初始化x坐标
    point.setAttribute("cy", cy); // 初始化y坐标
    point.setAttribute("fill", "#00ff00");
    svg.appendChild(point);

    movePoint(point, 30, 90); // 动画：从左边移动到右边
}

function movePoint(point, startX, endX) {
    let x = startX;
    let duration = 2000; // 持续时间
    let startTime;

    function animate(timestamp) {
        if (!startTime) startTime = timestamp;
        const elapsed = timestamp - startTime;
        const progress = Math.min(elapsed / duration, 1);

        // 更新点的x坐标
        point.setAttribute('cx', startX + (endX - startX) * progress);

        if (progress < 1) {
            requestAnimationFrame(animate);
        } else {
            // 动画结束，复位
            point.setAttribute('cx', startX);
            requestAnimationFrame(() => movePoint(point, startX, endX));
        }
    }

    requestAnimationFrame(animate);
}

// 创建多个点的移动动画
createMovingPoint(10, 40); // 左侧点
createMovingPoint(70, 40); // 右侧点
