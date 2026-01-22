//
//  NativePermissions.m
//  Geezer
//
//  Created by invcuser28 on 11/29/22.
//

#import <Foundation/Foundation.h>
#import <React/RCTBridgeModule.h>
#import "React/RCTBridgeModule.h"
#import "React/RCTEventEmitter.h"

@interface RCT_EXTERN_MODULE(NativePermissions, NSObject)

RCT_EXTERN_METHOD(requestLocalNetworkAuthorization:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject)
@end


