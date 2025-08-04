(function(root, factory) {
    if (typeof define === 'function' && define.amd) {
      // AMD
      define([], factory);
    } else if (typeof module === 'object' && module.exports) {
      // CommonJS
      module.exports = factory();
    } else {
      // Browser globals
      root.ProgressDragger = factory();
    }
  }(this, function() {
    'use strict';
  
    // 默认配置
    const defaults = {
      values: [0, 20, 40, 60, 80, 100],  // 允许的值
      initialValue: 0,                   // 初始值
      container: null,                   // 容器元素或选择器
      width: '300px',                    // 进度条宽度
      height: '60px',                    // 容器高度
      showMarks: true,                   // 是否显示标记点
      showCurrentValue: true,            // 是否显示当前值
      onValueChange: null                // 值变化时的回调
    };
  
    class ProgressDragger {
      constructor(options) {
        this.config = Object.assign({}, defaults, options);
        this.currentValue = this.config.initialValue;
        this.isDragging = false;
        
        // 初始化
        this._init();
      }
  
      // 初始化方法
      _init() {
        // 获取或创建容器
        if (typeof this.config.container === 'string') {
          this.container = document.querySelector(this.config.container);
        } else {
          this.container = this.config.container;
        }
  
        if (!this.container) {
          console.error('ProgressDragger: Container element not found');
          return;
        }
  
        // 确保容器是空的
        this.container.innerHTML = '';
  
        // 设置容器样式
        this.container.style.width = this.config.width;
        this.container.style.height = this.config.height;
        this.container.style.position = 'relative';
        this.container.style.fontFamily = 'Arial, sans-serif';
  
        // 创建进度条结构
        this._createProgressElements();
  
        // 设置初始值
        this.setValue(this.config.initialValue, false);
  
        // 绑定事件
        this._bindEvents();
      }
  
      // 创建进度条DOM元素
      _createProgressElements() {
        // 进度条背景
        this.progressBar = document.createElement('div');
        this.progressBar.className = 'pd-progress-bar';
        this.progressBar.style.position = 'absolute';
        this.progressBar.style.width = '100%';
        this.progressBar.style.height = '8px';
        this.progressBar.style.backgroundColor = '#e0e0e0';
        this.progressBar.style.top = '20px';
        this.progressBar.style.borderRadius = '4px';
        this.container.appendChild(this.progressBar);
  
        // 进度条填充部分
        this.progressFilled = document.createElement('div');
        this.progressFilled.className = 'pd-progress-filled';
        this.progressFilled.style.position = 'absolute';
        this.progressFilled.style.height = '8px';
        this.progressFilled.style.backgroundColor = '#4CAF50';
        this.progressFilled.style.borderRadius = '4px';
        this.progressFilled.style.top = '20px';
        this.container.appendChild(this.progressFilled);
  
        // 滑块
        this.slider = document.createElement('div');
        this.slider.className = 'pd-slider';
        this.slider.style.position = 'absolute';
        this.slider.style.width = '20px';
        this.slider.style.height = '20px';
        this.slider.style.backgroundColor = '#4CAF50';
        this.slider.style.borderRadius = '50%';
        this.slider.style.top = '16px';
        this.slider.style.transform = 'translateX(-50%)';
        this.slider.style.cursor = 'pointer';
        this.slider.style.zIndex = '2';
        this.slider.style.boxShadow = '0 0 5px rgba(0,0,0,0.2)';
        this.container.appendChild(this.slider);
  
        // 标记点
        if (this.config.showMarks) {
          this.marksContainer = document.createElement('div');
          this.marksContainer.className = 'pd-marks';
          this.marksContainer.style.position = 'absolute';
          this.marksContainer.style.width = '100%';
          this.marksContainer.style.display = 'flex';
          this.marksContainer.style.justifyContent = 'space-between';
          this.marksContainer.style.top = '30px';
          this.container.appendChild(this.marksContainer);
  
          this.config.values.forEach(value => {
            const mark = document.createElement('span');
            mark.className = 'pd-mark';
            mark.setAttribute('data-value', value);
            mark.textContent = value;
            mark.style.cursor = 'pointer';
            mark.style.padding = '5px';
            mark.style.userSelect = 'none';
            mark.style.fontSize = '12px';
            mark.style.color = '#666';
            mark.style.position = 'relative';
            mark.style.textAlign = 'center';
            mark.style.width = '20px';
  
            // 添加标记点下方的小线
            const line = document.createElement('span');
            line.style.position = 'absolute';
            line.style.width = '2px';
            line.style.height = '10px';
            line.style.backgroundColor = '#999';
            line.style.top = '-15px';
            line.style.left = '50%';
            line.style.transform = 'translateX(-50%)';
            mark.appendChild(line);
  
            this.marksContainer.appendChild(mark);
          });
        }
  
        // 当前值显示
        if (this.config.showCurrentValue) {
          this.currentValueContainer = document.createElement('div');
          this.currentValueContainer.className = 'pd-current-value';
          this.currentValueContainer.style.textAlign = 'center';
          this.currentValueContainer.style.marginTop = '50px';
          this.currentValueContainer.style.fontSize = '18px';
          this.currentValueContainer.style.color = '#4CAF50';
          this.currentValueContainer.innerHTML = '当前值: <span class="pd-value">0</span>';
          this.container.appendChild(this.currentValueContainer);
          this.valueDisplay = this.container.querySelector('.pd-value');
        }
      }
  
      // 绑定事件
      _bindEvents() {
        // 滑块拖动
        this.slider.addEventListener('mousedown', (e) => {
          this.isDragging = true;
          this.slider.style.transform = 'translateX(-50%) scale(1.2)';
          document.addEventListener('mousemove', this._onMouseMove);
          document.addEventListener('mouseup', this._onMouseUp);
          e.preventDefault();
        });
  
        // 进度条点击
        this.progressBar.addEventListener('click', (e) => {
          const rect = this.progressBar.getBoundingClientRect();
          const newPosition = e.clientX - rect.left;
          const percentage = (newPosition / rect.width) * 100;
          this.setValue(percentage);
        });
  
        // 标记点点击
        if (this.marksContainer) {
          this.marksContainer.querySelectorAll('.pd-mark').forEach(mark => {
            mark.addEventListener('click', () => {
              const value = parseInt(mark.getAttribute('data-value'));
              this.setValue(value);
            });
          });
        }
  
        // 键盘控制
        document.addEventListener('keydown', (e) => {
          if (e.target === this.slider || e.target === this.progressBar || 
              (this.marksContainer && e.target.classList.contains('pd-mark'))) {
            const currentIndex = this.config.values.indexOf(this.currentValue);
            
            if (e.key === 'ArrowRight' && currentIndex < this.config.values.length - 1) {
              this.setValue(this.config.values[currentIndex + 1]);
            } else if (e.key === 'ArrowLeft' && currentIndex > 0) {
              this.setValue(this.config.values[currentIndex - 1]);
            }
          }
        });
  
        // 保存this引用用于事件处理器
        this._onMouseMove = this._onMouseMove.bind(this);
        this._onMouseUp = this._onMouseUp.bind(this);
      }
  
      // 鼠标移动事件处理
      _onMouseMove(e) {
        if (!this.isDragging) return;
        
        const rect = this.progressBar.getBoundingClientRect();
        let newPosition = e.clientX - rect.left;
        newPosition = Math.max(0, Math.min(newPosition, rect.width));
        
        const percentage = (newPosition / rect.width) * 100;
        this.setValue(percentage);
      }
  
      // 鼠标松开事件处理
      _onMouseUp() {
        this.isDragging = false;
        this.slider.style.transform = 'translateX(-50%)';
        document.removeEventListener('mousemove', this._onMouseMove);
        document.removeEventListener('mouseup', this._onMouseUp);
      }
  
      // 设置值
      setValue(value, triggerEvent = true) {
        // 找到最接近的允许值
        const closest = this.config.values.reduce((prev, curr) => {
          return (Math.abs(curr - value) < Math.abs(prev - value) ? curr : prev);
        });
        
        this.currentValue = closest;
        const percentage = closest / 100;
        const barWidth = this.progressBar.offsetWidth;
        const newPosition = percentage * barWidth;
        
        // 更新UI
        this.slider.style.left = newPosition + 'px';
        this.progressFilled.style.width = newPosition + 'px';
        
        // 更新当前值显示
        if (this.valueDisplay) {
          this.valueDisplay.textContent = closest;
        }
        
        // 更新标记点状态
        if (this.marksContainer) {
          const marks = this.marksContainer.querySelectorAll('.pd-mark');
          marks.forEach(mark => {
            mark.classList.remove('pd-active');
            if (parseInt(mark.getAttribute('data-value')) === closest) {
              mark.classList.add('pd-active');
            }
          });
        }
        
        // 触发回调或事件
        if (triggerEvent) {
          if (typeof this.config.onValueChange === 'function') {
            this.config.onValueChange(closest);
          }
          const event = new CustomEvent('pd-value-change', { 
            detail: { value: closest }
          });
          this.container.dispatchEvent(event);
        }
      }
  
      // 获取当前值
      getValue() {
        return this.currentValue;
      }
  
      // 销毁插件
      destroy() {
        document.removeEventListener('mousemove', this._onMouseMove);
        document.removeEventListener('mouseup', this._onMouseUp);
        this.container.innerHTML = '';
        this.container.style = '';
      }
    }
  
    return ProgressDragger;
  }));
  