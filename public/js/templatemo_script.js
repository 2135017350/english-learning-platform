
// 使用IIFE封装并传递jQuery
(function($) {
    $(document).ready(function(){
        /*
 * Dragonfruit Template
 * JavaScript 主文件
 */

        $(document).ready(function() {

            // 导航滚动效果
            $('.templatemo_topbar').singlePageNav({
                offset: 58,
                filter: ':not(.external)',
                updateHash: false
            });

            // 事件动画效果
            $(window).scroll(function() {
                var scrollPos = $(this).scrollTop();

                // 判断 Events 区域是否进入视图
                if ($('#templatemo_events').length) {
                    var eventsPos = $('#templatemo_events').offset().top;

                    // 当滚动到事件区域时添加动画
                    if (scrollPos >= eventsPos - 400) {
                        $('.event_animate_left').addClass('animate__fadeInLeft');
                        $('.event_animate_right').addClass('animate__fadeInRight');
                    }
                }
            });

            // 初始化幻灯片（如果存在）
            if ($('.banner').length) {
                $('.banner').unslider({
                    fluid: true,
                    dots: true,
                    speed: 500,
                    delay: 5000
                });
            }

            // 联系表单验证
            $('form').submit(function(event) {
                var valid = true;
                var name = $('#name').val();
                var email = $('#email').val();
                var subject = $('#subject').val();
                var message = $('#message').val();

                if (name.trim() === '') {
                    alert('Please enter your name');
                    $('#name').focus();
                    valid = false;
                } else if (email.trim() === '' || !isValidEmail(email)) {
                    alert('Please enter a valid email address');
                    $('#email').focus();
                    valid = false;
                } else if (subject.trim() === '') {
                    alert('Please enter a subject');
                    $('#subject').focus();
                    valid = false;
                } else if (message.trim() === '') {
                    alert('Please enter your message');
                    $('#message').focus();
                    valid = false;
                }

                if (!valid) {
                event.preventDefault();
                }
            });
        });
        console.log("TemplateMo scripts initialized");
    });
})(jQuery); // 确保作用域隔离
