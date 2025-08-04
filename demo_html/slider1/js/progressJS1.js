(function(window) {
    function Progress(
      target,
      {
        size = 10,
        min = 0,          // 新增最小值
        max = 100,        // 新增最大值
        val = null,       // 修改为null，默认为min值
        precision = 0,
        getVal = () => {},
        drag = true,
        direction = 'horizontal',
        tip = false
      } = {}
    ) {
      if (!target) return alert('必须指定实例对象的容器！')
      
      // 验证参数
      if (min >= max) return alert('最小值不能大于或等于最大值！');
      this.min = min;
      this.max = max;
      this.val = val !== null ? val : min; // 默认值为min
      
      this.container = document.querySelector(target);
      this.size = size;
      this.precision = precision;
      this.getVal = getVal;
      this.drag = drag;
      this.direction = direction;
      
      if (typeof tip === 'object') {
        this.tip = tip || {
          trigger: 'show',
          align: 'top'
        }
      } else if (typeof tip != 'boolean') {
        return alert('tip配置错误')
      }
      
      this.initialize();
    }
  
    Progress.prototype = {
      constructor: Progress,
      initialize: function() {
        if (
          this.size < 0 ||
          this.precision < 0 ||
          this.precision > 4 ||
          (this.direction != 'horizontal' && this.direction != 'vertical') ||
          !this.container ||
          (typeof this.drag != 'boolean' && typeof this.drag != 'object')
        ) return alert('参数配置错误！');
        
        // 验证初始值范围
        if (this.val < this.min || this.val > this.max) {
          return alert('初始值超出范围！');
        }
        
        this.rander();
        this.renderLine();
      },
      
      // 计算当前值的百分比
      getPercent: function() {
        return ((this.val - this.min) / (this.max - this.min)) * 100;
      },
      
      // 根据百分比计算实际值
      getValueFromPercent: function(percent) {
        const value = this.min + ((this.max - this.min) * percent / 100);
        return +value.toFixed(this.precision);
      },
      
      rander: function() {
        this.bgBar = document.createElement('div');
        this.bgLine = document.createElement('div');
        this.btnTip = document.createElement('div');
  
        const { bgBar, container, bgLine, btnTip } = this;
  
        switch (this.direction) {
          case 'horizontal':
            bgBar.classList.add('ProgressBar');
            bgBar.style.height = this.size + 'px';
            bgBar.style.width = '100%';
            bgBar.style.borderRadius = this.size / 2 + 'px';
            bgLine.appendChild(btnTip);
            break;
          case 'vertical':
            bgBar.classList.add('ProgressBar');
            bgBar.style.width = this.size + 'px';
            bgBar.style.height = '100%';
            bgBar.style.borderRadius = this.size / 2 + 'px';
            btnTip.classList.add('vertical');
            bgLine.appendChild(btnTip);
            break;
        }
        
        btnTip.classList.add('btn');
        btnTip.style.width = this.size + 'px';
        btnTip.style.height = this.size + 'px';
        
        bgLine.classList.add('ProgressLine');
        bgLine.style.borderRadius = this.size / 2 + 'px';
        bgBar.appendChild(bgLine);
  
        container.appendChild(bgBar);
  
        if (this.drag) {
          this.Dragdrop();
        } else {
          this.btnTip.classList.add('disable');
        }
        
        if (this.tip || typeof this.tip === 'object') this.openTip();
        this.onLoading();
      },
  
      Dragdrop: function() {
        const bgBar = this.bgBar;
        const mothes = e => {
          this.getPos(e);
        }
  
        bgBar.addEventListener('mousedown', e => {
          document.addEventListener('mousemove', mothes);
          this.getPos(e);
        });
        document.addEventListener('mouseup', e => {
          document.removeEventListener('mousemove', mothes);
        });
        bgBar.addEventListener('touchstart', e => {
          document.addEventListener('touchmove', mothes);
          this.getPos(e);
        });
        document.addEventListener('touchend', e => {
          document.removeEventListener('touchmove', mothes);
        });
      },
  
      getPos: function(event) {
        if (typeof event.touches === 'undefined') {
          event.preventDefault();
          event.stopPropagation();
        }
        if (event.touches) event = event.touches[0];
        
        this.oldVal = this.val;
        let percent;
        
        switch (this.direction) {
          case 'horizontal':
            let clX = event.clientX + this.size / 2;
            let bgBarW = this.bgBar.clientWidth;
            let bgBarLeft = this.getElementLeft(this.bgBar);
            percent = ((clX - bgBarLeft - this.size) / (bgBarW - this.size)) * 100;
            break;
          case 'vertical':
            let clY = event.clientY + this.size / 2;
            let bgBarH = this.bgBar.clientHeight;
            let bgBarTop = this.getElementTop(this.bgBar);
            percent = 100 - ((clY - bgBarTop - this.size) / (bgBarH - this.size)) * 100;
            break;
        }
  
        percent = Math.max(0, percent);
        percent = Math.min(100, percent);
        
        // 根据百分比计算实际值
        this.val = this.getValueFromPercent(percent);
        
        this.renderLine();
        this.eventVal();
      },
  
      getElementLeft: function(element) {
        let { offsetLeft, offsetParent } = element;
        while (offsetParent !== null) {
          offsetLeft += offsetParent.offsetLeft;
          offsetParent = offsetParent.offsetParent;
        }
        return offsetLeft;
      },
      
      getElementTop: function(element) {
        let { offsetTop, offsetParent } = element;
        while (offsetParent !== null) {
          offsetTop += offsetParent.offsetTop;
          offsetParent = offsetParent.offsetParent;
        }
        return offsetTop;
      },
      
      renderLine: function() {
        const percent = this.getPercent();
        
        switch (this.direction) {
          case 'horizontal':
            this.bgLine.style.width =
              ((this.bgBar.clientWidth - this.size) * percent) / 100 +
              this.size +
              'px';
            break;
          case 'vertical':
            this.bgLine.style.height =
              ((this.bgBar.clientHeight - this.size) * percent) / 100 +
              this.size +
              'px';
            break;
        }
      },
      
      eventVal: function() {
        if (this.oldVal === this.val) {
          return;
        }
        
        this.getVal && this.getVal(this);
        
        if (this.tip || typeof this.tip === 'object') {
          this.tipBox.innerText = `${this.val}`;
        }
      },
      
      updateVal: function(newVal) {
        if (newVal < this.min || newVal > this.max) {
          console.warn(`值必须在${this.min}到${this.max}之间`);
          return;
        }
        
        this.val = +newVal.toFixed(this.precision);
        this.renderLine();
        
        if (this.tip || typeof this.tip === 'object') {
          this.tipBox.innerText = `${this.val}`;
        }
      },
      
      openTip: function() {
        const btnTip = this.btnTip;
        this.tipBox = document.createElement('span');
        this.tipBox.classList.add('progressVal');
        this.tipBox.innerText = `${this.val}`;
        btnTip.appendChild(this.tipBox);
        this.tip.trigger && this.tipConfig();
      },
      
      tipConfig: function() {
        switch (this.tip.trigger) {
          case 'hover':
            this.tipBox.style.opacity = 0;
            this.bgBar.addEventListener(
              'mouseenter',
              () => (this.tipBox.style.opacity = 1)
            );
            this.bgBar.addEventListener(
              'mouseleave',
              () => (this.tipBox.style.opacity = 0)
            );
            this.bgBar.addEventListener(
              'touchstart',
              () => (this.tipBox.style.opacity = 1)
            );
            this.bgBar.addEventListener(
              'touchend',
              () => (this.tipBox.style.opacity = 0)
            );
            break;
          case 'show':
            this.tipBox.style.opacity = 1;
            break;
        }
  
        switch (this.tip.align) {
          case 'bottom':
            this.tipBox.classList.add('bottom');
            break;
          case 'left':
            this.tipBox.classList.add('left');
            break;
          case 'right':
            this.tipBox.classList.add('right');
            break;
        }
      },
      
      onLoading: function() {
        this.btnLoading = document.createElement('span');
        const { btnLoading, btnTip } = this;
        btnLoading.classList.add('loading');
        btnTip.appendChild(btnLoading);
        btnLoading.style.width = btnTip.offsetWidth + 'px';
        btnLoading.style.height = btnTip.offsetHeight + 'px';
      },
      
      onLoad: function(e, callback = () => {}) {
        if (typeof e !== 'boolean') return alert('onload配置错误');
        if (e) this.btnLoading.style.display = 'block';
        callback(this);
      },
      
      // 新方法：更新最小最大值
      updateRange: function(min, max) {
        if (min >= max) {
          console.warn('最小值不能大于或等于最大值');
          return;
        }
        
        this.min = min;
        this.max = max;
        
        // 确保当前值在新范围内
        if (this.val < min) this.val = min;
        if (this.val > max) this.val = max;
        
        this.renderLine();
        
        if (this.tip || typeof this.tip === 'object') {
          this.tipBox.innerText = `${this.val}`;
        }
      }
    }
  
    window.Progress = Progress;
  })(window);
  