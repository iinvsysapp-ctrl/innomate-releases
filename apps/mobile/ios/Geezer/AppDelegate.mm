#import "AppDelegate.h"
#import "Geezer-Swift.h" // import swift classes to objc
#import "RNSplashScreen.h"
#import <React/RCTLinkingManager.h>
#import <React/RCTBundleURLProvider.h>
#import <Firebase.h>
#import <RNCPushNotificationIOS.h>
#import <UserNotifications/UserNotifications.h>
#import "OtaHotUpdate.h"

#if RCT_DEV
#import <React/RCTDevLoadingView.h>
#endif
@interface AppDelegate() <UNUserNotificationCenterDelegate,FIRMessagingDelegate>
@end
@implementation AppDelegate

- (BOOL)application:(UIApplication *)application didFinishLaunchingWithOptions:(NSDictionary *)launchOptions
{
  [FIRApp configure];
  self.moduleName = @"Geezer";
  // You can add your custom initial props in the dictionary below.
  // They will be passed down to the ViewController used by React Native.
  self.initialProps = @{};

  UNUserNotificationCenter *center = [UNUserNotificationCenter currentNotificationCenter];
center.delegate = self;
  
//  [self requestPushNotificationPermissions];
  [UNUserNotificationCenter currentNotificationCenter].delegate = self;
  UNAuthorizationOptions authOptions = UNAuthorizationOptionAlert |
      UNAuthorizationOptionSound | UNAuthorizationOptionBadge;
  [[UNUserNotificationCenter currentNotificationCenter]
      requestAuthorizationWithOptions:authOptions
      completionHandler:^(BOOL granted, NSError * _Nullable error) {
        // ...
      }];

  [application registerForRemoteNotifications];
  [FIRMessaging messaging].delegate = self;


  


//  [FIRMessaging messaging].delegate = self;
  [[NSUserDefaults standardUserDefaults] setBool:true forKey:@"LocalNetworkPermissionStatus"];
  NativePermissions *local = [NativePermissions new];
  [local requestAuthorizationWithCompletion:^(BOOL granted) {
        [[NSUserDefaults standardUserDefaults] setBool:YES forKey:@"LocalNetworkPermissionStatus"];
        [[NSUserDefaults standardUserDefaults] synchronize];
      NSLog(@"requestAuthorizationWithCompletion Granted: %@", YES ? @"yes" : @"no");
  }];
//  LocalNetworkPrivacy *local1 = [LocalNetworkPrivacy new];
//  [local1 checkAccessStateWithCompletion:^(BOOL granted) {
//    [[NSUserDefaults standardUserDefaults] setBool:granted forKey:@"LocalNetworkPermissionStatus"];
//    [[NSUserDefaults standardUserDefaults] synchronize];
//
//      NSLog(@"checkAccessStateWithCompletion Granted: %@", granted ? @"yes" : @"no");
//  }];
  
//  [[UIApplication sharedApplication] registerForRemoteNotificationTypes:(UIRemoteNotificationTypeBadge | UIRemoteNotificationTypeSound)];
  BOOL result = [super application:application didFinishLaunchingWithOptions:launchOptions];
  [RNSplashScreen show];
  return result;
}
- (void)applicationDidBecomeActive:(UIApplication *)application
{
  
}
- (BOOL)application:(UIApplication *)application
   openURL:(NSURL *)url
   options:(NSDictionary<UIApplicationOpenURLOptionsKey,id> *)options
{
  NSLog(@"openURL %@  %@",url,options);
  return [RCTLinkingManager application:application openURL:url options:options];
}
- (BOOL)application:(UIApplication *)application continueUserActivity:(nonnull NSUserActivity *)userActivity
 restorationHandler:(nonnull void (^)(NSArray<id<UIUserActivityRestoring>> * _Nullable))restorationHandler
{
  NSLog(@"continueUserActivity");
 return [RCTLinkingManager application:application
                  continueUserActivity:userActivity
                    restorationHandler:restorationHandler];
}
- (void)applicationWillEnterForeground:(UIApplication *)application
{
//  NativePermissions *local = [NativePermissions new];
//  [local requestAuthorizationWithCompletion:^(BOOL granted) {
//      NSLog(@"requestAuthorizationWithCompletion Granted: %@", granted ? @"yes" : @"no");
//  }];
//    LocalNetworkPrivacy *local1 = [LocalNetworkPrivacy new];
//    [local1 checkAccessStateWithCompletion:^(BOOL granted) {
//
//      [[NSUserDefaults standardUserDefaults] setBool:granted forKey:@"LocalNetworkPermissionStatus"];
//      [[NSUserDefaults standardUserDefaults] synchronize];
//
//        NSLog(@"checkAccessStateWithCompletion Granted: %@", granted ? @"yes" : @"no");
//    }];
  [[NSUserDefaults standardUserDefaults] setBool:true forKey:@"LocalNetworkPermissionStatus"];
  NativePermissions *local = [NativePermissions new];
  [local requestAuthorizationWithCompletion:^(BOOL granted) {
        [[NSUserDefaults standardUserDefaults] setBool:YES forKey:@"LocalNetworkPermissionStatus"];
        [[NSUserDefaults standardUserDefaults] synchronize];
      NSLog(@"requestAuthorizationWithCompletion Granted: %@", granted ? @"yes" : @"no");
  }];

}
- (NSURL *)sourceURLForBridge:(RCTBridge *)bridge
{
  #if DEBUG
    return [[RCTBundleURLProvider sharedSettings] jsBundleURLForBundleRoot:@"index"];
  #else
    return [OtaHotUpdate getBundle]; 
  #endif
    return [self getBundleURL];
}
- (NSURL *)getBundleURL
{
#if DEBUG
  return [[RCTBundleURLProvider sharedSettings] jsBundleURLForBundleRoot:@"index"];
#else
  return [[NSBundle mainBundle] URLForResource:@"main" withExtension:@"jsbundle"];
#endif
}

- (void)messaging:(FIRMessaging *)messaging didReceiveRegistrationToken:(NSString *)fcmToken {
    NSLog(@"FCM registration token: %@", fcmToken);
    // Notify about received token.
    NSDictionary *dataDict = [NSDictionary dictionaryWithObject:fcmToken forKey:@"token"];
    [[NSNotificationCenter defaultCenter] postNotificationName:
     @"FCMToken" object:nil userInfo:dataDict];
    // TODO: If necessary send token to application server.
    // Note: This callback is fired at each app startup and whenever a new token is generated.
}

// Required for the register event.
- (void)application:(UIApplication *)application didRegisterForRemoteNotificationsWithDeviceToken:(NSData *)deviceToken
{
//  [[FIRInstanceID instanceID] setAPNSToken:devToken type:FIRInstanceIDAPNSTokenTypeUnknown];
  [FIRMessaging messaging].APNSToken = deviceToken;
  NSLog(@"didRegisterForRemoteNotificationsWithDeviceToken");
  [RNCPushNotificationIOS didRegisterForRemoteNotificationsWithDeviceToken:deviceToken];
}
// Required for the notification event. You must call the completion handler after handling the remote notification.
- (void)application:(UIApplication *)application didReceiveRemoteNotification:(NSDictionary *)userInfo
fetchCompletionHandler:(void (^)(UIBackgroundFetchResult))completionHandler
{
  NSLog(@"didReceiveRemoteNotification");
  [RNCPushNotificationIOS didReceiveRemoteNotification:userInfo fetchCompletionHandler:completionHandler];
}
// Required for the registrationError event.
- (void)application:(UIApplication *)application didFailToRegisterForRemoteNotificationsWithError:(NSError *)error
{
  NSLog(@"didFailToRegisterForRemoteNotificationsWithError");
  [RNCPushNotificationIOS didFailToRegisterForRemoteNotificationsWithError:error];
}
// Required for localNotification event
- (void)userNotificationCenter:(UNUserNotificationCenter *)center
didReceiveNotificationResponse:(UNNotificationResponse *)response
         withCompletionHandler:(void (^)(void))completionHandler
{
  NSLog(@"didReceiveNotificationResponse");
  [RNCPushNotificationIOS didReceiveNotificationResponse:response];
}
//Called when a notification is delivered to a foreground app.
-(void)userNotificationCenter:(UNUserNotificationCenter *)center willPresentNotification:(UNNotification *)notification withCompletionHandler:(void (^)(UNNotificationPresentationOptions options))completionHandler
{
  NSDictionary *userInfo = notification.request.content.userInfo;

  // Forward to React Native
  [RNCPushNotificationIOS didReceiveRemoteNotification:userInfo];
  completionHandler(UNNotificationPresentationOptionSound | UNNotificationPresentationOptionList | UNNotificationPresentationOptionBanner | UNNotificationPresentationOptionBadge);
}

@end
