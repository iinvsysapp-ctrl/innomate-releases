//
//  MDNSConnect.m
//  Geezer
//
//  Created by invcuser28 on 6/21/22.
//

#import <Foundation/Foundation.h>
#import "React/RCTBridgeModule.h"
#import "React/RCTEventEmitter.h"

@interface RCT_EXTERN_MODULE(MDNSConnect,RCTEventEmitter)

RCT_EXTERN_METHOD(RequestLocalPermssion:(RCTResponseSenderBlock)callback1)
//RCT_EXTERN_METHOD(RequestLocalPermssion)

RCT_EXTERN_METHOD(decrement:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject)
@end
