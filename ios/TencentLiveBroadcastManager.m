//
//  TencentLiveBroadcastManager.m
//  weclubbing
//
//  Created by 韦海泽 on 2020/1/3.
//  Copyright © 2020 Facebook. All rights reserved.
//

#import "TencentLiveBroadcastManager.h"

@implementation TencentLiveBroadcastManager


//  标记宏（必要）
RCT_EXPORT_MODULE(LivePlayView)

//  事件的导出，onClickBanner对应view中扩展的属性
RCT_EXPORT_VIEW_PROPERTY(onClick, RCTBubblingEventBlock)

//  通过宏RCT_EXPORT_VIEW_PROPERTY完成属性的映射和导出
RCT_EXPORT_VIEW_PROPERTY(autoScrollTimeInterval, CGFloat);

RCT_EXPORT_VIEW_PROPERTY(imageURLStringsGroup, NSArray);


RCT_EXPORT_VIEW_PROPERTY(autoScroll, BOOL);


- (UIView *)view
{
     //  实际组件的具体大小位置由js控制
     self.livePlayView = [[LivePlayView alloc] init];
     return self.livePlayView;
}

#pragma mark - 开始播放
RCT_REMAP_METHOD(startPlay, startPlayUrl:(NSDictionary *)dic resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {
  
  [self.livePlayView setStartPlay:dic];

//     resolver(@"successful");
//     reject([NSString stringWithFormat:@"%u",aError.code],@"拒绝失败",nil);
}

#pragma mark - 清晰度无缝切换
RCT_REMAP_METHOD(switchStream, switchStreamPlayUrl:(NSString *)str resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {
  
  [self.livePlayView switchStream:str];
}

#pragma mark - 停止播放
RCT_REMAP_METHOD(stopPlay,resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {
  
    [self.livePlayView setStopPlay];
  
}
#pragma mark - 声音控制
RCT_REMAP_METHOD(setMute,type:(BOOL)type resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {
  
   [self.livePlayView setMute:type];
  
}
#pragma mark - 切换横竖屏
RCT_REMAP_METHOD(renderRotation,Type:(NSInteger)type resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {
  
    [self.livePlayView setRenderRotation:type];
}

#pragma mark - 清空聊天室信息
RCT_REMAP_METHOD(clearAllRecord,recordType:(NSInteger)type resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {
  
    [self.livePlayView clearAllRecord];
}
#pragma mark - 移除消息代理
RCT_REMAP_METHOD(removeDelegate,delegateType:(NSInteger)type resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {
  
    [self.livePlayView removeDelegate];
}
@end
