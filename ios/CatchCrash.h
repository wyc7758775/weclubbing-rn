//
//  CatchCrash.h
//  weclubbing
//
//  Created by 韦海泽 on 2018/12/29.
//  Copyright © 2018年 Facebook. All rights reserved.
//

#import <Foundation/Foundation.h>

NS_ASSUME_NONNULL_BEGIN

@interface CatchCrash : NSObject
void uncaughtExceptionHandler(NSException *exception);
@end

NS_ASSUME_NONNULL_END
