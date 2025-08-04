(function() {
    var Drawer = Class.create();
    Drawer.prototype = {
        $drawer : null,
        settings : {},
        isOpen : false,
        isLoading : false,

        initialize: function(drawer, options) {
            this.$drawer = $(drawer);
            this.settings = Object.extend({}, options || {});
            this.init();
        },

        init: function() {
            $drawer.addClass('drawer drawer-' + settings.position);
            
            // 设置尺寸
            if (settings.position === 'left' || settings.position === 'right') {
                $drawer.css('width', settings.width);
            } else {
                $drawer.css('height', settings.height);
            }

            // 添加内容结构
            $drawer.html(`
                <div class="drawer-content">
                    ${settings.content || ''}
                </div>
            `);

            // 添加遮罩
            if (settings.overlay) {
                $('body').append('<div class="drawer-overlay"></div>');
            }

            bindEvents();
    
        },

        // 事件绑定（保持原有逻辑）
         bindEvents: function() {
            const $overlay = $('.drawer-overlay');

            // 外部控制按钮
            if (settings.toggleBtn) {
                $(settings.toggleBtn).on('click', $this.toggle);
            }

            // 遮罩点击关闭
            if (settings.closeOnOverlayClick) {
                $overlay.on('click', $this.close);
            }

            // ESC键关闭
            if (settings.closeOnEsc) {
                $(document).on('keyup.drawer', (e) => {
                    if (e.key === "Escape" && isOpen) $this.close();
                });
            }
         },

         
        loadContent: function() {
        // 内容加载
            const $this = this;
            $drawer.find('.drawer-content').html(`<div class="drawer-loading">${settings.loadingText}</div>`);
            if (!url) return;

            isLoading = true;
            const iframe = document.createElement('iframe');
            iframe.src = $this._buildUrlWithParams(url, settings.params);
            iframe.onload = () => isLoading = false;
            $drawer.find('.drawer-content').html(iframe);
        },

        // URL参数构建
        _buildUrlWithParams: function(baseUrl, params) {
            const urlObj = new URL(baseUrl, window.location.origin);
            Object.keys(params).forEach(key => {
                urlObj.searchParams.append(key, params[key]);
            });
            return urlObj.toString();
        },

        // 打开抽屉
        open: function() {
        
            if (isOpen) return;
            
            this.loadContent();
            $drawer.css('display', 'block').animate({ 
                [settings.position === 'left' ? 'left' : 'right']: 0 
            }, settings.animateSpeed);
            
            if (settings.overlay) $('.drawer-overlay').addClass('active');
            isOpen = true;
            if (settings.onOpen) settings.onOpen.call(this);
        },

        // 关闭抽屉
        close: function() {
        
            if (!isOpen) return;
            
            $drawer.animate({ 
                [settings.position === 'left' ? 'left' : 'right']: `-=${settings.width}` 
            }, settings.animateSpeed, () => $drawer.hide());
            if (settings.overlay) $('.drawer-overlay').removeClass('active');
            isOpen = false;
            if (settings.onClose) settings.onClose.call(this);
        },


        toggle: function() {
            isOpen ? $this.close() : $this.open();
        },

        // 状态获取
        isOpen: function() {
            return isOpen;
        },

        // 销毁抽屉
        destroy: function() {
            $(document).off('keyup.drawer');
            if (settings.overlay) $('.drawer-overlay').remove();
            $drawer.removeData('drawer-instance').empty();
        }

    };

})();