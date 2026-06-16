#import <React/RCTBridgeModule.h>
#import <React/RCTEventEmitter.h>

@interface RCT_EXTERN_MODULE(MatrixPlugin, RCTEventEmitter)

RCT_EXTERN_METHOD(getPlatformVersion:(RCTPromiseResolveBlock)resolve
                  reject:(RCTPromiseRejectBlock)reject)

RCT_EXTERN_METHOD(setBuildConfig:(NSString *)configJson)

RCT_EXTERN_METHOD(setCommonJsPath:(NSString *)path)

RCT_EXTERN_METHOD(setUnifiedConfig:(NSString *)webViewsJson)

RCT_EXTERN_METHOD(getUnifiedConfig:(RCTPromiseResolveBlock)resolve
                  reject:(RCTPromiseRejectBlock)reject)

RCT_EXTERN_METHOD(loadEncryptedConfig:(RCTPromiseResolveBlock)resolve
                  reject:(RCTPromiseRejectBlock)reject)

RCT_EXTERN_METHOD(addPlugin:(NSString *)tag
                  service:(NSString *)service
                  className:(NSString *)className)

RCT_EXTERN_METHOD(addPluginToAll:(NSString *)service
                  className:(NSString *)className)

RCT_EXTERN_METHOD(removePlugin:(NSString *)tag
                  service:(NSString *)service)

RCT_EXTERN_METHOD(getRegisteredPlugins:(NSString *)tag
                  resolve:(RCTPromiseResolveBlock)resolve
                  reject:(RCTPromiseRejectBlock)reject)

RCT_EXTERN_METHOD(addListener:(NSString *)eventName)

RCT_EXTERN_METHOD(removeListeners:(double)count)

@end
