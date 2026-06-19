package com.iinvsys.caazasmart;

import com.facebook.react.ReactHost;
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.load;
import com.facebook.react.defaults.DefaultReactHost.getDefaultReactHost;
import com.facebook.react.defaults.DefaultReactNativeHost;
import com.facebook.react.flipper.ReactNativeFlipper;
import android.app.Application;
import android.content.Context;
import com.facebook.react.PackageList;
import com.facebook.react.ReactApplication;
import com.facebook.react.ReactInstanceManager;
import com.facebook.react.ReactNativeHost;
import com.facebook.react.ReactPackage;
import com.facebook.soloader.SoLoader;
import java.lang.reflect.InvocationTargetException;
import com.airbnb.android.react.lottie.LottiePackage;
import com.dieam.reactnativepushnotification.ReactNativePushNotificationPackage;
import kotlin.collections.List
import kotlin.collections.MutableList
import com.otahotupdate.OtaHotUpdate 

class MainApplication : Application(), ReactApplication {

  

      private val mReactNativeHost: ReactNativeHost = object : DefaultReactNativeHost(this) {

        
        
        override fun getPackages(): MutableList<ReactPackage> {
            val packages: MutableList<ReactPackage> = PackageList(this).packages
            packages.add(LottiePackage())
            packages.add(AESCryptoPackage())
            packages.add(RCTSmartconfigPackage())
            packages.add(TcpSocketPackage())
            packages.add(NetworkStatusPackage())
            return packages
        }
 
        override fun getJSMainModuleName(): String {
            return "index"
        }

        override fun getUseDeveloperSupport(): Boolean = BuildConfig.DEBUG

        override val isNewArchEnabled: Boolean = BuildConfig.IS_NEW_ARCHITECTURE_ENABLED
        override val isHermesEnabled: Boolean = BuildConfig.IS_HERMES_ENABLED
        
        override fun getJSBundleFile(): String? {
          return OtaHotUpdate.bundleJS
        } 
      }

   override val reactNativeHost: ReactNativeHost
        get() = mReactNativeHost

    override fun onCreate() {
    super.onCreate()
    SoLoader.init(this, false)
    if (BuildConfig.IS_NEW_ARCHITECTURE_ENABLED) {
      // If you opted-in for the New Architecture, we load the native entry point for this app.
      load()
    }
    ReactNativeFlipper.initializeFlipper(this, reactNativeHost.reactInstanceManager)
  }
}


  