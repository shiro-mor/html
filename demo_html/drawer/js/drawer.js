$(document).ready(function() {
    // 初始化右侧抽屉
    const rightDrawer = $('#rightDrawer').drawer('/echart/柱状图.html', {
        position: 'right',
        width: '600px',
        params: {
            name: '柱状图'
        },
        toggleBtn: '#toggleDrawer'
    });


    // const draver = new Drawer($('#rightDrawer'), '/echart/柱状图.html', {
    //     position: 'right',
    //     width: '600px',
    //     params: {
    //         name: '柱状图'
    //     },
    //     toggleBtn: '#toggleDrawer'
    // });

    

});
// console.log(draver instanceof Drawer); // 应该输出 true
// console.log(draver.open); // 应该显示函数定义


