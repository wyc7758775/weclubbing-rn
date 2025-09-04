//
//  LivePushView.h
//  weclubbing
//
//  Created by 韦海泽 on 2020/1/16.
//  Copyright © 2020 Facebook. All rights reserved.
//

#import <UIKit/UIKit.h>
#import "YRResidentThread.h"
#import "React/RCTComponent.h"
NS_ASSUME_NONNULL_BEGIN

@interface LivePushView : UIView<TXLivePushListener,EMChatManagerDelegate,EMClientDelegate,EMGroupManagerDelegate,EMChatroomManagerDelegate>

-(instancetype)initWithFrame:(CGRect)frame; 
// 声明一个事件属性，导出给RN端使用
@property(nonatomic, copy) RCTBubblingEventBlock onClick;

@property(nonatomic, strong)YRResidentThread *residentThread;
@property(nonatomic,strong)NSMutableArray *chatDataArr;
@property(nonatomic,strong)NSMutableArray *chatCopyArr;
@property (nonatomic, strong) NSLock *lock;

-(void)startPlay:(NSDictionary *)dic;
-(void)pausePush;
-(void)resumePush;
-(void)stopPush;
-(void)switchCamera;
-(void)downHomeOrientation;
-(void)setBeautyStyle:(NSDictionary *)dic;
-(void)rightHomeOrientation:(int)num;
-(void)setVideoQuality:(NSInteger)beautyStyle;
-(void)clearAllRecord;
-(void)removeDelegate;
@end

NS_ASSUME_NONNULL_END
