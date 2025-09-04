/**
 * Copyright (c) 2015-present, Facebook, Inc.
 * All rights reserved.
 *
 * This source code is licensed under the BSD-style license found in the
 * LICENSE file in the root directory of this source tree. An additional grant
 * of patent rights can be found in the PATENTS file in the same directory.
 */
#import <React/RCTBridge.h>
#import <React/RCTEventDispatcher.h>
#import "RNApplePay.h"
#import <StoreKit/StoreKit.h>
#import <UIKit/UIKit.h>
#import <React/RCTUtils.h>

#import <PassKit/PassKit.h>
#import <PassKit/PKPaymentAuthorizationViewController.h>
@interface RNApplePay ()<SKPaymentTransactionObserver,SKProductsRequestDelegate,PKPaymentAuthorizationViewControllerDelegate>

@property (nonatomic, copy) NSDictionary *data;
@property (nonatomic, copy) RCTPromiseResolveBlock resolve;
@property (nonatomic, copy) RCTPromiseRejectBlock reject;

@end

@implementation RNApplePay

- (UIViewController *)topViewController {
  UIViewController *rootViewController = RCTPresentedViewController();
  return rootViewController;
}

-(void)pay
{
  if(![PKPaymentAuthorizationViewController class]){
    self.reject(nil, @"系统不支持ApplePay 请升级至9.0以上版本，且iPhone6以上设备才支持。", nil);
    return;
  }
  if(![PKPaymentAuthorizationViewController canMakePayments]){
    self.reject(nil, @"系统不支持ApplePay 请升级至9.0以上版本，且iPhone6以上设备才支持。", nil);
    return;
  }
  NSArray *supportNewWorks = @[PKPaymentNetworkChinaUnionPay,PKPaymentNetworkVisa, PKPaymentNetworkMasterCard];
  if(![PKPaymentAuthorizationViewController canMakePaymentsUsingNetworks:supportNewWorks]){
    self.reject(nil, @"没有绑定支付卡！", nil);
    return;
  }
  PKPaymentRequest *payRequest = [[PKPaymentRequest alloc] init];
  payRequest.countryCode = @"CN";
  payRequest.currencyCode = @"CNY";
  payRequest.merchantIdentifier = @"merchant.weclubbing";
  payRequest.supportedNetworks = supportNewWorks;
  payRequest.merchantCapabilities = PKMerchantCapability3DS | PKMerchantCapabilityEMV;
  long money = [[self.data objectForKey:@"money"] longValue];
  NSString *title = [self.data objectForKey:@"text"];
  NSDecimalNumber *amount = [NSDecimalNumber decimalNumberWithMantissa:money exponent:-2 isNegative:NO];
  PKPaymentSummaryItem *item = [PKPaymentSummaryItem summaryItemWithLabel:title amount:amount];
  PKPaymentSummaryItem *total = [PKPaymentSummaryItem summaryItemWithLabel:@"掌尚约" amount:amount];
  NSMutableArray *items = [NSMutableArray arrayWithArray:@[item,total]];
  payRequest.paymentSummaryItems = items;
  PKPaymentAuthorizationViewController *view = [[PKPaymentAuthorizationViewController alloc] initWithPaymentRequest:payRequest];
  view.delegate = self;
  [[self topViewController] presentViewController:view animated:YES completion:nil];
}

-(void) paymentAuthoriztionViewController:(PKPaymentAuthorizationViewController *)controller
                      didAuthorizePayment:(PKPayment*)payment
                               completion:(void (^)(PKPaymentAuthorizationStatus status))completion
{
  BOOL result = FALSE;
  if(result){
    completion(PKPaymentAuthorizationStatusSuccess);
    NSMutableDictionary * ret = [NSMutableDictionary dictionary];
  } else {
    completion(PKPaymentAuthorizationStatusFailure);
    self.reject(nil, @"支付失败！", nil);
  }
}

-(void) paymentAuthorizationViewControllerDidFinish:(PKPaymentAuthorizationViewController *)controller{
  [controller dismissViewControllerAnimated:YES completion:nil];
  self.resolve(nil);
}

RCT_EXPORT_MODULE(ApplePay)

RCT_EXPORT_METHOD(pay:(NSDictionary *)data
                  resolver:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject){
  self.data = data;
  self.resolve = resolve;
  self.reject = reject;
  //[self pay];
  [self inpay];
}

 -(void) inpay
 {
   [[SKPaymentQueue defaultQueue] addTransactionObserver:self];
   if ([SKPaymentQueue canMakePayments]) {
    [self getRequestAppleProduct];
   } else {
    self.reject(nil, @"您的手机没有打开程序内付费购买", nil);
   }
 }
//请求苹果商品
- (void)getRequestAppleProduct
{
  // 7.这里的com.czchat.CZChat01就对应着苹果后台的商品ID,他们是通过这个ID进行联系的。
  NSString * id = [self.data objectForKey:@"id"];
  NSSet *nsset = [NSSet setWithArray:@[id]];
  
  // 8.初始化请求
  SKProductsRequest *request = [[SKProductsRequest alloc] initWithProductIdentifiers:nsset];
  request.delegate = self;
  
  // 9.开始请求
  [request start];
}

// 10.接收到产品的返回信息,然后用返回的商品信息进行发起购买请求
- (void) productsRequest:(SKProductsRequest *)request didReceiveResponse:(SKProductsResponse *)response
{
  NSArray *product = response.products;
  NSLog(@"%@", response.invalidProductIdentifiers);
  //如果服务器没有产品
  if([product count] == 0){
    NSLog(@"nothing");
    self.reject(nil, @"产品错误", nil);
    return;
  }
  
  NSString * id = [self.data objectForKey:@"id"];
  
  SKProduct *requestProduct = nil;
  for (SKProduct *pro in product) {
    
    NSLog(@"%@", [pro description]);
    NSLog(@"%@", [pro localizedTitle]);
    NSLog(@"%@", [pro localizedDescription]);
    NSLog(@"%@", [pro price]);
    NSLog(@"%@", [pro productIdentifier]);
    
    // 11.如果后台消费条目的ID与我这里需要请求的一样（用于确保订单的正确性）
    if([pro.productIdentifier isEqualToString:id]){
      requestProduct = pro;
      break;
    }
  }
  
  // 12.发送购买请求
  SKPayment *payment = [SKPayment paymentWithProduct:requestProduct];
  [[SKPaymentQueue defaultQueue] addPayment:payment];
}

//请求失败
- (void)request:(SKRequest *)request didFailWithError:(NSError *)error{
  self.reject(nil, @"请求失败", nil);
}

//反馈请求的产品信息结束后
- (void)requestDidFinish:(SKRequest *)request{
  NSLog(@"信息反馈结束");
}

// 13.监听购买结果
- (void)paymentQueue:(SKPaymentQueue *)queue updatedTransactions:(NSArray *)transaction{
  for(SKPaymentTransaction *tran in transaction){
    switch (tran.transactionState) {
      case SKPaymentTransactionStatePurchased:
        NSLog(@"交易完成");
        [[SKPaymentQueue defaultQueue] finishTransaction:tran];
        [self completeTransaction:tran];
        break;
      case SKPaymentTransactionStatePurchasing:
        NSLog(@"商品添加进列表");
        break;
      case SKPaymentTransactionStateRestored:
        NSLog(@"已经购买过商品");
        [[SKPaymentQueue defaultQueue] finishTransaction:tran];
        self.reject(nil, @"已经购买过商品", nil);
        break;
      case SKPaymentTransactionStateFailed:
        NSLog(@"交易失败");
        [[SKPaymentQueue defaultQueue] finishTransaction:tran];
        self.reject(nil, @"交易失败", nil);
        break;
      default:
        break;
    }
  }
}

// 14.交易结束,当交易结束后还要去appstore上验证支付信息是否都正确,只有所有都正确后,我们就可以给用户方法我们的虚拟物品了。
- (void)completeTransaction:(SKPaymentTransaction *)transaction
{
  NSURL *receiptURL = [[NSBundle mainBundle] appStoreReceiptURL];
  // 获取到购买凭据
  NSData *receiptData = [NSData dataWithContentsOfURL:receiptURL];
  NSString *encodeStr = [receiptData base64EncodedStringWithOptions:NSDataBase64EncodingEndLineWithLineFeed];
  NSString *sandbox = @"false";
  NSString * str = [[NSString alloc]initWithData:transaction.transactionReceipt encoding:NSUTF8StringEncoding];
  NSString *environment=[self environmentForReceipt:str];
  if ([environment isEqualToString:@"environment=Sandbox"]) {
    sandbox = @"true";
  }
  NSMutableDictionary *result = [NSMutableDictionary dictionary];
  result[@"receipt"] = encodeStr;
  result[@"sandbox"] = sandbox;
  self.resolve(result);
}

//结束后一定要销毁
- (void)dealloc
{
  [[SKPaymentQueue defaultQueue] removeTransactionObserver:self];
}

-(NSString * )environmentForReceipt:(NSString * )str
{
  str= [str stringByReplacingOccurrencesOfString:@"\r\n" withString:@""];
  
  str = [str stringByReplacingOccurrencesOfString:@"\n" withString:@""];
  
  str = [str stringByReplacingOccurrencesOfString:@"\t" withString:@""];
  
  str=[str stringByReplacingOccurrencesOfString:@" " withString:@""];
  
  str=[str stringByReplacingOccurrencesOfString:@"\"" withString:@""];
  
  NSArray * arr=[str componentsSeparatedByString:@";"];
  
  //存储收据环境的变量
  NSString * environment=arr[2];
  return environment;
}

@end
