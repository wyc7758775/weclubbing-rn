//
//  LivePlayView.h
//  weclubbing
//
//  Created by 韦海泽 on 2020/1/3.
//  Copyright © 2020 Facebook. All rights reserved.
//

#import <UIKit/UIKit.h>
#import "YRResidentThread.h"
#import "React/RCTComponent.h"
NS_ASSUME_NONNULL_BEGIN

@interface LivePlayView : UIView<TXLivePlayListener,EMChatManagerDelegate,EMClientDelegate,EMGroupManagerDelegate,EMChatroomManagerDelegate>

-(instancetype)initWithFrame:(CGRect)frame;

@property (nonatomic ,strong) TXLivePlayer *txLivePlayer;
// 声明一个事件属性，导出给RN端使用
@property(nonatomic, copy) RCTBubblingEventBlock onClick;

@property(nonatomic, strong)YRResidentThread *residentThread;
@property(nonatomic,strong)NSMutableArray *chatDataArr;
@property(nonatomic,strong)NSMutableArray *chatCopyArr;
@property (nonatomic, strong) NSLock *lock;

-(void)setStartPlay:(NSDictionary *)dic;
-(void)setStopPlay;
-(void)setRenderRotation:(NSInteger)type;
-(void)switchStream:(NSString *)playAddress;
-(void)setMute:(BOOL)type;
-(void)clearAllRecord;
-(void)removeDelegate;
@end

NS_ASSUME_NONNULL_END
