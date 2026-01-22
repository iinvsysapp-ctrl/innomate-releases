//
//  NativePermissions.swift
//  Geezer
//
//  Created by invcuser28 on 11/25/22.
//

import Foundation
import Network
import React
@objc(NativePermissions)

public class NativePermissions: NSObject {
    private var browser: NWBrowser?
    private var netService: NetService?
    private var completion: ((Bool) -> Void)?
  let service: NetService

//  var completion: ((Bool) -> Void)?
  var timer: Timer?
  var publishing = false
  override init() {
      service = .init(domain: "local.", type:"_lnp._tcp.", name: "LocalNetworkPrivacy", port: 1100)
      super.init()
  }
  @objc static func requiresMainQueueSetup() -> Bool {
        return true
    }
  
  @objc func requestLocalNetworkAuthorization(_ resolve:@escaping RCTPromiseResolveBlock, reject:@escaping RCTPromiseRejectBlock)
  {
    
    
    let isGranted = UserDefaults.standard.bool(forKey: "LocalNetworkPermissionStatus")
    print(isGranted)
    resolve(isGranted ? "yes" : "no")

//    self.requestAuthorization { granted in
//        print(granted ? "granted" : "denied")
//      resolve(granted ? "granted" : "denied")
//    }
    //    self.checkAccessState { granted in
    //        print(granted ? "granted" : "denied")
    //      resolve(granted ? "granted" : "denied")
    //    }
    
  }
  
  @objc  public func requestAuthorization(completion: @escaping (Bool) -> Void) {
        self.completion = completion
        
        // Create parameters, and allow browsing over peer-to-peer link.
        let parameters = NWParameters()
        parameters.includePeerToPeer = true
        
        // Browse for a custom service type.
        let browser = NWBrowser(for: .bonjour(type: "_bonjour._tcp", domain: nil), using: parameters)
        self.browser = browser
        browser.stateUpdateHandler = { newState in
          print("Local network permission : \(newState)")
            switch newState {
            case .failed(let error):
                print(error.localizedDescription)
            case .ready:
//              print("Local network permission has been granted")
//              self.reset()
//              self.completion?(true)
              break
                case .cancelled:
                break
            case let .waiting(error):
                print("Local network permission has been denied: \(error)")
                self.reset()
                self.completion?(false)
            default:
                break
            }
        }
        
        self.netService = NetService(domain: "local.", type:"_lnp._tcp.", name: "LocalNetworkPrivacy", port: 1100)
        self.netService?.delegate = self
        
        self.browser?.start(queue: .main)
        self.netService?.publish()
    }
    
    private func reset() {
      timer?.invalidate()
        self.browser?.cancel()
        self.browser = nil
        self.netService?.stop()
        self.netService = nil
      
    }

  @objc
  func checkAccessState(completion: @escaping (Bool) -> Void) {
      self.completion = completion
    
      
      timer = .scheduledTimer(withTimeInterval: 2, repeats: true, block: { timer in
          guard UIApplication.shared.applicationState == .active else {
              return
          }
          
          if self.publishing {
              self.timer?.invalidate()
              self.completion?(false)
          }
          else {
              self.publishing = true
              self.service.delegate = self
              self.service.publish()
              
          }
      })
  }
  
  deinit {
      service.stop()
  }
}

@available(iOS 14.0, *)
extension NativePermissions : NetServiceDelegate {
    public func netServiceDidPublish(_ sender: NetService) {
        self.reset()
        print("Local network permission has been granted")
        completion?(true)
    }
}

class LocalNetworkPrivacy : NSObject {
    let service: NetService

    var completion: ((Bool) -> Void)?
    var timer: Timer?
    var publishing = false
    
    override init() {
        service = .init(domain: "local.", type:"_lnp._tcp.", name: "LocalNetworkPrivacy", port: 1100)
        super.init()
    }
    @objc
    func checkAccessState(completion: @escaping (Bool) -> Void) {
        self.completion = completion
      
        
        timer = .scheduledTimer(withTimeInterval: 2, repeats: true, block: { timer in
            guard UIApplication.shared.applicationState == .active else {
                return
            }
            
            if self.publishing {
                self.timer?.invalidate()
                self.completion?(false)
            }
            else {
                self.publishing = true
                self.service.delegate = self
                self.service.publish()
                
            }
        })
    }
    
    deinit {
        service.stop()
    }
}

extension LocalNetworkPrivacy : NetServiceDelegate {
    
    func netServiceDidPublish(_ sender: NetService) {
        timer?.invalidate()
        completion?(true)
    }
}
