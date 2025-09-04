//
//  AliyunPlayerView.m
//  AliyunPlayerDemo
//
//  Created by 何晏波 on 2019/5/15.
//

#import "AliyunPlayerView.h"
#define WeakObj(o) __weak typeof(o) o##Weak = o;

@interface AliyunPlayerView ()

@property (nonatomic, strong) NSDictionary *prepareAsyncParams;
@property (nonatomic, strong) NSTimer *timer;

@end

@implementation AliyunPlayerView

- (void)dealloc {
  if (_aliPlayer) {
      // 销毁
    [_aliPlayer destroy];
    if (_timer) {
      [self clearTimer];
    }
    _aliPlayer = nil;
  }
}

#pragma mark - Props config
- (void)setPrepareAsyncParams:(NSDictionary *)prepareAsyncParams {
  _prepareAsyncParams = prepareAsyncParams;
  [self setupAliPlayer];
}

#pragma mark - 静音
- (void)setMuteMode:(BOOL)muteMode {
    self.aliPlayer.muted = muteMode;
}

#pragma mark - 清晰度
- (void)setQuality:(NSInteger)quality {
   // self.aliPlayer.quality = quality;
}

#pragma mark - 设置播放器的音量
- (void)setVolume:(float)volume {
    self.aliPlayer.volume = volume;
}

#pragma mark - 亮度（暂时没有）
- (void)setBrightness:(float)brightness {
    //self.aliPlayer.brightness = brightness;
}

- (void)setupAliPlayer {
  
  self.aliPlayer.playerView = self;
  
  NSString *type = [_prepareAsyncParams objectForKey:@"type"];
  if ([type isEqualToString:@"vidSts"]) {
//    NSString *vid = [_prepareAsyncParams objectForKey:@"vid"];
//    NSString *accessKeyId = [_prepareAsyncParams objectForKey:@"accessKeyId"];
//    NSString *accessKeySecret = [_prepareAsyncParams objectForKey:@"accessKeySecret"];
//    NSString *securityToken = [_prepareAsyncParams objectForKey:@"securityToken"];
//    [self.aliPlayer prepareWithVid:vid accessKeyId:accessKeyId accessKeySecret:accessKeySecret securityToken:securityToken];
  }else if ([type isEqualToString:@"url"]){
      //播放方式二：使用URL播放(直播用户推荐使用)
      // NSString *str = [[NSBundle mainBundle] resourcePath];
      NSURL *liveURL;
      NSString *path = [NSString stringWithFormat:@"%@",[_prepareAsyncParams objectForKey:@"path"]];
      if (![path isEqualToString:@""]) {
          NSString *filePath = [NSString stringWithFormat:@"%@",[_prepareAsyncParams objectForKey:@"path"]];
          liveURL = [NSURL fileURLWithPath:filePath];
      }else{
          liveURL =  [NSURL URLWithString:[NSString stringWithFormat:@"%@",[_prepareAsyncParams objectForKey:@"url"]]];
      }
      // NSURL *url = [NSURL URLWithString:[NSString stringWithFormat:@"%@",[_prepareAsyncParams objectForKey:@"url"]]];
    AVPUrlSource *source = [[AVPUrlSource alloc] init];
    [source setPlayerUrl:liveURL];
    [self.aliPlayer setUrlSource:source];
    [self.aliPlayer prepare];
    [self.aliPlayer start];
  }
}

- (void) layoutSubviews {
  
  [super layoutSubviews];
  for(UIView* view in self.subviews) {
    [view setFrame:self.bounds];
  }
  
}

#pragma mark - 播放器初始化
-(AliPlayer *)aliPlayer{
  if (!_aliPlayer) {
    _aliPlayer = [[AliPlayer alloc] init];
    _aliPlayer.delegate = self;
    _aliPlayer.autoPlay = YES;
    _aliPlayer.scalingMode = AVP_SCALINGMODE_SCALEASPECTFIT;
    _aliPlayer.rate = 1;
    _aliPlayer.loop = YES;
    _aliPlayer.autoPlay = YES;
   // self.volumeValue = 1;
   // self.aliyunPlayer.volume = self.volumeValue;
    _aliPlayer.playerView = self;
  }
  return _aliPlayer;
}
/**
 @brief 错误代理回调
 @param player 播放器player指针
 @param errorModel 播放器错误描述，参考AliVcPlayerErrorModel
 */
- (void)onError:(AliPlayer*)player errorModel:(AVPErrorModel *)errorModel {
    //提示错误，及stop播放
}
/**
 @brief 播放器事件回调
 @param player 播放器player指针
 @param eventType 播放器事件类型，@see AVPEventType
 */
#pragma mark - AliPlayerDelegate
-(void)onPlayerEvent:(AliPlayer*)player eventType:(AVPEventType)eventType {
    switch (eventType) {
        case AVPEventPrepareDone: {
            // 准备完成
          if (self.onGetAliyunMediaInfo) {
            
              //NSMutableDictionary *info = [NSMutableDictionary dictionary];
              
//              AliyunVodPlayerVideo *video = [vodPlayer getAliyunMediaInfo];
//              info[@"videoId"] = video.videoId;
//              info[@"title"] = video.title;
//              info[@"duration"] = @(video.duration);
//              info[@"coverUrl"] = video.coverUrl;
//              info[@"videoQuality"] = @(video.videoQuality);
//              info[@"videoDefinition"] = video.videoDefinition;
//              info[@"allSupportQualitys"] = video.allSupportQualitys;
//              self.onGetAliyunMediaInfo(info);
          }
        }
            break;
        case AVPEventAutoPlayStart:
            // 自动播放开始事件
            break;
        case AVPEventFirstRenderedStart:
            // 首帧显示
           [self setupTimer];
            break;
        case AVPEventCompletion:
            // 播放完成
            break;
        case AVPEventLoadingStart:
            // 缓冲开始
            break;
        case AVPEventLoadingEnd:
            // 缓冲完成
            break;
        case AVPEventSeekEnd:
            // 跳转完成
            break;
        case AVPEventLoopingStart:
            // 循环播放开始
            break;
        default:
            break;
    }
}

#pragma mark - Timer
- (void)setupTimer {
  if (!_timer) {
    WeakObj(self)
    _timer = [NSTimer scheduledTimerWithTimeInterval:1 repeats:YES block:^(NSTimer * _Nonnull timer) {
      if (selfWeak.aliPlayer) {
        NSDictionary *callbackExt = @{
                               @"currentTime": @(selfWeak.aliPlayer.currentPosition),
                               @"duration": @(selfWeak.aliPlayer.duration)
                               };
        if (selfWeak.onPlayingCallback) {
          selfWeak.onPlayingCallback(callbackExt);
        }
        NSLog(@"Timer is keep running... %@", callbackExt);
      }
    }];
    [[NSRunLoop currentRunLoop] addTimer:_timer forMode:NSRunLoopCommonModes];
  } else {
    [self clearTimer];
    [self setupTimer];
  }
}

- (void)clearTimer {
  [_timer invalidate];
  _timer = nil;
}

- (dispatch_queue_t)methodQueue
{
    return dispatch_get_main_queue();
}

@end
