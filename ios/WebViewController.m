//
//  WebViewController.m
//  weclubbing
//
//  Created by 韦海泽 on 2021/8/5.
//  Copyright © 2021 Facebook. All rights reserved.
//

#import "WebViewController.h"
#import <WebKit/WebKit.h>
@interface WebViewController ()

@end

@implementation WebViewController

- (void)viewDidLoad {
    [super viewDidLoad];
  
  self.view.backgroundColor = [UIColor whiteColor];
  self.navigationItem.leftBarButtonItem = [[UIBarButtonItem alloc] initWithTitle:@"取消" style:0 target:self action:@selector(dismiss)];
  // 1.创建webview
    CGFloat width = self.view.frame.size.width;
    CGFloat height = self.view.frame.size.height;
  
    WKWebView *webView = [[WKWebView alloc] initWithFrame:CGRectMake(0, 0, width, height)];
    
    
    // 2.1 创建一个远程URL
    NSURL *remoteURL = [NSURL URLWithString:@"https://oss.vicpalm.com/static/weclubbing/protocol-zcrs/privacyPolicy.html"];
    
    // 2.2 创建一个本地URL
//    NSString *urlStr = [[NSBundle mainBundle] pathForResource:@"first" ofType:@"html"];
//
//    NSURL *locationURL = [NSURL URLWithString:urlStr];
    
    // 3.创建Request
    NSURLRequest *request =[NSURLRequest requestWithURL:remoteURL];
    // 4.加载网页
    [webView loadRequest:request];
    // 5.最后将webView添加到界面
    [self.view addSubview:webView];
}
-(void)dismiss{
  [self dismissViewControllerAnimated:YES completion:^{}];
}
/*
#pragma mark - Navigation

// In a storyboard-based application, you will often want to do a little preparation before navigation
- (void)prepareForSegue:(UIStoryboardSegue *)segue sender:(id)sender {
    // Get the new view controller using [segue destinationViewController].
    // Pass the selected object to the new view controller.
}
*/

@end
