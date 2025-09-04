////  CalendarManager.m
////  rnAndN
////
////  Created by Shaoting Zhou on 2017/2/10.
////  Copyright © 2017年 Facebook. All rights reserved.
////
//
//#import "CalendarManager.h"
//@implementation CalendarManager
//- (NSMutableArray *)arrayOfArrays
//{
//  if (!_arrayOfArrays) {
//
//    self.arrayOfArrays = [NSMutableArray array];
//  }
//  return _arrayOfArrays;
//}
//RCT_EXPORT_MODULE();
//
////  清理缓存
//RCT_EXPORT_METHOD(cleanCache:(RCTResponseSenderBlock)callback)
//{
//  NSURLCache *httpCache = [NSURLCache sharedURLCache];
//  [httpCache removeAllCachedResponses];
//  NSUInteger cache = [httpCache currentDiskUsage];
//  callback(@[[NSNull null],@(cache)]);
//}
//
// RCT_EXPORT_METHOD(cacheSize:(RCTResponseSenderBlock)callback)
// {
//   NSURLCache *httpCache = [NSURLCache sharedURLCache];
//   NSUInteger cache = [httpCache currentDiskUsage];
//   callback(@[[NSNull null],@(cache)]);
// }
////对外提供调用方法,演示Callback
//RCT_EXPORT_METHOD(testCallbackEventOne:(NSString *)name callback:(RCTResponseSenderBlock)callback)
//{
//  //开发版提示更新
//  [XDUpdateManager CheckVersionUpadateWithForce:NO andTagint:1];
//
//  //企业版提示更新
////  [[iVersion sharedInstance] checkForNewVersion];
////  [iVersion sharedInstance].NumTag = 1;
//
////     NSLog(@"%@",name);
////     NSArray *events=@[@"1", @"2", @"3",@"4"]; //准备回调回去的数据
////     callback(@[[NSNull null],events]);
//
//}
////RCT_EXPORT_METHOD(optionsWithAppkey:(NSString *)key callback:(RCTResponseSenderBlock)callback)
////{
//// 环信初始化
//RCT_EXPORT_METHOD(optionsWithAppkey:(NSString *)key)
//{
//  //企业版提示更新
//  NSLog(@"%@",key);
//  //    NSArray *events=@[@"1", @"2", @"3",@"4"]; //准备回调回去的数据
//  //    callback(@[[NSNull null],events]);
//
//}
////RN跳转原生界面
//RCT_EXPORT_METHOD(RNOpenOneVC:(NSDictionary *)dic andMyselfInfo:(NSDictionary *)selfDic){
//  NSLog(@"别人的:%@，自己的：%@",dic,selfDic);
//
//  //主要这里必须使用主线程发送,不然有可能失效
//  dispatch_async(dispatch_get_main_queue(), ^{
//    [[NSNotificationCenter defaultCenter]postNotificationName:@"RNOpenOneVC" object:nil userInfo:@{@"othersdic":dic,@"selfdic":selfDic}];
//  });
//}
//#pragma mark -  环信登陆
//RCT_REMAP_METHOD(loginWithUserName, userName:(NSString *)userName Password:(NSString *)Password resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {
//
//  [[EMClient sharedClient] logout:YES];
//  [[EMClient sharedClient] loginWithUsername:userName password:Password completion:^(NSString *aUsername, EMError *aError) {
//
//     if (!aError) {
//
//       resolver(@[@"success"]);
//       [[EMClient sharedClient].options setIsAutoLogin:YES];
//
//     } else {
//
//       if ([aError.errorDescription isEqualToString:@"Username or password is wrong"]){
//
//         resolver(@[@"用户名或密码错误"]);
//
//       }else{
//        // resolver(@[aError.errorDescription]);
//         reject([NSString stringWithFormat:@"%u",aError.code],@"失败",nil);
//         NSLog(@"错误是：%@,编号是：%u",aError.errorDescription,aError.code);
//       }
//     }
//
//   }];
//     //调用登录方法前，应该先判断是否设置了自动登录，如果设置了，则不需要您再调用
////     BOOL isAutoLogin = [EMClient sharedClient].options.isAutoLogin;
////     if (!isAutoLogin) {
////
////     }else{
////          reject(@"success",@"已登陆",nil);
////     }
//}
//#pragma mark -  退出登陆
//RCT_EXPORT_METHOD(LoggedOutCallback:(RCTResponseSenderBlock)callback)
//{
//  EMError *error = [[EMClient sharedClient] logout:YES];
//  if (!error) {
//
//    callback(@[@"success"]);
//
//  }else{
//
//    callback(@[@"failure"]);
//
//  }
//}
//// 获取用户信息
//RCT_EXPORT_METHOD(RNGetUserInformation:(NSString *)data){
//  NSLog(@"RN传入原生界面的数据为:%@",data);
//
////主要这里必须使用主线程发送,不然有可能失效
////  dispatch_async(dispatch_get_main_queue(), ^{
////    [[NSNotificationCenter defaultCenter]postNotificationName:@"RNOpenOneVC" object:msg];
////  });
//
//}
//
//#pragma mark - 获取会话列表
//RCT_REMAP_METHOD(getAllConversations, resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {
//
//
////  EMError *error = nil;
////  EMGroupOptions *setting = [[EMGroupOptions alloc] init];
////  setting.maxUsersCount = 500;
////  setting.IsInviteNeedConfirm = NO; //邀请群成员时，是否需要发送邀请通知.若NO，被邀请的人自动加入群组
////  setting.style = EMGroupStylePublicOpenJoin;// 创建不同类型的群组，这里需要才传入不同的类型
////  EMGroup *group = [[EMClient sharedClient].groupManager createGroupWithSubject:@"群组名称" description:@"群组描述" invitees:@[@"6001",@"6002"] message:@"邀请您加入群组" setting:setting error:&error];
////  if(!error){
////    NSLog(@"创建成功 -- %@",group);
////  }
//
//  BOOL isAutoLogin = [EMClient sharedClient].options.isAutoLogin;
//  NSLog(@"Object value: %@" , isAutoLogin?@"YES":@"NO");
//  if (!isAutoLogin) {
//
//    NSLog(@"没登陆");
//    reject(@"201",@"失败",nil);
//
//  }else{
//
//      NSMutableArray *array  = [NSMutableArray array];
//      [array removeAllObjects];
//      NSArray *conversations = [[EMClient sharedClient].chatManager loadAllConversationsFromDB];
//     // NSArray *conversations = [[EMClient sharedClient].chatManager getAllConversations];
//    //  NSLog(@"会话列表数量:%ld",conversations.count);
//      if(conversations.count < 0 ){
//
//      }
//      NSMutableArray *timestampArray  = [NSMutableArray array];
//      for (EMConversation *conversation in conversations) {
//
//        NSMutableDictionary *mudic = [NSMutableDictionary dictionary];
//        NSString *conversationId = conversation.conversationId; //会话ID
//        NSLog(@"会话ID--->>>>:%@",conversationId);
//        NSInteger count =  conversation.unreadMessagesCount; //会话未读数量
//    //    NSLog(@"会话未读数量是 txt -- %ld",count);
//        EMMessage *message = conversation.latestMessage; //会话最新一条消息
//        EMConversationType type = conversation.type;
//        NSLog(@"会话k类型--->>>>:%u",type);
//        NSString *_type = @"0";
//        if (type == 0) {
//          _type = @"0";
//        }else if (type == 1){
//          _type = @"1";
//        }else{
//          _type = @"2";
//        }
//    //    NSLog(@"类型----%@",_type);
//        NSString *userId = message.to; //接收方ID
//        NSInteger timestamp =   message.timestamp;//接收到最新消息的时间戳
//        [timestampArray addObject:[NSString stringWithFormat:@"%ld",timestamp]];
//    //    NSLog(@"时间戳 --->>> %ld",timestamp);
//        EMMessageBody *msgBody = message.body; //消息体
//        EMTextMessageBody *textBody = (EMTextMessageBody *)msgBody;
//        NSString *text = [textBody.text stringByReplacingPercentEscapesUsingEncoding:NSUTF8StringEncoding];
//    //    NSLog(@"收到的文字是 txt -- %@",text);
//
//        [mudic setObject:[NSString stringWithFormat:@"%ld",timestamp] forKey:@"timestamp"];
//        [mudic setObject:_type forKey:@"type"];
//        [mudic setObject:conversationId forKey:@"userId"];
//        [mudic setObject:[NSString stringWithFormat:@"%ld",count] forKey:@"count"];
//        if (text != NULL && text != nil && ![text isKindOfClass:[NSNull class]]) {
//
//          [mudic setObject:text forKey:@"text"];
//          [array addObject:mudic];
//        }
//
//      }
//
//
//      NSArray *result = [array sortedArrayUsingComparator:^NSComparisonResult(id _Nonnull obj1, id _Nonnull obj2) {
//    //    NSLog(@"111----%@~~~222~~%@",obj1,obj2); //3~4 2~1 3~1 3~2
//        return [obj2[@"timestamp"] compare:obj1[@"timestamp"]]; //降序
//      }];
//
//      if (result.count > 0) {
//        resolver(result);
//      }else{
//        reject(@"500",@"失败",nil);
//      }
//
//}
//
//
//
////  NSLog(@"最终数组---->>>>%@",result);
////  //发送者的所有会话消息
////  EMConversation *conversation = [[EMClient sharedClient].chatManager getConversation:self.userName type:EMConversationTypeChat createIfNotExist:YES];
////  //从数据库获取指定数量消息
////  NSArray *array = [conversation loadMoreMessagesFromId:nil limit:100 direction:EMMessageSearchDirectionUp];
////  [self.dataArray addObjectsFromArray:array];
////
////  //接收者的所有会话消息(登录账户的所有会话消息)
////  EMConversation *conversation1 = [[EMClient sharedClient].chatManager getConversation:[[EMClient sharedClient] currentUsername] type:EMConversationTypeChat createIfNotExist:YES];
////  NSArray *array1 = [conversation1 loadMoreMessagesFromId:nil limit:100 direction:EMMessageSearchDirectionUp];
////  [self.dataArray addObjectsFromArray:array1];
////
////  NSMutableArray *messageArray = [NSMutableArray array];
////  //循环遍历数组，从中获取发送与接收是双方的会话消息
////  for (EMMessage *message in self.dataArray) {
////    if (([message.from isEqualToString:self.userName]&&[message.to isEqualToString:[[EMClient sharedClient] currentUsername]]) || ([message.from isEqualToString:[[EMClient sharedClient] currentUsername]]&&[message.to isEqualToString:self.userName]) ) {
////      [messageArray addObject:message];
////    }
////  }
////
////  //根据客户端发送/收到此消息的时间按时间进行排序
////  NSArray *sortArray = [messageArray sortedArrayUsingComparator:^NSComparisonResult(EMMessage * obj1, EMMessage * obj2) {
////    if(obj1.localTime < obj2.localTime){
////      return (NSComparisonResult)NSOrderedAscending;
////    }else{
////      return (NSComparisonResult)NSOrderedDescending;
////    }
////  }];
//}
//
//#pragma mark -  创建会话
//RCT_REMAP_METHOD(CreateaSessionId, OthersId:(NSString *)othersid Type:(NSString *)type resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {
//
//
//  [self.arrayOfArrays removeAllObjects];
//  BOOL isAutoLogin = [EMClient sharedClient].options.isAutoLogin;
//  if (!isAutoLogin) {
//
//    NSLog(@"没登陆");
//    reject(@"201",@"失败",nil);
//
//  }else{
//
//    //登录接口相关的代理
//      [[EMClient sharedClient] addDelegate:self delegateQueue:nil];
//      //联系人模块代理
//      [[EMClient sharedClient].contactManager addDelegate:self delegateQueue:nil];
//      //消息，聊天
//      [[EMClient sharedClient].chatManager addDelegate:self delegateQueue:nil];
//
//      EMConversation *conversation = [[EMClient sharedClient].chatManager getConversation:othersid type:[type intValue] createIfNotExist:YES];
//      //  NSArray *messages = [conversation loadAllMessages];
//    //  [conversation  markMessageAsReadWithId:[NSString stringWithFormat:@"%@",othersid]];
//      //将所有消息设置为已读
//      [conversation markAllMessagesAsRead];
//      [[NSNotificationCenter defaultCenter] postNotificationName:@"backgroundReceive" object:nil];
//      //    NSArray *messages = [conversation loadAllMessages];
//      //  [[NSNotificationCenter defaultCenter] postNotificationName:@"NewsListening" object:nil];
//      // 加载会话历史记录
//      [conversation loadMessagesStartFromId:nil count:10000 searchDirection:EMMessageSearchDirectionUp completion:^(NSArray *aMessages, EMError *aError) {
//
//        if (aMessages.count == 0) {
//          return;
//        }
//
//
//        if (!aError) {
//          //       NSArray *reversedArray = [[array reverseObjectEnumerator] allObjects];
//          //      NSMutableArray *arrayOfArrays = [NSMutableArray array];
//          NSArray *reversedArray = [[aMessages reverseObjectEnumerator] allObjects];
//          NSUInteger itemsRemaining = reversedArray.count;
//          int j = 0;
//          while(itemsRemaining) {
//            NSRange range = NSMakeRange(j, MIN(50, itemsRemaining));
//            NSArray *subLogArr = [reversedArray subarrayWithRange:range];
//            [self.arrayOfArrays addObject:subLogArr];
//            itemsRemaining-=range.length;
//            j+=range.length;
//          }
//
//          NSArray *dataArray = self.arrayOfArrays[0];
//
//          NSMutableArray *array = [[NSMutableArray alloc] init];
//          for (EMMessage *message in dataArray) {
//
//            NSLog(@"消息ID----->>>>>>%@",message.messageId);
//            NSLog(@"会话ID----->>>>>>%@",message.conversationId);
//            NSLog(@"消息发送时间----->>>>>>%lld",message.timestamp);
//            NSLog(@"direction----->>>>>>%u",message.direction);
//            NSLog(@"接收人----->>>>>>%@",message.to);
//            NSLog(@"发送人----->>>>>>%@",message.from);
//            NSLog(@"判断单聊还是群聊----->>>>>>%u",message.chatType);
//            NSLog(@"消息状态----->>>>>>%u",message.status);
//
////            NSMutableDictionary *dic = [NSMutableDictionary dictionaryWithDictionary:message.ext];
//            EMMessageBody *msgBody = message.body;
//
//            // 收到的文字消息
//           EMTextMessageBody *textBody = (EMTextMessageBody *)msgBody;
//
//           NSString *text = [textBody.text stringByReplacingPercentEscapesUsingEncoding:NSUTF8StringEncoding];
//
//           NSLog(@"收到的文字是 txt -- %@",text);
//
//           NSMutableDictionary *mudic = [NSMutableDictionary dictionary];
//           [mudic setObject:[NSString stringWithFormat:@"%u",message.status] forKey:@"status"];
//           [mudic setObject:[NSString stringWithFormat:@"%@",message.messageId] forKey:@"messageId"];
//            if (text != NULL && text != nil && ![text isKindOfClass:[NSNull class]]) {
//              [mudic setObject:[NSString stringWithFormat:@"%@",text] forKey:@"text"];
//              [array addObject:mudic];
//           }
//
//          }
//          //      [self messageHistoryMessages:aMessages];
//          resolver(array);
//        }else{
//           reject([NSString stringWithFormat:@"%u",aError.code],@"失败",nil);
//        }
//      }];
//
//  }
//}
//- (NSString *)dicToJSONString:(NSDictionary  *)diction
//
//{
//
//    NSError *error =nil;
//
//    NSData *jsonData =nil;
//
//    if(!self) {
//
//        return nil;
//
//    }
//
//    NSMutableDictionary *dict = [NSMutableDictionary dictionary];
//
//    [diction enumerateKeysAndObjectsUsingBlock:^(id  _Nonnull key,id  _Nonnull obj,BOOL *_Nonnull stop) {
//
//        NSString *keyString =nil;
//
//        NSString *valueString =nil;
//
//        if ([key isKindOfClass:[NSString class]]) {
//
//            keyString = key;
//
//        }else{
//
//            keyString = [NSString stringWithFormat:@"%@",key];
//
//        }
//
//
//        if ([obj isKindOfClass:[NSString class]]) {
//
//            valueString = obj;
//
//        }else{
//
//            valueString = [NSString stringWithFormat:@"%@",obj];
//
//        }
//
//
//        [dict setObject:valueString forKey:keyString];
//
//    }];
//
//    jsonData = [NSJSONSerialization dataWithJSONObject:dict options:kNilOptions error:&error];
//
//    if([jsonData length] == 0 || error !=nil) {
//
//        return nil;
//
//    }
//
//    NSString *jsonString = [[NSString alloc] initWithData:jsonData encoding:NSUTF8StringEncoding];
//
//    return jsonString;
//}
//#pragma mark -  消息设置为已读
//RCT_REMAP_METHOD(markAllMessagesAsRead, ReadOthersId:(NSString *)othersid Type:(NSString *)type resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {
//
//  if([type intValue] == 0){
//      [[[EMClient sharedClient].chatManager getConversation:othersid type:EMConversationTypeChat createIfNotExist:YES] markAllMessagesAsRead];
//  }else{
//     [[[EMClient sharedClient].chatManager getConversation:othersid type:EMConversationTypeGroupChat createIfNotExist:YES] markAllMessagesAsRead];
//  }
//
//
//  resolver(@[@"success"]);
//
//}
//
//#pragma mark -  获取聊天记录
//RCT_REMAP_METHOD(getChatHistory, page:(NSInteger)page resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {
//
//  if (self.arrayOfArrays.count < 0 || self.arrayOfArrays.count == nil) {
//    resolver(@"error");
//    return;
//  }
//  NSLog(@"%ld",page);
//  //    NSArray *events=@[@"1", @"2", @"3",@"4"]; //准备回调回去的数据
//  //    callback(@[[NSNull null],events]);
//  if (page > self.arrayOfArrays.count-1) {
//
//
//    dispatch_async(dispatch_get_main_queue(), ^{
//
//      UIViewController *topController = [UIApplication sharedApplication].delegate.window.rootViewController;
//      while (topController.presentedViewController)
//      {
//        topController = topController.presentedViewController;
//      }
//
//      UIAlertController *alert = [UIAlertController alertControllerWithTitle:@"暂无更多聊天记录" message:nil preferredStyle:UIAlertControllerStyleAlert];
//      [topController presentViewController:alert animated:YES completion:^{
//        [topController dismissViewControllerAnimated:YES completion:nil];
//      }];
//
//    });
//
//    return;
//  }
//
//  NSArray *dataArray = self.arrayOfArrays[page];
//
//  NSMutableArray *array = [[NSMutableArray alloc] init];
//  [array removeAllObjects];
//  for (EMMessage *message in dataArray) {
//
////    NSLog(@"消息ID----->>>>>>%@",message.messageId);
////    NSLog(@"会话ID----->>>>>>%@",message.conversationId);
////    NSLog(@"消息发送时间----->>>>>>%lld",message.timestamp);
////    NSLog(@"direction----->>>>>>%u",message.direction);
////    NSLog(@"接收人----->>>>>>%@",message.to);
////    NSLog(@"发送人----->>>>>>%@",message.from);
////    NSLog(@"判断单聊还是群聊----->>>>>>%u",message.chatType);
//
////    NSMutableDictionary *dic = [NSMutableDictionary dictionaryWithDictionary:message.ext];
//    EMMessageBody *msgBody = message.body;
//
//      // 收到的文字消息
//    EMTextMessageBody *textBody = (EMTextMessageBody *)msgBody;
//
//    NSString *text = [textBody.text stringByReplacingPercentEscapesUsingEncoding:NSUTF8StringEncoding];
//    NSLog(@"收到的文字是 txt -- %@",text);
//
//    NSMutableDictionary *mudic = [NSMutableDictionary dictionary];
//    [mudic setObject:[NSString stringWithFormat:@"%u",message.status] forKey:@"status"];
//    [mudic setObject:[NSString stringWithFormat:@"%@",text] forKey:@"text"];
//    [mudic setObject:[NSString stringWithFormat:@"%@",message.messageId] forKey:@"messageId"];
//
//    [array addObject:mudic];
//
//  }
//  //      [self messageHistoryMessages:aMessages];
//  resolver(array);
//
//
//}
//
////RCT_EXPORT_METHOD(getChatHistory:(NSInteger)page callback:(RCTResponseSenderBlock)callback)
////{
////
////
////
////}
//#pragma mark -  发送消息
//RCT_REMAP_METHOD(SendaMessage, messagetxt:(NSString *)messagetxt othersId:(NSString *)othersid Type:(NSString *)type resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {
//
//  EMTextMessageBody *body = [[EMTextMessageBody alloc] initWithText:messagetxt];
//
//  NSString *from = [[EMClient sharedClient] currentUsername];
//  //生成Message
//  EMMessage *message = [[EMMessage alloc] initWithConversationID:othersid from:from to:othersid body:body ext:NULL];
//
//   // 设置为单聊消息
//  if ([type intValue] == 0) {
//    message.chatType = EMChatTypeChat;
//  }else{
//    message.chatType = EMChatTypeGroupChat;
//  }
//  [[EMClient sharedClient].chatManager sendMessage:message progress:nil completion:^(EMMessage *aMessage, EMError *aError) {
//
//      NSLog(@"消息ID----->>>>>>%@",aMessage.messageId);
//      NSLog(@"会话ID----->>>>>>%@",aMessage.conversationId);
//      NSLog(@"消息发送时间----->>>>>>%lld",aMessage.timestamp);
//      NSLog(@"direction----->>>>>>%u",aMessage.direction);
//      NSLog(@"接收人----->>>>>>%@",aMessage.to);
//      NSLog(@"发送人----->>>>>>%@",aMessage.from);
//      NSLog(@"判断单聊还是群聊----->>>>>>%u",aMessage.chatType);
//      NSLog(@"消息状态----->>>>>>%u",aMessage.status);
//
//      EMMessageBody *msgBody = message.body;
//      EMTextMessageBody *textBody = (EMTextMessageBody *)msgBody;
//      NSString *text = [textBody.text stringByReplacingPercentEscapesUsingEncoding:NSUTF8StringEncoding];
//
//      NSMutableDictionary *mudic = [NSMutableDictionary dictionary];
//      [mudic setObject:[NSString stringWithFormat:@"%u",message.status] forKey:@"status"];
//      [mudic setObject:[NSString stringWithFormat:@"%@",message.messageId] forKey:@"messageId"];
//      [mudic setObject:[NSString stringWithFormat:@"%@",text] forKey:@"text"];
//      NSLog(@"text消息----->>>>>>%@",text);
//
//    if (!aError) {
//      //    NSArray *events=@[@"1", @"2", @"3",@"4"]; //准备回调回去的数据
//      resolver(@[@"successful"]);
//      [mudic setObject:[NSString stringWithFormat:@"%@",@"2"] forKey:@"messageStatus"];
//      [[NSNotificationCenter defaultCenter] postNotificationName:@"messageItemListenings" object:nil userInfo:mudic];
//
//    }else{
//      [mudic setObject:[NSString stringWithFormat:@"%@",@"3"] forKey:@"messageStatus"];
//      [[NSNotificationCenter defaultCenter] postNotificationName:@"messageItemListenings" object:nil userInfo:mudic];
//      NSLog(@"错误是：%@,编号是：%u",aError.errorDescription,aError.code);
//      reject([NSString stringWithFormat:@"%u",aError.code],@"失败",nil);
//    }
//
//  }];
//}
//
//#pragma mark -  删除会话
//RCT_REMAP_METHOD(DeleteTheSession, ConversationId:(NSString *)conversationId resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {
//
//  [[EMClient sharedClient].chatManager deleteConversation:conversationId isDeleteMessages:YES completion:^(NSString *aConversationId, EMError *aError){
//            //code
//            if (!aError) {
//              resolver(@[@"successful"]);
//            }
//  }];
//
//}
//
//#pragma mark - 移除群成员
//RCT_REMAP_METHOD(removeMembersGroup, groupArr:(NSArray *)arr fromGroup:(NSString *)groupId resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {
//
//  [[EMClient sharedClient].groupManager removeMembers:arr fromGroup:groupId completion:^(EMGroup *aGroup, EMError *aError) {
//          if (!aError) {
//            resolver(@[@"successful"]);
//          }
//  }];
//
//}
//
//#pragma mark -  屏蔽群组消息
//RCT_REMAP_METHOD(blockGroup, aGroupId:(NSString *)groupId Type:(NSString *)type resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {
//
//  if ([type  isEqualToString:@"open"]) {
//
//        [[EMClient sharedClient].groupManager blockGroup:groupId completion:^(EMGroup *aGroup, EMError *aError) {
//          if (!aError) {
//            resolver(@[@"successful"]);
//          }
//        }];
//
//    // 待使用
//    // [[EMClient sharedClient].groupManager ignoreGroupPush:groupId ignore:YES];
//  }else if ([type  isEqualToString:@"down"]){
//
//    [[EMClient sharedClient].groupManager unblockGroup:groupId completion:^(EMGroup *aGroup, EMError *aError) {
//          if (!aError) {
//            resolver(@[@"successful"]);
//          }
//    }];
//
//    // 待使用
//   // [[EMClient sharedClient].groupManager ignoreGroupPush:groupId ignore:NO];
//  }
//}
//
//#pragma mark - 禁言/接触群成员
//RCT_REMAP_METHOD(MemberofTheGagGroup, aMuteMembersIdArr:(NSArray *)membersIdArr BanTime:(NSString *)banTime fromGroup:(NSString *)groupId Type:(NSString *)type resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {
//
//  if ([type isEqualToString:@"ban"]) {
//
//    [[EMClient sharedClient].groupManager muteMembers:membersIdArr muteMilliseconds:[banTime intValue] fromGroup:groupId completion:^(EMGroup *aGroup, EMError *aError) {
//
//      if (!aError) {
//        resolver(@[@"successful"]);
//      }
//
//    }];
//
//  }else if ([type isEqualToString:@"unlock"]){
//
//    [[EMClient sharedClient].groupManager unmuteMembers:membersIdArr fromGroup:groupId completion:^(EMGroup *aGroup, EMError *aError) {
//
//            if (!aError) {
//              resolver(@[@"successful"]);
//            }
//    }];
//  }
//}
//
//#pragma mark - 获取群组被禁言列表
//RCT_REMAP_METHOD(getGroupListServerWithId, GroupId:(NSString *)groupId pageNumber:(NSString *)pagenumber pageSize:(NSString *)pagesize resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {
//
//// [[EMClient sharedClient].groupManager getGroupMuteListFromServerWithId:groupId pageNumber:[pagenumber intValue] pageSize:[pagesize intValue] completion:^(NSArray *aList, EMError *aError) {
////
////   if (aList.count > 0) {
////      resolver(aList);
////   }
//// }];
//
//  NSArray *groupArr = [[EMClient sharedClient].groupManager getGroupMuteListFromServerWithId:groupId pageNumber:[pagenumber intValue] pageSize:[pagesize intValue] error:nil];
//  NSLog(@"---->>>>>%@",groupArr);
//
//}
//
//#pragma mark - 获取群详情/屏蔽状态
//RCT_REMAP_METHOD(getGroupSpecification, groupIdWithId:(NSString *)groupId resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {
//
//  // 获取不接收APS的群组
//  NSArray *ignoredGroupIds = [[EMClient sharedClient].groupManager getAllIgnoredGroupIds];
//  NSLog(@"---->>>>>%@",ignoredGroupIds);
//  //调用
//  EMError *error = nil;
//  EMGroup *group = [[EMClient sharedClient].groupManager getGroupSpecificationFromServerWithId:groupId error:&error];
//  BOOL isBlocked = group.isBlocked;
////  BOOL isPushNotificationEnabled = group.isPushNotificationEnabled;
////  NSLog(@"%@",isPushNotificationEnabled?@"Yes":@"NO");
//  if (isBlocked) {
//     resolver(@"1");
//  }else{
//     resolver(@"0");
//  }
//}
//
//#pragma mark - 入群申请
//RCT_REMAP_METHOD(applyForGroupMembership, applyGroupIdWithId:(NSString *)groupId applyInfo:(NSString *)info resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {
//
//  EMError *aError = nil;
//  [[EMClient sharedClient].groupManager applyJoinPublicGroup:[NSString stringWithFormat:@"%@",groupId] message:[NSString stringWithFormat:@"%@",info] error:&aError];
//       if (!aError) {
//           resolver(@"successful");
//       }else{
//           reject([NSString stringWithFormat:@"%u",aError.code],@"失败",nil);
//       }
//}
//
//
//#pragma mark - 同意/拒绝入群
//RCT_REMAP_METHOD(acceptJoinApplication, acceptGroupIdWithId:(NSString *)groupId applicantUserId:(NSString *)userId Type:(NSString *)type resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {
//
//  if ([type isEqualToString:@"0"]) {
//    // 0拒绝
//    EMError *aError = [[EMClient sharedClient].groupManager declineJoinApplication:groupId applicant:userId reason:@""];
//    if (!aError) {
//      resolver(@"successful");
//    }else{
//      reject([NSString stringWithFormat:@"%u",aError.code],@"拒绝失败",nil);
//    }
//
//  }else{
//    // 1同意
//    EMError *aError = [[EMClient sharedClient].groupManager acceptJoinApplication:groupId applicant:userId];
//    if (!aError) {
//      resolver(@"successful");
//    }else{
//      reject([NSString stringWithFormat:@"%u",aError.code],@"同意失败",nil);
//    }
//
//  }
//}
//@end





//  CalendarManager.m
//  rnAndN
//
//  Created by Shaoting Zhou on 2017/2/10.
//  Copyright © 2017年 Facebook. All rights reserved.
//

#import "CalendarManager.h"
@implementation CalendarManager
- (NSMutableArray *)arrayOfArrays
{
  if (!_arrayOfArrays) {

    self.arrayOfArrays = [NSMutableArray array];
  }
  return _arrayOfArrays;
}
RCT_EXPORT_MODULE();

//  清理缓存
RCT_EXPORT_METHOD(cleanCache:(RCTResponseSenderBlock)callback)
{
  NSURLCache *httpCache = [NSURLCache sharedURLCache];
  [httpCache removeAllCachedResponses];
  NSUInteger cache = [httpCache currentDiskUsage];
  callback(@[[NSNull null],@(cache)]);
}

 RCT_EXPORT_METHOD(cacheSize:(RCTResponseSenderBlock)callback)
 {
   NSURLCache *httpCache = [NSURLCache sharedURLCache];
   NSUInteger cache = [httpCache currentDiskUsage];
   callback(@[[NSNull null],@(cache)]);
 }
//对外提供调用方法,演示Callback
RCT_EXPORT_METHOD(testCallbackEventOne:(NSString *)name callback:(RCTResponseSenderBlock)callback)
{
  //开发版提示更新
  [XDUpdateManager CheckVersionUpadateWithForce:NO andTagint:1];

  //企业版提示更新
//  [[iVersion sharedInstance] checkForNewVersion];
//  [iVersion sharedInstance].NumTag = 1;

//     NSLog(@"%@",name);
//     NSArray *events=@[@"1", @"2", @"3",@"4"]; //准备回调回去的数据
//     callback(@[[NSNull null],events]);

}
//RCT_EXPORT_METHOD(optionsWithAppkey:(NSString *)key callback:(RCTResponseSenderBlock)callback)
//{
// 环信初始化
RCT_EXPORT_METHOD(optionsWithAppkey:(NSString *)key)
{
  //企业版提示更新
  NSLog(@"%@",key);
  //    NSArray *events=@[@"1", @"2", @"3",@"4"]; //准备回调回去的数据
  //    callback(@[[NSNull null],events]);

}
//RN跳转原生界面
RCT_EXPORT_METHOD(RNOpenOneVC:(NSDictionary *)dic andMyselfInfo:(NSDictionary *)selfDic){
  NSLog(@"别人的:%@，自己的：%@",dic,selfDic);

  //主要这里必须使用主线程发送,不然有可能失效
  dispatch_async(dispatch_get_main_queue(), ^{
    [[NSNotificationCenter defaultCenter]postNotificationName:@"RNOpenOneVC" object:nil userInfo:@{@"othersdic":dic,@"selfdic":selfDic}];
  });
}
#pragma mark -  环信登陆
RCT_REMAP_METHOD(loginWithUserName, userName:(NSString *)userName Password:(NSString *)Password resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {

  [[EMClient sharedClient] logout:YES];
  [[EMClient sharedClient] loginWithUsername:userName password:Password completion:^(NSString *aUsername, EMError *aError) {

     if (!aError) {

       resolver(@[aUsername]);
       [[EMClient sharedClient].options setIsAutoLogin:YES];

     } else {

       if (aError.code == 200) {
           resolver(@[@"success"]);
       }else{
         if ([aError.errorDescription isEqualToString:@"Username or password is wrong"]){

           resolver(@[@"用户名或密码错误"]);

         }else{
          // resolver(@[aError.errorDescription]);
           reject([NSString stringWithFormat:@"%u",aError.code],@"失败",nil);
           NSLog(@"错误是：%@,编号是：%u",aError.errorDescription,aError.code);
         }
       }
     }

   }];
     //调用登录方法前，应该先判断是否设置了自动登录，如果设置了，则不需要您再调用
//     BOOL isAutoLogin = [EMClient sharedClient].options.isAutoLogin;
//     if (!isAutoLogin) {
//
//     }else{
//          reject(@"success",@"已登陆",nil);
//     }
}
#pragma mark -  退出登陆
RCT_EXPORT_METHOD(LoggedOutCallback:(RCTResponseSenderBlock)callback)
{
//  EMError *error = [[EMClient sharedClient] logout:YES];
//  if (!error) {
//
//    callback(@[@"success"]);
//
//  }else{
//
//    callback(@[@"failure"]);
//
//  }
  
  [[EMClient sharedClient] logout:YES completion:^(EMError *aError) {
    
      if (!aError) {

        callback(@[@"success"]);

      }else{

        callback(@[@"failure"]);

      }
    
  }];
  
  
}
// 获取用户信息
RCT_EXPORT_METHOD(RNGetUserInformation:(NSString *)data){
  NSLog(@"RN传入原生界面的数据为:%@",data);

//主要这里必须使用主线程发送,不然有可能失效
//  dispatch_async(dispatch_get_main_queue(), ^{
//    [[NSNotificationCenter defaultCenter]postNotificationName:@"RNOpenOneVC" object:msg];
//  });

}

#pragma mark - 获取会话列表
RCT_REMAP_METHOD(getAllConversations, resolver:(RCTPromiseResolveBlock)resolver  rejecter:(RCTPromiseRejectBlock)reject) {


  BOOL isAutoLogin = [EMClient sharedClient].options.isAutoLogin;
  NSLog(@"Object value: %@" , isAutoLogin?@"YES":@"NO");
  if (!isAutoLogin) {

    NSLog(@"没登陆");
    reject(@"201",@"失败",nil);

  }else{

      NSMutableArray *array  = [NSMutableArray array];
      [array removeAllObjects];
    
      NSArray *conversations = [[EMClient sharedClient].chatManager getAllConversations];
      NSMutableArray *timestampArray  = [NSMutableArray array];
      for (EMConversation *conversation in conversations) {


        NSString *conversationId = conversation.conversationId; //会话ID
        NSInteger count =  conversation.unreadMessagesCount; //会话未读数量

        EMMessage *message = conversation.latestMessage; //会话最新一条消息
        EMConversationType type = conversation.type;// 会话类型
        NSString *_type = @"0";
        if (type == 0) {
          _type = @"0";
        }else if (type == 1){
          _type = @"1";
        }else{
          _type = @"2";
        }

        NSDictionary *dic = [NSDictionary  dictionaryWithDictionary:message.ext];

        //NSString *userId = message.to; //接收方ID
        NSInteger timestamp =   message.timestamp;//接收到最新消息的时间戳
        [timestampArray addObject:[NSString stringWithFormat:@"%ld",timestamp]];

        NSMutableDictionary *mudic = [NSMutableDictionary dictionary];
        [mudic setObject:[NSString stringWithFormat:@"%ld",timestamp] forKey:@"timestamp"];
        [mudic setObject:_type forKey:@"type"];
        [mudic setObject:conversationId forKey:@"userId"];
        [mudic setObject:[NSString stringWithFormat:@"%ld",count] forKey:@"count"];

        EMMessageBody *msgBody = message.body; //消息体
        if (msgBody.type == 1) {

           EMTextMessageBody *textBody = (EMTextMessageBody *)msgBody;
           NSString *text = [textBody.text stringByReplacingPercentEscapesUsingEncoding:NSUTF8StringEncoding];
          if(dic == nil || [dic isKindOfClass:[NSNull class]] || [dic count] == 0 || !dic[@"type"]){
              if (text != NULL && text != nil && ![text isKindOfClass:[NSNull class]]) {
                    [mudic setObject:[NSString stringWithFormat:@"%@",text] forKey:@"text"];
              }
          }else{
              [mudic setObject:dic forKey:@"ext"];
          }


        }else if (msgBody.type == 2) {

           [mudic setObject:dic forKey:@"ext"];
           NSLog(@"图片");

        }else if (msgBody.type == 5) {

           [mudic setObject:dic forKey:@"ext"];
           NSLog(@"语音");
        }

        [array addObject:mudic];
      }


      NSArray *result = [array sortedArrayUsingComparator:^NSComparisonResult(id _Nonnull obj1, id _Nonnull obj2) {
    //    NSLog(@"111----%@~~~222~~%@",obj1,obj2); //3~4 2~1 3~1 3~2
        return [obj2[@"timestamp"] compare:obj1[@"timestamp"]]; //降序
      }];

      if (result.count > 0) {
        resolver(result);
      }else{
        reject(@"500",@"失败",nil);
      }

  }
}

#pragma mark -  创建会话
RCT_REMAP_METHOD(CreateaSessionId, OthersId:(NSString *)othersid Type:(NSString *)type resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {
  
  _conversationId = othersid;
  _conversationType = type;
  [self.arrayOfArrays removeAllObjects];
  BOOL isAutoLogin = [EMClient sharedClient].options.isAutoLogin;
  if (!isAutoLogin) {

    NSLog(@"没登陆");
    reject(@"201",@"失败",nil);

  }else{

    //登录接口相关的代理
      [[EMClient sharedClient] addDelegate:self delegateQueue:nil];
      //联系人模块代理
      [[EMClient sharedClient].contactManager addDelegate:self delegateQueue:nil];
      //消息，聊天
      [[EMClient sharedClient].chatManager addDelegate:self delegateQueue:nil];
      //注册聊天室回调
      [[EMClient sharedClient].roomManager addDelegate:self delegateQueue:nil];
   
      [[EMClient sharedClient].chatManager getConversation:othersid type:[type intValue] createIfNotExist:YES];
      //[[NSNotificationCenter defaultCenter] postNotificationName:@"backgroundReceive" object:nil];
      resolver(@"successful");

  }
}

#pragma mark -  消息设置为已读
RCT_REMAP_METHOD(markAllMessagesAsRead, ReadOthersId:(NSString *)othersid Type:(NSString *)type resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {

  EMError *error;
  if([type intValue] == 0){
    [[[EMClient sharedClient].chatManager getConversation:othersid type:EMConversationTypeChat createIfNotExist:YES] markAllMessagesAsRead:&error];
//    if(!error){
//      resolver(@"successful");
//    }
  }else{
    [[[EMClient sharedClient].chatManager getConversation:othersid type:EMConversationTypeGroupChat createIfNotExist:YES] markAllMessagesAsRead:&error];
//    if(!error){
//      resolver(@"successful");
//    }
  }


  resolver(@[@"success"]);

}

#pragma mark -  根据会话ID分页，获取聊天记录 （已废弃）
RCT_REMAP_METHOD(getSessionChatRecords, :(NSString *)sessionId :(NSString *)type :(int)count resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {
  
  [[[EMClient sharedClient].chatManager getConversation:sessionId type:[type intValue] createIfNotExist:NO] loadMessagesStartFromId:nil count:count searchDirection:EMMessageSearchDirectionUp completion:^(NSArray *aMessages, EMError *aError) {
    
           if (aMessages.count == 0) {
              return;
            }


            if (!aError) {
    
//              NSArray *reversedArray = [[aMessages reverseObjectEnumerator] allObjects];
//              NSUInteger itemsRemaining = reversedArray.count;
//              int j = 0;
//              while(itemsRemaining) {
//                NSRange range = NSMakeRange(j, MIN(50, itemsRemaining));
//                NSArray *subLogArr = [reversedArray subarrayWithRange:range];
//                [self.arrayOfArrays addObject:subLogArr];
//                itemsRemaining-=range.length;
//                j+=range.length;
//              }
//
//              if (self.arrayOfArrays.count <= 0) {
//                  return;
//              }
//
//              NSArray *dataArray = self.arrayOfArrays[0];

              NSMutableArray *array = [[NSMutableArray alloc] init];
              for (EMMessage *message in aMessages) {

                NSLog(@"消息ID----->>>>>>%@",message.messageId);
                NSLog(@"会话ID----->>>>>>%@",message.conversationId);
                NSLog(@"消息发送时间----->>>>>>%lld",message.timestamp);
                NSLog(@"direction----->>>>>>%u",message.direction);
                NSLog(@"接收人----->>>>>>%@",message.to);
                NSLog(@"发送人----->>>>>>%@",message.from);
                NSLog(@"判断单聊还是群聊----->>>>>>%u",message.chatType);
                NSLog(@"消息状态----->>>>>>%u",message.status);

                NSMutableDictionary *dic = [NSMutableDictionary dictionaryWithDictionary:message.ext];
                EMMessageBody *msgBody = message.body;


                 NSMutableDictionary *mudic = [NSMutableDictionary dictionary];
                 [mudic setObject:[NSString stringWithFormat:@"%u",message.status] forKey:@"status"];
                 [mudic setObject:[NSString stringWithFormat:@"%@",message.messageId] forKey:@"messageId"];
                 [mudic setObject:[NSString stringWithFormat:@"%lld",message.timestamp] forKey:@"timestamp"];

                if (msgBody.type == 1) {

                  // 收到的文字消息
                  EMTextMessageBody *textBody = (EMTextMessageBody *)msgBody;

                  NSString *text = [textBody.text stringByReplacingPercentEscapesUsingEncoding:NSUTF8StringEncoding];
                  if(dic == nil || [dic isKindOfClass:[NSNull class]] || [dic count] == 0 || !dic[@"type"]){
                    [mudic setObject:[NSString stringWithFormat:@"%@",text] forKey:@"text"];
                  }else{
                    [mudic setObject:dic forKey:@"ext"];
                  }

                  NSLog(@"收到的文字是 txt -- %@",text);

                }else if (msgBody.type == 2){

                  // 得到一个图片消息body
    //              EMImageMessageBody *body = ((EMImageMessageBody *)msgBody);
    //              NSLog(@"大图remote路径 -- %@"   ,body.remotePath);
    //              NSLog(@"大图local路径 -- %@"    ,body.localPath); // // 需要使用sdk提供的下载方法后才会存在
    //              NSLog(@"大图的secret -- %@"    ,body.secretKey);
    //              NSLog(@"大图的W -- %f ,大图的H -- %f",body.size.width,body.size.height);
    //              NSLog(@"大图的下载状态 -- %u",body.downloadStatus);
    //
    //
    //              // 缩略图sdk会自动下载
    //              NSLog(@"小图remote路径 -- %@"   ,body.thumbnailRemotePath);
    //              NSLog(@"小图local路径 -- %@"    ,body.thumbnailLocalPath);
    //              NSLog(@"小图的secret -- %@"    ,body.thumbnailSecretKey);
    //              NSLog(@"小图的W -- %f ,大图的H -- %f",body.thumbnailSize.width,body.thumbnailSize.height);
    //              NSLog(@"小图的下载状态 -- %u",body.thumbnailDownloadStatus);


                    [mudic setObject:dic forKey:@"ext"];
                    NSLog(@"图片");

                }else if (msgBody.type == 5){

                  // 音频sdk会自动下载
    //              EMVoiceMessageBody *body = (EMVoiceMessageBody *)msgBody;
    //              NSLog(@"音频remote路径 -- %@"      ,body.remotePath);
    //              NSLog(@"音频local路径 -- %@"       ,body.localPath); // 需要使用sdk提供的下载方法后才会存在（音频会自动调用）
    //              NSLog(@"音频的secret -- %@"        ,body.secretKey);
    //              NSLog(@"音频文件大小 -- %lld"       ,body.fileLength);
    //              NSLog(@"音频文件的下载状态 -- %u"   ,body.downloadStatus);
    //              NSLog(@"音频的时间长度 -- %d"      ,body.duration);

                  [mudic setObject:dic forKey:@"ext"];
                  NSLog(@"语音");
                }


                [array addObject:mudic];

              }
              //      [self messageHistoryMessages:aMessages];
              resolver(array);
            }else{
               reject([NSString stringWithFormat:@"%u",aError.code],@"失败",nil);
            }
    
  }];
  
}

#pragma mark -  根据消息ID分页，获取聊天记录（漫游历史记录）
RCT_REMAP_METHOD(getsTheMessageHistorys, SessionId:(NSString *)sessionId MessageId:(NSString *)messageId Type:(NSString *)type Count:(int)count resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {
  [[EMClient sharedClient].chatManager asyncFetchHistoryMessagesFromServer:sessionId conversationType:[type intValue] startMessageId:messageId pageSize:count completion:^(EMCursorResult *aResult, EMError *aError) {
    if (!aError) {

      NSMutableArray *array = [[NSMutableArray alloc] init];
      for (EMMessage *message in aResult.list) {

        NSLog(@"消息ID----->>>>>>%@",message.messageId);
        NSLog(@"会话ID----->>>>>>%@",message.conversationId);
        NSLog(@"消息发送时间----->>>>>>%lld",message.timestamp);
        NSLog(@"direction----->>>>>>%u",message.direction);
        NSLog(@"接收人----->>>>>>%@",message.to);
        NSLog(@"发送人----->>>>>>%@",message.from);
        NSLog(@"判断单聊还是群聊----->>>>>>%u",message.chatType);
        NSLog(@"消息状态----->>>>>>%u",message.status);

        NSMutableDictionary *dic = [NSMutableDictionary dictionaryWithDictionary:message.ext];
        EMMessageBody *msgBody = message.body;


         NSMutableDictionary *mudic = [NSMutableDictionary dictionary];
         [mudic setObject:[NSString stringWithFormat:@"%u",message.status] forKey:@"status"];
         [mudic setObject:[NSString stringWithFormat:@"%@",message.messageId] forKey:@"messageId"];
         [mudic setObject:[NSString stringWithFormat:@"%lld",message.timestamp] forKey:@"timestamp"];

        if (msgBody.type == 1) {

          // 收到的文字消息
          EMTextMessageBody *textBody = (EMTextMessageBody *)msgBody;

          NSString *text = [textBody.text stringByReplacingPercentEscapesUsingEncoding:NSUTF8StringEncoding];
          if(dic == nil || [dic isKindOfClass:[NSNull class]] || [dic count] == 0 || !dic[@"type"]){
            [mudic setObject:[NSString stringWithFormat:@"%@",text] forKey:@"text"];
          }else{
            [mudic setObject:dic forKey:@"ext"];
          }

          NSLog(@"收到的文字是 txt -- %@",text);

        }else if (msgBody.type == 2){

          // 得到一个图片消息body
//              EMImageMessageBody *body = ((EMImageMessageBody *)msgBody);
//              NSLog(@"大图remote路径 -- %@"   ,body.remotePath);
//              NSLog(@"大图local路径 -- %@"    ,body.localPath); // // 需要使用sdk提供的下载方法后才会存在
//              NSLog(@"大图的secret -- %@"    ,body.secretKey);
//              NSLog(@"大图的W -- %f ,大图的H -- %f",body.size.width,body.size.height);
//              NSLog(@"大图的下载状态 -- %u",body.downloadStatus);
//
//
//              // 缩略图sdk会自动下载
//              NSLog(@"小图remote路径 -- %@"   ,body.thumbnailRemotePath);
//              NSLog(@"小图local路径 -- %@"    ,body.thumbnailLocalPath);
//              NSLog(@"小图的secret -- %@"    ,body.thumbnailSecretKey);
//              NSLog(@"小图的W -- %f ,大图的H -- %f",body.thumbnailSize.width,body.thumbnailSize.height);
//              NSLog(@"小图的下载状态 -- %u",body.thumbnailDownloadStatus);


            [mudic setObject:dic forKey:@"ext"];
            NSLog(@"图片");

        }else if (msgBody.type == 5){

          // 音频sdk会自动下载
//              EMVoiceMessageBody *body = (EMVoiceMessageBody *)msgBody;
//              NSLog(@"音频remote路径 -- %@"      ,body.remotePath);
//              NSLog(@"音频local路径 -- %@"       ,body.localPath); // 需要使用sdk提供的下载方法后才会存在（音频会自动调用）
//              NSLog(@"音频的secret -- %@"        ,body.secretKey);
//              NSLog(@"音频文件大小 -- %lld"       ,body.fileLength);
//              NSLog(@"音频文件的下载状态 -- %u"   ,body.downloadStatus);
//              NSLog(@"音频的时间长度 -- %d"      ,body.duration);

          [mudic setObject:dic forKey:@"ext"];
          NSLog(@"语音");
        }


        [array addObject:mudic];

      }
      //      [self messageHistoryMessages:aMessages];
      resolver(array);
    }else{
       reject([NSString stringWithFormat:@"%u",aError.code],@"失败",nil);
    }
  }];
}
#pragma mark -  根据消息ID分页，获取聊天记录 (本地历史记录)
RCT_REMAP_METHOD(getsTheMessageHistory, :(NSString *)sessionId :(NSString *)messageId :(NSString *)type :(int)count resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {
  
  [[[EMClient sharedClient].chatManager getConversation:sessionId type:[type intValue] createIfNotExist:NO] loadMessagesStartFromId:messageId count:count searchDirection:EMMessageSearchDirectionUp completion:^(NSArray *aMessages, EMError *aError) {

            if (!aError) {

              NSMutableArray *array = [[NSMutableArray alloc] init];
              for (EMMessage *message in aMessages) {

                NSLog(@"消息ID----->>>>>>%@",message.messageId);
                NSLog(@"会话ID----->>>>>>%@",message.conversationId);
                NSLog(@"消息发送时间----->>>>>>%lld",message.timestamp);
                NSLog(@"direction----->>>>>>%u",message.direction);
                NSLog(@"接收人----->>>>>>%@",message.to);
                NSLog(@"发送人----->>>>>>%@",message.from);
                NSLog(@"判断单聊还是群聊----->>>>>>%u",message.chatType);
                NSLog(@"消息状态----->>>>>>%u",message.status);

                NSMutableDictionary *dic = [NSMutableDictionary dictionaryWithDictionary:message.ext];
                EMMessageBody *msgBody = message.body;


                 NSMutableDictionary *mudic = [NSMutableDictionary dictionary];
                 [mudic setObject:[NSString stringWithFormat:@"%u",message.status] forKey:@"status"];
                 [mudic setObject:[NSString stringWithFormat:@"%@",message.messageId] forKey:@"messageId"];
                 [mudic setObject:[NSString stringWithFormat:@"%lld",message.timestamp] forKey:@"timestamp"];

                if (msgBody.type == 1) {

                  // 收到的文字消息
                  EMTextMessageBody *textBody = (EMTextMessageBody *)msgBody;

                  NSString *text = [textBody.text stringByReplacingPercentEscapesUsingEncoding:NSUTF8StringEncoding];
                  if(dic == nil || [dic isKindOfClass:[NSNull class]] || [dic count] == 0 || !dic[@"type"]){
                    [mudic setObject:[NSString stringWithFormat:@"%@",text] forKey:@"text"];
                  }else{
                    [mudic setObject:dic forKey:@"ext"];
                  }

                  NSLog(@"收到的文字是 txt -- %@",text);

                }else if (msgBody.type == 2){

                  // 得到一个图片消息body
    //              EMImageMessageBody *body = ((EMImageMessageBody *)msgBody);
    //              NSLog(@"大图remote路径 -- %@"   ,body.remotePath);
    //              NSLog(@"大图local路径 -- %@"    ,body.localPath); // // 需要使用sdk提供的下载方法后才会存在
    //              NSLog(@"大图的secret -- %@"    ,body.secretKey);
    //              NSLog(@"大图的W -- %f ,大图的H -- %f",body.size.width,body.size.height);
    //              NSLog(@"大图的下载状态 -- %u",body.downloadStatus);
    //
    //
    //              // 缩略图sdk会自动下载
    //              NSLog(@"小图remote路径 -- %@"   ,body.thumbnailRemotePath);
    //              NSLog(@"小图local路径 -- %@"    ,body.thumbnailLocalPath);
    //              NSLog(@"小图的secret -- %@"    ,body.thumbnailSecretKey);
    //              NSLog(@"小图的W -- %f ,大图的H -- %f",body.thumbnailSize.width,body.thumbnailSize.height);
    //              NSLog(@"小图的下载状态 -- %u",body.thumbnailDownloadStatus);


                    [mudic setObject:dic forKey:@"ext"];
                    NSLog(@"图片");

                }else if (msgBody.type == 5){

                  // 音频sdk会自动下载
    //              EMVoiceMessageBody *body = (EMVoiceMessageBody *)msgBody;
    //              NSLog(@"音频remote路径 -- %@"      ,body.remotePath);
    //              NSLog(@"音频local路径 -- %@"       ,body.localPath); // 需要使用sdk提供的下载方法后才会存在（音频会自动调用）
    //              NSLog(@"音频的secret -- %@"        ,body.secretKey);
    //              NSLog(@"音频文件大小 -- %lld"       ,body.fileLength);
    //              NSLog(@"音频文件的下载状态 -- %u"   ,body.downloadStatus);
    //              NSLog(@"音频的时间长度 -- %d"      ,body.duration);

                  [mudic setObject:dic forKey:@"ext"];
                  NSLog(@"语音");
                }


                [array addObject:mudic];

              }
              //      [self messageHistoryMessages:aMessages];
              resolver(array);
            }else{
               reject([NSString stringWithFormat:@"%u",aError.code],@"失败",nil);
            }
    
  }];
  
}
#pragma mark -  获取聊天记录
RCT_REMAP_METHOD(getChatHistory, page:(NSInteger)page resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {

  if (self.arrayOfArrays.count < 0 || self.arrayOfArrays.count == nil) {
    resolver(@"error");
    return;
  }

  //    NSArray *events=@[@"1", @"2", @"3",@"4"]; //准备回调回去的数据
  //    callback(@[[NSNull null],events]);
  if (page > self.arrayOfArrays.count-1) {


    dispatch_async(dispatch_get_main_queue(), ^{

      UIViewController *topController = [UIApplication sharedApplication].delegate.window.rootViewController;
      while (topController.presentedViewController)
      {
        topController = topController.presentedViewController;
      }

      UIAlertController *alert = [UIAlertController alertControllerWithTitle:@"暂无更多聊天记录" message:nil preferredStyle:UIAlertControllerStyleAlert];
      [topController presentViewController:alert animated:YES completion:^{
        [topController dismissViewControllerAnimated:YES completion:nil];
      }];

    });

    return;
  }

  NSArray *dataArray = self.arrayOfArrays[page];

  NSMutableArray *array = [[NSMutableArray alloc] init];
  [array removeAllObjects];
  for (EMMessage *message in dataArray) {

    NSLog(@"消息ID----->>>>>>%@",message.messageId);
    NSLog(@"会话ID----->>>>>>%@",message.conversationId);
    NSLog(@"消息发送时间----->>>>>>%lld",message.timestamp);
    NSLog(@"direction----->>>>>>%u",message.direction);
    NSLog(@"接收人----->>>>>>%@",message.to);
    NSLog(@"发送人----->>>>>>%@",message.from);
    NSLog(@"判断单聊还是群聊----->>>>>>%u",message.chatType);

     NSMutableDictionary *dic = [NSMutableDictionary dictionaryWithDictionary:message.ext];
     EMMessageBody *msgBody = message.body;
     NSMutableDictionary *mudic = [NSMutableDictionary dictionary];
     [mudic setObject:[NSString stringWithFormat:@"%u",message.status] forKey:@"status"];
     [mudic setObject:[NSString stringWithFormat:@"%@",message.messageId] forKey:@"messageId"];
     [mudic setObject:[NSString stringWithFormat:@"%lld",message.timestamp] forKey:@"timestamp"];

    if (msgBody.type == 1) {

          // 收到的文字消息
          EMTextMessageBody *textBody = (EMTextMessageBody *)msgBody;

          NSString *text = [textBody.text stringByReplacingPercentEscapesUsingEncoding:NSUTF8StringEncoding];
          NSLog(@"收到的文字是 txt -- %@",text);
          if(dic == nil || [dic isKindOfClass:[NSNull class]] || [dic count] == 0 || !dic[@"type"]){
             [mudic setObject:[NSString stringWithFormat:@"%@",text] forKey:@"text"];
          }else{
             [mudic setObject:dic forKey:@"ext"];
          }

    }else if (msgBody.type == 2){

          [mudic setObject:dic forKey:@"ext"];

    }else if (msgBody.type == 5){

          [mudic setObject:dic forKey:@"ext"];
    }

    [array addObject:mudic];

  }
  //      [self messageHistoryMessages:aMessages];
  resolver(array);

}
//#pragma mark -  发送消息
//RCT_REMAP_METHOD(SendaMessage, messagetxt:(NSString *)messagetxt othersId:(NSString *)othersid Type:(NSString *)type resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {
//
//  NSData *jsonData = [messagetxt dataUsingEncoding:NSUTF8StringEncoding];
//  NSError *err;
//  NSDictionary *dic = [NSJSONSerialization JSONObjectWithData:jsonData
//                                                         options:NSJSONReadingMutableContainers
//                                                           error:&err];
//
//  NSString *from = [[EMClient sharedClient] currentUsername];
//  NSString *messageType = dic[@"type"];
//  EMTextMessageBody *body;
//  EMImageMessageBody *body2;
//  EMVoiceMessageBody *body3;
//
//   EMMessage *message;
//  if ([messageType isEqualToString:@"text"] || [messageType isEqualToString:@"Card"] || [messageType isEqualToString:@"goods"]) {
//
//      NSString *sendType;
//      if ([messageType isEqualToString:@"text"]) {
//          sendType = dic[@"text"];
//      }else if ([messageType isEqualToString:@"Card"]){
//          sendType = @"[名片]";
//      }else if ([messageType isEqualToString:@"goods"]){
//          sendType = @"[商品]";
//      }
//      body = [[EMTextMessageBody alloc] initWithText:sendType];
//      message = [[EMMessage alloc] initWithConversationID:othersid from:from to:othersid body:body ext:dic];
//
//  }else if ([messageType isEqualToString:@"image"]){
//
//      NSDictionary *imageDic = dic[@"imageData"];
//
//      NSString *filePath = [NSString stringWithString:imageDic[@"uri"]];
//      NSData *imageData = [NSData dataWithContentsOfFile:filePath];
//      body2 = [[EMImageMessageBody alloc] initWithData:imageData displayName:@"image.png"];
//      body2.compressionRatio = 0.6;
//      message = [[EMMessage alloc] initWithConversationID:othersid from:from to:othersid body:body2 ext:dic];
//
//  }else if ([messageType isEqualToString:@"audio"]){
//
//      body3 = [[EMVoiceMessageBody alloc] initWithLocalPath:dic[@"audioPath"] displayName:dic[@"audioName"]];
//      body3.duration = [dic[@"duration"] intValue];
//      message = [[EMMessage alloc] initWithConversationID:othersid from:from to:othersid body:body3 ext:dic];
//  }
//
//   // 设置为单聊消息
//  if ([type intValue] == 0) {
//    message.chatType = EMChatTypeChat;
//  }else{
//    message.chatType = EMChatTypeGroupChat;
//  }
//  [[EMClient sharedClient].chatManager sendMessage:message progress:nil completion:^(EMMessage *aMessage, EMError *aError) {
//
//      NSLog(@"消息ID----->>>>>>%@",aMessage.messageId);
//      NSLog(@"会话ID----->>>>>>%@",aMessage.conversationId);
//      NSLog(@"消息发送时间----->>>>>>%lld",aMessage.timestamp);
//      NSLog(@"direction----->>>>>>%u",aMessage.direction);
//      NSLog(@"接收人----->>>>>>%@",aMessage.to);
//      NSLog(@"发送人----->>>>>>%@",aMessage.from);
//      NSLog(@"判断单聊还是群聊----->>>>>>%u",aMessage.chatType);
//      NSLog(@"消息状态----->>>>>>%u",aMessage.status);
//
//      EMMessageBody *msgBody = message.body;
//
//
//      NSMutableDictionary *mudic = [NSMutableDictionary dictionary];
//      [mudic setObject:[NSString stringWithFormat:@"%u",message.status] forKey:@"status"];
//      [mudic setObject:[NSString stringWithFormat:@"%@",message.messageId] forKey:@"messageId"];
//      if (msgBody.type == 1) {
//          EMTextMessageBody *textBody = (EMTextMessageBody *)msgBody;
//          NSString *text = [textBody.text stringByReplacingPercentEscapesUsingEncoding:NSUTF8StringEncoding];
//          [mudic setObject:[NSString stringWithFormat:@"%@",text] forKey:@"text"];
//      }
//
//      NSString *indexStr = @"2";
//
//      if (!aError) {
//
//        indexStr = @"2";
//        resolver(@[@"successful"]);
//
//      }else{
//
//        indexStr = @"3";
//        NSLog(@"错误是：%@,编号是：%u",aError.errorDescription,aError.code);
//        reject([NSString stringWithFormat:@"%u",aError.code],@"失败",nil);
//
//      }
//
//      [mudic setObject:indexStr forKey:@"messageStatus"];
//      if (msgBody.type == 1) {
//            [[NSNotificationCenter defaultCenter] postNotificationName:@"messageItemListenings" object:nil userInfo:mudic];
//      }
//  }];
//}

#pragma mark -  发送消息
RCT_REMAP_METHOD(SendaMessage, messagetxt:(NSString *)messagetxt othersId:(NSString *)othersid Type:(NSString *)type resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {

  EMTextMessageBody *body = [[EMTextMessageBody alloc] initWithText:messagetxt];

  NSString *from = [[EMClient sharedClient] currentUsername];
  //生成Message
  EMMessage *message = [[EMMessage alloc] initWithConversationID:othersid from:from to:othersid body:body ext:NULL];

   // 设置为单聊消息
  if ([type intValue] == 0) {
    message.chatType = EMChatTypeChat;
  }else if ([type intValue] == 1){
    message.chatType = EMChatTypeGroupChat;
  }else{
    message.chatType = EMChatTypeChatRoom;
  }
  
  [[EMClient sharedClient].chatManager sendMessage:message progress:nil completion:^(EMMessage *aMessage, EMError *aError) {

      NSLog(@"消息ID----->>>>>>%@",aMessage.messageId);
      NSLog(@"会话ID----->>>>>>%@",aMessage.conversationId);
      NSLog(@"消息发送时间----->>>>>>%lld",aMessage.timestamp);
      NSLog(@"direction----->>>>>>%u",aMessage.direction);
      NSLog(@"接收人----->>>>>>%@",aMessage.to);
      NSLog(@"发送人----->>>>>>%@",aMessage.from);
      NSLog(@"判断单聊还是群聊----->>>>>>%u",aMessage.chatType);
      NSLog(@"消息状态----->>>>>>%u",aMessage.status);

      EMMessageBody *msgBody = message.body;
      EMTextMessageBody *textBody = (EMTextMessageBody *)msgBody;
      NSString *text = [textBody.text stringByReplacingPercentEscapesUsingEncoding:NSUTF8StringEncoding];

      NSMutableDictionary *mudic = [NSMutableDictionary dictionary];
      [mudic setObject:[NSString stringWithFormat:@"%u",message.status] forKey:@"status"];
      [mudic setObject:[NSString stringWithFormat:@"%@",message.messageId] forKey:@"messageId"];
      if(text){
           [mudic setObject:[NSString stringWithFormat:@"%@",text] forKey:@"text"];
      }
      NSLog(@"text消息----->>>>>>%@",text);

    if (!aError) {
      //    NSArray *events=@[@"1", @"2", @"3",@"4"]; //准备回调回去的数据
      [mudic setObject:[NSString stringWithFormat:@"%@",@"2"] forKey:@"messageStatus"];
      resolver(mudic);
     // [[NSNotificationCenter defaultCenter] postNotificationName:@"messageItemListenings" object:nil userInfo:mudic];

    }else{
      //[mudic setObject:[NSString stringWithFormat:@"%@",@"3"] forKey:@"messageStatus"];
//      [[NSNotificationCenter defaultCenter] postNotificationName:@"messageItemListenings" object:nil userInfo:mudic];
      NSLog(@"错误是：%@,编号是：%u",aError.errorDescription,aError.code);
      reject([NSString stringWithFormat:@"%u",aError.code],@"失败",nil);
    }

  }];
}


-(UIImage *)compressImage:(UIImage *)image toByte:(NSUInteger)maxLength {
    // Compress by quality
    CGFloat compression = 1;
    NSData *data = UIImageJPEGRepresentation(image, compression);
    if (data.length < maxLength) return image;

    CGFloat max = 1;
    CGFloat min = 0;
    for (int i = 0; i < 6; ++i) {
        compression = (max + min) / 2;
        data = UIImageJPEGRepresentation(image, compression);
        if (data.length < maxLength * 0.9) {
            min = compression;
        } else if (data.length > maxLength) {
            max = compression;
        } else {
            break;
        }
    }
    UIImage *resultImage = [UIImage imageWithData:data];
    if (data.length < maxLength) return resultImage;

    // Compress by size
    NSUInteger lastDataLength = 0;
    while (data.length > maxLength && data.length != lastDataLength) {
        lastDataLength = data.length;
        CGFloat ratio = (CGFloat)maxLength / data.length;
        CGSize size = CGSizeMake((NSUInteger)(resultImage.size.width * sqrtf(ratio)),
                                 (NSUInteger)(resultImage.size.height * sqrtf(ratio))); // Use NSUInteger to prevent white blank
        UIGraphicsBeginImageContext(size);
        [resultImage drawInRect:CGRectMake(0, 0, size.width, size.height)];
        resultImage = UIGraphicsGetImageFromCurrentImageContext();
        UIGraphicsEndImageContext();
        data = UIImageJPEGRepresentation(resultImage, compression);
    }

    return resultImage;
}
#pragma mark -  删除会话
RCT_REMAP_METHOD(DeleteTheSession, ConversationId:(NSString *)conversationId resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {

  [[EMClient sharedClient].chatManager deleteConversation:conversationId isDeleteMessages:YES completion:^(NSString *aConversationId, EMError *aError){
            //code
            if (!aError) {
              resolver(@[@"successful"]);
            }
  }];

}

#pragma mark - 移除群成员
RCT_REMAP_METHOD(removeMembersGroup, groupArr:(NSArray *)arr fromGroup:(NSString *)groupId resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {

  [[EMClient sharedClient].groupManager removeMembers:arr fromGroup:groupId completion:^(EMGroup *aGroup, EMError *aError) {
          if (!aError) {
            resolver(@[@"successful"]);
          }
  }];

}

#pragma mark -  屏蔽群组消息
RCT_REMAP_METHOD(blockGroup, aGroupId:(NSString *)groupId Type:(NSString *)type resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {

  if ([type  isEqualToString:@"open"]) {

        [[EMClient sharedClient].groupManager blockGroup:groupId completion:^(EMGroup *aGroup, EMError *aError) {
          if (!aError) {
            resolver(@[@"successful"]);
          }
        }];

    // 待使用
    // [[EMClient sharedClient].groupManager ignoreGroupPush:groupId ignore:YES];
  }else if ([type  isEqualToString:@"down"]){

    [[EMClient sharedClient].groupManager unblockGroup:groupId completion:^(EMGroup *aGroup, EMError *aError) {
          if (!aError) {
            resolver(@[@"successful"]);
          }
    }];

    // 待使用
   // [[EMClient sharedClient].groupManager ignoreGroupPush:groupId ignore:NO];
  }
}

#pragma mark - 禁言/解除群成员
RCT_REMAP_METHOD(MemberofTheGagGroup, aMuteMembersIdArr:(NSArray *)membersIdArr BanTime:(NSString *)banTime fromGroup:(NSString *)groupId Type:(NSString *)type resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {

  if ([type isEqualToString:@"ban"]) {

    [[EMClient sharedClient].groupManager muteMembers:membersIdArr muteMilliseconds:[banTime intValue] fromGroup:groupId completion:^(EMGroup *aGroup, EMError *aError) {

      if (!aError) {
        resolver(@[@"successful"]);
      }else{
        reject([NSString stringWithFormat:@"%u",aError.code],@"失败",nil);
      }

    }];

  }else if ([type isEqualToString:@"unlock"]){

    [[EMClient sharedClient].groupManager unmuteMembers:membersIdArr fromGroup:groupId completion:^(EMGroup *aGroup, EMError *aError) {

            if (!aError) {
              resolver(@[@"successful"]);
            }else{
              reject([NSString stringWithFormat:@"%u",aError.code],@"失败",nil);
            }
    }];
  }
}

#pragma mark - 退出群组
RCT_REMAP_METHOD(leaveGroupManager, leaveGroup:(NSString *)groupId resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {

  // 调用:
  [[EMClient sharedClient].groupManager leaveGroup:[NSString stringWithString:groupId] completion:^(EMError *aError) {
      if (!aError) {
          resolver(@[@"successful"]);
      }else{
          reject([NSString stringWithFormat:@"%u",aError.code],@"失败",nil);
      }
  }];

}

#pragma mark - 获取群组被禁言列表
RCT_REMAP_METHOD(getGroupListServerWithId, GroupId:(NSString *)groupId pageNumber:(NSString *)pagenumber pageSize:(NSString *)pagesize resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {

  NSArray *groupArr = [[EMClient sharedClient].groupManager getGroupMuteListFromServerWithId:groupId pageNumber:[pagenumber intValue] pageSize:[pagesize intValue] error:nil];
  NSLog(@"---->>>>>%@",groupArr);

}

#pragma mark - 获取群详情/屏蔽状态
RCT_REMAP_METHOD(getGroupSpecification, groupIdWithId:(NSString *)groupId resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {

  //调用
  EMError *error = nil;
  // 获取不接收APS的群组
//  NSArray *ignoredGroupIds = [[EMClient sharedClient].groupManager getGroupsWithoutPushNotification:&error];
  EMGroup *group = [[EMClient sharedClient].groupManager getGroupSpecificationFromServerWithId:groupId error:&error];
  BOOL isBlocked = group.isBlocked;
//  BOOL isPushNotificationEnabled = group.isPushNotificationEnabled;
//  NSLog(@"%@",isPushNotificationEnabled?@"Yes":@"NO");
  if (isBlocked) {
     resolver(@"1");
  }else{
     resolver(@"0");
  }
}

#pragma mark - 入群申请
RCT_REMAP_METHOD(applyForGroupMembership, applyGroupIdWithId:(NSString *)groupId applyInfo:(NSString *)info resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {

  EMError *aError = nil;
  [[EMClient sharedClient].groupManager applyJoinPublicGroup:[NSString stringWithFormat:@"%@",groupId] message:[NSString stringWithFormat:@"%@",info] error:&aError];
       if (!aError) {
           resolver(@"successful");
       }else{
           reject([NSString stringWithFormat:@"%u",aError.code],@"失败",nil);
       }
}


#pragma mark - 同意/拒绝入群
RCT_REMAP_METHOD(acceptJoinApplication, acceptGroupIdWithId:(NSString *)groupId applicantUserId:(NSString *)userId Type:(NSString *)type resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {

  if ([type isEqualToString:@"0"]) {
    // 0拒绝
    EMError *aError = [[EMClient sharedClient].groupManager declineJoinApplication:groupId applicant:userId reason:@""];
    if (!aError) {
      resolver(@"successful");
    }else{
      reject([NSString stringWithFormat:@"%u",aError.code],@"拒绝失败",nil);
    }

  }else{
    // 1同意
    EMError *aError = [[EMClient sharedClient].groupManager acceptJoinApplication:groupId applicant:userId];
    if (!aError) {
      resolver(@"successful");
    }else{
      reject([NSString stringWithFormat:@"%u",aError.code],@"同意失败",nil);
    }

  }
}

#pragma mark - 分页获取聊天室列表
RCT_REMAP_METHOD(getChatroomsFromServerWithPage, chatRoomPage:(NSInteger)aPageNum pageSize:(NSInteger)aPageSize resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {
  
    [[EMClient sharedClient].roomManager getChatroomsFromServerWithPage:0 pageSize:50 completion:^(EMPageResult *aResult, EMError *aError) {
        if (!aError) {
          if (aResult.count > 0) {
            NSMutableArray *chatRoomArr = [[NSMutableArray alloc] init];
            for (EMChatroom *model in aResult.list) {
              
                  NSMutableDictionary *mudic = [NSMutableDictionary dictionary];
                  [mudic setObject:[NSString stringWithString:model.chatroomId] forKey:@"chatroomId"];
                  [mudic setObject:[NSString stringWithString:model.subject] forKey:@"name"];
                  [mudic setObject:[NSString stringWithString:model.description] forKey:@"description"];
                  [mudic setObject:[NSString stringWithString:model.owner] forKey:@"owner"];
                  [mudic setValue:model.memberList forKey:@"memberList"];
        
                  [chatRoomArr addObject:mudic];
            }
            resolver(chatRoomArr);
          }else{
              resolver(nil);
          }
        } else {
           reject([NSString stringWithFormat:@"%u",aError.code],@"没有数据",nil);
           NSLog(@"从服务器获取指定数目的聊天室失败的原因 --- %@", aError.errorDescription);
        }
    }];

}

#pragma mark - 加入聊天室
RCT_REMAP_METHOD(joinChatroom, joinChatroomId:(NSString *)chatroomId resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {
  
    // 调用:
    [[EMClient sharedClient].roomManager joinChatroom:chatroomId completion:^(EMChatroom *aChatroom, EMError *aError) {
        if (!aError) {
           NSLog(@"加入聊天室成功");
           resolver(@"successful");
        } else {
            NSLog(@"加入聊天室失败的原因 --- %@", aError.errorDescription);
           reject([NSString stringWithFormat:@"%u",aError.code],@"加入聊天室失败",nil);
        }
    }];
}
#pragma mark - 退出聊天室
RCT_REMAP_METHOD(leaveChatroom, leaveChatroomId:(NSString *)chatroomId resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {
  
    [[EMClient sharedClient].roomManager leaveChatroom:chatroomId completion:^(EMError *aError) {
      
              if (!aError) {
                   NSLog(@"退出聊天室成功");
               } else {
                   NSLog(@"退出聊天室失败的原因 --- %@", aError.errorDescription);
               }
    
    }];
}

#pragma mark - 将成员移出聊天室
RCT_REMAP_METHOD(removeMembers, removeMembersArray:(NSArray *)aMembers fromChatroom:(NSString *)aChatroomId  resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {
  
   [[EMClient sharedClient].roomManager removeMembers:@[@"username"] fromChatroom:@"chatroomId" completion:^(EMChatroom *aChatroom, EMError *aError) {
       if (!aError) {
           NSLog(@"将成员移出聊天室成功");
       } else {
           NSLog(@"将成员移出聊天室失败的原因 --- %@", aError.errorDescription);
       }
   }];
}

#pragma mark - 获取聊天室详情
RCT_REMAP_METHOD(getChatroomServerDetails, leaveChatroomDetailsId:(NSString *)chatroomId resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {
  
   [[EMClient sharedClient].roomManager getChatroomSpecificationFromServerWithId:chatroomId completion:^(EMChatroom *aChatroom, EMError *aError) {
        if (!aError) {
          
            NSLog(@"%@====%ld",chatroomId,aChatroom.occupantsCount);
          resolver(@{@"numberCount":[NSString stringWithFormat:@"%ld",aChatroom.occupantsCount]});
          
          
        } else {
            NSLog(@"获取聊天室详情失败的原因 --- %@", aError.errorDescription);
        }
    }];
}

#pragma mark - 分页获取聊天室成员列表
RCT_REMAP_METHOD(getChatroomMemberList, MemberListId:(NSString *)chatroomId resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {
  
   [[EMClient sharedClient].roomManager getChatroomMemberListFromServerWithId:@"chatroomId" cursor:@"cursor" pageSize:50 completion:^(EMCursorResult *aResult, EMError *aError) {
       if (!aError) {
           // EMCursorResult类中有游标属性
           NSLog(@"获取聊天室成员列表成功");
       } else {
           NSLog(@"获取聊天室成员列表失败的原因 --- %@", aError.errorDescription);
       }
   }];
}

#pragma mark - 将用户加到聊天室黑名单
RCT_REMAP_METHOD(getBlockMembers, blockMembers:(NSArray *)aMembers fromChatroom:(NSString *)aChatroomId resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {
  
       [[EMClient sharedClient].roomManager blockMembers:@[@"username"] fromChatroom:@"chatroomId" completion:^(EMChatroom *aChatroom, EMError *aError) {
           if (!aError) {
               NSLog(@"加人到聊天室黑名单成功");
           } else {
               NSLog(@"加人到聊天室黑名单失败的原因 --- %@", aError.errorDescription);
           }
       }];
}

#pragma mark - 将用户移出聊天室黑名单
RCT_REMAP_METHOD(getUnblockMembers, unblockMembers:(NSArray *)aMembers fromChatroom:(NSString *)aChatroomId  resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {
  
      [[EMClient sharedClient].roomManager unblockMembers:@[@"username"] fromChatroom:@"chatroomId" completion:^(EMChatroom *aChatroom, EMError *aError) {
           if (!aError) {
               NSLog(@"从聊天室黑名单中减人成功");
           } else {
               NSLog(@"从聊天室黑名单中减人失败的原因 --- %@", aError.errorDescription);
           }
       }];
}

#pragma mark - 分页获取聊天室黑名单列表
RCT_REMAP_METHOD(getChatroomBlacklist, BlacklistChatroomId:(NSString *)chatroomId resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {
  
   [[EMClient sharedClient].roomManager getChatroomBlacklistFromServerWithId:@"chatroomId" pageNumber:1 pageSize:50 completion:^(NSArray *aList, EMError *aError) {
       if (!aError) {
           NSLog(@"获取聊天室黑名单列表成功");
       } else {
           NSLog(@"获取聊天室黑名单列表失败的原因 --- %@", aError.errorDescription);
       }
   }];
}

#pragma mark - 分页获取聊天室禁言列表
RCT_REMAP_METHOD(getChatroomMuteList, MuteListChatroomId:(NSString *)chatroomId resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {
  
     [[EMClient sharedClient].roomManager getChatroomMuteListFromServerWithId:@"chatroomId" pageNumber:1 pageSize:50 completion:^(NSArray *aList, EMError *aError) {
         if (!aError) {
             NSLog(@"获取聊天室被禁言列表成功");
         } else {
             NSLog(@"获取聊天室被禁言列表失败的原因 --- %@", aError.errorDescription);
         }
     }];
}

#pragma mark - 添加聊天室管理员
RCT_REMAP_METHOD(getAddAdmin, addAdmin:(NSString *)aAdmin toChatroom:(NSString *)aChatroomId resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {
  
    [[EMClient sharedClient].roomManager addAdmin:@"adminId" toChatroom:@"chatroomId" completion:^(EMChatroom *aChatroomp, EMError *aError) {
         if (!aError) {
             NSLog(@"添加聊天室管理员成功");
         } else {
             NSLog(@"添加聊天室管理员失败的原因 --- %@", aError.errorDescription);
         }
     }];
}


#pragma mark - 移除聊天室管理员
RCT_REMAP_METHOD(getRemoveAdmin, removeAdmin:(NSString *)aAdmin fromChatroom:(NSString *)aChatroomId resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {
  
    [[EMClient sharedClient].roomManager removeAdmin:@"adminId" fromChatroom:@"chatroomId" completion:^(EMChatroom *aChatroom, EMError *aError) {
        if (!aError) {
            NSLog(@"移除聊天室管理员成功");
        } else {
            NSLog(@"移除聊天室管理员失败的原因 --- %@", aError.errorDescription);
        }
    }];
}

#pragma mark - 禁言聊天室成员
RCT_REMAP_METHOD(getMuteMembers, muteMilliseconds:(NSArray *)aMuteMilliseconds muteMilliseconds:(NSInteger)muteMilliseconds   fromChatroom:(NSString *)aChatroomId resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {
  
    [[EMClient sharedClient].roomManager muteMembers:aMuteMilliseconds muteMilliseconds:muteMilliseconds fromChatroom:aChatroomId completion:^(EMChatroom *aChatroom, EMError *aError) {
      if (!aError) {
        resolver(@"successful");
      }else{
        reject([NSString stringWithFormat:@"%u",aError.code],@"禁言失败",nil);
      }
    }];
}

#pragma mark - 解除禁言
RCT_REMAP_METHOD(getUnmuteMembers, unmuteMembers:(NSArray *)aMembers fromChatroom:(NSString *)aChatroomId resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {
  
    [[EMClient sharedClient].roomManager unmuteMembers:@[@"userName"] fromChatroom:@"chatroomId" completion:^(EMChatroom *aChatroom, EMError *aError) {
        if (!aError) {
            NSLog(@"解除禁言成功");
        } else {
            NSLog(@"解除禁言失败的原因 --- %@", aError.errorDescription);
        }
    }];
}

#pragma mark - 注册/解除聊天室
RCT_REMAP_METHOD(getEMChatroomManagerDelegate, DelegateChatroomType:(NSString *)Type resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {
    
        if ([Type isEqualToString:@"0"]) {
            //注册聊天室回调
            [[EMClient sharedClient].roomManager addDelegate:self delegateQueue:nil];
        }else{
            //移除聊天室回调
            [[EMClient sharedClient].roomManager removeDelegate:self];
        }
}

- (NSString *)dicToJSONString:(NSDictionary  *)diction

{

    NSError *error =nil;
    NSData *jsonData =nil;

    if(!self) {
        return nil;
    }

    NSMutableDictionary *dict = [NSMutableDictionary dictionary];

    [diction enumerateKeysAndObjectsUsingBlock:^(id  _Nonnull key,id  _Nonnull obj,BOOL *_Nonnull stop) {

        NSString *keyString =nil;

        NSString *valueString =nil;

        if ([key isKindOfClass:[NSString class]]) {

            keyString = key;

        }else{

            keyString = [NSString stringWithFormat:@"%@",key];

        }


        if ([obj isKindOfClass:[NSString class]]) {

            valueString = obj;

        }else{

            valueString = [NSString stringWithFormat:@"%@",obj];

        }


        [dict setObject:valueString forKey:keyString];

    }];

    jsonData = [NSJSONSerialization dataWithJSONObject:dict options:kNilOptions error:&error];

    if([jsonData length] == 0 || error !=nil) {
        return nil;
    }

    NSString *jsonString = [[NSString alloc] initWithData:jsonData encoding:NSUTF8StringEncoding];

    return jsonString;
}
#pragma mark - 初始化直播间
RCT_EXPORT_METHOD(getEMChatRoomInitDelegate:(RCTResponseSenderBlock)callback){
  
}
#pragma mark - 消息撤回
RCT_REMAP_METHOD(recallRNMessageWithMessageId,SessionId:(NSString *)sessionId :(NSString *)messageId :(int)chatType resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {
  
      @try{
        
        EMError *aError;
        EMMessage *aMessag = [[[EMClient sharedClient].chatManager getConversation:sessionId type:chatType createIfNotExist:NO] loadMessageWithId:messageId error:&aError];
        
        
        [[EMClient sharedClient].chatManager recallMessage:aMessag completion:^(EMMessage *aMessage, EMError *aError){
          if (!aError) {
              resolver(@"successful");
              NSLog(@"撤回消息成功");
          } else {
              NSLog(@"撤回消息失败的原因 --- %@", aError.errorDescription);
              reject([NSString stringWithFormat:@"%u",aError.code],[NSString stringWithFormat:@"%@",aError.errorDescription],nil);
          }
        }];
        
      }@catch (NSException * e) {
        
          NSLog(@"Exception: %@", e);
          UIAlertView * alert =
          [[UIAlertView alloc]
           initWithTitle:@"错误"
           message: [[NSString alloc] initWithFormat:@"%@",e]
           delegate:self
           cancelButtonTitle:nil
           otherButtonTitles:@"OK", nil];
          [alert show];
        
          return;
      }
}

#pragma mark - 跳转AppStore
RCT_REMAP_METHOD(openURLAppStore,appId:(NSString *)appId resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {
  //跳转到appStore 须真机测试看效果 适配8系统用这个老的跳转
 [[UIApplication sharedApplication] openURL:[NSURL URLWithString:[NSString stringWithFormat:@"https://itunes.apple.com/app/id%@?mt=8", appId]]];
}

#pragma mark - E签署
RCT_REMAP_METHOD(signedText,Text:(NSString *)text resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {
  
  dispatch_async(dispatch_get_main_queue(), ^{
    [[NSNotificationCenter defaultCenter]postNotificationName:@"RNOpenOneVC" object:@{@"url":text}];
//    [EsignSDK esignCtrlWithUrl:@"https://smlt.esign.cn/SIibPOkfxn0M" ctrl:[self topViewController] esignProtocol:self];
      });
}
//- (UIViewController *)topViewController {
//    UIViewController *rootViewController = RCTPresentedViewControllere();
//    return rootViewController;
//}
//UIApplication *__nullable RCTSharedApplicationd(void)
//{
//  if (RCTRunningInAppExtension()) {
//    return nil;
//  }
//  return [[UIApplication class] performSelector:@selector(sharedApplication)];
//}
//
//UIWindow *__nullable RCTKeyWindowd(void)
//{
//  if (RCTRunningInAppExtension()) {
//    return nil;
//  }
//  // TODO: replace with a more robust solution
//  return RCTSharedApplicationd().keyWindow;
//}
//
//UIViewController *__nullable RCTPresentedViewControllere(void)
//{
//  if (RCTRunningInAppExtension()) {
//    return nil;
//  }
//
//  UIViewController *controller = RCTKeyWindowd().rootViewController;
//  UIViewController *presentedController = controller.presentedViewController;
//  while (presentedController && ![presentedController isBeingDismissed]) {
//    controller = presentedController;
//    presentedController = controller.presentedViewController;
//  }
//
//  return controller;
//}
#pragma mark - 当前版本号与线上版本号对比
RCT_REMAP_METHOD(versionTheContrast,AppId:(NSString *)appid resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {
      // 1、填写自己App的ID
      NSString * strurl = [[NSString alloc] initWithFormat:@"http://itunes.apple.com/lookup?id=%@",appid];//替换为自己App的ID
      NSURLSession *session=[NSURLSession sharedSession];
      NSURL *url = [NSURL URLWithString:strurl];
      
      // 2.创建可变的请求对象
      NSMutableURLRequest *request=[NSMutableURLRequest requestWithURL:url];
      NSURLSessionDataTask *dataTask = [session dataTaskWithRequest:request completionHandler:^(NSData * _Nullable data, NSURLResponse * _Nullable response, NSError * _Nullable error){
      
        if (!error) {
          //4.解析数据
          NSDictionary *dict=[NSJSONSerialization JSONObjectWithData:data options:kNilOptions error:nil];
          NSArray * results = dict[@"results"];
          NSDictionary * dic = results.firstObject;
          NSString * lineVersion = dic[@"version"];//版本号
          NSString * releaseNotes = dic[@"releaseNotes"];//更新说明
          NSString * trackViewUrl = dic[@"trackViewUrl"];//链接
          NSLog(@"App store版本号:%@",lineVersion);
          NSLog(@"更新说明:%@",releaseNotes);
          NSLog(@"App下载链接:%@",trackViewUrl);
          
  //        5、获取本地版本
          NSDictionary *infoDictionary = [[NSBundle mainBundle] infoDictionary];
          // 本地app版本
          NSString *app_Version = [infoDictionary objectForKey:@"CFBundleShortVersionString"];
          
  //       6、比较版本信息
          if ([lineVersion floatValue] > [app_Version floatValue]) {
              
            resolver(@"0");
            // 线上版本大
            NSLog(@"^^%@",app_Version);
            
          } else if ([lineVersion floatValue] == [app_Version floatValue]) {
            
            resolver(@"0");
            resolver(@"");
            // 相等
            NSLog(@"^^%@",app_Version);
            
          } else{

            resolver(@"1");
            // 线上版本小
            NSLog(@"^^%@",app_Version);
              
          }
        } else{
          reject([NSString stringWithFormat:@"%ld",(long)error.code],@"失败",nil);
        }
      }];
      
      //3.执行任务
      [dataTask resume];
}
@end

