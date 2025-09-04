//
//  AliyunPlayerView.h
//  AliyunPlayerDemo
//
//  Created by 何晏波 on 2019/5/15.
//

#import <UIKit/UIKit.h>
#import <React/RCTComponent.h>
#import <AliyunPlayer/AliListPlayer.h>

@interface AliyunListSecondPlayerView : UIView <AVPDelegate>

@property (nonatomic, strong) AliListPlayer *aliListPlayer;
@property (nonatomic, copy) RCTBubblingEventBlock onEventCallback;
@property (nonatomic, copy) RCTBubblingEventBlock onGetAliyunMediaInfo;
@property (nonatomic, copy) RCTBubblingEventBlock onPlayingCallback;
@property (nonatomic, copy) RCTBubblingEventBlock onSwitchToQuality;
@property (nonatomic, copy) RCTBubblingEventBlock onPlayBackErrorModel;


@end
