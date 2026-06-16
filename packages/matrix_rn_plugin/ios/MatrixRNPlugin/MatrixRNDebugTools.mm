#import <React/RCTBridgeModule.h>
#import <React/RCTEventEmitter.h>

@interface RCT_EXTERN_MODULE(MatrixDebugTools, RCTEventEmitter)

RCT_EXTERN_METHOD(initialize:(NSString *)configJson)

RCT_EXTERN_METHOD(show)

RCT_EXTERN_METHOD(hide)

RCT_EXTERN_METHOD(addListener:(NSString *)eventName)

RCT_EXTERN_METHOD(removeListeners:(double)count)

@end
