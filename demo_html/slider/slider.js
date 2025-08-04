(function($) {
    $.fn.jSlider = function(options) {
        // 默认配置
        const defaults = {
            min: 0,           // 最小值
            max: 100,         // 最大值
            step: 1,          // 步长
            value: 50,        // 初始值
            showTip: true,    // 是否显示提示
            theme: '#1E9FFF', // 主题色(Layui蓝)
            disabled: false,  // 是否禁用
            animate: true,    // 是否启用动画
            duration: 200,    // 动画持续时间(ms)
            onChange: null    // 值变化回调函数
        };

        // 合并用户配置与默认配置
        const settings = $.extend({}, defaults, options);

        return this.each(function() {
            const $container = $(this);
            let isDragging = false;
            let startX, startLeft, sliderWidth;

            // 确保容器有基本样式
            $container.addClass('jslider-container').css({
                position: 'relative',
                height: '6px',
                borderRadius: '3px',
                backgroundColor: '#e2e2e2',
                margin: '20px 0',
                cursor: settings.disabled ? 'not-allowed' : 'pointer'
            });

            // 创建背景进度条
            const $progress = $('<div class="jslider-progress">').css({
                position: 'absolute',
                height: '100%',
                borderRadius: '3px',
                backgroundColor: settings.theme,
                width: (settings.value - settings.min) / (settings.max - settings.min) * 100 + '%',
                transition: settings.animate ? `width ${settings.duration}ms ease-out` : 'none'
            }).appendTo($container);

            // 创建滑块按钮
            const $slider = $('<div class="jslider-button">').css({
                position: 'absolute',
                width: '20px',
                height: '20px',
                borderRadius: '50%',
                backgroundColor: 'white',
                border: '2px solid ' + settings.theme,
                top: '-8px',
                left: (settings.value - settings.min) / (settings.max - settings.min) * 100 + '%',
                cursor: settings.disabled ? 'not-allowed' : 'grab',
                boxShadow: '0 0 5px rgba(0,0,0,0.2)',
                zIndex: 2,
                transition: settings.animate ? `left ${settings.duration}ms ease-out` : 'none'
            }).appendTo($container);

            // 创建提示工具
            if (settings.showTip) {
                const $tip = $('<div class="jslider-tip">').text(settings.value).css({
                    position: 'absolute',
                    top: '-30px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    backgroundColor: '#666',
                    color: 'white',
                    padding: '2px 8px',
                    borderRadius: '2px',
                    fontSize: '12px',
                    display: 'none',
                    transition: settings.animate ? 'opacity 0.1s ease-out' : 'none'
                }).appendTo($slider);

                $slider.hover(
                    function() { $tip.fadeIn(100); },
                    function() { if(!isDragging) $tip.fadeOut(100); }
                );
            }

            // 禁用状态处理
            if (settings.disabled) {
                $slider.css({
                    borderColor: '#c2c2c2',
                    opacity: 0.6
                });
                $progress.css({
                    backgroundColor: '#c2c2c2'
                });
                return;
            }

            // 计算当前值百分比
            function calculateValue(percentage) {
                let value = settings.min + (settings.max - settings.min) * percentage / 100;
                value = Math.round(value / settings.step) * settings.step;
                return Math.max(settings.min, Math.min(settings.max, value));
            }

            // 更新滑块位置和值
            function updateSlider(leftPercentage, triggerCallback = true) {
                const newValue = calculateValue(leftPercentage);
                const newPercentage = (newValue - settings.min) / (settings.max - settings.min) * 100;

                // 禁用动画时直接设置CSS
                if (!settings.animate || isDragging) {
                    $progress.css('width', newPercentage + '%');
                    $slider.css('left', newPercentage + '%');
                } else {
                    // 使用jQuery动画
                    $progress.stop(true).animate({ width: newPercentage + '%' }, settings.duration);
                    $slider.stop(true).animate({ left: newPercentage + '%' }, {
                        duration: settings.duration,
                        easing: 'swing',
                        step: function() {
                            // 动画过程中更新提示
                            if (settings.showTip) {
                                const currentPercentage = parseFloat($(this).css('left'));
                                const currentValue = calculateValue(currentPercentage);
                                $(this).find('.jslider-tip').text(currentValue);
                            }
                        },
                        complete: function() {
                            // 动画结束后确保精确值
                            $(this).css('left', newPercentage + '%');
                            if (triggerCallback && settings.onChange && newValue != settings.value) {
                                settings.onChange(newValue);
                            }
                        }
                    });
                }

                // 立即更新值（动画过程中会逐步接近）
                settings.value = newValue;
                $container.attr('data-value', newValue);
                
                if (settings.showTip && !settings.animate) {
                    $slider.find('.jslider-tip').text(newValue);
                }
                
                // 非动画或拖动时立即触发回调
                if ((!settings.animate || isDragging) && triggerCallback && settings.onChange && newValue != settings.value) {
                    settings.onChange(newValue);
                }
            }

            // 鼠标/触摸事件处理
            function startDrag(e) {
                e.preventDefault();
                isDragging = true;
                sliderWidth = $container.width();
                startX = e.pageX || e.originalEvent.touches[0].pageX;
                startLeft = parseFloat($slider.css('left'));
                
                // 拖动时禁用动画
                $progress.css('transition', 'none');
                $slider.css({
                    cursor: 'grabbing',
                    transition: 'none'
                });
                
                $(document).on('mousemove touchmove', drag);
                $(document).on('mouseup touchend', endDrag);
            }

            function drag(e) {
                if (!isDragging) return;
                
                const currentX = e.pageX || e.originalEvent.touches[0].pageX;
                const diffX = currentX - startX;
                const newLeftPercentage = Math.max(0, Math.min(100, startLeft + diffX / sliderWidth * 100));
                
                updateSlider(newLeftPercentage);
            }

            function endDrag() {
                isDragging = false;
                
                // 拖动结束后恢复动画
                if (settings.animate) {
                    $progress.css('transition', `width ${settings.duration}ms ease-out`);
                    $slider.css({
                        cursor: 'grab',
                        transition: `left ${settings.duration}ms ease-out`
                    });
                } else {
                    $slider.css('cursor', 'grab');
                }
                
                $(document).off('mousemove touchmove', drag);
                $(document).off('mouseup touchend', endDrag);
                
                if (settings.showTip) {
                    $slider.find('.jslider-tip').fadeOut(100);
                }
            }

            // 点击进度条直接跳转
            $container.on('click', function(e) {
                if (!isDragging && e.target === this) {
                    const offsetX = e.pageX - $container.offset().left;
                    const newPercentage = offsetX / $container.width() * 100;
                    updateSlider(newPercentage);
                }
            });

            // 绑定滑块拖动事件
            $slider.on('mousedown touchstart', startDrag);

            // 公开方法
            $container.data('jSlider', {
                setValue: function(value) {
                    const percentage = (value - settings.min) / (settings.max - settings.min) * 100;
                    updateSlider(percentage, false);
                },
                getValue: function() {
                    return settings.value;
                },
                disable: function() {
                    settings.disabled = true;
                    $container.css('cursor', 'not-allowed');
                    $slider.css({
                        cursor: 'not-allowed',
                        borderColor: '#c2c2c2'
                    });
                    $progress.css('backgroundColor', '#c2c2c2');
                    $slider.off('mousedown touchstart', startDrag);
                },
                enable: function() {
                    settings.disabled = false;
                    $container.css('cursor', 'pointer');
                    $slider.css({
                        cursor: 'grab',
                        borderColor: settings.theme
                    });
                    $progress.css('backgroundColor', settings.theme);
                    $slider.on('mousedown touchstart', startDrag);
                },
                setOption: function(option, value) {
                    settings[option] = value;
                    // 特别处理动画相关CSS
                    if (option === 'animate' || option === 'duration') {
                        const duration = settings.animate ? settings.duration + 'ms' : '0ms';
                        $progress.css('transition', `width ${duration} ease-out`);
                        $slider.css('transition', `left ${duration} ease-out`);
                    }
                    // 特别处理主题颜色
                    if (option === 'theme') {
                        $progress.css('backgroundColor', value);
                        $slider.css('borderColor', value);
                    }
                }
            });
        });
    };
})(jQuery);
