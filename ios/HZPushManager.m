//
//  HZPushManager.m
//  AwesomeProjectr
//
//  Created by 韦海泽 on 2018/12/27.
//  Copyright © 2018年 Facebook. All rights reserved.
//

#import "HZPushManager.h"

@implementation HZPushManager
- (void)dealloc
{
  [[NSNotificationCenter defaultCenter] removeObserver:self];
}

+ (id)allocWithZone:(NSZone *)zone {
  static HZPushManager *pushManager = nil;
  static dispatch_once_t onceToken;
  dispatch_once(&onceToken, ^{
    pushManager = [super allocWithZone:zone];
    [[NSNotificationCenter defaultCenter] addObserver:pushManager selector:@selector(receivePushNotificateRN:) name:@"EventReminder" object:nil];
    [[NSNotificationCenter defaultCenter] addObserver:pushManager selector:@selector(receivePushNotificateRN2:) name:@"EventReminder2" object:nil];
    [[NSNotificationCenter defaultCenter] addObserver:pushManager selector:@selector(receivePushNotificateRN3:) name:@"EventReminder3" object:nil];
    [[NSNotificationCenter defaultCenter] addObserver:pushManager selector:@selector(receivePushNotificateRN4:) name:@"NewsListening" object:nil];
    [[NSNotificationCenter defaultCenter] addObserver:pushManager selector:@selector(receivePushNotificateRN5:) name:@"backgroundReceive" object:nil];
    [[NSNotificationCenter defaultCenter] addObserver:pushManager selector:@selector(receivePushNotificateRN6:) name:@"noticeRemoveObserver" object:nil];
    [[NSNotificationCenter defaultCenter] addObserver:pushManager selector:@selector(receivePushNotificateRN7:) name:@"ReceivePusNetwork" object:nil];
    [[NSNotificationCenter defaultCenter] addObserver:pushManager selector:@selector(receivePushNotificateRN8:) name:@"messageItemListenings" object:nil];
    [[NSNotificationCenter defaultCenter] addObserver:pushManager selector:@selector(receivePushNotificateRN9:) name:@"joinGroupRequestPosts" object:nil];
    [[NSNotificationCenter defaultCenter] addObserver:pushManager selector:@selector(receivePushNotificateRN10:) name:@"onPlayEventSend" object:nil];
    [[NSNotificationCenter defaultCenter] addObserver:pushManager selector:@selector(receivePushNotificateRN11:) name:@"onPushEventSend" object:nil];
    [[NSNotificationCenter defaultCenter] addObserver:pushManager selector:@selector(receivePushNotificateRN12:) name:@"beKickedReasonSend" object:nil];
    [[NSNotificationCenter defaultCenter] addObserver:pushManager selector:@selector(receivePushNotificateRN13:) name:@"userJoinChatroomSend" object:nil];
    [[NSNotificationCenter defaultCenter] addObserver:pushManager selector:@selector(receivePushNotificateRN14:) name:@"onNetStatusEventPushSend" object:nil];
    [[NSNotificationCenter defaultCenter] addObserver:pushManager selector:@selector(receivePushNotificateRN15:) name:@"NewsChatListening" object:nil];
    [[NSNotificationCenter defaultCenter] addObserver:pushManager selector:@selector(receivePushNotificateRN16:) name:@"recallNotice" object:nil];
    [[NSNotificationCenter defaultCenter] addObserver:pushManager selector:@selector(receivePushNotificateRN17:) name:@"userDidJoinGroup" object:nil];
    [[NSNotificationCenter defaultCenter] addObserver:pushManager selector:@selector(receivePushNotificateRN18:) name:@"ESignSuccessPush" object:nil];
    
    
  });
  return pushManager;
}
- (NSArray<NSString *> *)supportedEvents
{
  return @[@"XGPushNoteRN",@"XGPushNoteRN2",@"SendaMessage",@"receiveMessage",@"backgroundReceiveMessage",@"noticeRemoveObserver",@"NetworkMonitoring",@"messageItemListening",@"joinGroupRequestPost",@"onPlayEvent",@"onPushEvent",@"beKickedReason",@"userJoinChatroom",@"onNetStatusEventPush",@"receiveChatRoomMessage",@"recallNoticeListening",@"userDidJoinGroupListen",@"ESignSuccess"];//导出你的方法，数组结构。
}
-(void)receivePushNotificateRN:(NSNotification *)notification{
  
  [self sendEventWithName:@"XGPushNoteRN"
                     body:notification.object];
  
  //  [[NSNotificationCenter defaultCenter] removeObserver:self name:@"EventReminder" object:nil];
}
-(void)receivePushNotificateRN2:(NSNotification *)notification{
  
  [self sendEventWithName:@"XGPushNoteRN2"
                     body:notification.object];
  
  //  [[NSNotificationCenter defaultCenter] removeObserver:self name:@"EventReminder" object:nil];
}
-(void)receivePushNotificateRN3:(NSNotification *)notification{
  
  [self sendEventWithName:@"SendaMessage"
                     body:notification.object];
  
  //  [[NSNotificationCenter defaultCenter] removeObserver:self name:@"EventReminder" object:nil];
}
-(void)receivePushNotificateRN4:(NSNotification *)notification{
  
    [self sendEventWithName:@"receiveMessage"
                       body:notification.object];
  //  [[NSNotificationCenter defaultCenter] removeObserver:self];
  
}
-(void)receivePushNotificateRN5:(NSNotification *)notification{
  
  [self sendEventWithName:@"backgroundReceiveMessage"
                     body:notification.object];
}
-(void)receivePushNotificateRN6:(NSNotification *)notification{
  //[[NSNotificationCenter defaultCenter] removeObserver:self];
}
-(void)receivePushNotificateRN7:(NSNotification *)notification{
  
  [self sendEventWithName:@"NetworkMonitoring"
                     body:notification.object];
}
-(void)receivePushNotificateRN8:(NSNotification *)notification{
  
  [self sendEventWithName:@"messageItemListening"
                     body:notification.userInfo];
}
-(void)receivePushNotificateRN9:(NSNotification *)notification{
  
  [self sendEventWithName:@"joinGroupRequestPost"
                     body:notification.userInfo];
}
-(void)receivePushNotificateRN10:(NSNotification *)notification{
  
  [self sendEventWithName:@"onPlayEvent"
                     body:notification.object];
}
-(void)receivePushNotificateRN11:(NSNotification *)notification{
  
  [self sendEventWithName:@"onPushEvent"
                     body:notification.object];
}
-(void)receivePushNotificateRN12:(NSNotification *)notification{
  
  [self sendEventWithName:@"beKickedReason"
                     body:notification.userInfo];
}
-(void)receivePushNotificateRN13:(NSNotification *)notification{
  
  [self sendEventWithName:@"userJoinChatroom"
                     body:notification.userInfo];
}
-(void)receivePushNotificateRN14:(NSNotification *)notification{
  
  [self sendEventWithName:@"onNetStatusEventPush"
                     body:notification.userInfo];
}
-(void)receivePushNotificateRN15:(NSNotification *)notification{
  
    [self sendEventWithName:@"receiveChatRoomMessage"
                       body:notification.object];
}
#pragma mark - 撤回监听
-(void)receivePushNotificateRN16:(NSNotification *)notification{
  
    [self sendEventWithName:@"recallNoticeListening"
                       body:notification.object];
  
}
#pragma mark - 有用户入群监听
-(void)receivePushNotificateRN17:(NSNotification *)notification{
  
    [self sendEventWithName:@"userDidJoinGroupListen"
                       body:notification.object];
  
}
#pragma mark - E签宝签署监听
-(void)receivePushNotificateRN18:(NSNotification *)notification{
  
    [self sendEventWithName:@"ESignSuccess"
                       body:notification.object];
  
}
- (void)shanchudiao{
  //   [[NSNotificationCenter defaultCenter] removeObserver:self];
}
- (void)stopObserving{
  // [[NSNotificationCenter defaultCenter] removeObserver:self name:@"NewsListening" object:nil];
  // [[NSNotificationCenter defaultCenter] removeObserver:self];
}
//-(void)showAlertCallback:(NSString*)code result:(NSString*) result
//{
//  [self sendEventWithName:@"XGPushNoteRN"
//                     body:@{
//                            @"code": code,
//                            @"result": result,
//                            }];
//
//}

RCT_EXPORT_MODULE();


@end
