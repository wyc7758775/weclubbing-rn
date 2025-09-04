//
//  LivePushView.m
//  weclubbing
//
//  Created by 韦海泽 on 2020/1/16.
//  Copyright © 2020 Facebook. All rights reserved.
//

#import "LivePushView.h"

@interface LivePushView()
@property (nonatomic ,strong) TXLivePush *LivePushView;
@property (nonatomic ,strong) TXLivePushConfig *config;
@property (nonatomic ,strong) UIButton *addBtr;
@end

@implementation LivePushView

-(instancetype)initWithFrame:(CGRect)frame{
    
    self = [super initWithFrame:frame];
    if (self) {
        [self contentView];
    }
    return self;
}
-(void)contentView{
  
    self.config = [[TXLivePushConfig alloc] init];  // 一般情况下不需要修改默认 config
    self.config.pauseImg = [UIImage imageNamed:@"yonghu_bg_suspend.png"];
    self.config.enableHWAcceleration = YES;
   
    self.LivePushView = [[TXLivePush alloc] initWithConfig:_config]; // config 参数不能为空
    self.LivePushView.delegate = self;
    //启动本地摄像头预览
    [self.LivePushView startPreview:self];
  
    self.residentThread = [[YRResidentThread alloc] init];
    self.lock = [[NSLock alloc] init];
    self.chatDataArr = [NSMutableArray array];
    self.chatCopyArr = [NSMutableArray array];
    [self.chatDataArr removeAllObjects];
    [self.chatCopyArr removeAllObjects];
  
    [[EMClient sharedClient].chatManager addDelegate:self delegateQueue:nil];
    [[EMClient sharedClient].groupManager addDelegate:self delegateQueue:nil];
    [[EMClient sharedClient].roomManager addDelegate:self delegateQueue:nil];

}

-(void)choseMenu:(UIButton *)button{
    self.onClick(@{@"faceBase64":@"IOS原生端回传的数据"});
}

#pragma mark - 开始推流
-(void)startPlay:(NSDictionary *)dic{
  
  dispatch_async(dispatch_get_main_queue(), ^{
     //启动本地摄像头预览
    [self.LivePushView startPreview:self];
    //启动推流
    NSString* rtmpUrl = dic[@"url"];    //此处填写您的 rtmp 推流地址
    int succr = [self.LivePushView startPush:rtmpUrl];
    NSLog(@"----->>>>>>%u",succr);
    [self.LivePushView setMute:NO];
    [UIApplication sharedApplication].idleTimerDisabled = YES;
  });

}

#pragma mark - 暂停
-(void)pausePush{
  dispatch_async(dispatch_get_main_queue(), ^{
     [self.LivePushView pausePush];
     [self.LivePushView setMute:YES];
  });
}

#pragma mark - 恢复播放
-(void)resumePush{
  dispatch_async(dispatch_get_main_queue(), ^{
     [self.LivePushView resumePush];
     [self.LivePushView setMute:NO];
  });
}


#pragma mark - 停止推流
-(void)stopPush{
  
  dispatch_async(dispatch_get_main_queue(), ^{
    
       //结束推流
       [self.LivePushView stopPreview]; //如果已经启动了摄像头预览，请在结束推流时将其关闭。
       [self.LivePushView stopPush];
       [self.LivePushView setMute:YES];
       [UIApplication sharedApplication].idleTimerDisabled = NO;
  
//       BOOL isPush = [self.LivePushView isPublishing];
//       if (isPush) {
//         NSLog(@"是");
//       }else{
//         NSLog(@"否");
//       }
  });
}

#pragma mark - 切换前后摄像头
-(void)switchCamera{
  dispatch_async(dispatch_get_main_queue(), ^{
       //切换前后摄像头
       [self.LivePushView switchCamera];
  });
}

#pragma mark - 竖屏推流
-(void)downHomeOrientation{
  dispatch_async(dispatch_get_main_queue(), ^{
        self.config.homeOrientation = HOME_ORIENTATION_DOWN;
       [self.LivePushView setConfig:_config];
//       [self.LivePushView setRenderRotation:0];
  });
}

#pragma mark - 横屏推流
-(void)rightHomeOrientation:(int)num{
  dispatch_async(dispatch_get_main_queue(), ^{
        self.config.homeOrientation = HOME_ORIENTATION_RIGHT;
        [self.LivePushView setConfig:_config];
//        [self.LivePushView setRenderRotation:num];
  });
}

#pragma mark - 美颜
-(void)setBeautyStyle:(NSDictionary *)dic{
    dispatch_async(dispatch_get_main_queue(), ^{
   // [self.LivePushView setBeautyStyle:[dic[@"style"] intValue] beautyLevel:[dic[@"style"] intValue] whitenessLevel:[dic[@"style"] intValue] ruddinessLevel:[dic[@"style"] intValue]];
       [[self.LivePushView getBeautyManager] setBeautyStyle:[dic[@"style"] floatValue]];
       [[self.LivePushView getBeautyManager] setBeautyLevel:[dic[@"beautyLevel"] floatValue]];
       [[self.LivePushView getBeautyManager] setWhitenessLevel:[dic[@"whiteningLevel"] floatValue]];
       [[self.LivePushView getBeautyManager] setRuddyLevel:[dic[@"ruddyLevel"] floatValue]];
    });

}

#pragma mark - 设定画面清晰度
-(void)setVideoQuality:(NSInteger)beautyStyle{
//     VIDEO_QUALITY_STANDARD_DEFINITION       = 1,    ///< 标清：采用 360 × 640 的分辨率
//     VIDEO_QUALITY_HIGH_DEFINITION           = 2,    ///< 高清：采用 540 × 960 的分辨率
//     VIDEO_QUALITY_SUPER_DEFINITION          = 3,    ///< 超清：采用 720 × 1280 的分辨率
  [self.LivePushView setVideoQuality:beautyStyle adjustBitrate:YES adjustResolution:NO];
  
}

- (void)onPushEvent:(int)EvtID withParam:(NSDictionary *)param {
  
  
     NSDictionary* dict = param;
      
     dispatch_async(dispatch_get_main_queue(), ^{
       
       if (EvtID == PUSH_EVT_CONNECT_SUCC) {
         
         //  已经成功连接到腾讯云推流服务器。

       }else if (EvtID == PUSH_EVT_PUSH_BEGIN ) {
         
         //  与服务器握手完毕，一切正常，准备开始推流。
          [[NSNotificationCenter defaultCenter] postNotificationName:@"onPushEventSend" object:@"1"];

       }else if (EvtID == PUSH_EVT_OPEN_CAMERA_SUCC ) {
         
         //  推流器已成功打开摄像头（部分 Android 手机在此过程需要耗时1s - 2s）

       }else if (EvtID == PUSH_ERR_OPEN_CAMERA_FAIL ) {
         
         //  打开摄像头失败。

       }else if (EvtID == PUSH_ERR_OPEN_MIC_FAIL ) {
         
         //  打开麦克风失败。

       }else if (EvtID == PUSH_ERR_VIDEO_ENCODE_FAIL ) {
         
         //  视频编码失败

       }else if (EvtID == PUSH_ERR_AUDIO_ENCODE_FAIL ) {
         
         //  音频编码失败。

       }else if (EvtID == PUSH_ERR_UNSUPPORTED_RESOLUTION ) {
         
         // 不支持的视频分辨率。


       }else if (EvtID == PUSH_ERR_UNSUPPORTED_SAMPLERATE ) {
         
         // 不支持的音频采样率。


       }else if (EvtID == PUSH_ERR_NET_DISCONNECT ) {
         
         // 网络断连，且经三次重连无效，更多重试请自行重启推流。
         [[NSNotificationCenter defaultCenter] postNotificationName:@"onPushEventSend" object:@"4"];
         dispatch_async(dispatch_get_main_queue(), ^{
         //结束推流
         [self.LivePushView stopPreview]; //如果已经启动了摄像头预览，请在结束推流时将其关闭。
         [self.LivePushView stopPush];
         });

       }else if (EvtID == PUSH_WARNING_NET_BUSY ) {
         
         // 网络状况不佳：上行带宽太小，上传数据受阻

       }else if (EvtID == PUSH_WARNING_RECONNECT ) {
         
          // 网络断连，已启动自动重连（自动重连连续失败超过三次会放弃）
         [[NSNotificationCenter defaultCenter] postNotificationName:@"onPushEventSend" object:@"10"];
         dispatch_async(dispatch_get_main_queue(), ^{
          //结束推流
          [self.LivePushView stopPreview]; //如果已经启动了摄像头预览，请在结束推流时将其关闭。
          [self.LivePushView stopPush];
          });

       }else if (EvtID == PUSH_WARNING_HW_ACCELERATION_FAIL ) {
         
         // 硬编码启动失败，采用软编码

       }else if (EvtID == PUSH_WARNING_DNS_FAIL ) {
         
         // RTMP - DNS 解析失败（会触发重试流程）

       }else if (EvtID == PUSH_WARNING_SEVER_CONN_FAIL ) {
         
         // RTMP 服务器连接失败（会触发重试流程）

       }else if (EvtID == PUSH_WARNING_SHAKE_FAIL ) {
         
         // RTMP 服务器握手失败（会触发重试流程）

       }else if (EvtID == PUSH_WARNING_SERVER_DISCONNECT ) {
         
         // RTMP 服务器主动断开连接（会触发重试流程）

       }
       
     });
  
}
#pragma mark - 直播网络状态提示
- (void)onNetStatus:(NSDictionary *)param{
  NSDictionary *dic = param;
  dispatch_async(dispatch_get_main_queue(), ^{

    NSInteger BITRATE = [dic[@"VIDEO_BITRATE"] integerValue] + [dic[@"AUDIO_BITRATE"] integerValue];
    NSInteger NET_SPEED = [dic[@"NET_SPEED"] integerValue];
    if (BITRATE >= NET_SPEED && BITRATE != 0) {
        [[NSNotificationCenter defaultCenter] postNotificationName:@"onNetStatusEventPushSend" object:@"14"];
    }
  });
}

#pragma mark - 接收到消息
- (void)didReceiveMessages:(NSArray *)aMessages
{
    [self.lock lock];
    if (aMessages.count > 0) {
      for (int i=0; i<aMessages.count; i++){
        EMMessage *message = aMessages[i];
        if(message.chatType == 2){
          [self.chatDataArr addObject:aMessages[i]];
        }
      }
      if (self.chatDataArr.count >= 350) {
           [self.chatDataArr removeObjectsInRange:NSMakeRange(0,50)];
      }
    }
    [self.lock unlock];
  
    if (self.chatCopyArr.count == 0) {
        [self.lock lock];
        for (int i = 0; i<self.chatDataArr.count; i++) {
           [self.chatCopyArr addObject:self.chatDataArr[i]];
        }
        [self.chatDataArr removeAllObjects];
        [self.lock unlock];
        if(self.chatCopyArr.count > 0){
          [self therad];
        }
    }
}
-(void)therad{
  
    // 在常驻线程中执行任务
    [self.residentThread executeTask:^{
        
       for (int i=0; i<self.chatCopyArr.count; i++){
         
        EMMessage *message = self.chatCopyArr[i];
        NSMutableDictionary *mutableDic = [NSMutableDictionary dictionary];
       
        EMMessageBody *msgBody = message.body;
          
        NSLog(@"消息ID----->>>>>>%@",message.messageId);
        NSLog(@"会话ID----->>>>>>%@",message.conversationId);
        NSLog(@"消息发送时间----->>>>>>%lld",message.timestamp);
        NSLog(@"direction----->>>>>>%u",message.direction);
        NSLog(@"接收人----->>>>>>%@",message.to);
        NSLog(@"发送人----->>>>>>%@",message.from);
        NSLog(@"判断单聊还是群聊----->>>>>>%u",message.chatType);
          
        if (msgBody.type == 1) {

          // 收到的文字消息
          EMTextMessageBody *textBody = (EMTextMessageBody *)msgBody;

          NSString *text = [textBody.text stringByReplacingPercentEscapesUsingEncoding:NSUTF8StringEncoding];
          NSLog(@"收到的文字是 txt -- %@",text);
          if (text != NULL && text != nil && ![text isKindOfClass:[NSNull class]]) {
                if(message.ext && message.ext[@"text"]){
                  
                  mutableDic = [NSMutableDictionary dictionaryWithDictionary:message.ext];
                  
                }else{
                  
                  NSData *jsonData = [text dataUsingEncoding:NSUTF8StringEncoding];
                           NSError *err;
                  mutableDic = [NSJSONSerialization JSONObjectWithData:jsonData
                  options:NSJSONReadingMutableContainers
                    error:&err];
                  
                }
                        
                [mutableDic setValue:message.messageId forKey:@"messageId"];
                [[NSNotificationCenter defaultCenter] postNotificationName:@"NewsChatListening" object:mutableDic];
          }
        }else if (msgBody.type == 2){

          [[NSNotificationCenter defaultCenter] postNotificationName:@"NewsChatListening" object:mutableDic];
          NSLog(@"图片");

        }else if (msgBody.type == 5){

          // 刷新聊天列表 加载消息
          [[NSNotificationCenter defaultCenter] postNotificationName:@"NewsChatListening" object:mutableDic];
          NSLog(@"语音");
        }
          
        sleep(1);
     }
  
        [self.chatCopyArr removeAllObjects];
    }];

}

-(void)clearAllRecord{
  [self.chatCopyArr removeAllObjects];
  [self.chatDataArr removeAllObjects];
}
-(void)removeDelegate{
  // 移除消息代理
  [[EMClient sharedClient].chatManager removeDelegate:self];
  [[EMClient sharedClient].groupManager removeDelegate:self];
  [[EMClient sharedClient].roomManager removeDelegate:self];
  if (self.residentThread != nil) {
    [self.residentThread stop];
  }
}

/*!
 *  有用户加入聊天室
 *
 *  @param aChatroom    加入的聊天室
 *  @param aUsername    加入者
 */
- (void)userDidJoinChatroom:(EMChatroom *)aChatroom
                       user:(NSString *)aUsername{
  if (aUsername && aUsername != NULL && aUsername != nil) {
    [[NSNotificationCenter defaultCenter] postNotificationName:@"userJoinChatroomSend" object:nil userInfo:@{@"chatroomId":aChatroom.chatroomId,@"userName":aUsername}];
   }
}

/*!
 *  有用户离开聊天室
 *
 *  @param aChatroom    离开的聊天室
 *  @param aUsername    离开者
 */
- (void)userDidLeaveChatroom:(EMChatroom *)aChatroom
                        user:(NSString *)aUsername{
//  if (aUsername && aUsername != NULL && aUsername != nil) {
//    [[NSNotificationCenter defaultCenter] postNotificationName:@"userJoinChatroomSend" object:nil userInfo:@{@"chatroomId":aChatroom.chatroomId,@"userName":aUsername,@"type":@"0"}];
//  }
}
@end
