(function($) {
    // CSS加载逻辑保持不变
    // var win = window;
    // if (window.cssToWindow) {
    //     var link;
    //     win = window.cssToWindow;
    //     link = win.document.getElementById('drawerCss');
    //     if (!link) {
    //         link = win.document.head.appendChild(win.document.createElement('link'));
    //         link.rel = 'stylesheet';
    //         link.id = 'drawerCss';
    //     }
    //     link.href = 'src/base/plugins/module/drawer/css/drawer.css?v=' + v;
    // } else {
    //     includecss(baseModulePath + 'drawer/css/drawer.css');
    // }

    // 默认配置（保持原样）
    const defaults = {
        position: 'right',
        width: '400px',
        height: '300px',
        overlay: true,
        closeOnEsc: true,
        closeOnOverlayClick: true,
        content: '',
        toggleBtn: null,
        animateSpeed: 200,
        loadingText: '加载中...',
        params: {},
        onOpen: null,
        onClose: null
    };

    // 构造函数模式
    function Drawer($element, url, options) {
        const $this = this;
        const $drawer = $element;
        const settings = $.extend({}, defaults, options);
        let isOpen = false;
        let isLoading = false;

        // 初始化方法（私有）
        function init() {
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
        }

        // 事件绑定（保持原有逻辑）
        function bindEvents() {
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
        }

        // 内容加载（保持原有逻辑）
        this.loadContent = function() {
            $drawer.find('.drawer-content').html(`<div class="drawer-loading">${settings.loadingText}</div>`);
            if (!url) return;

            isLoading = true;
            const iframe = document.createElement('iframe');
            iframe.src = $this._buildUrlWithParams(url, settings.params);
            iframe.onload = () => isLoading = false;
            $drawer.find('.drawer-content').html(iframe);
        };

        // URL参数构建
        this._buildUrlWithParams = function(baseUrl, params) {
            const urlObj = new URL(baseUrl, window.location.origin);
            Object.keys(params).forEach(key => {
                urlObj.searchParams.append(key, params[key]);
            });
            return urlObj.toString();
        };

        // 打开抽屉
        this.open = function() {
            if (isOpen) return;
            
            this.loadContent();
            $drawer.css('display', 'block').animate({ 
                [settings.position === 'left' ? 'left' : 'right']: 0 
            }, settings.animateSpeed);
            
            if (settings.overlay) $('.drawer-overlay').addClass('active');
            isOpen = true;
            if (settings.onOpen) settings.onOpen.call(this);
        };

        // 关闭抽屉
        this.close = function() {
            if (!isOpen) return;
            
            $drawer.animate({ 
                [settings.position === 'left' ? 'left' : 'right']: `-=${settings.width}` 
            }, settings.animateSpeed, () => $drawer.hide());
            if (settings.overlay) $('.drawer-overlay').removeClass('active');
            isOpen = false;
            if (settings.onClose) settings.onClose.call(this);
        };

        // 切换状态
        this.toggle = function() {
            isOpen ? $this.close() : $this.open();
        };

        // 状态获取
        this.isOpen = function() {
            return isOpen;
        };

        // 销毁抽屉
        this.destroy = function() {
            $(document).off('keyup.drawer');
            if (settings.overlay) $('.drawer-overlay').remove();
            $drawer.removeData('drawer-instance').empty();
        };

        // 初始化
        init();
    }


    

    // jQuery插件接口
    $.fn.drawer = function(url, options) {
        // 如果第一个参数是方法名
        if (typeof url === 'string' && ['open', 'close', 'toggle', 'destroy'].includes(url)) {
            const instance = this.data('drawer-instance');
            if (instance && instance[url]) return instance[url]();
            return this;
        }

        // 正常初始化
        return this.each(function() {
            const instance = new Drawer($(this), url, options);
            $(this).data('drawer-instance', instance);
        });
    };
})(jQuery); 
