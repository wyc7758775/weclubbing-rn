/**
 * Copyright (c) 2015-present, Facebook, Inc.
 * All rights reserved.
 *
 * This source code is licensed under the BSD-style license found in the
 * LICENSE file in the root directory of this source tree. An additional grant
 * of patent rights can be found in the PATENTS file in the same directory.
 */

#import "AppDelegate.h"

#import <React/RCTBundleURLProvider.h>
#import <React/RCTRootView.h>
#import "RNSplashScreen.h"
#import "RCTQQMapViewManager.h"
#import "RCTBaiduMapViewManager.h"
#import <React/RCTLinkingManager.h>
#import <AVFoundation/AVFoundation.h>
#import "RNAppUtils.h"
#import "AliyunPushManager.h"

#import <UserNotifications/UserNotifications.h>
#import "RCTWeChat.h"
#import "BaiduMobStat.h"
#import "Orientation.h"
#import "XLPopView.h"
#import "WebViewController.h"



#import <Bugly/Bugly.h>
#import "CatchCrash.h"
#import "XDUpdateManager.h"
#import "AlipayModule/AlipayModule.h"
#import "ZYNetworkAccessibity.h"
//#import "GCDSocketManager.h"
#import "YRResidentThread.h"
#import <AVFoundation/AVFoundation.h>
#import <EsignSDK/EsignSDK.h>
//static dispatch_once_t disOnce;

#define REALNAME_CALLBACK @"esign://demo/realBack" // demo 实名 或 意愿
#define SIGN_CALLBACK @"esign://demo/signBack"     //demo 签署
@interface AppDelegate ()<EMChatManagerDelegate,EMClientDelegate,EMGroupManagerDelegate,WXApiDelegate,XLPopViewDelegate>
@property (nonatomic, strong) NSTimer *timer;
@property(nonatomic,strong)NSMutableArray *chatDataArr;
@property(nonatomic,strong)NSMutableArray *chatCopyArr;
@property (nonatomic, strong) NSLock *lock;
@property (nonatomic, strong) NSThread *thread;
@property(nonatomic, strong)YRResidentThread *residentThread;
@end

@implementation AppDelegate

// 检测版本更新
+(void)initialize
{
//#ifdef DEBUG
//#else
  //网络授权和监听
}
- (void)dealloc
{
  [[NSNotificationCenter defaultCenter] removeObserver:self];
  if (self.residentThread != nil) {
    [self.residentThread stop];
  }
}
//处理旧版微信通过URL启动App时传递的数据
- (BOOL)application:(UIApplication *)application handleOpenURL:(NSURL *)url
{
//  return [WXApi handleOpenURL:url delegate:self];
  return [[RCTWeChat sharedInstance] handleOpenURLOldVersion:url];
}

- (BOOL)application:(UIApplication *)app openURL:(NSURL *)url options:(NSDictionary*)options
{
  return [self applicationOpenURL:url];
}

- (BOOL)applicationOpenURL:(NSURL *)url
{
  if([url.scheme isEqualToString:@"zhifu2018051660175663"]){
    [AlipayModule handleCallback:url];
    [EsignSDK handleAppUrl:url schemeArr:@[ REALNAME_CALLBACK, SIGN_CALLBACK ]];
  } else if([url.scheme isEqualToString:@"wxb76f085893553aa2"]){
      [[RCTWeChat sharedInstance] handleOpenURLOldVersion:url];
//    [[RCTWeChat sharedInstance] application:nil handleOpenURL:url];
    //[WXApi handleOpenURL:url delegate:self];
  } else if([url.scheme isEqualToString:@"UPPayDemo"]){
    
//     [[UPPaymentControl defaultControl] handlePaymentResult:url completeBlock:^(NSString *code, NSDictionary *data) {
//        if([code isEqualToString:@"success"]) {
//
//          //结果code为成功时，去商户后台查询一下确保交易是成功的再展示成功
//
//           }else if([code isEqualToString:@"fail"]) {
//
//           //交易失败
//
//           }else if([code isEqualToString:@"cancel"]) {
//
//             //交易取消
//
//           }
//     }];
   }
  return TRUE;
}

- (BOOL)application:(UIApplication *)application openURL:(NSURL *)url sourceApplication:(NSString *)sourceApplication url:(id)annotation
{
  return [RCTLinkingManager application:application openURL:url sourceApplication:sourceApplication annotation:annotation];
}
- (BOOL)application:(UIApplication *)application continueUserActivity:(NSUserActivity *)userActivity restorationHandler:(nonnull void (^)(NSArray<id<UIUserActivityRestoring>> * _Nullable))restorationHandler
{
  [RCTLinkingManager application:application continueUserActivity:userActivity restorationHandler:restorationHandler];
  
//    if ([userActivity.activityType isEqualToString:NSUserActivityTypeBrowsingWeb]) {
//        NSURL *webpageURL = userActivity.webpageURL;
//        NSString *host = webpageURL.host;
//        if ([host isEqualToString:@"apple..com"]) {
//            //进行我们需要的处理
//        }
//        else {
//            [[UIApplication sharedApplication]openURL:webpageURL];
//        }
//    }
    NSURL *url = userActivity.webpageURL;
//    return [WXApi handleOpenUniversalLink:userActivity delegate:self];
//    return [[UIApplication sharedApplication]openURL:webpageURL];
    return [[RCTWeChat sharedInstance] handleOpenURLOldVersion:url];;
}
- (BOOL)application:(UIApplication *)application didFinishLaunchingWithOptions:(NSDictionary *)launchOptions
{
  if (@available(iOS 13.0, *)) {
    [UIApplication sharedApplication].statusBarStyle = UIStatusBarStyleDarkContent;
  }else{
    [UIApplication sharedApplication].statusBarStyle = UIStatusBarStyleDefault;
  }
  
  //获取当前UIWindow 并添加一个视图
  
  //设置全局状态栏字体颜色为白色
  //[UIApplication sharedApplication].statusBarStyle = UIStatusBarStyleLightContent;
  
  //报错监听
  [Bugly startWithAppId:@"7ae46cbfd0"];
  
//  [WXApi registerApp:@"wxb76f085893553aa2" enableMTA:YES];
//  [WXApi registerApp:@"wxb76f085893553aa2"];
    [WXApi registerApp:@"wxb76f085893553aa2" universalLink:@"https://www.vicpalm.com/.well-known/apple-app-site-association"];
  
  //移除消息回调
//  [[EMClient sharedClient].chatManager removeDelegate:self];
  
  [[AVAudioSession sharedInstance] setCategory:AVAudioSessionCategoryAmbient error:nil];
  
  NSURL *jsCodeLocation;
  
#ifdef DEBUG
//  jsCodeLocation = [[RCTBundleURLProvider sharedSettings] jsBundleURLForBundle    :@"index.ios" fallbackResource:nil];
  jsCodeLocation = [NSURL URLWithString:[NSString stringWithFormat:@"http://%@:8081/index.bundle?platform=ios&dev=true",@"172.16.1.132"]];//
  
#else
  jsCodeLocation = [[NSBundle mainBundle] URLForResource:@"main" withExtension:@"jsbundle"];
#endif
  
  RCTRootView *rootView = [[RCTRootView alloc] initWithBundleURL:jsCodeLocation
                                                      moduleName:@"weclubbing"
                                               initialProperties:nil
                                                   launchOptions:launchOptions];
  rootView.backgroundColor = [[UIColor alloc] initWithRed:1.0f green:1.0f blue:1.0f alpha:1];

  self.window = [[UIWindow alloc] initWithFrame:[UIScreen mainScreen].bounds];
  UIViewController *rootViewController = [UIViewController new];
  rootViewController.view = rootView;
  self.window.rootViewController = rootViewController;
  [self.window makeKeyAndVisible];
  
//  self.window = [[UIWindow alloc] initWithFrame:[[UIScreen mainScreen] bounds]];
//      self.window.backgroundColor = [UIColor whiteColor];
//
//  self.window.rootViewController = [[UINavigationController alloc] initWithRootViewController:[[ViewController alloc] init]];
//
//      [self.window makeKeyAndVisible];
  
  
  //[RNSplashScreen show:self.window];
  [NSThread sleepForTimeInterval:5.0];
  [[RCTQQMapViewManager sharedInstance] initSDK:@"5U4BZ-HWQAP-LATDH-VQBRP-3XGSV-WVF6C"];
//  [RCTBaiduMapViewManager initSDK:@"CX4AdAgoOZERqT9cLxBeRB6LuNR6bi37"];
  [[AVAudioSession sharedInstance] setCategory:AVAudioSessionCategoryAmbient error:nil];
  //阿里云测试服：30025126 正式服：25822032
  [[AliyunPushManager sharedInstance] setParams:@"25822032" appSecret:@"1c764b81a6f71664c663d420112910af" lauchOptions:launchOptions createNotificationCategoryHandler:^{
  }];
  [[BaiduMobStat defaultStat] startWithAppId:@"6d7dbdeba6"];

  //[QMapServices sharedServices].apiKey = @"QCVBZ-6FP2I-RVJGX-544TH-LARDF-2OB2N";

  //注册消息处理函数的处理方法
 // NSSetUncaughtExceptionHandler(&uncaughtExceptionHandler);
  
  [ZYNetworkAccessibity start];
  [ZYNetworkAccessibity setStateDidUpdateNotifier:^(ZYNetworkAccessibleState state) {
    NSLog(@"setStateDidUpdateNotifier ---->>> %zd", state);
    if (state == 2) {
      //[self TestTheUpdate];
    }
  }];
  [ZYNetworkAccessibity setAlertEnable:YES];
  
  //检测版本更新
  [XDUpdateManager CheckVersionUpadateWithForce:NO andTagint:0];
  
  
  //获取NSUserDefaults对象

  
  //判断有没有同意协议(暂时不放出来)
  //NSUserDefaults *userDefaults = [NSUserDefaults standardUserDefaults];
//  NSString *agreement = [userDefaults objectForKey:@"agreement"];
//  if(!agreement){
//    UIViewController *cv = [self getCurrentVC];
//    XLPopView *popView = [XLPopView popViewWithTopTitle:@"用户服务协议及隐私政策" middleTipStr:@"亲爱的用户，感谢您信任并使用掌创人生！为了给您提供更优质的服务，掌创人生将会使用您的个人信息，一切信息仅用于为您提供服务。" confirmBtnTitle:@"同意" cancleBtnTitle:@"不同意"];
//    popView.delegate = self;
//    [popView showInView:cv.view];
//  }
  
//  [UMConfigure initWithAppkey:@"5c470a6ef1f5564d5300038e" channel:@"App Store"];
//  [UMConfigure setEncryptEnabled:YES];//打开加密传输
  
  [UMConfigure setLogEnabled:YES];//设置打开日志
  [UMConfigure initWithAppkey:@"5c470a6ef1f5564d5300038e" channel:@"App Store"];
  [MobClick setScenarioType:E_UM_NORMAL];
// [MobClick setScenarioType:E_UM_E_UM_GAME|E_UM_DPLUS];

  NSString *deviceID =  [UMConfigure deviceIDForIntegration];
  if ([deviceID isKindOfClass:[NSString class]]) {
    NSLog(@"服务器端成功返回deviceID");
  }
  else{
    NSLog(@"服务器端还没有返回deviceID");
  }
  
  //环信的注册推送
  if ([application respondsToSelector:@selector(registerUserNotificationSettings:)]) {
    //注册推送, 用于iOS8以及iOS8之后的系统
    UIUserNotificationSettings *settings = [UIUserNotificationSettings settingsForTypes:(UIUserNotificationTypeBadge | UIUserNotificationTypeSound | UIUserNotificationTypeAlert) categories:nil];
    [application registerUserNotificationSettings:settings];
  } else {
    //注册推送，用于iOS8之前的系统
    UIRemoteNotificationType myTypes = UIRemoteNotificationTypeBadge | UIRemoteNotificationTypeAlert | UIRemoteNotificationTypeSound;
    [application registerForRemoteNotificationTypes:myTypes];
  }
  
  // 1138190715085099 #zstalk正式/#test 测试
  EMOptions *options = [EMOptions optionsWithAppkey:@"1138190715085099#test"];
  options.apnsCertName = @"weclubbing"; //正式服weclubbing，测试服weclubbingTest
  [[EMClient sharedClient] initializeSDKWithOptions:options];
  
  
  BOOL errorB = [[EMClient sharedClient] isAutoLogin];
  if (errorB == YES) {
    
      NSLog(@"进了");
    
  }else{
    
     NSLog(@"不进");
  }
  
  application = [UIApplication sharedApplication];
  

  //添加监听在线推送消息
  [[EMClient sharedClient].chatManager addDelegate:self delegateQueue:nil];
  [[EMClient sharedClient].groupManager addDelegate:self delegateQueue:nil];
//  [[EMClient sharedClient].roomManager addDelegate:self delegateQueue:nil];
 
  [[EMClient sharedClient] setApnsNickname:@"掌创人生"];
  //添加回调监听代理:
//  [[EMClient sharedClient] addDelegate:self delegateQueue:nil];
  
  
  EMPushOptions *eoptions = [[EMClient sharedClient] pushOptions];
  eoptions.displayStyle = EMPushDisplayStyleSimpleBanner;// 提示你有一条消息
  [[EMClient sharedClient] updatePushOptionsToServer]; // 更新配置到服务器，该方法为同步方法，如果需要，请放到单独线程
  
  //   直播
     NSString * const licenceURL = @"http://license.vod2.myqcloud.com/license/v1/68386ef2ae2b39a6ad14bcba4d0db39e/TXLiveSDK.licence";
     NSString * const licenceKey = @"077b65c298b050aa6a239854deb689a9";
//       NSString * const licenceURL = @"https://license.vod2.myqcloud.com/license/v1/e01c507a939defa9e7965b0ccb5861a4/TXLiveSDK.licence";
//       NSString * const licenceKey = @"0c78cf4b683500d5f1d9e075ba10ef52";

     //TXLiveBase 位于 "TXLiveBase.h" 头文件中
    [TXLiveBase setLicenceURL:licenceURL key:licenceKey];
  
  self.residentThread = [[YRResidentThread alloc] init];
  self.lock = [[NSLock alloc] init];
  self.chatDataArr = [NSMutableArray array];
  self.chatCopyArr = [NSMutableArray array];

  
//   [[GCDSocketManager shareManager] connectToHost:@"test.vicpalm.com" onPort:9090];
  [[NSNotificationCenter defaultCenter] addObserver:self selector:@selector(doPushNotification:) name:@"RNOpenOneVC" object:nil];

  return YES;
}

- (void)doPushNotification:(NSNotification *)notification{

  EsignViewController *VC = [[EsignViewController alloc] init];
  NSString *str = notification.object[@"url"];
  VC.url = str;
  UINavigationController *nav = [[UINavigationController alloc] initWithRootViewController:VC];
  nav.modalPresentationStyle = UIModalPresentationFullScreen;
  [self.window.rootViewController presentViewController:nav animated:YES completion:nil];
  //注意不能在这里移除通知，否则push进去后有pop失效
}

- (UIInterfaceOrientationMask)application:(UIApplication *)application supportedInterfaceOrientationsForWindow:(UIWindow *)window {
  return [Orientation getOrientation];
  //return UIInterfaceOrientationMaskAll;
}

// APNs注册成功回调，将返回的deviceToken上传到CloudPush服务器
- (void)application:(UIApplication *)application didRegisterForRemoteNotificationsWithDeviceToken:(NSData *)deviceToken
{
  [[AliyunPushManager sharedInstance] application:application didRegisterForRemoteNotificationsWithDeviceToken:deviceToken];
  
  if (@available(iOS 13.0, *)) {
       dispatch_async(dispatch_get_global_queue(DISPATCH_QUEUE_PRIORITY_DEFAULT, 0), ^{
         const unsigned *tokenBytes = [deviceToken bytes];
         NSString *token = [NSString stringWithFormat:@"%08x%08x%08x%08x%08x%08x%08x%08x",
         ntohl(tokenBytes[0]), ntohl(tokenBytes[1]), ntohl(tokenBytes[2]),
         ntohl(tokenBytes[3]), ntohl(tokenBytes[4]), ntohl(tokenBytes[5]),
         ntohl(tokenBytes[6]), ntohl(tokenBytes[7])];
         [[EMClient sharedClient] bindDeviceToken:token];
     });
  }else{
      dispatch_async(dispatch_get_global_queue(DISPATCH_QUEUE_PRIORITY_DEFAULT, 0), ^{
        [[EMClient sharedClient] bindDeviceToken:deviceToken];
      });
  }
}

// APNs注册失败回调
- (void)application:(UIApplication *)application didFailToRegisterForRemoteNotificationsWithError:(NSError *)error
{
  [[AliyunPushManager sharedInstance] application:application didFailToRegisterForRemoteNotificationsWithError:error];
  NSLog(@"error -- %@",error);
  
}

// 打开／删除通知回调
- (void)application:(UIApplication *)application didReceiveRemoteNotification:(NSDictionary *)userInfo fetchCompletionHandler:(void (^)(UIBackgroundFetchResult result))completionHandler
{
  [[AliyunPushManager sharedInstance] application:application didReceiveRemoteNotification:userInfo fetchCompletionHandler:completionHandler];
}

// 请求注册设定后，回调
- (void)application:(UIApplication *)application didRegisterUserNotificationSettings:(UIUserNotificationSettings *)notificationSettings
{
  
   [application registerForRemoteNotifications];
  
  [[AliyunPushManager sharedInstance] application:application didRegisterUserNotificationSettings:notificationSettings];

}
// APP进入后台
- (void)applicationDidEnterBackground:(UIApplication *)application
{
  [[EMClient sharedClient] applicationDidEnterBackground:application];
}

// APP将要从后台返回
- (void)applicationWillEnterForeground:(UIApplication *)application
{
  [[EMClient sharedClient] applicationWillEnterForeground:application];
}
/*!
 *  收到消息撤回
 *  @param aMessages  撤回消息列表<EMMessage>
 */
- (void)messagesDidRecall:(NSArray *)aMessages{
  if ( aMessages.count > 0 ) {
    
    EMMessage *message = aMessages[0];
    NSMutableDictionary *mutableDic = [NSMutableDictionary dictionary];
    [mutableDic setValue:message.messageId forKey:@"messageId"];
    [[NSNotificationCenter defaultCenter] postNotificationName:@"recallNotice" object:mutableDic];
//    EMMessageBody *msgBody = message.body;
//    NSLog(@"消息ID----->>>>>>%@",message.messageId);
//    if (msgBody.type == 1) {
//
//      // 收到的文字消息
//      EMTextMessageBody *textBody = (EMTextMessageBody *)msgBody;
//      NSString *text = [textBody.text stringByReplacingPercentEscapesUsingEncoding:NSUTF8StringEncoding];
//
//      if (text != NULL && text != nil && ![text isKindOfClass:[NSNull class]]) {
//            if(message.ext && message.ext[@"text"]){
//
//              mutableDic = [NSMutableDictionary dictionaryWithDictionary:message.ext];
//
//            }else{
//
//              NSData *jsonData = [text dataUsingEncoding:NSUTF8StringEncoding];
//                       NSError *err;
//              mutableDic = [NSJSONSerialization JSONObjectWithData:jsonData
//              options:NSJSONReadingMutableContainers
//                error:&err];
//
//            }
//
//            [mutableDic setValue:message.messageId forKey:@"messageId"];
//            [[NSNotificationCenter defaultCenter] postNotificationName:@"recallNotice" object:mutableDic];
//      }
//    }else if (msgBody.type == 2){
//
//      [[NSNotificationCenter defaultCenter] postNotificationName:@"recallNotice" object:mutableDic];
//      NSLog(@"图片");
//
//    }else if (msgBody.type == 5){
//
//      // 刷新聊天列表 加载消息
//      [[NSNotificationCenter defaultCenter] postNotificationName:@"recallNotice" object:mutableDic];
//      NSLog(@"语音");
//    }
   // 刷新会话列表 未读消息
   [[NSNotificationCenter defaultCenter] postNotificationName:@"backgroundReceive" object:nil];
  }
}
#pragma mark - 有用户加入群聊
- (void)userDidJoinGroup:(EMGroup *)aGroup
                    user:(NSString *)aUsername{
  NSMutableDictionary *mutableDic = [NSMutableDictionary dictionary];
  [mutableDic setValue:aGroup.groupId forKey:@"groupId"];
  [mutableDic setValue:aUsername forKey:@"userId"];
  [mutableDic setValue:aGroup.owner forKey:@"owner"];
  [[NSNotificationCenter defaultCenter] postNotificationName:@"userDidJoinGroup" object:mutableDic];
}
#pragma mark - 接收到消息
- (void)didReceiveMessages:(NSArray *)aMessages
{
    [self.lock lock];
    if (aMessages.count > 0) {
      for (int i=0; i<aMessages.count; i++){
        EMMessage *message = aMessages[i];
        if(message.chatType != 2){
          [self.chatDataArr addObject:aMessages[i]];
        }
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
          [self TheBellPrompt];
          [self therad];
        }
    }
}
// 调起协议
-(void)popViewClickclicklelBtn{
  WebViewController *view = [[WebViewController alloc] init];
  UINavigationController *nav = [[UINavigationController alloc] initWithRootViewController:view];
  [self.window.rootViewController presentViewController:nav animated:YES completion:nil];
}
-(void)therad{
  
  if(self.residentThread){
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
            
      //    // 收到的文字消息
      //    EMTextMessageBody *textBody = (EMTextMessageBody *)msgBody;
      //
      //    NSString *text = [textBody.text stringByReplacingPercentEscapesUsingEncoding:NSUTF8StringEncoding];
      //    NSLog(@"收到的文字是 txt -- %@",text);
      //    [[NSNotificationCenter defaultCenter] postNotificationName:@"NewsListening" object:text];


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
                  [[NSNotificationCenter defaultCenter] postNotificationName:@"NewsListening" object:mutableDic];
            }
          }else if (msgBody.type == 2){

      //      // 得到一个图片消息body
      ////      EMImageMessageBody *body = ((EMImageMessageBody *)msgBody);
      //      NSMutableArray *arr = [[NSMutableArray alloc] init];
      //      [[EMClient sharedClient].chatManager downloadMessageAttachment:message progress:nil completion:^(EMMessage *message, EMError *error) {
      //
      //          if (!error) {
      //              NSLog(@"下载成功，下载后的message是 -- %@",message);
      //
      //            EMMessageBody *msgBody = message.body;
      //            EMImageMessageBody *body = ((EMImageMessageBody *)msgBody);
      //
      //            NSLog(@"大图remote路径 -- %@"   ,body.remotePath);
      //            NSLog(@"大图local路径 -- %@"    ,body.localPath); // // 需要使用sdk提供的下载方法后才会存在
      //            NSLog(@"大图的secret -- %@"    ,body.secretKey);
      //            NSLog(@"大图的W -- %f ,大图的H -- %f",body.size.width,body.size.height);
      //            NSLog(@"大图的下载状态 -- %u",body.downloadStatus);
      //
      //
      //            // 缩略图sdk会自动下载
      //            NSLog(@"小图remote路径 -- %@"   ,body.thumbnailRemotePath);
      //            NSLog(@"小图local路径 -- %@"    ,body.thumbnailLocalPath);
      //            NSLog(@"小图的secret -- %@"    ,body.thumbnailSecretKey);
      //            NSLog(@"小图的W -- %f ,大图的H -- %f",body.thumbnailSize.width,body.thumbnailSize.height);
      //            NSLog(@"小图的下载状态 -- %u",body.thumbnailDownloadStatus);
      //            if (arr.count > 0) {
      //              BOOL isCun = NO;
      //              for (NSString *mesId in arr) {
      //                if ([mesId isEqualToString:message.messageId]) {
      //                    isCun = YES;
      //                }
      //              }
      //              if (isCun == NO) {
      //                 [[NSNotificationCenter defaultCenter] postNotificationName:@"NewsListening" object:dic];
      //              }
      //            }else{
      //                 [[NSNotificationCenter defaultCenter] postNotificationName:@"NewsListening" object:dic];
      //            }
      //            [arr addObject:message.messageId];
      //
      //          }else{
      //              NSLog(@"----->>>>%@",error);
      //          }
      //      }];

            [[NSNotificationCenter defaultCenter] postNotificationName:@"NewsListening" object:mutableDic];
            NSLog(@"图片");

          }else if (msgBody.type == 5){


            // 音频sdk会自动下载
      //      [[EMClient sharedClient].chatManager downloadMessageAttachment:message progress:nil completion:^(EMMessage *message, EMError *error) {

      //          if (!error) {
      //              NSLog(@"下载成功，下载后的message是 -- %@",message);
      //
      //            EMMessageBody *msgBody = message.body;
      //            EMVoiceMessageBody *body = (EMVoiceMessageBody *)msgBody;
      //            NSLog(@"消息ID -- %@"      ,message.messageId);
      //            NSLog(@"音频remote路径 -- %@"      ,body.remotePath);
      //            NSLog(@"音频local路径 -- %@"       ,body.localPath); // 需要使用sdk提供的下载方法后才会存在（音频会自动调用）
      //            NSLog(@"音频的secret -- %@"        ,body.secretKey);
      //            NSLog(@"音频文件大小 -- %lld"       ,body.fileLength);
      //            NSLog(@"音频文件的下载状态 -- %u"   ,body.downloadStatus);
      //            NSLog(@"音频的时间长度 -- %d"      ,body.duration);
      //
      //
      //
      //          }else{
      //              NSLog(@"----->>>>%@",error);
      //          }
      //      }];
      //
            // 刷新聊天列表 加载消息
            [[NSNotificationCenter defaultCenter] postNotificationName:@"NewsListening" object:mutableDic];
            NSLog(@"语音");
          }


         // 刷新会话列表 未读消息
         [[NSNotificationCenter defaultCenter] postNotificationName:@"backgroundReceive" object:nil];
            
          sleep(1);
       }
    
       [self.chatCopyArr removeAllObjects];
      }];
  }
}


-(void)TheBellPrompt{
  
  UIApplicationState state = [UIApplication sharedApplication].applicationState;
  if(state == UIApplicationStateBackground){
    
    // 1.创建通知
    UILocalNotification *localNotification = [[UILocalNotification alloc] init];
    
    // 2.设置通知的必选参数
    // 设置通知显示的内容
    localNotification.alertBody = @"您有一条新的消息";
    // 设置通知的发送时间
    localNotification.fireDate = [NSDate dateWithTimeIntervalSinceNow:10];
    //  localNotification.alertAction = @"赶紧的了!";
    
    //   localNotification.applicationIconBadgeNumber = 0;
    
    localNotification.soundName = UILocalNotificationDefaultSoundName;
    // 3.发送通知
    // 方式一: 根据通知的发送时间(fireDate)发送通知
    //  [[UIApplication sharedApplication] scheduleLocalNotification:localNotification];
    
    // 方式二: 立即发送通知
    [[UIApplication sharedApplication] presentLocalNotificationNow:localNotification];
    
  }else if (state == UIApplicationStateActive){
    
    AudioServicesPlaySystemSound(kSystemSoundID_Vibrate);  // 震动
    AudioServicesPlaySystemSound(1007);
    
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
-(void)connectionStateDidChange:(EMConnectionState)aConnectionState{
  

  NSInteger indete = aConnectionState;
  if (indete == 0) {
    
    // 已连接
    [[NSNotificationCenter defaultCenter] postNotificationName:@"ReceivePusNetwork" object:@"0"];

  }else{
    
    // 未连接
    [[NSNotificationCenter defaultCenter] postNotificationName:@"ReceivePusNetwork" object:@"1"];
    
  }
}
- (void)autoLoginDidCompleteWithError:(EMError *)aError{
  
  if (!aError) {
      NSLog(@"起飞了");
  }
}
- (UIViewController *)getCurrentVC
{
    UIViewController *result = nil;
    
    UIWindow * window = [[UIApplication sharedApplication] keyWindow];
    if (window.windowLevel != UIWindowLevelNormal)
    {
        NSArray *windows = [[UIApplication sharedApplication] windows];
        for(UIWindow * tmpWin in windows)
        {
            if (tmpWin.windowLevel == UIWindowLevelNormal)
            {
                window = tmpWin;
                break;
            }
        }
    }
    UIView *frontView = [[window subviews] objectAtIndex:0];
    
    id nextResponder = [frontView nextResponder];
    
    if ([nextResponder isKindOfClass:[UIViewController class]])
        result = nextResponder;
    else
        result = window.rootViewController;
    
    return result;
}
@end
