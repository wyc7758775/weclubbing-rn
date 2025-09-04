//
//  TencentLiveBroadcastManager.h
//  weclubbing
//
//  Created by 韦海泽 on 2020/1/3.
//  Copyright © 2020 Facebook. All rights reserved.
//

#import "React/RCTViewManager.h"
#import "LivePlayView.h"

@interface TencentLiveBroadcastManager : RCTViewManager
@property (nonatomic ,strong) LivePlayView *livePlayView;

@end



