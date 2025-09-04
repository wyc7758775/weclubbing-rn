/**
 * Copyright (c) 2015-present, Facebook, Inc.
 * All rights reserved.
 *
 * This source code is licensed under the BSD-style license found in the
 * LICENSE file in the root directory of this source tree. An additional grant
 * of patent rights can be found in the PATENTS file in the same directory.
 */
#import <React/RCTBridge.h>
#import <React/RCTConvert.h>
#import <React/RCTEventDispatcher.h>
#import <React/RCTUtils.h>
#import "RNAppUtils.h"

@implementation RNAppUtils

RCT_EXPORT_MODULE(AppUtils)

RCT_EXPORT_METHOD(checkVersion:(NSString *)urlVersion urlDownload:(NSString *)urlDownload tips:(NSString *)tips){

}

RCT_EXPORT_METHOD(setBadgeCount:(NSString *)content count:(NSInteger)count){
  dispatch_async(dispatch_get_main_queue(), ^{
    RCTSharedApplication().applicationIconBadgeNumber = count;
  });
}

@end
