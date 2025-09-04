//
//  EsignViewController.m
//  weclubbing
//
//  Created by 韦海泽 on 2021/10/15.
//  Copyright © 2021 Facebook. All rights reserved.
//

#import "EsignViewController.h"

#define KScreenWidth [[UIScreen mainScreen] bounds].size.width
#define KScreenHeight [[UIScreen mainScreen] bounds].size.height
@interface EsignViewController ()<EsignProtocol> {
  UITextView *_textView;
  UIButton *_cancelBtn;
  UIButton *_confirmBtn;
}

@end

@implementation EsignViewController
- (void)viewDidAppear:(BOOL)animated{
 
}
- (void)viewDidLoad {
    [super viewDidLoad];
  //self.navigationItem.title = @"EsignDemo";
  self.view.backgroundColor = [UIColor whiteColor];
  
  //创建一个UIButton
  UIButton *backButton = [[UIButton alloc]initWithFrame:CGRectMake(0, 0, 40, 40)];
  //设置UIButton的图像
//  [backButton setImage:[UIImage imageNamed:@"left_select_img.png"] forState:UIControlStateNormal];
  [backButton setTitle:@"返回" forState:UIControlStateNormal];
  [backButton setTitleColor:[UIColor blackColor] forState:UIControlStateNormal];
  //给UIButton绑定一个方法，在这个方法中进行popViewControllerAnimated
  [backButton addTarget:self action:@selector(backItemClick) forControlEvents:UIControlEventTouchUpInside];
  //然后通过系统给的自定义BarButtonItem的方法创建BarButtonItem
  UIBarButtonItem *backItem = [[UIBarButtonItem alloc]initWithCustomView:backButton];
  //覆盖返回按键
  self.navigationItem.leftBarButtonItem = backItem;
  
  [EsignSDK esignCtrlWithUrl:self.url ctrl:self esignProtocol:self];

}
-(void)backItemClick {
  [self dismissViewControllerAnimated:YES completion:nil];
}
#pragma mark - action
- (void)cancelBtnTap {
    if (_textView.text.length > 0) {
        _textView.text = @"";
    }
}
#pragma mark - E签署 EsignProtocol
- (void)businessNode:(id)pramas {
  // 拿到业务节点可对原H5 功能匹配处理   ps: 签署的话会触发两次业务节点  (意愿+签署) or (实名+签署) 需注意处理
  [[NSNotificationCenter defaultCenter] postNotificationName:@"ESignSuccessPush" object:nil];
 // [self dismissViewControllerAnimated:YES completion:nil];
  NSLog(@"获取到了回调:%@",pramas);
}
- (void)confirmBtnTap {
   // [self.view endEditing:YES];
//  NSString *url = @"";
//  [EsignSDK esignCtrlWithUrl:url ctrl:self esignProtocol:self];
}

@end
