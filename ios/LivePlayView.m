//
//  LivePlayView.m
//  weclubbing
//
//  Created by 韦海泽 on 2020/1/3.
//  Copyright © 2020 Facebook. All rights reserved.
//

#import "LivePlayView.h"

@interface LivePlayView()

@property (nonatomic ,strong) UIButton *addBtr;
@end

@implementation LivePlayView

-(instancetype)initWithFrame:(CGRect)frame{
    
    self = [super initWithFrame:frame];
    if (self) {
        [self contentView];
    }
    return self;
}
-(void)contentView{
  
  self.txLivePlayer = [[TXLivePlayer alloc] init];
  self.txLivePlayer.delegate = self;
  [self.txLivePlayer setRenderMode:RENDER_MODE_FILL_EDGE];

  TXLivePlayConfig *_config = [[TXLivePlayConfig alloc] init];
  //自动模式
  _config.bAutoAdjustCacheTime   = YES;
  _config.minAutoAdjustCacheTime = 1;
  _config.maxAutoAdjustCacheTime = 5;
  [self.txLivePlayer setConfig:_config];
  [self.txLivePlayer setupVideoWidget:self.frame containView:self insertIndex:0];
  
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

#pragma mark - 开始拉流
-(void)setStartPlay:(NSDictionary *)dic{
//  [self setStopPlay];
  dispatch_async(dispatch_get_main_queue(), ^{
//    [self.txLivePlayer setupVideoWidget:self.frame containView:self insertIndex:0];
    [self.txLivePlayer startPlay:dic[@"url"] type:[dic[@"type"] integerValue]];
    [self.txLivePlayer setMute:NO];
    [UIApplication sharedApplication].idleTimerDisabled = YES;
  });
}

#pragma mark - 声音开关
-(void)setMute:(BOOL)type{
  [self.txLivePlayer setMute:type];
}

#pragma mark - 清晰度无缝切换
-(void)switchStream:(NSString *)playAddress{
  [self.txLivePlayer switchStream:playAddress];
}

#pragma mark - 停止拉流
-(void)setStopPlay{
  
  dispatch_async(dispatch_get_main_queue(), ^{
    if(self.txLivePlayer){
      [self.txLivePlayer startPlay:@"" type:1];
      NSInteger stopType = [self.txLivePlayer stopPlay];
//      [self.txLivePlayer removeVideoWidget];
      NSLog(@"---->>>>>>%ld",(long)stopType);
      [self.txLivePlayer setMute:YES];
      [UIApplication sharedApplication].idleTimerDisabled = NO;
    }
  });
}

#pragma mark - 切换横竖屏
-(void)setRenderRotation:(NSInteger)type{
  dispatch_async(dispatch_get_main_queue(), ^{
//        [self.txLivePlayer setupVideoWidget:self.frame containView:self insertIndex:0];
//        [self.txLivePlayer setRenderRotation:type];
//        [self.txLivePlayer setRenderMode:RENDER_MODE_FILL_EDGE];
  });

}

- (void)onNetStatus:(NSDictionary *)param{
  
}
#pragma ###TXLivePlayListener
-(void)onPlayEvent:(int)EvtID withParam:(NSDictionary*)param
{
//  NSDictionary* dict = param;
  
  dispatch_async(dispatch_get_main_queue(), ^{
    
    if (EvtID == PLAY_EVT_CONNECT_SUCC) {
      
        //已经连接服务器
        NSLog(@"%@",@"已经连接服务器");
        [[NSNotificationCenter defaultCenter] postNotificationName:@"onPlayEventSend" object:@"1"];
      
    }else if (EvtID == PLAY_EVT_RTMP_STREAM_BEGIN ) {
      
      //已经连接服务器，开始拉流（仅播放 RTMP 地址时会抛送）
       NSLog(@"%@",@"已经连接服务器");
       [[NSNotificationCenter defaultCenter] postNotificationName:@"onPlayEventSend" object:@"1"];
      
    }else if (EvtID == PLAY_EVT_RCV_FIRST_I_FRAME ) {
      
      //收到首帧数据，越快收到此消息说明链路质量越好
      
    }else if (EvtID == PLAY_EVT_PLAY_BEGIN ) {
      
      //视频播放开始，如果您自己做 loading，会需要它
      NSLog(@"%@",@"视频播放开始");
   
      
    }else if (EvtID == PLAY_EVT_PLAY_PROGRESS ) {
      
      //播放进度，如果您在直播中收到此消息，可以忽略
      
    }else if (EvtID == PLAY_EVT_PLAY_LOADING ) {
      
      //视频播放进入缓冲状态，缓冲结束之后会有 PLAY_BEGIN 事件
      NSLog(@"%@",@"视频播放进入缓冲状态");
      
    }else if (EvtID == PLAY_EVT_START_VIDEO_DECODER ) {
      
      //视频解码器开始启动（2.0 版本以后新增）
      
    }else if (EvtID == PLAY_EVT_CHANGE_RESOLUTION ) {
      
      //P 2009  视频分辨率发生变化（分辨率在 EVT_PARAM 参数中）
      
    }else if (EvtID == PLAY_EVT_GET_PLAYINFO_SUCC ) {
      
      //如果您在直播中收到此消息，可以忽略
      
    }else if (EvtID == PLAY_EVT_CHANGE_ROTATION ) {
      
      //如果您在直播中收到此消息，可以忽略
      
    }else if (EvtID == PLAY_EVT_VOD_PLAY_PREPARED ) {
      
      //如果您在直播中收到此消息，可以忽略
      
    }else if (EvtID == PLAY_EVT_VOD_LOADING_END ) {
      
      //如果您在直播中收到此消息，可以忽略
      
    }else if (EvtID == PLAY_EVT_GET_MESSAGE ) {
      
      //获取夹在视频流中的自定义 SEI 消息，消息的发送需使用 TXLivePusher
      
    }else if (EvtID == PLAY_EVT_STREAM_SWITCH_SUCC ) {
      
      //直播流切换完成
      
    }else if (EvtID == PLAY_WARNING_DNS_FAIL ) {
      
       NSLog(@"%@",@"RTMP-DNS 解析失败");
      
    }else if (EvtID == PLAY_WARNING_SEVER_CONN_FAIL ) {
      
       NSLog(@"%@",@"RTMP 服务器连接失败");
      
    }else if (EvtID == PLAY_WARNING_SHAKE_FAIL ) {
      
       NSLog(@"%@",@"RTMP 服务器握手失败");
      
    }else if (EvtID == PLAY_EVT_PLAY_END ) {
      
      //播放结束，HTTP-FLV 的直播流是不抛这个事件的
     NSLog(@"%@",@"播放结束");
     [[NSNotificationCenter defaultCenter] postNotificationName:@"onPlayEventSend" object:@"9"];
      
    }else if (EvtID == PLAY_ERR_NET_DISCONNECT ) {
      
      // 重连多次且无法重连，放弃连接
      NSLog(@"%@",@"重连多次且无法重连，放弃连接");
      [[NSNotificationCenter defaultCenter] postNotificationName:@"onPlayEventSend" object:@"10"];
      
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
  [self.chatDataArr removeAllObjects];
  [self.chatCopyArr removeAllObjects];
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
*  被踢出聊天室
*
*  @param aChatroom    被踢出的聊天室
*  @param aReason      被踢出聊天室的原因
*/
- (void)didDismissFromChatroom:(EMChatroom *)aChatroom
                        reason:(EMChatroomBeKickedReason)aReason{

  NSString *areasond = [NSString stringWithFormat:@"%ld",(long)aReason];
  if (areasond && areasond != NULL && areasond != nil) {
    [[NSNotificationCenter defaultCenter] postNotificationName:@"beKickedReasonSend" object:nil userInfo:@{@"chatroomId":aChatroom.chatroomId,@"aReason":areasond}];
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
