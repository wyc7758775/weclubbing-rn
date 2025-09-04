//
//  SignWithApple.m
//  buyer
//
//  Created by Jonson on 2020/1/14.
//  Copyright © 2020 Jonson
//

#import "SignWithApple.h"
#import "SignWithAppleHelper.h"
#import "CoustomView.h"

@interface SignWithApple()
@property(nonatomic,copy)AppleIDButtonView  *appleIDButtonView;

@end


@implementation SignWithApple

RCT_EXPORT_MODULE();
-(UIView *) view{
  
  _appleIDButtonView = [[AppleIDButtonView alloc] init];
  return self.appleIDButtonView;
}

RCT_EXPORT_VIEW_PROPERTY(imageUrl, NSString)
RCT_EXPORT_VIEW_PROPERTY(onClick, RCTBubblingEventBlock)
RCT_EXPORT_VIEW_PROPERTY(appleIDButtonParam, NSDictionary*)


@end
