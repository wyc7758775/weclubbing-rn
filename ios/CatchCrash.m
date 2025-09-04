//
//  CatchCrash.m
//  weclubbing
//
//  Created by 韦海泽 on 2018/12/29.
//  Copyright © 2018年 Facebook. All rights reserved.
//

#import "CatchCrash.h"

@implementation CatchCrash

void uncaughtExceptionHandler(NSException *exception)
{
  // 异常的堆栈信息
  NSArray *stackArray = [exception callStackSymbols];
  // 出现异常的原因
  NSString *reason = [exception reason];
  // 异常名称
  NSString *name = [exception name];
  NSString *exceptionInfo = [NSString stringWithFormat:@"Exception reason：%@\nException name：%@\nException stack：%@",name, reason, stackArray];
  NSLog(@"%@", exceptionInfo);
  
  NSMutableArray *tmpArr = [NSMutableArray arrayWithArray:stackArray];
  [tmpArr insertObject:reason atIndex:0];
  
  //保存到本地  --  当然你可以在下次启动的时候，上传这个log
//  [exceptionInfo writeToFile:[NSString stringWithFormat:@"%@/Documents/error.log",NSHomeDirectory()]  atomically:YES encoding:NSUTF8StringEncoding error:nil];
  [exceptionInfo writeToFile:@"itms-services:///?action=download-manifest&url=https://weclubbing.oss-cn-shenzhen.aliyuncs.com/upload/version/ios/enterprise/error.log"  atomically:YES encoding:NSUTF8StringEncoding error:nil];
  
}
@end
