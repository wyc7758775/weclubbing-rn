//
//  CalendarManager.h
//  rnAndN
//
//  Created by Shaoting Zhou on 2017/2/10.
//  Copyright © 2017年 Facebook. All rights reserved.
//

#import <Foundation/Foundation.h>
#import "React/RCTBridgeModule.h"
#import "HZPushManager.h"
#import "React/RCTLog.h"
#import "XDUpdateManager.h"
#import <EsignSDK/EsignSDK.h>
#import "MBProgressHUD.h"

@interface CalendarManager : NSObject<RCTBridgeModule,EMClientDelegate,EMContactManagerDelegate,EMChatManagerDelegate,EMChatroomManagerDelegate,EMClientDelegate,EMGroupManagerDelegate,EsignProtocol>
{
  NSString *_conversationId;
  NSString *_conversationType;
}
@property (nonatomic, strong) NSMutableArray *arrayOfArrays;
@property (nonatomic, strong) HZPushManager *pushManager;
@property (nonatomic, strong) MBProgressHUD *_HUD;
@end
