//
//  LivePushManager.h
//  weclubbing
//
//  Created by 韦海泽 on 2020/1/16.
//  Copyright © 2020 Facebook. All rights reserved.
//

#import "React/RCTViewManager.h"
#import "LivePushView.h"
NS_ASSUME_NONNULL_BEGIN

@interface LivePushManager : RCTViewManager
@property (nonatomic ,strong) LivePushView *livePushView;
@end

NS_ASSUME_NONNULL_END
