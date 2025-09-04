//
//  AliyunListPlayerManager.h
//  weclubbing
//
//  Created by 韦海泽 on 2021/9/9.
//  Copyright © 2021 Facebook. All rights reserved.
//

#if __has_include(<React/RCTViewManager.h>)
#import <React/RCTViewManager.h>
#elif __has_include(“RCTViewManager.h”)
#import “RCTViewManager.h”
#else
#import “React/RCTViewManager.h” // Required when used as a Pod in a Swift project
#endif
#import <React/RCTBridgeModule.h>
#import "AliyunListSecondPlayerView.h"

@interface AliyunListSecondPlayerManager : RCTViewManager

@property (nonatomic, strong) AliyunListSecondPlayerView *listPlayerView;

@end
