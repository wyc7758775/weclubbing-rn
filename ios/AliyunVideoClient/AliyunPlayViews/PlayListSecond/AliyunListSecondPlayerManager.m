//  Created by react-native-create-bridge
#import <Foundation/Foundation.h>
#import <React/RCTUIManager.h>
#import "AliyunListSecondPlayerManager.h"

#if __has_include(<React/RCTBridge.h>)
#import <React/RCTBridge.h>
#elif __has_include(“RCTBridge.h”)
#import “RCTBridge.h”
#else
#import “React/RCTBridge.h” // Required when used as a Pod in a Swift project
#endif

@implementation AliyunListSecondPlayerManager

@synthesize bridge = _bridge;

RCT_EXPORT_MODULE(AliyunPlayListSecond);

RCT_EXPORT_VIEW_PROPERTY(prepareAsyncParams, NSDictionary)
RCT_EXPORT_VIEW_PROPERTY(muteMode, BOOL)
RCT_EXPORT_VIEW_PROPERTY(quality, NSInteger)
RCT_EXPORT_VIEW_PROPERTY(volume, float)
RCT_EXPORT_VIEW_PROPERTY(brightness, float)

RCT_EXPORT_VIEW_PROPERTY(onGetAliyunMediaInfo, RCTBubblingEventBlock)
RCT_EXPORT_VIEW_PROPERTY(onEventCallback, RCTBubblingEventBlock)
RCT_EXPORT_VIEW_PROPERTY(onPlayingCallback, RCTBubblingEventBlock)
RCT_EXPORT_VIEW_PROPERTY(onPlayBackErrorModel, RCTBubblingEventBlock)
RCT_EXPORT_VIEW_PROPERTY(onSwitchToQuality, RCTBubblingEventBlock)



- (UIView *)view
{
  AliyunListSecondPlayerView *listPlayerView = [AliyunListSecondPlayerView new];
    self.listPlayerView = listPlayerView;
    return listPlayerView;
}

#pragma mark - 开始播放
RCT_EXPORT_METHOD(start :(nonnull NSNumber *)reactTag) {
  [self.bridge.uiManager addUIBlock:^(__unused RCTUIManager *uiManager, NSDictionary<NSNumber *, UIView *> *viewRegistry) {
    [self.listPlayerView.aliListPlayer start];
  }];
}

RCT_EXPORT_METHOD(reset :(nonnull NSNumber *)reactTag) {
  NSLog(@"重置播放器");
  [self.bridge.uiManager addUIBlock:^(__unused RCTUIManager *uiManager, NSDictionary<NSNumber *, UIView *> *viewRegistry) {
    [self.listPlayerView.aliListPlayer reset];
  }];
}

RCT_EXPORT_METHOD(rePlay :(nonnull NSNumber *)reactTag) {
  NSLog(@"重置播放器");
  [self.bridge.uiManager addUIBlock:^(__unused RCTUIManager *uiManager, NSDictionary<NSNumber *, UIView *> *viewRegistry) {
    [self.listPlayerView.aliListPlayer reset];
    //[self.listPlayerView.aliListPlayer replay];
  }];
}

RCT_EXPORT_METHOD(resume :(nonnull NSNumber *)reactTag) {
  
  [self.bridge.uiManager addUIBlock:^(__unused RCTUIManager *uiManager, NSDictionary<NSNumber *, UIView *> *viewRegistry) {
    [self.listPlayerView.aliListPlayer start];
    //[self.playerView.aliListPlayer resume];
  }];
}

RCT_EXPORT_METHOD(pause :(nonnull NSNumber *)reactTag) {
  
  [self.bridge.uiManager addUIBlock:^(__unused RCTUIManager *uiManager, NSDictionary<NSNumber *, UIView *> *viewRegistry) {
   [self.listPlayerView.aliListPlayer pause];
  }];
}

RCT_EXPORT_METHOD(stop :(nonnull NSNumber *)reactTag) {
  [self.bridge.uiManager addUIBlock:^(__unused RCTUIManager *uiManager, NSDictionary<NSNumber *, UIView *> *viewRegistry) {
    [self.listPlayerView.aliListPlayer stop];
    //[self.playerView.aliListPlayer releasePlayer];
  }];
}

RCT_EXPORT_METHOD(seekToTime :(nonnull NSNumber *)reactTag time:(double )time ) {
  NSLog(@"seekToTime");
  [self.bridge.uiManager addUIBlock:^(__unused RCTUIManager *uiManager, NSDictionary<NSNumber *, UIView *> *viewRegistry) {
    [self.listPlayerView.aliListPlayer seekToTime:time seekMode:1];
  }];
}

RCT_EXPORT_METHOD(addSource :(nonnull NSNumber *)reactTag url:(NSString*)url uid:(NSString*)uid  ) {
  NSLog(@"seekToTime");
  [self.bridge.uiManager addUIBlock:^(__unused RCTUIManager *uiManager, NSDictionary<NSNumber *, UIView *> *viewRegistry) {
    [self.listPlayerView.aliListPlayer addUrlSource:url uid:uid];
  }];
}

RCT_EXPORT_METHOD(moveTo :(nonnull NSNumber *)reactTag uid:(NSString*)uid ) {
  NSLog(@"seekToTime");
  [self.bridge.uiManager addUIBlock:^(__unused RCTUIManager *uiManager, NSDictionary<NSNumber *, UIView *> *viewRegistry) {
    [self.listPlayerView.aliListPlayer moveTo:uid];
  }];
}
//getAliyunMediaInfo

- (dispatch_queue_t)methodQueue
{
    return dispatch_get_main_queue();
}

+ (BOOL)requiresMainQueueSetup
{
    return YES;
}

@end
