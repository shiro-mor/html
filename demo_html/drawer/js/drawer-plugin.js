/**
 * JavaScript Drawer Plugin
 * @version 1.0.0
 * @license MIT
 */
class Drawer {
    /**
     * 构造函数
     * @param {Object} options - 配置选项
     * @param {string} [options.position='right'] - 抽屉位置 (right|left|top|bottom)
     * @param {string} [options.width='300px'] - 宽度 (适用于左右位置)
     * @param {string} [options.height='300px'] - 高度 (适用于上下位置) 
     * @param {boolean} [options.overlay=true] - 是否显示遮罩层
     * @param {boolean} [options.closeOnClickOutside=true] - 点击外部是否关闭
     * @param {boolean} [options.closeOnEsc=true] - 按ESC键是否关闭
     * @param {string} [options.transition='ease'] - 过渡动画 (ease|linear|cubic-bezier())
     * @param {number} [options.duration=300] - 动画持续时间(ms)
     * @param {string} [options.content=''] - 抽屉内容(HTML字符串)
     * @param {string} [options.title=''] - 抽屉标题
     * @param {string} [options.className=''] - 自定义CSS类名
     */
    constructor(options = {}) {
        // 合并默认配置
        this.config = {
            position: 'right',
            width: '300px',
            height: '300px',
            overlay: true,
            closeOnClickOutside: true,
            closeOnEsc: true,
            transition: 'ease',
            duration: 300,
            content: '',
            title: '',
            className: '',
            ...options
        };
        
        this.isOpen = false;
        this.drawerElement = null;
        this.overlayElement = null;
        
        // 初始化
        this._init();
        this._injectStyles();
    }
    
    /**
     * 初始化抽屉元素
     * @private
     */
    _init() {
        // 创建抽屉元素
        this.drawerElement = document.createElement('div');
        this.drawerElement.className = `drawer drawer-${this.config.position} ${this.config.className}`;
        
        // 设置位置和尺寸
        if (this.config.position === 'right' || this.config.position === 'left') {
            this.drawerElement.style.width = this.config.width;
        } else {
            this.drawerElement.style.height = this.config.height;
        }
        
        // 设置过渡动画
        this.drawerElement.style.transition = 
            `transform ${this.config.duration}ms ${this.config.transition}`;
        
        // 添加内容结构
        const hasTitle = this.config.title.trim().length > 0;
        const header = hasTitle ? `
            <div class="drawer-header">
                <h3>${this.config.title}</h3>
                <button class="drawer-close">&times;</button>
            </div>
        ` : '';
        
        this.drawerElement.innerHTML = `
            ${header}
            <div class="drawer-body">${this.config.content}</div>
        `;
        
        // 如果没有标题但有关闭按钮
        if (!hasTitle) {
            const closeBtn = document.createElement('button');
            closeBtn.className = 'drawer-close';
            closeBtn.innerHTML = '&times;';
            this.drawerElement.prepend(closeBtn);
        }
        
        document.body.appendChild(this.drawerElement);
        
        // 创建遮罩层
        if (this.config.overlay) {
            this.overlayElement = document.createElement('div');
            this.overlayElement.className = 'drawer-overlay';
            this.overlayElement.style.transition = 
                `opacity ${this.config.duration}ms ${this.config.transition}`;
            document.body.appendChild(this.overlayElement);
        }
        
        // 绑定事件
        this._bindEvents();
    }
    
    /**
     * 注入CSS样式
     * @private
     */
    _injectStyles() {
        const styleId = 'drawer-plugin-styles';
        
        // 如果样式已经存在，则不再重复添加
        if (document.getElementById(styleId)) return;
        
        const style = document.createElement('style');
        style.id = styleId;
        style.textContent = `
            .drawer {
                position: fixed;
                background: #fff;
                box-shadow: 0 0 20px rgba(0, 0, 0, 0.2);
                z-index: 1000;
                overflow: auto;
            }
            
            /* 右侧抽屉 */
            .drawer-right {
                top: 0;
                right: 0;
                height: 100%;
                transform: translateX(100%);
            }
            
            .drawer-right.open {
                transform: translateX(0);
            }
            
            /* 左侧抽屉 */
            .drawer-left {
                top: 0;
                left: 0;
                height: 100%;
                transform: translateX(-100%);
            }
            
            .drawer-left.open {
                transform: translateX(0);
            }
            
            /* 顶部抽屉 */
            .drawer-top {
                top: 0;
                left: 0;
                right: 0;
                width: 100%;
                transform: translateY(-100%);
            }
            
            .drawer-top.open {
                transform: translateY(0);
            }
            
            /* 底部抽屉 */
            .drawer-bottom {
                bottom: 0;
                left: 0;
                right: 0;
                width: 100%;
                transform: translateY(100%);
            }
            
            .drawer-bottom.open {
                transform: translateY(0);
            }
            
            /* 遮罩层 */
            .drawer-overlay {
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background-color: rgba(0, 0, 0, 0.5);
                z-index: 999;
                opacity: 0;
                visibility: hidden;
            }
            
            .drawer-overlay.show {
                opacity: 1;
                visibility: visible;
            }
            
            /* 头部样式 */
            .drawer-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 15px 20px;
                border-bottom: 1px solid #eee;
            }
            
            .drawer-header h3 {
                margin: 0;
                font-size: 18px;
            }
            
            /* 内容区域 */
            .drawer-body {
                padding: 20px;
            }
            
            /* 关闭按钮 */
            .drawer-close {
                background: none;
                border: none;
                font-size: 24px;
                line-height: 1;
                cursor: pointer;
                color: #666;
                padding: 5px;
            }
            
            .drawer-close:hover {
                color: #333;
            }
        `;
        
        document.head.appendChild(style);
    }
    
    /**
     * 绑定事件
     * @private
     */
    _bindEvents() {
        const closeBtn = this.drawerElement.querySelector('.drawer-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.close());
        }
        
        if (this.overlayElement && this.config.closeOnClickOutside) {
            this.overlayElement.addEventListener('click', () => this.close());
        }
        
        if (this.config.closeOnEsc) {
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && this.isOpen) {
                    this.close();
                }
            });
        }
    }
    
    /**
     * 打开抽屉
     * @param {string} [content] - 可选的新内容
     */
    open(content) {
        if (content) {
            this.setContent(content);
        }
        
        this.drawerElement.classList.add('open');
        
        if (this.overlayElement) {
            this.overlayElement.classList.add('show');
        }
        
        document.body.style.overflow = 'hidden';
        this.isOpen = true;
    }
    
    /**
     * 关闭抽屉
     */
    close() {
        this.drawerElement.classList.remove('open');
        
        if (this.overlayElement) {
            this.overlayElement.classList.remove('show');
        }
        
        document.body.style.overflow = '';
        this.isOpen = false;
    }
    
    /**
     * 切换抽屉状态
     */
    toggle() {
        this.isOpen ? this.close() : this.open();
    }
    
    /**
     * 更新抽屉内容
     * @param {string} content - 新的HTML内容
     */
    setContent(content) {
        const body = this.drawerElement.querySelector('.drawer-body');
        if (body) {
            body.innerHTML = content;
        }
    }
    
    /**
     * 更新抽屉标题
     * @param {string} title - 新的标题
     */
    setTitle(title) {
        const header = this.drawerElement.querySelector('.drawer-header');
        if (header) {
            const titleElement = header.querySelector('h3');
            if (titleElement) {
                titleElement.textContent = title;
            }
        }
    }
    
    /**
     * 销毁抽屉实例
     */
    destroy() {
        if (this.drawerElement && this.drawerElement.parentNode) {
            this.drawerElement.parentNode.removeChild(this.drawerElement);
        }
        
        if (this.overlayElement && this.overlayElement.parentNode) {
            this.overlayElement.parentNode.removeChild(this.overlayElement);
        }
        
        document.body.style.overflow = '';
    }
}

// 导出为全局变量
window.Drawer = Drawer;
