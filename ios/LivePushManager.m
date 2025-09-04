//
//  LivePushManager.m
//  weclubbing
//
//  Created by 韦海泽 on 2020/1/16.
//  Copyright © 2020 Facebook. All rights reserved.
//

#import "LivePushManager.h"

@implementation LivePushManager

//  标记宏（必要）
RCT_EXPORT_MODULE(LivePushView)

//  事件的导出，onClickBanner对应view中扩展的属性
RCT_EXPORT_VIEW_PROPERTY(onClick, RCTBubblingEventBlock)

//  通过宏RCT_EXPORT_VIEW_PROPERTY完成属性的映射和导出
RCT_EXPORT_VIEW_PROPERTY(autoScrollTimeInterval, CGFloat);

RCT_EXPORT_VIEW_PROPERTY(imageURLStringsGroup, NSArray);


RCT_EXPORT_VIEW_PROPERTY(autoScroll, BOOL);


- (UIView *)view
{
     //  实际组件的具体大小位置由js控制
     self.livePushView = [[LivePushView alloc] init];
     return self.livePushView;
}

#pragma mark - 开始播放
RCT_REMAP_METHOD(startPlay, startPlayUrl:(NSDictionary *)dic resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {
  
  [self.livePushView startPlay:dic];

//     resolver(@"successful");
//     reject([NSString stringWithFormat:@"%u",aError.code],@"拒绝失败",nil);

}

#pragma mark - 暂停/恢复播放
RCT_REMAP_METHOD(pauseAndResumePushPlay, pausePushType:(NSInteger)type resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {
  
  if (type == 0) {
     [self.livePushView pausePush];
  }else{
     [self.livePushView resumePush];
  }

}

#pragma mark - 停止播放
RCT_REMAP_METHOD(stopPush,resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {
  [self.livePushView stopPush];
}


//#pragma mark -  切换前后摄像头
RCT_EXPORT_METHOD(switchCameras:(RCTResponseSenderBlock)callback)
{
  [self.livePushView switchCamera];
}

//#pragma mark -   竖屏推流
RCT_EXPORT_METHOD(downHomeOrientation:(RCTResponseSenderBlock)callback)
{
  [self.livePushView downHomeOrientation];
}

//#pragma mark -  横屏推流
RCT_REMAP_METHOD(rightHomeOrientation,rightNum:(int)num resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject)
{
  [self.livePushView rightHomeOrientation:num];
}
//#pragma mark -  美颜
RCT_REMAP_METHOD(setBeautyStyle, beautyStyleDic:(NSDictionary *)dic resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {
  
  [self.livePushView setBeautyStyle:dic];
}
//#pragma mark -  设定画面清晰度
RCT_REMAP_METHOD(setVideoQuality,videoQualityNum:(int)num resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject)
{
  [self.livePushView setVideoQuality:num];
}
#pragma mark - 清空聊天室信息
RCT_REMAP_METHOD(clearAllRecord,recordType:(NSInteger)type resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {
  
  [self.livePushView clearAllRecord];
}
#pragma mark - 移除消息代理
RCT_REMAP_METHOD(removeDelegate,delegateType:(NSInteger)type resolver:(RCTPromiseResolveBlock)resolver rejecter:(RCTPromiseRejectBlock)reject) {
  
    [self.livePushView removeDelegate];
}
@end
