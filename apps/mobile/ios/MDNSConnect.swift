//
//  MDNSConnect.swift
//  Geezer
//
//  Created by invcuser28 on 6/21/22.
//

import Foundation
import Combine
import Network
import SwiftUI
class getLocalNetworkAccessState : NSObject {
    var service: NetService
    var denied: DispatchWorkItem?
    var completion: ((Bool) -> Void)
    
    @discardableResult
    init(completion: @escaping (Bool) -> Void) {
        self.completion = completion
        
        service = NetService(domain: "local.", type:"_lnp._tcp.", name: "LocalNetworkPrivacy", port: 1100)
        
        super.init()
        
        denied = DispatchWorkItem {
            self.completion(false)
            self.service.stop()
            self.denied = nil
        }
        DispatchQueue.main.asyncAfter(deadline: .now() + 1, execute: denied!)
        
        service.delegate = self
        self.service.publish()
    }
}
extension getLocalNetworkAccessState : NetServiceDelegate {
    
    func netServiceDidPublish(_ sender: NetService) {
        denied?.cancel()
        denied = nil

        completion(true)
    }
    
    func netService(_ sender: NetService, didNotPublish errorDict: [String : NSNumber]) {
        print("Error: \(errorDict)")
    }
}



@objc(MDNSConnect)
class MDNSConnect: RCTEventEmitter{
  
   var bonBrowser = mCastBrowser()
  
  @State private var serviceType   = "_http._tcp"
  @State private var netDomain = "local."
  @State private var isSelected = false
  @State private var deviceName: String = ""
  
  
  var tcpNetServer = TCPnetServer()
  @State var stopStr = false
  @State var startSvr = false

  var tcpNetClient = TCPnetClient()
  @State var searchSvr = false
  @State var connectSvr = false
  
  private var count = 0;
//  let authService = AuthenticationService()
  @objc func scanDevices()
  {
    print("scanDevices called-------")
    self.bonBrowser.scan(typeOf: serviceType, domain: netDomain)
  }
  @objc
  func RequestLocalPermssion(_ callback:RCTResponseSenderBlock){
//    let token = authService.login("user", "S7eo#0-2K&b")
    
//    print("token: \(token)")
    count += 1;
    print("Test Data for Native  module%@",count)
    callback([count])
    sendEvent(withName: "onIncrement", body: ["count increase",count])
    
//    getLocalNetworkAccessState {  granted in
//        print(granted ? "grantedqqq" : "deniedqqqq")
//    }

  }
  
  @objc
  override static func requiresMainQueueSetup() ->Bool{
    return true;
  }
  
  @objc
  override func constantsToExport() -> [AnyHashable: Any]!{
    return ["initialCount": 0];
  }
  
  override func supportedEvents() -> [String]! {
    return ["onIncrement","onDecrement"];
  }
  
  @objc
  func decrement(_ resolve:RCTPromiseResolveBlock,
                 reject:RCTPromiseRejectBlock)
  {
    if(count == 0)
    {
      let error = NSError(domain: "", code: 200, userInfo: nil);
      reject("ERROR_COUNT","count cannot be negative",error);
    }
    else{
      count -= 1;
      resolve("count is \(count)");
      sendEvent(withName: "onDecrement", body: ["count decrease",count])
    }
  }
}
