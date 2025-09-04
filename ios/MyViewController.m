//
//  MyViewController.m
//  weclubbing
//
//  Created by 韦海泽 on 2019/8/12.
//  Copyright © 2019 Facebook. All rights reserved.
//

#import "MyViewController.h"
#import <React/RCTBundleURLProvider.h>
#import <React/RCTRootView.h>
@interface MyViewController ()

@end

@implementation MyViewController

- (void)viewDidLoad {
    [super viewDidLoad];
    self.view.backgroundColor = [UIColor yellowColor];
  
    self.title = @"ReactNative界面";

  NSURL *jsCodeLocation;
 // jsCodeLocation = [NSURL URLWithString:@"http://localhost:8081/MineAddress.bundle?platform=ios&dev=true"];
  jsCodeLocation = [NSURL URLWithString:[NSString stringWithFormat:@"http://%@:8081/index.bundle?platform=ios&dev=true",@"192.168.10.105"]];
  RCTRootView *rootView = [[RCTRootView alloc] initWithBundleURL:jsCodeLocation
                                                      moduleName:@"MyViewController"
                                               initialProperties:nil
                                                   launchOptions:nil];
  self.view = rootView;

//    [self rightBarButton];
}
#pragma -mark 右上分组
-(void)rightBarButton
{
  UIButton *rightBtr = [UIButton buttonWithType:UIButtonTypeCustom];
  rightBtr.frame = CGRectMake(0, 0, 60, 30);
  rightBtr.contentHorizontalAlignment = UIControlContentVerticalAlignmentCenter;
  [rightBtr setTitle:@"<返回" forState:UIControlStateNormal];
  [rightBtr setTitleColor:[UIColor whiteColor] forState:UIControlStateNormal];
  rightBtr.contentHorizontalAlignment=UIControlContentHorizontalAlignmentRight;
  //[_rightBtr  yee_MakeRedBadge:4.0 color:[UIColor redColor]];
  //_rightBtr.backgroundColor = [UIColor greenColor];
  [rightBtr  addTarget:self action:@selector(rightBtrMusiccode) forControlEvents:UIControlEventTouchDown];
  UIBarButtonItem *currentMusicBtn = [[UIBarButtonItem alloc] initWithCustomView:rightBtr];
  self.navigationItem.leftBarButtonItem = currentMusicBtn;
}
-(void)rightBtrMusiccode{
  
  [self dismissModalViewControllerAnimated:YES];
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
