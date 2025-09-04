//
//  AppleIDButtonView.h
//  weclubbing
//
//  Created by 韦海泽 on 2020/5/30.
//  Copyright © 2020 Facebook. All rights reserved.
//

#import <UIKit/UIKit.h>
#import <React/RCTViewManager.h>
NS_ASSUME_NONNULL_BEGIN

@interface AppleIDButtonView : UIView
-(void)setAppleIDButtonParam:(NSDictionary *)appleIDButtonParam;
@property (nonatomic, copy)RCTBubblingEventBlock onClick;//点击事件
@end

NS_ASSUME_NONNULL_END
