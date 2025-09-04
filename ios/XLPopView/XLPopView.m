//
//  XLPopView.m
//  TipRect
//
//  Created by Jellyfish on 16/8/8.
//  Copyright © 2016年 Jellyfish. All rights reserved.
//

#import "XLPopView.h"
#import "UIView+Extension.h"
#import "UIImage+GIF.h"

#define SCREEN_WIDTH [UIScreen mainScreen].bounds.size.width
#define SCREEN_HEIGHT [UIScreen mainScreen].bounds.size.height

#define PRESENTATION_ANIMATION_DURATION 0.5
#define DISMISS_ANIMATION_DURATION 0.5

@interface XLPopView ()

/** 弹出框里面承载容器的视图 */
@property (nonatomic, weak) UIImageView *containerView;
@property(nonatomic, assign) BOOL cancelState;
@property(nonatomic, strong) UIButton *donAgreeCancleBtn;
@end

@implementation XLPopView

- (instancetype)initWithFrame:(CGRect)frame {
    self = [super initWithFrame:frame];
    if (self) {
        self.frame = [UIScreen mainScreen].bounds;
    }
    
    return self;
}

#pragma mark -- 第一种：右上角删除按钮，顶部固定"提示"title，中间提示文字，确定按钮
+ (XLPopView *)popViewWithTipStr:(NSString *)tipStr {
    return [[self alloc] initWithTipStr:tipStr];
}

- (XLPopView *)initWithTipStr:(NSString *)tipStr {
    self = [super initWithFrame:[UIScreen mainScreen].bounds];
    if (self) {
        // 弹出框后面的背景视图
        UIView *shawdowView = [[UIView alloc] initWithFrame:self.bounds];
        shawdowView.backgroundColor  = [UIColor blackColor];
        shawdowView.alpha = 0.6;
        [self addSubview:shawdowView];
        
        // 承载容器的视图
        UIImageView *containerView = [[UIImageView alloc] initWithFrame:CGRectMake(20, SCREEN_HEIGHT*0.36, SCREEN_WIDTH-40, SCREEN_HEIGHT*0.28)];
        containerView.userInteractionEnabled = YES;
        containerView.layer.cornerRadius = 5.0f;
        containerView.clipsToBounds = YES;
        containerView.image = [UIImage imageNamed:@"XLPopView"];
        [self addSubview:containerView];
        _containerView = containerView;
        
        CGFloat cHeight = containerView.height;
        // 顶部label
        UILabel *topL = [UILabel new];
        topL.text = @"提示";
        topL.textColor = [UIColor blackColor];
        topL.font = [UIFont fontWithName:@"HelveticaNeue-Bold" size:17.0];
        topL.textAlignment = NSTextAlignmentCenter;
        topL.frame = CGRectMake(_containerView.width/4, 10, _containerView.width/2, 30);
        [_containerView addSubview:topL];
        
        // 右上角删除按钮
        UIButton *closeBtn = [UIButton new];
        closeBtn.frame = CGRectMake(_containerView.width-45, 0, 50, 50);
        [closeBtn setBackgroundImage:[UIImage imageNamed:@"closeBtn"] forState:UIControlStateNormal];
        [closeBtn setBackgroundImage:[UIImage imageNamed:@"closeBtn"] forState:UIControlStateHighlighted];
        [closeBtn addTarget:self action:@selector(clickCloseBtn) forControlEvents:UIControlEventTouchUpInside];
        [_containerView addSubview:closeBtn];
        
        // topTitle与middleTitle 分割线
        UIView *topSeperateLine = [UIView new];
        topSeperateLine.frame = CGRectMake(0, cHeight/3+6, _containerView.width, 1);
        topSeperateLine.backgroundColor = [UIColor colorWithWhite:0.8 alpha:0.5];
        [_containerView addSubview:topSeperateLine];
        
        // 中间label
        UILabel *middleL = [UILabel new];
        middleL.text = tipStr;
        middleL.textColor = [UIColor whiteColor];
        middleL.numberOfLines = 0;
        middleL.font = [UIFont systemFontOfSize:14.0];
        middleL.textAlignment = NSTextAlignmentCenter;
        middleL.lineBreakMode = NSLineBreakByTruncatingMiddle;
        middleL.frame = CGRectMake(10, CGRectGetMaxY(topSeperateLine.frame), _containerView.width-20, cHeight*0.3);
        [_containerView addSubview:middleL];
        
        // 确认按钮
        UIButton *confirmBtn = [UIButton new];
        confirmBtn.frame = CGRectMake((_containerView.width-160)/2, CGRectGetMaxY(middleL.frame), 160, 40);
        confirmBtn.backgroundColor = [UIColor whiteColor];
        confirmBtn.titleLabel.font = [UIFont systemFontOfSize:14.0];
        confirmBtn.layer.cornerRadius = 5.0f;
        [confirmBtn setTitle:@"确 定" forState:UIControlStateNormal];
        [confirmBtn setTitleColor:[UIColor colorWithRed:36/255.0 green:160/255.0 blue:241/255.0 alpha:1.0] forState:UIControlStateNormal];
        [_containerView addSubview:confirmBtn];
        [confirmBtn addTarget:self action:@selector(clickCloseBtn) forControlEvents:UIControlEventTouchUpInside];
    }
    return self;
}

#pragma mark -- 第二种：右上角删除按钮，左边gif，中间提示文字
+ (XLPopView *)popViewWithMiddleTipStr:(NSString *)middleTipStr {
    return  [[self alloc] initWithMiddleTipStr:middleTipStr];
}

- (XLPopView *)initWithMiddleTipStr:(NSString *)middleTipStr {
    self = [super initWithFrame:[UIScreen mainScreen].bounds];
    if (self) {
        // 弹出框后面的背景视图
        UIView *shawdowView = [[UIView alloc] initWithFrame:self.bounds];
        shawdowView.backgroundColor  = [UIColor blackColor];
        shawdowView.alpha = 0.6;
        [self addSubview:shawdowView];
        
        // 承载容器的视图
        UIImageView *containerView = [[UIImageView alloc] initWithFrame:CGRectMake(30, SCREEN_HEIGHT*0.37, SCREEN_WIDTH-60, SCREEN_HEIGHT*0.26)];
        containerView.userInteractionEnabled = YES;
        containerView.layer.cornerRadius = 5.0f;
        containerView.clipsToBounds = YES;
        containerView.image = [UIImage imageNamed:@"XLPopView"];
        [self addSubview:containerView];
        _containerView = containerView;
        
        // 右上角删除按钮
        UIButton *closeBtn = [UIButton new];
        closeBtn.frame = CGRectMake(_containerView.width-50, 0, 50, 50);
        [closeBtn setBackgroundImage:[UIImage imageNamed:@"closeBtn"] forState:UIControlStateNormal];
        [closeBtn setBackgroundImage:[UIImage imageNamed:@"closeBtn"] forState:UIControlStateHighlighted];
        [closeBtn addTarget:self action:@selector(clickCloseBtn) forControlEvents:UIControlEventTouchUpInside];
        [_containerView addSubview:closeBtn];
        
        CGFloat cHeight = _containerView.height;
        
        UIImageView *gifView = [UIImageView new];
        gifView.frame = CGRectMake(10, (cHeight-30)/2, 30, 30);
        gifView.image = [UIImage sd_animatedGIFNamed:@"loding"];
        [_containerView addSubview:gifView];
        
        // 中间label
        UILabel *middleL = [UILabel new];
        middleL.text = middleTipStr;
        middleL.textColor = [UIColor whiteColor];
        middleL.numberOfLines = 0;
        middleL.font = [UIFont systemFontOfSize:14.0];
        middleL.textAlignment = NSTextAlignmentLeft;
        middleL.lineBreakMode = NSLineBreakByTruncatingMiddle;
        middleL.frame = CGRectMake(CGRectGetMaxX(gifView.frame)+8, gifView.y, _containerView.width-45, 30);
        [_containerView addSubview:middleL];
    }
    
    return self;
}

#pragma mark -- 第三种：右上角删除按钮，顶部title，中间提示文字
+ (XLPopView *)popViewWithTopTitle:(NSString *)topTitle middleTipStr:(NSString *)middleTipStr {
    return [[self alloc] initWithTopTitle:topTitle middleTipStr:middleTipStr];
}

- (XLPopView *)initWithTopTitle:(NSString *)topTitle middleTipStr:(NSString *)middleTipStr {
    self = [super initWithFrame:[UIScreen mainScreen].bounds];
    if (self) {
        // 弹出框后面的背景视图
        UIView *shawdowView = [[UIView alloc] initWithFrame:self.bounds];
        shawdowView.backgroundColor  = [UIColor blackColor];
        shawdowView.alpha = 0.6;
        [self addSubview:shawdowView];
        
        // 承载容器的视图
        UIImageView *containerView = [[UIImageView alloc] initWithFrame:CGRectMake(20, SCREEN_HEIGHT*0.36, SCREEN_WIDTH-40, SCREEN_HEIGHT*0.28)];
        containerView.userInteractionEnabled = YES;
        containerView.layer.cornerRadius = 5.0f;
        containerView.clipsToBounds = YES;
        containerView.image = [UIImage imageNamed:@"XLPopView"];
        [self addSubview:containerView];
        _containerView = containerView;
        
        // 顶部label
        UILabel *topL = [UILabel new];
        topL.text = topTitle;
        topL.textColor = [UIColor whiteColor];
        topL.font = [UIFont fontWithName:@"HelveticaNeue-Bold" size:17.0];
        topL.textAlignment = NSTextAlignmentCenter;
        topL.frame = CGRectMake(_containerView.width/4, 10, _containerView.width/2, 30);
        [_containerView addSubview:topL];
        
        // 右上角删除按钮
        UIButton *closeBtn = [UIButton new];
        closeBtn.frame = CGRectMake(_containerView.width-50, 0, 50, 50);
        [closeBtn setBackgroundImage:[UIImage imageNamed:@"closeBtn"] forState:UIControlStateNormal];
        [closeBtn setBackgroundImage:[UIImage imageNamed:@"closeBtn"] forState:UIControlStateHighlighted];
        [closeBtn addTarget:self action:@selector(clickCloseBtn) forControlEvents:UIControlEventTouchUpInside];
        [_containerView addSubview:closeBtn];
        
        // topTitle与middleTitle分割线
        UIView *topSeperateLine = [UIView new];
        topSeperateLine.frame = CGRectMake(0, 60, _containerView.width, 1);
        topSeperateLine.backgroundColor = [UIColor colorWithWhite:0.8 alpha:0.5];
        [_containerView addSubview:topSeperateLine];
        
        // 中间label
        UILabel *middleL = [UILabel new];
        middleL.text = middleTipStr;
        middleL.textColor = [UIColor whiteColor];
        middleL.numberOfLines = 0;
        middleL.font = [UIFont systemFontOfSize:14.0];
        middleL.textAlignment = NSTextAlignmentCenter;
        middleL.lineBreakMode = NSLineBreakByTruncatingMiddle;
        middleL.frame = CGRectMake(20, topSeperateLine.y+10, _containerView.width-40, 80);
        [_containerView addSubview:middleL];
    }
    
    return self;
}

#pragma mark -- 第四种：顶部title，中间提示文字，左边确定按钮，右边取消按钮
+ (XLPopView *)popViewWithTopTitle:(NSString *)topTitle middleTipStr:(NSString *)middleTipStr confirmBtnTitle:(NSString *)confirmTitle cancleBtnTitle:(NSString *)cancleTitle {
    return [[self alloc] initWithTopTitle:topTitle middleTipStr:middleTipStr confirmBtnTitle:confirmTitle cancleBtnTitle:cancleTitle];
}


- (XLPopView *)initWithTopTitle:(NSString *)topTitle middleTipStr:(NSString *)middleTipStr confirmBtnTitle:(NSString *)confirmTitle cancleBtnTitle:(NSString *)cancleTitle {
    self = [super initWithFrame:[UIScreen mainScreen].bounds];
    if (self) {
        // 弹出框后面的背景视图
        UIView *shawdowView = [[UIView alloc] initWithFrame:self.bounds];
        shawdowView.backgroundColor  = [UIColor blackColor];
        shawdowView.alpha = 0.6;
        [self addSubview:shawdowView];
        
        // 承载容器的视图
        UIImageView *containerView = [[UIImageView alloc] initWithFrame:CGRectMake(20, SCREEN_HEIGHT*0.36, SCREEN_WIDTH-40, SCREEN_HEIGHT*0.28 + 40)];
        containerView.userInteractionEnabled = YES;
        containerView.layer.cornerRadius = 5.0f;
        containerView.clipsToBounds = YES;
        containerView.backgroundColor  = [UIColor whiteColor];
        containerView.image = [UIImage imageNamed:@"XLPopView"];
        [self addSubview:containerView];
        _containerView = containerView;
        
        CGFloat cHeight = containerView.height;
        // 顶部label标题
        UILabel *topL = [UILabel new];
        topL.text = topTitle;
        topL.textColor = [UIColor blackColor];
        topL.font = [UIFont fontWithName:@"HelveticaNeue-Bold" size:17.0];
        topL.textAlignment = NSTextAlignmentCenter;
        topL.frame = CGRectMake(_containerView.width/4, 0, _containerView.width/2, cHeight/9*2);
        [_containerView addSubview:topL];
        
        // topTitle与middleTitle 分割线
        UIView *topSeperateLine = [UIView new];
        topSeperateLine.frame = CGRectMake(0, CGRectGetMaxY(topL.frame), _containerView.width, 1);
        topSeperateLine.backgroundColor = [UIColor colorWithWhite:0.8 alpha:0.5];
        topSeperateLine.alpha = 0;
        [_containerView addSubview:topSeperateLine];
        
        // 中间label
        UILabel *middleL = [UILabel new];
        //middleL.text = middleTipStr;
        middleL.textColor = [UIColor blackColor];
        middleL.numberOfLines = 0;
        middleL.font = [UIFont systemFontOfSize:14.0];
        middleL.textAlignment = NSTextAlignmentLeft;
        middleL.lineBreakMode = NSLineBreakByTruncatingMiddle;
        middleL.frame = CGRectMake(10, CGRectGetMaxY(topSeperateLine.frame), _containerView.width-20, cHeight/3 - 40);
      
        //富文本属性
        NSMutableDictionary *textDict = [NSMutableDictionary dictionary];
      
        //基本属性设置
        //字体颜色
        textDict[NSForegroundColorAttributeName] = [UIColor blackColor];
      
        //字号大小
        textDict[NSFontAttributeName] = [UIFont systemFontOfSize:13.0];
        
        //段落样式
         NSMutableParagraphStyle *paraStyle = [[NSMutableParagraphStyle alloc] init];
         //行间距
         paraStyle.lineSpacing = 9.0;
         //首行文本缩进
         paraStyle.firstLineHeadIndent = 20.0;

         //使用
         //文本段落样式
         textDict[NSParagraphStyleAttributeName] = paraStyle;
        
        //字间距(字符串)
         // textDict[NSKernAttributeName] = @(1);
        
          //赋值
          middleL.attributedText = [[NSAttributedString alloc] initWithString:middleTipStr attributes:textDict];
      
        [_containerView addSubview:middleL];
      
      
        UIButton *lelBtn = [UIButton new];
        lelBtn.frame = CGRectMake(10, CGRectGetMaxY(middleL.frame)+(cHeight/9*4-40)/2, containerView.width - 20, 30);
//        lelBtn.backgroundColor = [UIColor whiteColor];
//        lelBtn.titleLabel.font = [UIFont systemFontOfSize:14.0];
//        lelBtn.layer.cornerRadius = 20.0f;
//        lelBtn.layer.borderWidth = 1;
//        lelBtn.layer.borderColor = [UIColor colorWithRed:36/255.0 green:160/255.0 blue:241/255.0 alpha:1.0].CGColor;
//        [lelBtn setTitle:cancleTitle forState:UIControlStateNormal];
//        [lelBtn setTitleColor:[UIColor colorWithRed:36/255.0 green:160/255.0 blue:241/255.0 alpha:1.0] forState:UIControlStateNormal];
        [_containerView addSubview:lelBtn];
        [lelBtn addTarget:self action:@selector(clicklelBtn) forControlEvents:UIControlEventTouchUpInside];
      
        UILabel *label = [[UILabel alloc] init];
        label.frame = CGRectMake(0, 0, _containerView.width-20, 30);
        label.alpha = 1;
        NSMutableParagraphStyle *paragraphStyle = [[NSMutableParagraphStyle alloc] init];
        [paragraphStyle setLineSpacing: 10];
        NSMutableAttributedString *string = [
          [NSMutableAttributedString alloc] initWithString:@"请您充分阅读并理解《服务协议》和《隐私政策》"
          attributes: @{
            NSFontAttributeName: [UIFont fontWithName:@"PingFang SC" size: 12],
            NSForegroundColorAttributeName: [UIColor colorWithRed:125/255.0 green:127/255.0 blue:133/255.0 alpha:1.00],
            NSParagraphStyleAttributeName: paragraphStyle
        }];
        
        label.textAlignment = NSTextAlignmentCenter;
        
        [string addAttribute:NSForegroundColorAttributeName value:[UIColor colorWithRed:47/255.0 green:149/255.0 blue:251/255.0 alpha:1.00] range:NSMakeRange(9, 6)];
        
        [string addAttribute:NSForegroundColorAttributeName value:[UIColor colorWithRed:125/255.0 green:127/255.0 blue:133/255.0 alpha:1.00] range:NSMakeRange(15, 1)];
        
        [string addAttribute:NSForegroundColorAttributeName value:[UIColor colorWithRed:47/255.0 green:149/255.0 blue:251/255.0 alpha:1.00] range:NSMakeRange(16, 6)];
        label.attributedText = string;
      label.textAlignment = NSTextAlignmentCenter;
//      [lelBtn setCenter:lelBtn.center];
        [lelBtn  addSubview:label];
      

        // middleTitle与按钮 分割线
        UIView *bottomSeperateLine = [UIView new];
        bottomSeperateLine.frame = CGRectMake(0, CGRectGetMaxY(lelBtn.frame), _containerView.width, 1);
        bottomSeperateLine.backgroundColor = [UIColor colorWithWhite:0.8 alpha:0.5];
        bottomSeperateLine.alpha = 0;
        [_containerView addSubview:bottomSeperateLine];

        // 取消按钮
        self.donAgreeCancleBtn = [UIButton new];
        self.donAgreeCancleBtn.frame = CGRectMake(10, CGRectGetMaxY(bottomSeperateLine.frame)+(cHeight/9*4-40)/2, containerView.width/2-20, 40);
        self.donAgreeCancleBtn.backgroundColor = [UIColor whiteColor];
        self.donAgreeCancleBtn.titleLabel.font = [UIFont systemFontOfSize:14.0];
        self.donAgreeCancleBtn.layer.cornerRadius = 20.0f;
        self.donAgreeCancleBtn.layer.borderWidth = 1;
        self.donAgreeCancleBtn.layer.borderColor = [UIColor colorWithRed:36/255.0 green:160/255.0 blue:241/255.0 alpha:1.0].CGColor;
        [self.donAgreeCancleBtn setTitle:cancleTitle forState:UIControlStateNormal];
        [self.donAgreeCancleBtn setTitleColor:[UIColor colorWithRed:36/255.0 green:160/255.0 blue:241/255.0 alpha:1.0] forState:UIControlStateNormal];
        [_containerView addSubview:self.donAgreeCancleBtn];
        [self.donAgreeCancleBtn addTarget:self action:@selector(clickCloseBtn) forControlEvents:UIControlEventTouchUpInside];

        // 确认按钮
        UIButton *confirmBtn = [UIButton new];
        confirmBtn.frame = CGRectMake(containerView.width/2+10, CGRectGetMaxY(bottomSeperateLine.frame)+(cHeight/9*4-40)/2, containerView.width/2-20, 40);
        confirmBtn.backgroundColor = [UIColor blueColor];
        confirmBtn.titleLabel.font = [UIFont systemFontOfSize:14.0];
        confirmBtn.layer.cornerRadius = 20.0f;
        [confirmBtn setTitle:confirmTitle forState:UIControlStateNormal];
        [confirmBtn setTitleColor:[UIColor colorWithRed:255/255.0 green:255/255.0 blue:255/255.0 alpha:1.0] forState:UIControlStateNormal];
        [_containerView addSubview:confirmBtn];
        [confirmBtn addTarget:self action:@selector(clickConfirmBtn) forControlEvents:UIControlEventTouchUpInside];
    }
    return self;
}

- (void)clicklelBtn {
  if ([self.delegate respondsToSelector:@selector(popViewClickclicklelBtn)]) {
      [self.delegate popViewClickclicklelBtn];
  }
}

// 点击右上角关闭按钮,弹出框消失
- (void)clickCloseBtn {
  if (self.cancelState) {
    UIWindow *window = [UIApplication sharedApplication].keyWindow;
        [UIView animateWithDuration:0.5f animations:^{
            window.alpha = 0;
            window.frame = CGRectMake(0, window.bounds.size.height / 2, window.bounds.size.width, 0.5);
        } completion:^(BOOL finished) {
            exit(0);
    }];
  } else {
    self.cancelState = true;
    [self.donAgreeCancleBtn setTitle:@"退出应用" forState:UIControlStateNormal];
  }
}

// 点击确定按钮，执行代理方法,弹出框消失
- (void)clickConfirmBtn {
//    if ([self.delegate respondsToSelector:@selector(popViewClickConfirmBtn)]) {
//        [self.delegate popViewClickConfirmBtn];
//    }
  //获取NSUserDefaults对象
  NSUserDefaults *userDefaults = [NSUserDefaults standardUserDefaults];
  //存数据，不需要设置路劲，NSUserDefaults将数据保存在preferences目录下
  [userDefaults setObject:@"Lotheve" forKey:@"agreement"];
  //立刻保存（同步）数据（如果不写这句话，会在将来某个时间点自动将数据保存在preferences目录下）
  [userDefaults synchronize];
  [self dismiss];
}

- (void)showInView:(UIView *)view {
    
    _containerView.alpha = 0;
    [view addSubview:self];
    
    _containerView.transform = CGAffineTransformMakeScale(0, 0);
    [UIView animateWithDuration:PRESENTATION_ANIMATION_DURATION
                          delay:0
         usingSpringWithDamping:1.0
          initialSpringVelocity:1
                        options:UIViewAnimationOptionBeginFromCurrentState
                     animations:^{
                         _containerView.alpha = 1.0f;
                         _containerView.transform = CGAffineTransformIdentity;
                     } completion:^(BOOL finished) {
                         
                     }];
}

- (void)dismiss {
    [UIView animateWithDuration:DISMISS_ANIMATION_DURATION
                                  delay:0
                                options:UIViewAnimationOptionBeginFromCurrentState
                             animations:^{
                                 
                                 _containerView.alpha = 0.0;
                                 self.alpha = 0.0;
                                 
                             }
                             completion:^(BOOL finished) {
                                 
                                 [self removeFromSuperview];
                                 
                             }];
}

@end
