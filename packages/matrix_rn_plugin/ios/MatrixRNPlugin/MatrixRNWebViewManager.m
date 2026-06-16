#import <React/RCTViewManager.h>

@interface RCT_EXTERN_MODULE(MatrixWebViewManager, RCTViewManager)

RCT_REMAP_VIEW_PROPERTY(tag, webViewTag, NSString)
RCT_EXPORT_VIEW_PROPERTY(serverDataJson, NSString)
RCT_EXPORT_VIEW_PROPERTY(onMatrixCreated, RCTDirectEventBlock)
RCT_EXPORT_VIEW_PROPERTY(onMatrixStarted, RCTDirectEventBlock)
RCT_EXPORT_VIEW_PROPERTY(onMatrixWebViewCreated, RCTDirectEventBlock)
RCT_EXPORT_VIEW_PROPERTY(onMatrixError, RCTDirectEventBlock)
RCT_EXPORT_VIEW_PROPERTY(onBridgeMessage, RCTDirectEventBlock)
RCT_EXPORT_VIEW_PROPERTY(onBackPressed, RCTDirectEventBlock)
RCT_EXPORT_VIEW_PROPERTY(onDismissLoadingLayout, RCTDirectEventBlock)

RCT_EXTERN_METHOD(create:(nonnull NSNumber *)reactTag)
RCT_EXTERN_METHOD(start:(nonnull NSNumber *)reactTag)
RCT_EXTERN_METHOD(makeWebView:(nonnull NSNumber *)reactTag)
RCT_EXTERN_METHOD(loadStartPage:(nonnull NSNumber *)reactTag)
RCT_EXTERN_METHOD(loadMatrixUrl:(nonnull NSNumber *)reactTag
                  url:(NSString *)url)
RCT_EXTERN_METHOD(callBack:(nonnull NSNumber *)reactTag
                  tag:(NSString *)tag
                  callbackId:(NSString *)callbackId
                  resultJson:(NSString *)resultJson)

@end
