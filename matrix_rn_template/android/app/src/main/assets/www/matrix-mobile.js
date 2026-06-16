/**
 * @namespace       $h
 * @author          Inswave
 * @description     Matrix Mobile Plugin Javascript wrapping 객체로 app,misc,camera 등 플러그인객체에 property와 API를 제공한다.
 */
if (typeof $h !== "object") {
    $h = {};
}

$h.aos = {
    "app": "app",
    "audioRecorder": "audioRecorder",
    "barcode": "barcode",
    "biometric": "biometric",
    "barcodeMLKit": "barcodeMLKit",
    "camera": "camera",
    "contents": "contents",
    "device": "device",
    "fcm": "fcm",
    "geolocation": "geolocation",
    "gemini": "gemini",
    "idcapture": "idCapture",
    "misc": "misc",
    "network": "network",
    "paint": "paint",
    "screen": "screen",
    "storage": "storage",
    "log": "log",
    "speech": "speech",
    "screenRecorder": "screenRecorder",
    "screenProtector": "screenProtector",
    "view": "view",
    "webSquare": "websquare",
    "inAppUpdate": "inAppUpdate",
    "edgeAgent": "edgeAgent",
    "textScanner": "textScanner",
    "livebarcode": "livebarcode",
    "debugtools": "debugTools"
};

$h.ios = {
    "app": "app",
    "audioRecorder": "audioRecorder",
    "barcode": "barcode",
    "biometric": "biometric",
    "camera": "camera",
    "contents": "contents",
    "device": "device",
    "fcm": "fcm",
    "geolocation": "geolocation",
    "gemini": "gemini",
    "idcapture": "idCapture",
    "misc": "misc",
    "network": "network",
    "paint": "paint",
    "screen": "screen",
    "storage": "storage",
    "log": "log",
    "speech": "speech",
    "screenRecorder": "screenRecorder",
    "screenProtector": "screenProtector",
    "view": "view",
    "webSquare": "websquare",
    "edgeAgent": "edgeAgent",
    "textScanner": "textScanner",
    "livebarcode": "livebarcode",
    "debugtools": "debugTools",
};

/**
 * @function        $h.exec
 * @description     plugin을 실행을 실행시킨다.
 * @param           {String} className - 실행할 플러그인 클래스명
 * @param           {String} method - 실행할 플러그인 메서드 이름
 * @param           {Array} params - 파라미터
 * @param           {Function} listener(optional) - 콜백함수 (네이티브에서 keepCallback 사용시 listener를 전달한다.)
 * @return          {Object} callback - 콜백함수
 * @return          {String} callback.statusCode - 코드
 * @return          {String} callback.msg - 메시지
 * @return          {String} callback.data - 데이터
 * @example
 * (async ()=>{
 *      const result = await $h.exec("CustomPlugin","echo","echo test");
 *      console.log(result);
 * });
 */
$h.exec = async function (service, method, params, listener) {
    if (typeof matrixMobile === "object") {
        return await matrixMobile.exec(service, method, params, listener);
    } else {
        return { statusCode: "-1", msg: "not found matrixMobile", data: null };
    }
}
/**
 * @function       $h.dismissScreen
 * @description    native progrees view를 제거한다.
 * @example
 * $h.dismissScreen();
 */
$h.dismissScreen = function () {
    if (typeof window.webkit == "undefined") {
        matrixBridge.dismissLoadingLayout();
    } else {
        webkit.messageHandlers.matrixMobile.postMessage(["MatrixMobile", "dismissScreen"]);
    }
};
/**
 * @function      $h.foregroundListener
 * @description   app이 background에서 foreground로 올라올때 이벤트리스너를 등록한다.
 * @param         {Function} listener - 이벤트발생시 실행할 함수
 * @example
 * var listener = function(e){ console.log(e); };
 * $h.foregroundListener(listener);
 */
$h.foregroundListener = function (listener) {
    try {
        //document.addEventListener('resume', listener, false);
        matrixMobile.on('resume', listener);
    } catch (e) {
        console.log(e);
    }
};
/**
 * @function      $h.backgroundListener
 * @description   app이 foreground에서 background로 올라올때 이벤트리스너를 등록한다.
 * @param         {Function} listener - 이벤트발생시 실행할 함수
 * @example
 * var listener = function(e){ console.log(e); };
 * $h.backgroundListener(listener);
 */
$h.backgroundListener = function (listener) {
    try {
        //document.addEventListener('pause', listener, false);
        matrixMobile.on('pause', listener);
    } catch (e) {
        console.log(e);
    }
};
/**
 * @function      $h.backKeyPressedListener
 * @description   뒤로가기 키를 눌렀을때 Web에 전달되는 이벤트리스너를 등록한다.(Android Only)
 * @param         {Function} listener - 이벤트발생시 실행할 함수
 * @example
 * var listener = function(e){ console.log(e); };
 * $h.backKeyPressedListener(listener);
 */
$h.backKeyPressedListener = function (listener) {
    try {
        //document.addEventListener('onBackKeyPressed', listener, false);
        matrixMobile.on('backbutton', listener);
        $h.backKeyPressedListenerRegistered = true;
    } catch (e) {
        console.log(e);
    }
};
/**
 * @function      $h.removeForegroundListener
 * @description   app이 background에서 foreground로 올라올때 이벤트리스너를 삭제한다. addEventListener에 인자로 받은 callback함수를 인자로 받는다.
 * @example
 * $h.removeForegroundListener(listener);
 */
$h.removeForegroundListener = function (listener) {
    try {
        if (typeof listener === "function") {
            //document.removeEventListener("resume", listener, false);
            matrixMobile.off('resume', listener);
        } else {
            console.log("listener type is function");
        }
    } catch (e) {
        console.error(e);
    }
}

/**
 * @function      $h.removeBaackgroundListener
 * @description   app이 foreground에서 background로 올라올때 이벤트리스너를 삭제한다. addEventListener에 인자로 받은 callback함수를 인자로 받는다.
 * @example
 * $h.removeBackgroundListener(listener);
 */
$h.removeBackgroundListener = function (listener) {
    try {
        if (typeof listener === "function") {
            matrixMobile.off('pause', listener);
        } else {
            console.log("listener type is function");
        }
    } catch (e) {
        console.error(e);
    }
};

/**
 * @property {Boolean} $h.backKeyPressedListenerRegistered - 뒤로가기 키 리스너가 등록됐는지 여부 Flag (Android only)
 */
$h.backKeyPressedListenerRegistered = false;

// event      $h.onBackKeyPressed
// description   뒤로가기 키를 눌렀을때 이벤트를 발생한다. (App에서 호출)
$h.onBackKeyPressed = async function (data) {
    try {
        if ($h.backKeyPressedListenerRegistered) {
            matrixMobile.fireDocumentEvent('backbutton', data);
        } else {
            var options;

            if (typeof (data) == 'undefined') {
                options = { "popup": true };
            } else {
                options = { "popup": data.popup };
            }
            await $h.app.finish(options);
        }
    } catch (e) {
        console.error(e);
    }
}

/**
 * @function      $h.removeBackKeyPressedListener
 * @description   뒤로가기 키를 눌렀을때 Web에 전달되는 이벤트리스너를 제거한다.(Android Only)
 * @param         {Function} listener - 제거할 이벤트 리스너
 * @example
 * var listener = function(e){ console.log(e); };
 * $h.removeBackKeyPressedListener(listener);
 */
$h.removeBackKeyPressedListener = function (listener) {
    try {
        if (typeof listener == "function") {
            matrixMobile.off('backbutton', listener);
        } else {
            console.error("listener type is function");
        }
        $h.backKeyPressedListenerRegistered = false;
    } catch (e) {
        console.error(e);
    }
}

/**
 * @function      $h.webviewTouchListener
 * @description   Webview에서 Touch Event (ACTION_UP)이 발생했을때 Web에 전달되는 Listener를 등록한다.
 * @param         {Function} listener - 이벤트발생시 실행할 함수
 * @example
 * var listener = function(e){ console.log(e); };
 * $h.webviewTouchListener(listener);
 */
$h.webviewTouchListener = function (listener) {
    try {
        if (typeof listener == "function") {
            document.addEventListener('onWebviewTouched', listener, false);
        } else {
            console.error("listener type is function");
        }
        $h.webviewTouchListenerRegistered = true;
    } catch (e) {
        console.error(e);
    }
}

/**
 * @property {Boolean} $h.webviewTouchListenerRegistered - Webview Touch 리스너가 등록됐는지 여부 Flag
 */
$h.webviewTouchListenerRegistered = false;

// event         $h.onWebviewTouched
// description   Webview에 Touch Event가 발생했을때 이벤트를 발생한다. (App에서 호출)
$h.onWebviewTouched = function (data) {
    if ($h.webviewTouchListenerRegistered) {
        var event = new Event('onWebviewTouched');
        event.data = data;
        document.dispatchEvent(event);
    }
};

/**
 * @function      $h.removeWebviewTouchListener
 * @description   Webview에서 Touch Event이 발생했을때 Web에 전달되는 이벤트리스너를 제거한다.
 * @param         {Function} listener - 제거할 이벤트 리스너
 * @example
 * var listener = function(e){ console.log(e); };
 * $h.removeWebviewTouchListener(listener);
 */
$h.removeWebviewTouchListener = function (listener) {
    try {
        if (typeof listener == "function") {
            document.removeEventListener('onWebviewTouched', listener, false);
        } else {
            console.error("listener type is function");
        }
        $h.webviewTouchListenerRegistered = false;
    } catch (e) {
        console.error(e);
    }
}

/**
 * @namespace      $h.app
 * @memberof       $h
 * @author         Inswave
 * @description    App에 일반적인 기능을 모아놓은 플러그인으로 이벤트 및 API를 제공한다. 제공되는 API로는 preference 추가/삭제, applog관리, 앱 이벤트 감지, TTS, screenshot 같은 기능들이 있다.
 */
if (typeof $h.app !== "object") {
    $h.app = {};
}

/**
 * @function      $h.app.finish
 * @description   사용자에게 팝업메시지를 띄워 종료메시지를 알리고 종료한다.
 * @param         {Object} options - object
 * @param         {Bool} options.popup - 종료 Popup 생성 여부 (Default : false)
 * @param         {Bool} options.message - 종료 popup에 보여줄 Message (Default : "앱을 종료합니다.")
 * @param         {Bool} options.cancelButton - 종료 popup에 취소 버튼 보여줄지 여부 (Default : true)
 * @return        {Object} result - scan 결과
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {String} result.data - 데이터
 * @example
 * (async ()=>{
 *      const params = {"message": "앱을 종료하시겠습니까?", "popup":true, "cancelButton":true};
 *      const result = await $h.app.finish(params);
 *      console.log(JSON.stringify(result));
 * })();
 */
$h.app.finish = async function appFinish(options) {
    try {
        const methodName = appFinish.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await matrixMobile.exec($h.aos.app, methodName, options);
        } else {
            return await matrixMobile.exec($h.ios.app, methodName, options);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
};
/**
 * @function      $h.app.version
 * @description   matrixMobile app에 version 정보를 반환한다.
 * @param         {Object} options - object
 * @return        {Object} result - scan 결과
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Object} result.data - 데이터
 * @return        {String} result.data.version - 버전
 * @return        {String} result.data.versionCode - 버전코드
 * @example
 * (async ()=>{
 *      const result = await $h.app.version();
 *      console.log(JSON.stringify(result));
 * })();
 */
$h.app.version = async function appVersion() {
    try {
        const methodName = appVersion.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await matrixMobile.exec($h.aos.app, methodName);
        } else {
            return await matrixMobile.exec($h.ios.app, methodName);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
};
/**
 * @function      $h.app.checkAppInstalled
 * @description   Android: 전달한 package의 앱이 설치되어 있는지 확인한다.<br/>
 *                iOS: url scheme를 이용하여 앱이 설치되어 있는지 확인한다. urlscheme를 지원하는 앱만 확인이 가능하다.
 * @param         {Object} options - object
 * @param         {String} options.pakageName - 앱 패키지명 (Android)
 * @param         {String} options.appName - 앱 이름 (Android)
 * @param         {String} options.storeURL - 앱 스토어 주소 (Android)
 * @param         {String} options.appScheme - urlScheme명 (iOS)
 * @param         {Bool} options.gotoStore - 스토어이동여부
 * @return        {Object} result - scan 결과
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Object} result.data - 데이터
 * @example
 * const callback = function(result){ console.log(result); };
 * //Android
 * (async ()=>{
 *      let opt = {};
 *      opt.packageName = 'com.android.chrome';
 *      opt.gotoStore = true;
 *      opt.storeURL = 'market://details?id=com.android.chrome';
 *      opt.appName = 'Chrome';
 *      const result = await $h.app.checkAppInstalled(opt);
 *      console.log(JSON.stringify(result));
 * })();
 *
 * //iOS
 * (async ()=>{
 *     let opt = {};
 *     opt.appScheme = "twitter://";
 *     opt.storeScheme = "itms-apps://itunes.apple.com/app/id333903271";
 *     opt.gotoStore = true;
 *     const result = await $h.app.checkAppInstalled(opt);
 *     console.log(JSON.stringify(result));
 * })();
 */
$h.app.checkAppInstalled = async function checkAppInstalled(options) {
    try {
        const methodName = checkAppInstalled.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await matrixMobile.exec($h.aos.app, methodName, options);
        } else {
            return await matrixMobile.exec($h.ios.app, methodName, options);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
};

/**
 * @namespace      $h.audioRecorder
 * @memberof       $h
 * @author         Inswave
 * @description    음성녹음에 관련된 녹음,저장,일시중지,재개,취소 등에 API를 제공한다.
 */
if (typeof $h.audioRecorder !== "object") {
    $h.audioRecorder = {};
};

/**
 * @function      $h.audiorecorder.recordAudio
 * @description   option의 설정에 따라 녹음을 시작한다.
 * @param         {Object} options - object
 * @param         {String} options.quality - quality 녹음 품질 Default: 32768
 * @param         {String} options.fileName - 파일 이름 Default: audio
 * @param         {String} options.isInternal - 녹음 파일을 내부/외부 저장소중 저장할 곳을 설정 (true or false) Default: true / 내부 저장소
 * @param         {String} options.codec - 코덱 설정 0: AAC, 1: AAC_LED, 2: HE_AAC Default: 0
 * @param         {String} options.outputFormat - 녹음 파일 형식 0: MPEG_4, 1: AAC_ADTS, 2: MPEG_2_TS Default: 0
 * @return        {Object} result - scan 결과
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Object} result.data - 데이터
 * @example
 * (async()=>{
 *   const options = {'quality':'32768', 'fileName':'audio', 'isInternal':'false', 'codec':'0', 'outputFormat':'0'};
 *   const result = await $h.audioRecorder.recordAudio(options);
 *   console.log(JSON.stringify(result));
 * })();
 */
$h.audioRecorder.recordAudio = async function recordAudio(options) {
    try {
        const methodName = recordAudio.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await matrixMobile.exec($h.aos.audioRecorder, methodName, options);
        } else {
            return await matrixMobile.exec($h.ios.audioRecorder, methodName, options);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
};

/**
 * @function      $h.audioRecorder.recordFinish
 * @description   녹음을 종료한다.
 * @return        {Object} result - scan 결과
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Object} result.data - 데이터
 * @return        {Object} result.data.audio - base64 스트링
 * @return        {Object} result.data.recordTime - 파일시간
 * @return        {Object} result.data.filePath - 파일경로
 * @example
 * (async()=>{
 *   const result = await $h.audioRecorder.recordFinish();
 *   console.log(JSON.stringify(result));
 * })();
 */
$h.audioRecorder.recordFinish = async function recordFinish() {
    try {
        const methodName = recordFinish.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await matrixMobile.exec($h.aos.audioRecorder, methodName);
        } else {
            return await matrixMobile.exec($h.ios.audioRecorder, methodName);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
};

/**
 * @function      $h.audioRecorder.recordCancel
 * @description   녹음을 취소한다.
 * @return        {Object} result - scan 결과
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Object} result.data - 데이터
 * @example
 * (async()=>{
 *   const result = await $h.audioRecorder.recordCancel();
 *   console.log(JSON.stringify(result));
 * })();
 */
$h.audioRecorder.recordCancel = async function recordCancel() {
    try {
        const methodName = recordCancel.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await matrixMobile.exec($h.aos.audioRecorder, methodName);
        } else {
            return await matrixMobile.exec($h.ios.audioRecorder, methodName);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
};

/**
 * @function      $h.audioRecorder.recordPause
 * @description   녹음을 일시정한다.
 * @return        {Object} result - scan 결과
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Object} result.data - 데이터
 * @example
 * (async()=>{
 *   const result = await $h.audioRecorder.recordPause();
 *   console.log(JSON.stringify(result));
 * })();
 */
$h.audioRecorder.recordPause = async function recordPause() {
    try {
        const methodName = recordPause.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await matrixMobile.exec($h.aos.audioRecorder, methodName);
        } else {
            return await matrixMobile.exec($h.ios.audioRecorder, methodName);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
};

/**
 * @function      $h.audioRecorder.recordResume
 * @description   일시정지 된 녹음을 다시 시작한다.
 * @return        {Object} result - scan 결과
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Object} result.data - 데이터
 * @example
 * (async()=>{
 *   const result = await $h.audioRecorder.recordResume();
 *   console.log(JSON.stringify(result));
 * })();
 */
$h.audioRecorder.recordResume = async function recordResume() {
    try {
        const methodName = recordResume.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await matrixMobile.exec($h.aos.audioRecorder, methodName);
        } else {
            return await matrixMobile.exec($h.ios.audioRecorder, methodName);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
};

/**
 * @function      $h.audioRecorder.recordStatus
 * @description   녹음상태를 조회한다.
 * @return        {Object} result - scan 결과
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {String} result.data - 데이터 (0 - 녹음중 , 1 - 녹음정지, 2 - 일시중지)
 * @example
 * (async()=>{
 *   const result = await $h.audioRecorder.recordStatus();
 *   console.log(JSON.stringify(result));
 * })();
 */
$h.audioRecorder.recordStatus = async function recordStatus() {
    try {
        const methodName = recordStatus.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await matrixMobile.exec($h.aos.audioRecorder, methodName);
        } else {
            return await matrixMobile.exec($h.ios.audioRecorder, methodName);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
};

/**
 * @function      $h.audioRecorder.deleteAudioFile
 * @description   녹음된 파일을 삭제한다.
 * @param         {Object} options - object
 * @return        {Object} result - scan 결과
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Object} result.data - 데이터
 * @param         {String[]} options.deleteFilePath - 파일경로배열
 * @example
 * (async()=>{
 *   const result = await $h.audioRecorder.deleteAudioFile({'deleteFilePath':['$filePath','$filePath','$filePath']});
 *   console.log(JSON.stringify(result));
 * })();
 */
$h.audioRecorder.deleteAudioFile = async function deleteAudioFile(options) {
    try {
        const methodName = deleteAudioFile.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await matrixMobile.exec($h.aos.audioRecorder, methodName, options);
        } else {
            return await matrixMobile.exec($h.ios.audioRecorder, methodName, options);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
};

/**
 * @function      $h.audioRecorder.deleteAllFile
 * @description   녹음된 파일 및 폴더를 전부 삭제한다.
 * @return        {Object} result - scan 결과
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Object} result.data - 데이터
 * @example
 * (async()=>{
 *   const result = await $h.audioRecorder.deleteAllFile();
 *   console.log(JSON.stringify(result));
 * })();
 */
$h.audioRecorder.deleteAllFile = async function deleteAllFile() {
    try {
        const methodName = deleteAllFile.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await matrixMobile.exec($h.aos.audioRecorder, methodName);
        } else {
            return await matrixMobile.exec($h.ios.audioRecorder, methodName);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
};

/**
 * @function      $h.audioRecorder.getFileList
 * @description   녹음된 파일목록을 반환한다.
 * @param         {Object} options - object
 * @return        {Object} result - scan 결과
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Object} result.data - 데이터
 * @example
 * (async()=>{
 *   const result = await $h.audioRecorder.getFileList();
 *   console.log(JSON.stringify(result));
 * })();
 */
$h.audioRecorder.getFileList = async function getFileList() {
    try {
        const methodName = getFileList.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await matrixMobile.exec($h.aos.audioRecorder, methodName);
        } else {
            return await matrixMobile.exec($h.ios.audioRecorder, methodName);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
};

/**
 * @function      $h.audioRecorder.getAudioFile
 * @description   녹음된 파일이름으로 base64 데이터를 반환
 * @param         {Object} options - object
 * @param         {String} options.fileName - 파일이름
 * @return        {Object} result - scan 결과
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Object} result.data - 데이터
 * @example
 * const options = {
 *   fileName: "test.m4a"
 * };
 * (async()=>{
 *   const result = await $h.audioRecorder.getAudioFile(options);
 *   console.log(JSON.stringify(result));
 * })();
 */
$h.audioRecorder.getAudioFile = async function getAudioFile(options) {
    try {
        const methodName = getAudioFile.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await matrixMobile.exec($h.aos.audioRecorder, methodName, options);
        } else {
            return await matrixMobile.exec($h.ios.audioRecorder, methodName, options);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
};

/**
 * @namespace      $h.barcode
 * @memberof       $h
 * @author         Inswave
 * @description    다양한 종류에 barcode들을 스캔하여 데이터를 반환하는 API를 제공한다. 지원되는 바코드 종류 AZTEC, CATBODY, CODE_128, CODE_39, CODE_39MOD43, CODE_93, UPC_E, QR_CODE, PDF_417, DATA_MATRIX, DOG_BODY, EAN_13, EAN_8, FACE, HUMAN_BODY, INTERLEAVED2OF5, ITF14 이다.
 */
if (typeof $h.barcode !== "object") {
    $h.barcode = {}
}

/**
 * @function       $h.barcode.scan
 * @param         {Object} option - option
 * @param         {Bool}   option.disableSuccessBeep - Barcode Scanner 성공 시 성공음 출력 여부 Flag
 * @param         {Bool}   option.preferFrontCamera - Barcode Scanner 실행 시 전면 카메라로 실행할건지에 대한 Flag
 * @param         {Bool}   option.showTorchButton - Barcode Scanner 화면에 Flash 버튼 표시할 건지에 대한 Flag
 * @param         {Bool}   option.showFlipCameraButton - Barcode Scanner 화면에 전면, 후면 카메라 전환 버튼 표시할 건지에 대한 Flag
 * @param         {Bool}   option.torchOn - Barcode Scanner 실행 시 Flash를 사용할건지에 대한 Flag
 * @param         {String} option.formats - 어떤 barcode를 scan 할건지에 대한 설정값. 값이 없으면 자동으로 인식하여 scan 한다.( , 를 이용하여 다중 지정 가능)
 * @param         {Bool}   option.saveHistory - Barcode Scanner History를 저장할건지에 대한 Flag (Android Only)
 * @param         {Bool}   option.resultDisplayDuration - Barcode Scanner 완료 후 그 화면에서 결과를 몇초동안 표시할건지에 대한 설정값 (ms) (Android Only)
 * @param         {String} option.prompt - Barcode Scanner 화면에 표시할 문구 (Android Only)
 * @param         {String} option.orientation - Barcode Scanner화면의 가로, 세로 설정값 (가로 : landscape, 세로 : portrait) (Android Only)
 * @return        {Object} result - scan 결과
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Object} result.data - 데이터
 * @description    barcode scanner를 실행한다.
 * @example
 * (async()=>{
 *   const options = {};
 *   options.disableSuccessBeep = false;
 *   options.preferFrontCamera = false;
 *   options.showTorchButton = false;
 *   options.showFlipCameraButton = false;
 *   options.torchOn = false;
 *   options.formats = ""; // all formats
 *   const result = await $h.barcode.scan(options);
 *   console.log(JSON.stringify(result));
 * })();
 */
$h.barcode.scan = async function scan(options) {
    try {
        const methodName = scan.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await matrixMobile.exec($h.aos.barcode, methodName, options);
        } else {
            return await matrixMobile.exec($h.ios.barcode, methodName, options);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
};

/**
 * @namespace      $h.barcodeMLKit
 * @memberof       $h
 * @author         Inswave
 * @description    MLKit 를 이용한 barcode scanner (Android Only)
 */
if (typeof $h.barcodeMLKit !== "object") {
    $h.barcodeMLKit = {}
}

/**
 * @function      $h.barcodeMLKit.startBarcodeScanner
 * @description   barcode scanner start(mlkit)
 * @param         {Object} options.useGallery - 기본 제공하는 gallery 이미지 버튼 활성화 여부
 * @param         {Object} options.useFlash - 기본 제공하는 flash 이미지 버튼 활성화 여부
 * @param         {Object} options.useClose - 기본 제공하는 close 이미지 버튼 활성화 여부
 * @return        {Object} result - 실행결과
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Object} result.data - 데이터
 * @example
 * (async()=>{
 *   const options = {"useGallery":"true", "useFlash":"true", "useClose":"true"};
 *   const result = await $h.barcodeMLKit.startBarcodeScanner(options);
 *   console.log(JSON.stringify(result));
 * })();
 */
$h.barcodeMLKit.startBarcodeScanner = async function startBarcodeScanner(options) {
    try {
        const methodName = startBarcodeScanner.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await matrixMobile.exec($h.aos.barcodeMLKit, methodName, options);
        } else {
            return {
                "statusCode": 3000,
                "code": "UNSUPPORTED_OS",
                "msg": "This function is not supported on iOS.",
                "data": null
            };
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}

/**
 * @function      $h.barcodeMLKit.closeBarcodeScanner
 * @description   barcode scanner close/stop(mlkit) (Android Only)
 * @return        {Object} result - 실행결과
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Object} result.data - 데이터
 * @example
 * ( async()=>{
 *     const result = await $h.barcodeMLKit.closeBarcodeScanner();
 *     console.log(result);
 * }());
 */
$h.barcodeMLKit.closeBarcodeScanner = async function closeBarcodeScanner() {
    try {
        const methodName = closeBarcodeScanner.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await matrixMobile.exec($h.aos.barcodeMLKit, methodName);
        } else {
            return {
                "statusCode": 3000,
                "code": "UNSUPPORTED_OS",
                "msg": "This function is not supported on iOS.",
                "data": null
            };
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}

/**
 * @function      $h.barcodeMLKit.galleryBarcodeScanner
 * @description   gallery image use barcode scanner (Android Only)
 * @return        {Object} result - 실행결과
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Object} result.data - 데이터
 * @example
 * ( async()=>{
 *     const result = await $h.barcodeMLKit.galleryBarcodeScanner();
 *     console.log(result);
 * }());
 */
$h.barcodeMLKit.galleryBarcodeScanner = async function () {
    try {
        const methodName = galleryBarcodeScanner.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await matrixMobile.exec($h.aos.barcodeMLKit, methodName);
        } else {
            return {
                "statusCode": 3000,
                "code": "UNSUPPORTED_OS",
                "msg": "This function is not supported on iOS.",
                "data": null
            };
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}

/**
 * @function      $h.barcodeMLKit.flashlightBarcodeScanner
 * @description   startBarcodeScanner 실행 이후에만 동작 (Android Only)
 * @param         {Object} options - object
 * @param         {Object} options.flashFlag - flash on/off(true/flase)
 * @return        {Object} result - 실행결과
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Object} result.data - 데이터
 * @example
 * ( async()=>{
 *     const options = {'flashFlag':'true'};
 *     const result = await $h.barcodeMLKit.flashlightBarcodeScanner(options);
 *     console.log(result);
 * }());
 */
$h.barcodeMLKit.flashlightBarcodeScanner = async function flashlightBarcodeScanner(option) {
    try {
        const methodName = flashlightBarcodeScanner.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await matrixMobile.exec($h.aos.barcodeMLKit, methodName, option);
        } else {
            return {
                "statusCode": 3000,
                "code": "UNSUPPORTED_OS",
                "msg": "This function is not supported on iOS.",
                "data": null
            };
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}

/**
 * @function      $h.barcodeMLKit.barcodeScannerStatus
 * @description   실행 여부 확인 값 (true : 사용중, false : 종료) (Android Only)
 * @example
 * ( async()=>{
 *     const result = await $h.barcodeMLKit.barcodeScannerStatus();
 *     console.log(result);
 * }());
 */
$h.barcodeMLKit.barcodeScannerStatus = async function barcodeScannerStatus() {
    try {
        const methodName = barcodeScannerStatus.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await matrixMobile.exec($h.aos.barcodeMLKit, methodName);
        } else {
            return {
                "statusCode": 3000,
                "code": "UNSUPPORTED_OS",
                "msg": "This function is not supported on iOS.",
                "data": null
            };
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}

/**
 * @namespace      $h.biometric
 * @memberof       $h
 * @author         Inswave
 * @description    바이오인증을 이용한 데이터 저장, 출력, 삭제 등에 API을 제공한다.
 */
if (typeof $h.biometric !== "object") {
    $h.biometric = {};
}

/**
 * @function      $h.biometric.deleteData
 * @description   저장된 biometric data를 삭제한다. (keystore 포함)
 * @param         {Object} options - object
 * @param         {Object} options.key - 삭제할 data의 key 값 (String)
 * @return        {Object} result - object
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Object} result.data - 데이터
 * @example
 * ( async()=>{
 *     const options = {'key':'test'};
 *     const result = await $h.biometric.deleteData(options);
 *     console.log(result);
 * })();
 */
$h.biometric.deleteData = async function deleteData(options) {
    try {
        const methodName = deleteData.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await matrixMobile.exec($h.aos.biometric, methodName, options);
        } else {
            return await matrixMobile.exec($h.ios.biometric, methodName, options);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}

/**
 * @function      $h.biometric.checkData
 * @description   주어진 key값으로 저장된 biometric data가 있는지 확인한다. (keystore 포함)
 * @param         {Object} options - object
 * @param         {Object} options.key - 확인할 data의 key (String)
 * @return        {Object} result - object
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Object} result.data - 데이터
 * @example
 * var options = {'key':'test'};
 * const result = await $h.biometric.checkData(options);
 * console.log(result);
 */
$h.biometric.checkData = async function checkData(options) {
    try {
        const methodName = checkData.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await matrixMobile.exec($h.aos.biometric, methodName, options);
        } else {
            return await matrixMobile.exec($h.ios.biometric, methodName, options);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}

/**
 * @function      $h.biometric.encryptData
 * @description   주어진 key값과 data로 Bio 정보를 이용하여 암호화하고, keystore에 저장한다.
 * @param         {Object} options - object
 * @param         {String} options.key - 암호화 data의 key
 * @param         {String} options.data - 암호화할 Data
 * @param         {String} options.title - Bio 인증 창에 표시해줄 title
 * @param         {String} options.subTitle - Bio 인증 창에 표시해줄 subTitle
 * @param         {String} options.description - Bio 인증 창에 표시해줄 description
 * @param         {String} options.negativeText - Bio 인증 창에 표시될 취소버튼 텍스트
 * @return        {Object} result - object
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Object} result.data - 데이터
 * @example
 * ( async()=>{
 *     var options = {'key' : 'test', 'data' : '1!2@3#4$5%', 'title' : 'testDialog', 'subTitle' : '바이오인증', 'description' : '생체인증을 해주세요.', 'negativeText' : '취소'};
 *     const result = await $h.biometric.encryptData(options);
 *     console.log(result);
 * })();
 */
$h.biometric.encryptData = async function encryptData(options) {
    try {
        const methodName = encryptData.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await matrixMobile.exec($h.aos.biometric, methodName, options);
        } else {
            return await matrixMobile.exec($h.ios.biometric, methodName, options);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}

/**
 * @function      $h.biometric.decryptData
 * @description   주어진 key값으로 저장된 data를 복호화 하여 전달한다.
 * @param         {Object} options - object
 * @param         {String} options.key - 복호화할 data의 key
 * @param         {String} options.title - Bio 인증 창에 표시해줄 title
 * @param         {String} options.subTitle - Bio 인증 창에 표시해줄 subTitle
 * @param         {String} options.description - Bio 인증 창에 표시해줄 description
 * @param         {String} options.negativeText - Bio 인증 창에 표시될 취소버튼 텍스트
 * @return        {Object} result - object
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Object} result.data - 데이터
 * @example
 * var options = {'key' : 'test','title' : 'testDialog', 'subTitle' : '바이오인증', 'description' : '생체인증을 해주세요.', 'negativeText' : '취소'};
 * const result = await $h.biometric.decryptData(options);
 * console.log(result);
 */
$h.biometric.decryptData = async function decryptData(options) {
    try {
        const methodName = decryptData.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await matrixMobile.exec($h.aos.biometric, methodName, options);
        } else {
            return await matrixMobile.exec($h.ios.biometric, methodName, options);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}


/**
 * @namespace       $h.camera
 * @memberof        $h
 * @author          Inswave
 * @description     사진촬영 및 갤러리(포토라이브러리) API를 제공한다.
 * @property        {Object} DestinationType - 사진촬영후 반환타입 {DATA_URL:0,ENCRYPT_DATA_URL:3,FILE_URI:1,NATIVE_URI:2}
 * @property        {Object} Direction - 카메라방향 {BACK:0,FRONT:1}
 * @property        {Object} EncodingType - 파일타입 {JPEG:0, PNG:1}
 * @property        {Object} MediaType - 촬영타입 {PICTURE:0,VIDEO:1,ALLMEDIA:2}
 * @property        {Object} PictureSourceType - 사진소스타입 {CAMERA:1,PHOTOLIBRARY:0,SAVEDPHOTOALBUM:2}
 * @property        {Object} PopoverArrowDirection - iOS popover 카메라 모드 사용시 카메라 위치 {ARROW_UP:1,ARROW_DOWN:2,ARROW_LEFT:4,ARROW_RIGHT:8,ARROW_ANY:15}
 */
if (typeof $h.camera !== "object") {
    $h.camera = {};

    $h.camera.DestinationType = {
        "DATA_URL": 0,
        "ENCRYPT_DATA_URL": 3,
        "FILE_URI": 1,
        "NATIVE_URI": 2
    };
    $h.camera.Direction = {
        "BACK": 0,
        "FRONT": 1
    };
    $h.camera.EncodingType = {
        "JPEG": 0,
        "PNG": 1
    };
    $h.camera.MediaType = {
        "PICTURE": 0,
        "VIDEO": 1,
        "ALLMEDIA": 2
    };
    $h.camera.PictureSourceType = {
        "CAMERA": 1,
        "PHOTOLIBRARY": 0,
        "SAVEDPHOTOALBUM": 2
    };
    $h.camera.PopoverArrowDirection = {
        "ARROW_UP": 1,
        "ARROW_DOWN": 2,
        "ARROW_LEFT": 4,
        "ARROW_RIGHT": 8,
        "ARROW_ANY": 15
    };
}

/**
 * @function        $h.camera.capturePhoto
 * @description     사진을 촬영하여 저장하고 사진경로나 base64string을 콜백함수에 인자로 리턴한다.
 * @param         {Object} options - camera option
 * @param         {Int} options.quality - 저장될이미지에 퀄리티값을 지정 default값은 50 이며 최대는 100이며 100을 사용하면 해상도손실이 없음.
 * @param         {Int} options.destinationType - result callback 함수에 리턴되는 타입 ($h.camera.DestinationType.DATA_URL,$h.camera.DestinationType.FILE_URI)
 * @param         {Int} options.sourceType - 사진소스 선택 ($h.camera.PictureSourceType.PHOTOLIBRARY,$h.camera.PictureSourceType.CAMERA)
 * @param         {Int} options.encodingType - 리턴되는 이미지타입 ($h.camera.EncodingType.JPG,$h.camera.EncodingType.PNG)
 * @param         {Int} options.targetWidth - 이미지에 가로크기 설정 (pixel), targetHeight와 같이사용
 * @param         {Int} options.targetHeight - 이미지에 세로크기 설정 (pixel), targetWidth와 같이사용
 * @param         {Int} options.mediaType - 촬영타입 ($h.camera.MediaType.PICTURE, $h.camera.MediaType.VIDEO, $h.camera.MediaType.ALLMEDIA)
 * @param         {Bool} options.correctOrientation - 장비방향에 맞게 이미지회전유무 (true,false)
 * @param         {Bool} options.saveToPhotoAlbum - 앨범에 저장유무 (true,false)
 * @param         {Int} options.cameraDirection - 카메라 방향 ($h.camera.Direction.BACK,$h.camera.Direction.FRONT)
 * @param         {Bool} options.popoverOptions - 카메라가 Popover형태로 동작하게 설정(iOS only) (true,false)
 * @return        {Object} result - object
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Object} result.data - 데이터
 * @example
 * (async function () {
 *     const options = {"quality":100,"sourceType":$h.camera.PictureSourceType.CAMERA,"encodingType":$h.camera.EncodingType.JPEG};
 *     const result = await $h.camera.capturePhoto(options);
 *     console.log(result);
 * })();
 */
$h.camera.capturePhoto = async function capturePhoto(options) {
    try {
        console.log(JSON.stringify(options));
        const methodName = capturePhoto.name; // Use function name for consistency

        // Helper to handle null/undefined as default
        const getValue = (val, def) => (val !== undefined && val !== null) ? val : def;

        // capturePhoto native arguments (named object — the native plugin parses by key name, not by position).
        const args = {
            quality: getValue(options.quality, 100),
            destinationType: getValue(options.destinationType, 1),
            sourceType: getValue(options.sourceType, 1),
            targetWidth: getValue(options.targetWidth, 0),
            targetHeight: getValue(options.targetHeight, 0),
            encodingType: getValue(options.encodingType, 0),
            mediaType: getValue(options.mediaType, 0),
            correctOrientation: getValue(options.correctOrientation, true),
            saveToPhotoAlbum: getValue(options.saveToPhotoAlbum, false),
            cameraDirection: getValue(options.cameraDirection, 0),
            useGeolocation: getValue(options.useGeolocation, false)
        };

        //console.log("args: " + JSON.stringify(args) + ", options: " + JSON.stringify(options));
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await matrixMobile.exec($h.aos.camera, methodName, args);
        } else {
            return await matrixMobile.exec($h.ios.camera, methodName, args);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}

/**
 * @function        $h.camera.cleanup
 * @description     tmp 폴더에 저장된 사진파일을 삭제한다.
 * @return        {Object} result - object
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Object} result.data - 데이터
 * @example
 * (async function () {
 *     const result = await $h.camera.cleanup();
 *     console.log(result);
 * })()
 */
$h.camera.cleanup = async function cleanup() {
    try {
        const methodName = cleanup.name;
        if (typeof navigator.camera === "object") {
            return await matrixMobile.exec($h.aos.camera, methodName);
        } else {
            return await matrixMobile.exec($h.ios.camera, methodName);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
};

/**
 * @namespace      $h.contents
 * @memberof       $h
 * @author         Inswave
 * @description    Content관련 API를 제공하는 플러그인으로 image picker, file picker, fileDownload 기능을 제공한다.
 */
if (typeof $h.contents !== "object") {
    $h.contents = {};
}

/**
 * @function      $h.contents.filePicker
 * @description   파일선택창을 띄운다.
 * @param         {Object} options - object
 * @param         {Bool} options.multiselect - 여러 파일 선택 가능 여부 (true 여러개 파일 선택)
 * @param         {String} options.extension - 허용된 확장자
 * @param         {String} options.start - sdcard 내 시작 경로
 * @param         {Int} options.maxcount - 선택 가능한 파일 수
 * @param         {Int} options.type - 반환타입 (0: base64 String, 1 : file URL String(default))
 * @return        {Object} result - object
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Object} result.data - 데이터
 * @example
 * (async function () {
 *     const options = {"multiselect":true,"extension":"pdf,docx,jpg,png,pptx,xlsx,zip","start":"","maxcount":2,"type":1};
 *     const result = await $h.contents.filePicker(options);
 *     console.log(result);
 * })()
 */
$h.contents.filePicker = async function (options) {
    try {
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await matrixMobile.exec($h.aos.contents, "filePick", options);
        } else {
            return await matrixMobile.exec($h.ios.contents, "filePicker", options);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}

/**
 * @function      $h.contents.imagePicker
 * @description   이미지선택창을 띄운다.
 * @param         {Object} options - object
 * @param         {Bool} options.multiselect - 여러 파일 선택 가능 여부 (true 여러개 파일 선택)
 * @param         {Int} options.maxcount - 선택 가능한 파일 수
 * @param         {Bool} options.camera - 카메라 사용 여부 (카메라 플러그인 이용)
 * @param         {Object} options.cameraoption - 카메라 플러그인 옵션 참고
 * @param         {Int} options.type - 반환타입 (0: base64 String (default), 1 : file URL String)
 * @param         {Int} options.galleryFolder - 갤러리폴더 (0: DCIM, 1: PICTURES, 2: DOWNLOADS) (Andorid Only)
 * @return        {Object} result - object
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Object} result.data - 데이터
 * @example
 * (async function () {
 *     const options = {"multiselect":true,"maxcount":2,"camera":false,"cameraoption":{},"type":0,"galleryFolder":0};
 *     const result = await $h.contents.imagePicker(options);
 *     console.log(result);
 * })()
 */
$h.contents.imagePicker = async function (options) {
    try {
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await matrixMobile.exec($h.aos.contents, "imagePick", options);
        } else {
            return await matrixMobile.exec($h.ios.contents, "imagePicker", options);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}

/**
 * @function      $h.contents.fileDownload
 * @description   url에 파일을 다운로드한다.
 * @param         {Object} options - object
 * @param         {String} options.url = Download url
 * @param         {Bool} options.progress = 다운로드 진행상황을 상단 Notification bar에 표시 (true or false)
 * @param         {Bool} options.open = 다운로드가 완료되면 해당 파일을 open할지 여부 (true or false)
 * @param         {Bool} options.notify = 다운로드가 완료되면 toast로 다운로드 완료 여부를 알려줄지 여부 (true or false)
 * @param         {String} options.location = 다운로드가 될 위치 지정 (default : Download)
 * @param         {String} options.requestType = 다운로드 request Type (get or post)
 * @param         {String} options.fileName = 다운로드 후 저장될 파일 이름 (post의 경우 필수)
 * @return        {Object} result - object
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Object} result.data - 데이터
 * @example
 * (async function () {
 *     const options = {"url":"http://localhost:8080/download/test.xlsx","progress":"true","open":"true","notify":"true", "location":"Download", "requestType" : "get", "fileName" : "test.xlsx"}
 *     const result = await $h.contents.fileDownload(options);
 *     console.log(result);
 * })()
 */
$h.contents.fileDownload = async function fileDownload(options) {
    try {
        const methodName = fileDownload.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await matrixMobile.exec($h.aos.contents, methodName, options);
        } else {
            return await matrixMobile.exec($h.ios.contents, methodName, options);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}

/**
 * @function      $h.contents.readFile
 * @description   fileUrl(예: filePicker type=1 반환값)을 입력받아 파일 내용을 읽어 base64 와 메타데이터로 반환한다.
 *                원격 서빙 환경에서 웹이 직접 로드할 수 없는 file URL/content URI 의 내용을 Blob/File 로 재구성할 때 사용한다.
 *                (iOS: file://·절대경로·localhost URL / Android: content://·앱 접근 가능 file:// 경로)
 * @param         {Object} options - object
 * @param         {String} options.fileUrl - 읽을 파일의 URL (filePicker type=1 반환값 등)
 * @return        {Object} result - object
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Object} result.data - 데이터 ({ data: 접두사 없는 base64 String, fileName: String, mimeType: String, size: Int })
 * @example
 * (async function () {
 *     const picked = await $h.contents.filePicker({"multiselect":false,"extension":"","type":1});
 *     const fileUrl = picked.data[0];
 *     const result = await $h.contents.readFile({ "fileUrl": fileUrl });
 *     // const blob = await (await fetch(`data:${result.data.mimeType};base64,${result.data.data}`)).blob();
 *     console.log(result);
 * })()
 */
$h.contents.readFile = async function readFile(options) {
    try {
        const methodName = readFile.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await matrixMobile.exec($h.aos.contents, methodName, options);
        } else {
            return await matrixMobile.exec($h.ios.contents, methodName, options);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}


/**
 * @namespace      $h.device
 * @memberof       $h
 * @author         Inswave
 * @description    디바이스에 모델, 플랫폼, OS버전 등에 데이터를 반환하는 API제공한다.
 */
if (typeof $h.device !== "object") {
    $h.device = {};
}

/**
 * @function       $h.device.getDeviceInfo
 * @description    device plugin을 통해서 device 데이터를 리턴한다.
 * @return         {Object} result - object
 * @return         {String} result.statusCode - 코드
 * @return         {String} result.msg - 메시지
 * @return         {Object} result.data - 데이터
 * @example
 * (async ()=>{
 *     const deviceInfo = await $h.device.getDeviceInfo();
 *     console.log("model : "+deviceInfo.data.model);
 *     console.log("platform : "+deviceInfo.data.platform);
 *     console.log("uuid : "+deviceInfo.data.uuid);
 *     console.log("version : "+deviceInfo.data.version);
 *     console.log("manufacturer : "+deviceInfo.data.manufacturer);
 *     console.log("isVirtual : "+deviceInfo.data.isVirtual);
 *     console.log("serial : "+deviceInfo.data.serial);
 *     console.log("deviceType : "+deviceInfo.data.type);
 * })();
 */
$h.device.getDeviceInfo = async function getDeviceInfo() {
    try {
        const methodName = getDeviceInfo.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.device, methodName);
        } else {
            return await $h.exec($h.ios.device, methodName);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
};

/**
 * @function      $h.device.getBatteryLevel
 * @description   device battery level (Android Only)
 * @return        {Object} result - object
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Object} result.data - 데이터
 * @example
 * (async ()=>{
 *     const result = await $h.device.getBatteryLevel();
 *     console.log(JSON.stringify(result));
 * })();
 */
$h.device.getBatteryLevel = async function getBatteryLevel() {
    try {
        const methodName = getBatteryLevel.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.device, methodName);
        } else {
            return await $h.exec($h.ios.device, methodName);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
};

/**
 * @function      $h.device.isCharging
 * @description   현재 배터리가 충전 상태인지 확인 (Android Only)
 * @example
 * (async ()=>{
 *     const result = await $h.device.isCharging();
 *     console.log(JSON.stringify(result));
 * })();
 */
$h.device.isCharging = async function isCharging() {
    try {
        const methodName = isCharging.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.device, methodName);
        } else {
            return await $h.exec($h.ios.device, methodName);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
};

/**
 * @function      $h.device.registerBattery
 * @description   배터리 상태 확인 receiver register (Android Only)
 * @example
 * (async ()=>{
 *     const result = await $h.device.registerBattery();
 *     console.log(result);
 * })();
 */
$h.device.registerBattery = async function registerBattery() {
    try {
        const methodName = registerBattery.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.device, methodName);
        } else {
            return await $h.exec($h.ios.device, methodName);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
};

/**
 * @function      $h.device.unregisterBattery
 * @description   배터리 상태 확인 receiver unregister (Android Only)
 * @example
 * (async ()=>{
 *     const result = await $h.device.unregisterBattery();
 *     console.log(result);
 * })();
 */
$h.device.unregisterBattery = async function unregisterBattery() {
    try {
        const methodName = unregisterBattery.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.device, methodName);
        } else {
            return await $h.exec($h.ios.device, methodName);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
};

/**
 * @namespace       $h.fcm
 * @memberof        $h
 * @author          Inswave
 * @description     firebase push 를 위한 기능 (Android Only)
 */
if (typeof $h.fcm !== "object") {
    $h.fcm = {};
}

/**
* @function      $h.fcm.getToken
* @description   fcm 토큰 가져오기 (Android Only)
* @return        {Object} result - object
* @return        {String} result.statusCode - 코드
* @return        {String} result.msg - 메시지
* @return        {String} result.data - 데이터
* @example
* (async ()=>{
*     const result = await $h.fcm.getToken();
*     console.log(result);
* })()
*/
$h.fcm.getToken = async function getToken() {
    try {
        const methodName = getToken.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.fcm, methodName);
        } else {
            return {
                "statusCode": 3000,
                "code": "UNSUPPORTED_OS",
                "msg": "This function is not supported on iOS.",
                "data": null
            }
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}

/**
 * @namespace      $h.geolocation
 * @memberof       $h
 * @author         Inswave
 * @description    위도,경도 등에 현재 위치정보를 반환하거나 일정간격으로 위치정보를 반환하는 API를 제공한다.
 */
if (typeof $h.geolocation !== "object") {
    $h.geolocation = {};
    $h.geolocation.isWatching = false;
    $h.geolocation._directCallbacks = {};
}

/**
 * @function       $h.geolocation.getCurrentPosition
 * @description    geolocation 플러그인을 통해서 현재 위치에 위도,경도 등을 가져온다.
 * @param          {Object} options - options
 * @param          {Int} options.timeout - timeout
 * @param          {Int} options.maximumAge - maximumAge
 * @param          {Boolean} options.enableHighAccuracy - enableHighAccuracy
 * @return         {Object} result - object
 * @return         {String} result.statusCode - 코드
 * @return         {String} result.msg - 메시지
 * @return         {Object} result.data - 데이터
 * @return         {Object} result.data.coords - gps object
 * @return         {Int} result.data.coords.timestamp - 타임스탬프
 * @return         {Int} result.data.coords.velocity - 속도
 * @return         {Int} result.data.coords.altitudeAccuracy - 고도정확도
 * @return         {Int} result.data.coords.accuracy - 정확도
 * @return         {Int} result.data.coords.heading - 헤딩
 * @return         {Int} result.data.coords.altitude - 고도
 * @return         {Int} result.data.coords.latitude - 위도
 * @return         {Int} result.data.coords.longitude - 경도
 * @example
 * (async ()=>{
 *     const options = {
 *          "timeout" : 3000,
 *          "maximumAge" : 5000,
 *          "enableHighAccuracy" : true
 *      };
 *     const result = await $h.geolocation.getCurrentPosition(options);
 *     console.log(result);
 * })();
 */
$h.geolocation.getCurrentPosition = async function getCurrentPosition(options) {
    try {
        const methodName = getCurrentPosition.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.geolocation, methodName, options);
        } else {
            return await $h.exec($h.ios.geolocation, methodName, options);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}

/**
 * @function       $h.geolocation.watchPosition
 * @description    geolocation 플러그인을 통해서 위치가변경될때 마다 callback함수를 통해서 위치에 위도,경도 전달
 * @param         {Function} listener - 콜백함수
 * @param         {Int} listener.timestamp - 타임스탬프
 * @param         {Int} listener.velocity - 속도
 * @param         {Int} listener.altitudeAccuracy - 고도정확도
 * @param         {Int} listener.accuracy - 정확도
 * @param         {Int} listener.heading -
 * @param         {Int} listener.altitude - 고도
 * @param         {Int} listener.latitude - 위도
 * @param         {Int} listener.longitude - 경도
 * @param         {Obejct} options - options (optional)
 * @param         {Int} options.maximumAge - 위치정보 캐싱 유지 시간
 * @param         {Int} options.timeout - 타임아웃시간
 * @param         {Int} options.enableHighAccuracy - 배터리소모하여 정확도 높임 (true 설정 시 기기에 GPS 모듈이 있어야 함).
 * @return        {String} watchID - watchID
 * @example
 * (async()=>{
 * const listener = function(position){
 *   if (position != null && position.coords != null) {
 *        var lat = position.coords.latitude;
 *        var long = position.coords.longitude;
 *
 *        console.log("watchPositionID:" + watchID + " lat : " + lat + ", long : " + long);
 *    }
 * };
 * const options = { maximumAge: 3000, timeout: 5000, enableHighAccuracy: true };
 * await $h.geolocation.watchPosition(listener,options);
 * })()
 */
var __geo_invoke = function (action, options) {
    var ch = navigator.userAgent.toLowerCase().includes("android") ? $h.aos.geolocation : $h.ios.geolocation;
    return options !== undefined ? $h["exec"](ch, action, options) : $h["exec"](ch, action);
};

$h.geolocation.watchPosition = function watchPosition(listener, options) {
    try {
        if ($h.geolocation.isWatching) {
            return null;
        }
        var watchID = String(Date.now()) + "-" + Math.random().toString(36).slice(2, 8);
        $h.geolocation._directCallbacks[watchID] = listener;
        $h.geolocation.isWatching = true;
        // 첫 위치 + 후속 위치 모두 onPositionChanged 단일 경로로 통일.
        // (Promise resolve 와 onPositionChanged 가 같은 첫 update 를 분배하면 listener 가 2회 호출됨 — 중복 발화 차단)
        __geo_invoke("watchPosition", options).catch(function (e) {
            // 네이티브 실패 시 JS 상태 복구 (deadlock 방지)
            console.error("[geolocation.watchPosition] native error:", e);
            delete $h.geolocation._directCallbacks[watchID];
            $h.geolocation.isWatching = false;
        });
        return watchID;
    } catch (e) {
        $h.geolocation.isWatching = false;
        console.error("[geolocation.watchPosition] error:", e);
        return null;
    }
};

$h.geolocation.addEventListener = async function addEventListener(listener, options) {
    try {
        if ($h.geolocation.isWatching) {
            return {
                "statusCode": 1000,
                "msg": "watching already",
                "data": null
            };
        }
        document.addEventListener("onPositionChanged", listener);
        $h.geolocation.isWatching = true;
        return await __geo_invoke("watchPosition", options);
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
};

/**
 * @function       $h.geolocation.clearWatch
 * @description    watchPosition / addEventListener 로 등록한 위치 감시를 제거.
 *                 single-watch 모델 — 호출 시 모든 등록 리스너가 일괄 해제되고 native GPS 갱신 중지.
 * @param          {String|Function} [watchIDOrListener] - watchPosition 반환 watchID(string) 또는 addEventListener 시 등록 listener(function). 미지정 시 전체 정리.
 * @example
 * const listener = function(pos){console.log("lat:", pos.coords.latitude);};
 * const watchID = $h.geolocation.watchPosition(listener);
 * $h.geolocation.clearWatch(watchID);
 */
$h.geolocation.clearWatch = async function clearWatch(watchIDOrListener) {
    try {
        if (!$h.geolocation.isWatching) {
            return {
                "statusCode": 1000,
                "msg": "watching not found",
                "data": null
            };
        }
        // function listener 가 들어오면 Document 이벤트 리스너도 해제 (addEventListener 경로 등록 가능성).
        // string 으로 들어오면 watchPosition 경로로만 등록되었으므로 Document listener 정리 불필요.
        if (typeof watchIDOrListener === "function") {
            document.removeEventListener("onPositionChanged", watchIDOrListener);
        }
        // single-watch 모델: native 도 단일 세션이므로 isWatching=false 와 함께 모든 콜백을 일괄 정리.
        // 부분 해제만 했을 때 잔존 콜백이 native 종료 후에도 남아 향후 watchPosition 시 silent leak 발생하는 것을 방지.
        $h.geolocation._directCallbacks = {};
        $h.geolocation.isWatching = false;
        return await __geo_invoke("clearWatch");
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
};

$h.geolocation.removeEventListener = async function removeEventListener(listener) {
    return await $h.geolocation.clearWatch(listener);
};

// iOS/Android watchPosition 이벤트 처리 — 네이티브가 evaluateJavaScript로 호출
$h.geolocation.onPositionChanged = function (data) {
    // data 형식: 성공 {statusCode:1000, msg, data:{coords, timestamp}} / 실패 {statusCode:!=1000, msg, data:null|{}}
    // 에러 payload (statusCode != 1000) 는 listener 에 position 으로 잘못 전달되면 TypeError 유발 → 차단.
    var isError = data && data.statusCode != null && String(data.statusCode) !== "1000";
    if (isError) {
        console.error("[geolocation.onPositionChanged] error payload:", data);
        // N2 fix: Android 는 native 에서 callbackContext.success() 만 호출 → JS .catch 미발화.
        // error payload 가 도착했을 때 JS 측 단일 watch 상태를 복구하여 후속 watchPosition 호출 가능하게 한다.
        $h.geolocation._directCallbacks = {};
        $h.geolocation.isWatching = false;
        // (2) addEventListener 경로는 statusCode 분기를 자체 처리하므로 그대로 dispatch
        var errEvent = new Event('onPositionChanged');
        errEvent.data = data;
        document.dispatchEvent(errEvent);
        return;
    }
    // (1) watchPosition 직접 콜백 — 표준 web Geolocation API 시그니처: listener(position)
    var position = (data && data.data) ? data.data : data;
    if (position && position.coords) {
        for (var id in $h.geolocation._directCallbacks) {
            try { $h.geolocation._directCallbacks[id](position); } catch (cbErr) {
                console.error("[geolocation.onPositionChanged] callback error:", cbErr);
            }
        }
    }
    // (2) addEventListener 이벤트 디스패치 — 기존 호환: listener(event), event.data = {statusCode,...}
    var event = new Event('onPositionChanged');
    event.data = data;
    document.dispatchEvent(event);
};

/**
 * @namespace      $h.gemini
 * @memberof       $h
 * @author         Inswave
 * @description    Gemini 룰 위한 기능
 */
if (typeof $h.gemini !== "object") {
    $h.gemini = {};
}

/**
* @function      $h.gemini.init
* @description   gemini model 객체를 생성 한다.
* @param         {Object} options - object
* @param         {String} options.apiKey
* @param         {String} option.model          matrixMobile.plugin.gemini.model 의 상수를 이용하거나, 신규 gemini 모델이 나오면 해당 모델명으로 설정한다.
* @param         {Float}  options.temperature   값이 높을수록 창의적 / 낮을 수록 사실적
* @param         {Int} options.topK             확률 분포도 기반 sampling / K개 의 단어를 기준으로 선택 / 높을 수록 다양성 / 낮을 수록 일관적. (Int)
* @param         {Float} options.topP           확률 분포도 기반 sampling / P의 지점을 넘는 확률 기반으로 선택 / 높을 수록 다양한 답변 / 낮을 수록 일관적. (float)
* @param         {Int} options.maxOutputTokens  최대 token 수.
* @return        {Object} result
* @return        {String} result.statusCode - 코드
* @return        {String} result.msg - 메시지
* @return        {Object} result.data - 생성 된 content data.
* @example
* (async ()=>{
* let option = {}
* option.apiKey = ""
* option.model = matrixMobile.plugin.gemini.model.gemini_1_5_flash
* option.temperature = 0.15;
* option.topK = 40;
* option.topP = 1;
* option.maxOutputTokens = 4096;
* let result = await $h.gemini.init(option);
* console.log(result);
* })()
*/
$h.gemini.init = async function (options) {
    try {
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.gemini, "init", options);
        } else {
            // iOS에서 init은 예약어라 INIT으로 대체
            return await $h.exec($h.ios.gemini, "INIT", options);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}

/**
* @function      $h.gemini.generateContent
* @description   AI 가 요구 사항에 따른 콘텐츠를 생성한다. (글쓰기 등.)
* @param         {Object} options - object
* @param         {String} options.prompt - 생성할 콘텐츠에 대한 요구 사항.
* @return        {Object} result
* @return        {String} result.statusCode - 코드
* @return        {String} result.msg - 메시지
* @return        {Object} result.data - 생성 된 content data.
* @example
* (async ()=>{
* let options = {};
* options.prompt = "고양이에 관한 시를 써줘.";
* let result = await $h.gemini.generateContent(options);
* console.log(result);
* })()
*/
$h.gemini.generateContent = async function generateContent(options) {
    try {
        const methodName = generateContent.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.gemini, methodName, options);
        } else {
            return await $h.exec($h.ios.gemini, methodName, options);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}

/**
* @function      $h.gemini.imagePrompting
* @description   AI 로 전달된 이미지와 관련 된 질의, 분석 등을 수행한다.
* @param         {Object} options - object
* @param         {String} options.base64Image - base64 형태의 이미지.
* @param         {String} options.prompt - 이미지와 연관 된 prompt.
* @return        {Object} result
* @return        {String} result.statusCode - 코드
* @return        {String} result.msg - 메시지
* @return        {Object} result.data - 생성 된 content data.
* @example
* (async ()=>{
* let options = {};
* options.base64Image = "base64 string image";
* options.prompt = "이미지 속의 제품이 뭐야?"
* let result = await $h.gemini.imagePrompting(option);
* console.log(result);
* })()
*/
$h.gemini.imagePrompting = async function imagePrompting(options) {
    try {
        const methodName = imagePrompting.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.gemini, methodName, options);
        } else {
            return await $h.exec($h.ios.gemini, methodName, options);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}

$h.gemini.responseStream = async function responseStream(options) {
    try {
        const methodName = responseStream.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.gemini, methodName, options);
        } else {
            return await $h.exec($h.ios.gemini, methodName, options);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}

/**
* @function      $h.gemini.initChat
* @description   채팅을 하기 위해 모델을 채팅모드로 초기화 시킨다.
* @param         {Object} options - object
* @param         {Object} options - object
* @param         {String} options.history - json array 안에 json object 형태.
* @return        {Object} result
* @return        {String} result.statusCode - 코드
* @return        {String} result.msg - 메시지
* @return        {Object} result.data - 생성 된 content data.
* @example
* (async ()=>{
* let option = {}
* option.history = [];
* option.history.push({
*    "role": "user",
*    "content": "Hello, I have 2 dogs in my house."
* }, {
*    "role": "model",
*    "content": "Great to meet you. What would you like to know?"
* })
* let result = await $h.gemini.initChat(option);
* console.log(result);
* })()
*/
$h.gemini.initChat = async function initChat(options) {
    try {
        const methodName = initChat.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.gemini, methodName, options);
        } else {
            return await $h.exec($h.ios.gemini, methodName, options);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}

/**
* @function      $h.gemini.chat
* @description   gemini 와 채팅을 한다.
* @param         {Object} options - object
* @return        {Object} result
* @return        {String} result.statusCode - 코드
* @return        {String} result.msg - 메시지
* @return        {Object} result.data - 생성 된 content data.
* @example
* (async ()=>{
* let chat = "swift 코드를 작성해야 하는데 뭐부터 해야할까?"
* let result = await $h.gemini.chat(chat);
* console.log(result);
* })()
*/
$h.gemini.chat = async function chat(options) {
    try {
        const methodName = chat.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.gemini, methodName, options);
        } else {
            return await $h.exec($h.ios.gemini, methodName, options);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
};

/**
* @function      $h.gemini.clearChatHistory
* @description   채팅 히스토리를 삭제한다.
* @param         {Object} options - object
* @return        {Object} result
* @return        {String} result.statusCode - 코드
* @return        {String} result.msg - 메시지
* @return        {Object} result.data - 생성 된 content data.
* @example
* (async ()=>{
* let result = await $h.gemini.clearChatHistory();
* console.log(result);
* })()
*/
$h.gemini.clearChatHistory = async function clearChatHistory(options) {
    try {
        const methodName = clearChatHistory.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.gemini, methodName, options);
        } else {
            return await $h.exec($h.ios.gemini, methodName, options);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
};

/**
 * @namespace       $h.idcapture
 * @memberof        $h
 * @author          Inswave
 * @description     신분증, 인감도장을 캡쳐하는 기능
 */
if (typeof $h.idcapture !== "object") {
    $h.idcapture = {};
};

/**
* @function      $h.idcapture.start
* @description   신분증, 인감도장을 캡쳐한다.
* @param         {Object} options - object
* @param         {String} options.captureType - 캡쳐 타입 ("IDCard", "Seal")
* @param         {Boolean} options.preview -
* @return        {Object} result
* @return        {String} result.statusCode - 코드
* @return        {String} result.msg - 메시지
* @return        {Object} result.data - 데이터
* @example
* (async ()=>{
* let options = { "captureType": "IDCard", "preview": true};
* let result = await $h.idcapture.start(options);
* console.log(result);
* })()
*/
$h.idcapture.start = async function start(options) {
    try {
        const methodName = start.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.idcapture, methodName, options);
        } else {
            return await $h.exec($h.ios.idcapture, methodName, options);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
};

/**
 * @namespace      $h.misc
 * @memberof       $h
 * @author         Inswave
 * @description    여러가지 잡다한 기능들을 모아놓은 플러그인으로 브라우저열기, 전화, 주소록, SMS 같은 기능들을 제공한다.
 */
if (typeof $h.misc !== "object") {
    $h.misc = {};
}

/**
 * @function      $h.misc.sendCall
 * @description   전화를 건다.
 * @param         {Object} options - object
 * @param         {String} options.number - 전화번호
 * @return        {Object} result - 결과
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Object} result.data - 데이터
 * @example
 * (async ()=>{
 * const options = {"number":"01011112222"};
 * const result = await $h.misc.sendCall(options);
 * console.log(result);
 * })();
 */
$h.misc.sendCall = async function sendCall(options) {
    try {
        const methodName = sendCall.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.misc, methodName, options);
        } else {
            return await $h.exec($h.ios.misc, methodName, options);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}

/**
 * @function      $h.misc.sendSMS
 * @description   문자를 보낸다.
 * @param         {Object} options - object
 * @param         {String} options.number - 전화번호
 * @param         {String} options.message - 메세지
 * @return        {Object} result - 결과
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Object} result.data - 데이터
 * @example
 * (async ()=>{
 * const options = {"number":"01011112222", "message":"sample message"};
 * const result = await $h.misc.sendSMS(options);
 * console.log(result);
 * })();
 */
$h.misc.sendSMS = async function sendSMS(options) {
    try {
        const methodName = sendSMS.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.misc, methodName, options);
        } else {
            return await $h.exec($h.ios.misc, methodName, options);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}

/**
 * @function      $h.misc.getContacts
 * @description   주소록에 접근하여 선택된 전화번호를 반환한다.
 * @param         {Object} options - object
 * @param         {String} options.number - 전화번호
 * @param         {String} options.message - 메세지
 * @return        {Object} result - 결과
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Object} result.data - 데이터
 * @example
 * (async ()=>{
 * const options = {"number":"01011112222", "message":"sample message"};
 * const result = await $h.misc.sendSMS(options);
 * console.log(result);
 * })();
 */
$h.misc.getContacts = async function getContacts(options) {
    try {
        const methodName = getContacts.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.misc, methodName, options);
        } else {
            return await $h.exec($h.ios.misc, methodName, options);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}

/**
 * @function      $h.misc.openBrowser
 * @description   외부 브라우저를 호출한다.
 * @param         {Function} callback - 콜백함수
 * @param         {String} callback.statusCode - 코드
 * @param         {String} callback.msg - 메시지
 * @param         {Object} callback.data - 데이터
 * @param         {Object} options - object
 * @param         {String} options.url - 호출url
 * @return        {Object} result - 결과
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Object} result.data - 데이터
 * @example
 * (async ()=>{
 * const options = {"url":"http://www.inswave.com"};
 * const result = await $h.misc.openBrowser(options);
 * console.log(result);
 * })();
 */
$h.misc.openBrowser = async function openBrowser(options) {
    try {
        const methodName = openBrowser.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.misc, methodName, options);
        } else {
            return await $h.exec($h.ios.misc, methodName, options);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}

/**
 * @function      $h.misc.settingStatus
 * @description   현재 setting값을 얻어 온다.
 * @param         {Object} options - object
 * @param         {String} options.type - 설정값 종류 ("wifi", "data", "gps")
 * @param         {String} options.message - 출력 메세지
 * @param         {Bool} options.open - 권한 요청 여부
 * @return        {Object} result - 결과
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Object} result.data - 데이터(type별 메시지)
 * @example
 * (async ()=>{
 * const options = {"type": "gps", "message" : "GPS가 켜져 있지 않습니다. Setting으로 이동하시겠습니까?", "open" : true};
 * const result = await $h.misc.settingStatus(options);
 * console.log(result);
 * })();
 */
$h.misc.settingStatus = async function settingStatus(options) {
    try {
        const methodName = settingStatus.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.misc, methodName, options);
        } else {
            return await $h.exec($h.ios.misc, methodName, options);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}

/**
 * @function      $h.misc.startTimer
 * @description   Timer를 start한다. (Android Only)
 * @param         {Object} options - object
 * @param         {String} options.id - Timer Unique ID
 * @param         {Int} options.period - Timer 주기 1000 = 1초 (Int)
 * @param         {String} options.mode - Timer Mode - once : period만큼 후에 expireFuncation 호출, repeat : period마다 한번씩 expireFunction 호출
 * @param         {String} options.expireFunction - timer 시간이 되었을때 호출되는 javascript 함수
 * @return        {Object} result - 결과
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Object} result.data - 데이터
 * @return        {String} result.data.timerId - 타이머아이디
 * @return        {String} result.data.timerMode - 타이머모드
 * @example
 * (async ()=>{
 * const options = {'id':'testTimer', 'period' : 2000, 'mode' : 'once', 'expireFunction' : 'console.log("expire!")'};
 * const result = await $h.misc.startTimer(options);
 * console.log(result);
 * })();
 */
$h.misc.startTimer = async function startTimer(options) {
    try {
        const methodName = startTimer.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.misc, methodName, options);
        } else {
            return await $h.exec($h.ios.misc, methodName, options);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}

/**
 * @function      $h.misc.stopTimer
 * @description   주어진 ID 값의 Timer를 stop한다. (Android Only)
 * @param         {Object} options - object
 * @param         {String} options.id - Timer Unique ID
 * @return        {Object} result - 결과
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Object} result.data - 데이터
 * @return        {String} result.data.timerId - 타이머아이디
 * @example
 * (async ()=>{
 * const options = {'id':'testTimer'};
 * const result = await $h.misc.stopTimer(options);
 * console.log(result);
 * })();
 */
$h.misc.stopTimer = async function stopTimer(options) {
    try {
        const methodName = stopTimer.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.misc, methodName, options);
        } else {
            return await $h.exec($h.ios.misc, methodName, options);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}

/**
 * @function      $h.misc.stopTimerAll
 * @description   현재 실행되고 있는 모든 Timer를 stop 한다. (Android Only)
 * @return        {Object} result - 결과
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Object} result.data - 데이터
 * @return        {String} result.data.timerId - 타이머아이디
 * @example
 * (async ()=>{
 * const result = await $h.misc.stopTimerAll();
 * console.log(result);
 * })();
 */
$h.misc.stopTimerAll = async function stopTimerAll() {
    try {
        const methodName = stopTimerAll.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.misc, methodName);
        } else {
            return await $h.exec($h.ios.misc, methodName);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}


/**
 * @function      $h.misc.getServerIp
 * @description   현재 설정된 Server Ip 반환 (iOS Only)
 * @return        {Object} result - 결과
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Object} result.data - 데이터
 * @return        {Object} result.data.ip - 현재 접속한 서버주소
 * @example
 * (async ()=>{
 * const result = await $h.misc.getServerIp();
 * console.log(result);
 * })();
 */
$h.misc.getServerIp = async function getServerIp() {
    try {
        const methodName = getServerIp.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.misc, methodName);
        } else {
            return await $h.exec($h.ios.misc, methodName);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}

/**
 * @namespace      $h.network
 * @memberof       $h
 * @author         Inswave
 * @description    network 변화를 감지하거나 현재 네트워크 접속상태를 확인하는 API를 제공한다.
 */
if (typeof $h.network !== "object") {
    $h.network = {};
}

/**
 * @function       $h.network.checkNetwork
 * @description    network를 체크하여 true,false를 반환
 * @example
 * $h.network.checkNetwork();
 */
$h.network.checkNetwork = async function checkNetwork() {
    try {
        const methodName = checkNetwork.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.network, methodName);
        } else {
            return await $h.exec($h.ios.network, methodName);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}

/**
 * @function      $h.network.networkChangeListener
 * @description   Network 상태가 변경 되었을때 Event를 Web에 전달 한다.
 * @param         {Function} listener - 이벤트발생시 실행할 함수
 * @example
 * cosnt listener = function(e){ console.log(e); };
 * $h.network.networkChangeListener(listener);
 */
$h.network.networkChangeListener = function (listener) {
    try {
        document.addEventListener('onNetworkChanged', listener, false);
        (async () => {
            // network plugin 객체 생성 및 이벤트 발생
            await $h.network.checkNetwork();
        })();
    } catch (e) {
        console.error(e);
    }
}

/**
 * function      $h.misc.onNetworkChanged
 * description   Network 상태가 변경 되었을때 이벤트를 발생한다. (App에서 호출)
 */
$h.network.onNetworkChanged = function (data) {
    var event = new Event('onNetworkChanged');
    event.data = data
    document.dispatchEvent(event);
};

/**
 * @function      $h.network.removeNetworkChangeListener
 * @description   network eventListener 제거
 * @param         {Function} listener - 이벤트발생시 실행할 함수 (networkChangeListenr에 인자로 넣은 함수)
 * @example
 * const listener = function(e){ console.log(e); };
 * $h.network.networkChangeListener(listener);
 */
$h.network.removeNetworkChangeListener = function (listener) {
    try {
        document.removeEventListener('onNetworkChanged', listener, false);
    } catch (e) {
        console.error(e);
    }
}

/**
 * @function       $h.network.getCurrentWifi
 * @description    현재 연결되어 있는 Wi-Fi 의 ssid(name) 반환 (iOS에 경우 bundle id 생성 시 capability에 access-wifi information 추가필요)
 * @return        {Object} result
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Object} result.data - 데이터
 * @example
 * (async ()=>{
 * const result = await $h.network.getCurrentWifi();
 * console.log(result);
 * })()
 */
$h.network.getCurrentWifi = async function getCurrentWifi() {
    try {
        const methodName = getCurrentWifi.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.network, methodName);
        } else {
            return await $h.exec($h.ios.network, methodName);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}

/**
 * @namespace      $h.paint
 * @memberof       $h
 * @author         Inswave
 * @description    웹뷰 위에 레이어를 띄워 펜기능을 제공한다.
 */
if (typeof $h.paint !== "object") {
    $h.paint = {};
}

/**
 * @function      $h.paint.openPaint
 * @description   메모가 가능한 그림판을 출력한다.
 * @param         {Object} options - object
 * @param         {String[]} options.color - 펜 색상값 배열
 * @return        {Object} result - 결과
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Object} result.data - 데이터
 * @example
 * (async ()=>{
 * const options = {'color' : ['#000000','#FF0000','#00FF00','#0000FF']};
 * const result = await $h.paint.openPaint(options);
 * console.log(result);
 * })();
 */
$h.paint.openPaint = async function openPaint(opt) {
    try {
        const methodName = openPaint.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.paint, methodName, opt);
        } else {
            return await $h.exec($h.ios.paint, methodName, opt);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}

/**
 * @namespace      $h.screen
 * @memberof       $h
 * @author         Inswave
 * @description    앱화면과 관련된 기능을 모아놓은 플러그인으로 이벤트 및 API를 제공한다. 제공되는 API로는 webView추가, screenCapture, orientation변경, 화면밝기조절 기능들이 있다.
 */
if (typeof $h.screen !== "object") {
    $h.screen = {};
}

/**
 * @function      $h.screen.startWebview
 * @description   새로운 Webview에서 지정된 페이지를 로드한다.
 * @param         {Object} options - object
 * @param         {String} options.ulr - 실행할 Page 경로 또는 url
 * @param         {Object} options.header - 헤더 값
 * @param         {String} options.closeCallbackfunction - webview를 close했을 때 받을 function명 startWebView로 호춣한 subWebview를 close하는 방법 - subWebview에서 아래의 함수 호출, 호출 시 main webview에 전달할 data를 인자로 넣어준다.</br>if(typeof(subWebview) == 'undefined'){</br>  window.webkit.messageHandlers.subWebview.postMessage("test data");</br>}else{</br>subWebview.finish("test data");</br>}
 * @return        {Object} result
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Object} result.data - 데이터
 * @example
 * (async ()=>{
 * const options = {"header":{"key1":"value1", "key2":"value2"}, "url" : "${화면 경로 또는 Web URL}"};
 * const result = await $h.screen.startWebview(options);
 * console.log(result);
 * })();
 */
$h.screen.startWebview = async function startWebview(options) {
    try {
        const methodName = startWebview.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.screen, methodName, options);
        } else {
            return await $h.exec($h.ios.screen, methodName, options);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}

/**
 * @function      $h.screen.closeSubWebview
 * @description   새로운 Webview를 닫는다.
 * @return        {Object} result
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Object} result.data - 데이터
 * @example
 * (async ()=>{
 * const result = await $h.screen.closeSubWebview();
 * console.log(result);
 * })();
 */
$h.screen.closeSubWebview = async function closeSubWebview() {
    try {
        const methodName = closeSubWebview.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.screen, methodName);
        } else {
            return await $h.exec($h.ios.screen, methodName);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}

/**
 * @function      $h.screen.screenCapture
 * @description   현재 보이는 화면을 Capture 하여 해당 base64를 Web 으로 전달한다.
 * @param         {Object} options - object
 * @param         {Bool}   options.allView - Native 를 포함한 모든 View 를 캡쳐할지 여부 (default : false)
 * @param         {Bool}   options.saveAlbum - ScreenCapture 한 이미지를 Album 에 저장할지 여부 (default : false)
 * @param         {Int}    options.quality - Capture 할 Image quality (default : 70)
 * @return        {Object} result
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Object} result.data - 데이터
 * @example
 * (async ()=>{
 * const options = {};
 * options.allView = false;
 * options.quality = 50;
 * const result = await $h.screen.screenCapture(options);
 * console.log(result);
 * })();
 */
$h.screen.screenCapture = async function screenCapture(options) {
    try {
        const methodName = screenCapture.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.screen, methodName, options);
        } else {
            return await $h.exec($h.ios.screen, methodName, options);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}

/**
 * @function      $h.screen.screenOrientation
 * @description   주어진 Orientation 속성을 Native View에 설정한다. (Android Only)
 * @param         {Object} options - object
 * @param         {Object} options.orientation - 설정할 orientation 속성 (0 : Sensor, 1 : Portrait, 2 : Landscape, 3 : Landscape Sensor)
 * @return        {Object} result
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Object} result.data - 데이터
 * @example
 * (async ()=>{
 * const options = {};
 * options.orientation = 1;
 * const result = await $h.screen.screenOrientation(options);
 * console.log(result);
 * })();
 */
$h.screen.screenOrientation = async function screenOrientation(options) {
    try {
        const methodName = screenOrientation.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.screen, methodName, options);
        } else {
            return {
                "statusCode": 3000,
                "code": "UNSUPPORTED_OS",
                "msg": "This function is not supported on iOS.",
                "data": null
            }
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}

/**
* @function      $h.screen.setupBrightness
* @description   앱 화면의 밝기를 조절한다.
* @param         {Object} options - object
* @param         {Int} options.brightness - 화면 밝기의 정도 (1~100)
* @return        {Object} result
* @return        {String} result.statusCode - 코드
* @return        {String} result.msg - 메시지
* @return        {Object} result.data - 데이터
* @example
* (async ()=>{
* const options = {};     // 1 ~ 100
* options.brightness = 1
* const result = await $h.screen.setupBrightness(options);
* console.log(result);
* })()
*/
$h.screen.setupBrightness = async function setupBrightness(options) {
    try {
        const methodName = setupBrightness.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.screen, methodName, options);
        } else {
            return await $h.exec($h.ios.screen, methodName, options);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}

/**
 * @namespace      $h.storage
 * @memberof       $h
 * @author         Inswave
 * @description    앱내부에 저장되는 데이터관련 플러그인으로 API를 제공한다. 제공되는 API로는 setPreference, getPreference, removePreference, shareData 기능들이 있다.
 */
if (typeof $h.storage !== "object") {
    $h.storage = {};
}

/**
 * @function      $h.storage.reset
 * @description   matrixMobile storage 엔진,리소스,db,cache 및 모든 설정을 reset한다.
 * @param         {Object} options - object
 * @param         {Bool} options.popup - 리셋 Popup 생성 여부 (Default : true)
 * @param         {String} options.message - 리셋 Popup 메세지 (Default : "앱을 초기화하고 종료합니다.")
 * @param         {Bool} options.clearData - 데이터 초기화 여부  (Default : true)
 * @param         {Bool} options.clearCache - 캐시 초기화 여부 (Default : true)
 * @return        {Object} result
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Object} result.data - 데이터
 * @example
 * (async ()=>{
 * const opt = {"popup": true, "message": "앱을 초기화 하시겠습니까?", "clearData": true, "clearCache": true}
 * const result = await $h.storage.reset(opt);
 * console.log(result);
 * })()
 */
$h.storage.reset = async function appReset(options) {
    try {
        const methodName = appReset.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.storage, methodName, options);
        } else {
            return await $h.exec($h.ios.storage, methodName, options);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}

/**
 * @function      $h.storage.setPreference
 * @description   native preference에 값을 저장한다.
 * @param         {Object} options - object
 * @param         {Object} options.key - 저장할 Preference Key
 * @param         {Object} options.value - 저장할 Preference Value
 * @return        {Object} result
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Object} result.data - 데이터
 * @example
 * (async ()=>{
 * const opt = {};
 * opt.key = "test1";
 * opt.value = "test1 value";
 * const result = await $h.storage.setPreference(opt);
 * console.log(result);
 * })()
 */
$h.storage.setPreference = async function setPreference(options) {
    try {
        const methodName = setPreference.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.storage, methodName, options);
        } else {
            return await $h.exec($h.ios.storage, methodName, options);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}

/**
 * @function      $h.storage.getPreference
 * @description   native preference에서 값을 가져온다.
 * @param         {Object} options - object
 * @param         {Object} options.key - 가져올 Preference Key
 * @return        {Object} result
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Object} result.data - 데이터
 * @example
 * (async ()=>{
 * const opt = {};
 * opt.key = "test1";
 * const result = await $h.storage.getPreference(opt);
 * console.log(result);
 * })()
 */
$h.storage.getPreference = async function getPreference(options) {
    try {
        const methodName = getPreference.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.storage, methodName, options);
        } else {
            return await $h.exec($h.ios.storage, methodName, options);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}

/**
 * @function      $h.storage.removePreference
 * @description   native preference에 값을 삭제한다.
 * @param         {Object} options - object
 * @param         {Object} options.key - 삭제할 Preference Key
 * @return        {Object} result
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Object} result.data - 데이터
 * @example
 * (async ()=>{
 * const opt = {};
 * opt.key = "test1";
 * const result = await $h.storage.removePreference(opt);
 * console.log(result);
 * })()
 */
$h.storage.removePreference = async function removePreference(options) {
    try {
        const methodName = removePreference.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.storage, methodName, options);
        } else {
            return await $h.exec($h.ios.storage, methodName, options);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}

/**
 * @function      $h.storage.shareData
 * @description   주어진 data의 url을 이용하여 다른앱과 공유한다.
 * @param         {Object} options - object
 * @param         {Int} options.type - share할 data type (0: url, 1: image)
 * @param         {String} options.data - share할 data url
 * @param         {String} options.title - share chooser에 표시될 title
 * @return        {Object} result
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Object} result.data - 데이터
 * @example
 * (async ()=>{
 * const opt = {};
 * opt.type = 1;
 * opt.data = "https://www.naver.com";
 * opt.title = "Select App"
 * const result = await $h.storage.shareData(opt);
 * console.log(result);
 * })()
 */
$h.storage.shareData = async function shareData(options) {
    try {
        const methodName = shareData.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.storage, methodName, options);
        } else {
            return await $h.exec($h.ios.storage, methodName, options);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
};
/**
 * @function      $h.storage.saveToSecureDirectory
 * @description   앱 내부 디렉토리에 문자열 정보를 암호화 하고 저장한다.
 * @param         {Object} options - object
 * @param         {String} options.string - 저장할 문자열
 * @param         {String} options.fileName - (default: 현재 날짜) 파일이름
 * @return        {Object} result
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Object} result.data - 데이터
 * @example
 * (async ()=>{
 * const opt = {};
 * opt.string = "example";
 * opt.fileName = "fileName";
 * const result = await $h.storage.saveToSecureDirectory(opt);
 * console.log(result);
 * })()
 */
$h.storage.saveToSecureDirectory = async function saveToSecureDirectory(options) {
    try {
        const methodName = saveToSecureDirectory.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.storage, methodName, options);
        } else {
            return await $h.exec($h.ios.storage, methodName, options);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
};
/**
 * @function      $h.storage.readSecureDirectoryFile
 * @description   앱 내부 디렉토리에 암호화된 파일을 복호화 한다.
 * @param         {Object} options - object
 * @param         {String} options.fileName - 파일이름
 * @return        {Object} result
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {String} result.data - 복호화된 문자열
 * @example
 * (async ()=>{
 * const opt = {};
 * opt.fileName = "fileName";
 * const result = await $h.storage.readSecureDirectoryFile(opt);
 * console.log(result);
 * })()
 */
$h.storage.readSecureDirectoryFile = async function readSecureDirectoryFile(options) {
    try {
        const methodName = readSecureDirectoryFile.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.storage, methodName, options);
        } else {
            return await $h.exec($h.ios.storage, methodName, options);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
};
/**
 * @function      $h.storage.getSecureDirectoryFileList
 * @description   앱 내부 디렉토리에 암호화된 파일리스트 목록을 가져온다.
 * @return        {Object} result
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Array.String} result.data - 파일 이름 배열
 * @example
 * (async ()=>{
 * const result = await $h.storage.getSecureDirectoryFileList();
 * console.log(result);
 * })()
 */
$h.storage.getSecureDirectoryFileList = async function getSecureDirectoryFileList() {
    try {
        const methodName = getSecureDirectoryFileList.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.storage, methodName);
        } else {
            return await $h.exec($h.ios.storage, methodName);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
};
/**
 * @function      $h.storage.removeAllSecureDirectoryFile
 * @description   앱 내부 디렉토리에 암호화된 파일을 모두 삭제한다.
 * @return        {Object} result
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {String} result.data - 데이터
 * @example
 * (async ()=>{
 * const result = await $h.storage.removeAllSecureDirectoryFile();
 * console.log(result);
 * })()
 */
$h.storage.removeAllSecureDirectoryFile = async function removeAllSecureDirectoryFile() {
    try {
        const methodName = removeAllSecureDirectoryFile.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.storage, methodName);
        } else {
            return await $h.exec($h.ios.storage, methodName);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
};

/**
 * @function      $h.storage.saveFullPagePdfToSecureDirectory
 * @description   앱 내부 디렉토리에 웹뷰 화면을 PDF로 변환 후 AES-GCM으로 암호화 하고 로컬에 저장한다.
 * @param         {Object} options - object
 * @param         {String} options.url - 캡쳐할 웹 주소
 * @param         {String} options.preview - 저장한 pdf 미리보기 (T / F:default)
 * @param         {String} options.encrypt - 암호화 여부 (T:default / F)
 * @param         {String} options.fileName - 저장할 파일이름
 * @return        {Object} result
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {String} result.data - 데이터
 * @example
 * (async ()=>{
 * const opt = {};
 * opt.url = "https://home.pay.naver.com/";
 * opt.fileName = "fileName";
 * opt.preview = true;
 * opt.encryption = true;
 * const result = await $h.storage.saveFullPagePdfToSecureDirectory(opt);
 * console.log(result);
 * })()
 */
$h.storage.saveFullPagePdfToSecureDirectory = async function saveFullPagePdfToSecureDirectory(options) {
    try {
        const methodName = saveFullPagePdfToSecureDirectory.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.storage, methodName, options);
        } else {
            return await $h.exec($h.ios.storage, methodName, options);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
};
/**
 * @function      $h.storage.saveElementPdfToSecureDirectory
 * @description   앱 내부 디렉토리에 웹뷰 tag를 PDF로 변환 후 AES-GCM으로 암호화 하고 저장한다.
 * @param         {Object} options - object
 * @param         {String} options.url - 캡쳐할 웹 주소
 * @param         {String} options.tag - 캡쳐할 div tag id
 * @param         {String} options.preview - 저장한 pdf 미리보기 (T / F:default)
 * @param         {String} options.encrypt - 암호화 여부 (T:default / F)
 * @param         {String} options.fileName - 저장할 파일이름
 * @return        {Object} result
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {String} result.data - 데이터
 * @example
 * (async ()=>{
 * const opt = {};
 * opt.url = "https://home.pay.naver.com/";
 * opt.tag = "";
 * opt.fileName = "fileName";
 * const result = await $h.storage.saveElementPdfToSecureDirectory(opt);
 * console.log(result);
 * })()
 */
$h.storage.saveElementPdfToSecureDirectory = async function saveElementPdfToSecureDirectory(options) {
    try {
        const methodName = saveElementPdfToSecureDirectory.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.storage, methodName, options);
        } else {
            return await $h.exec($h.ios.storage, methodName, options);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
};
/**
 * @function      $h.storage.decryptSecurePdfFile
 * @description   앱 내부 디렉토리에 저장된 암호화 파일을 PDF 파일로 복호화한다.
 * @param         {Object} options - object
 * @param         {String} options.fileName - 복호화할 파일이름
 * @return        {Object} result
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {String} result.data - 데이터
 * @example
 * (async ()=>{
 * const opt = {};
 * opt.fileName = "fileName";
 * const result = await $h.storage.decryptSecurePdfFile(opt);
 * console.log(result);
 * })()
 */
$h.storage.decryptSecurePdfFile = async function decryptSecurePdfFile(options) {
    try {
        const methodName = decryptSecurePdfFile.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.storage, methodName, options);
        } else {
            return await $h.exec($h.ios.storage, methodName, options);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
};
/**
 * @function      $h.storage.removeSecureDirectoryFile
 * @description   앱 내부 디렉토리에 암호화된 파일을 삭제 한다.
 * @param         {Object} options - object
 * @param         {String} options.fileName - 삭제할 파일이름
 * @return        {Object} result
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {String} result.data - 데이터
 * @example
 * (async ()=>{
 * const opt = {};
 * opt.fileName = "fileName";
 * const result = await $h.storage.removeSecureDirectoryFile(opt);
 * console.log(result);
 * })()
 */
$h.storage.removeSecureDirectoryFile = async function removeSecureDirectoryFile(options) {
    try {
        const methodName = removeSecureDirectoryFile.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.storage, methodName, options);
        } else {
            return await $h.exec($h.ios.storage, methodName, options);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
};

/**
 * @namespace      $h.log
 * @memberof       $h
 * @author         Inswave
 * @description    앱 로그 기능을 제공하는 플러그인으로 API를 제공한다. 제공되는 API로는 getLog, getLogUpload, getLogMail, logPath, clearLog 기능들이 있다.
 */
if (typeof $h.log !== "object") {
    $h.log = {};
}

/**
 * @function      $h.log.getLog
 * @description   앱 로그를 가져온다.
 * @param         {Object} options - object
 * @param         {Int} type - 0: 전체 로그, 1: 웹 console.log 만 기록, 2: Websquare 로그만 기록. (default: 0)
 * @return        {Object} result
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Object} result.data - 데이터
 * @example
 * (async ()=>{
 * const opt = {"type" : 0};
 * const result = await $h.log.getLog(opt);
 * console.log(result);
 * })()
 */
$h.log.getLog = async function getLog(options) {
    try {
        const methodName = getLog.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.log, methodName, options);
        } else {
            return await $h.exec($h.ios.log, methodName, options);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}

/**
* @function      $h.log.getLogUpload
* @description   앱 로그를 가져온 후 특정 URL 로 로그 파일을 업로드 한다.
* @param         {Object} options - object
* @param         {Int}    options.type - 0: 전체 로그, 1: 웹 console.log 만 기록, 2: Websquare 로그만 기록. (default: 0)
* @param         {String} options.fileName - 로그 파일 명 (필수 체크)
* @param         {String} options.uploadUrl - 업로드 할 서버 URL. (필수. 일단 POST 방식만 지원, Content-Type : multipart/form-data)
* @return        {Object} result
* @return        {String} result.statusCode - 코드
* @return        {String} result.msg - 메시지
* @return        {Object} result.data - 데이터
* @example
* (async ()=>{
* const opt = {"type" : 0, "fileName" : "logFile.log", "uploadUrl" : "http://test.server.com/fileUpload"};
* const result = await $h.log.getLogUpload(opt);
* console.log(result);
* })()
*/
$h.log.getLogUpload = async function getLogUpload(options) {
    try {
        const methodName = getLogUpload.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.log, methodName, options);
        } else {
            return await $h.exec($h.ios.log, methodName, options);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}

/**
* @function      $h.log.getLogMail
* @description   앱 로그를 가져온 후 메일로 로그를 전달한다.
* @param         {Object} options - object
* @param         {Int}      options.type - 0: 전체 로그, 1: 웹 console.log 만 기록, 2: Websquare 로그만 기록. (default: 0)
* @param         {String}   options.fileName - 로그 파일 명 (isAttachFile 이 true 인 경우 필수)
* @param         {Boolean}  options.isAttachFile - 메일 전송 시 파일 첨부 여부. true: 파일 첨부, false: 메일 내용에 로그 내용 작성 (default: false)
* @param         {String}   options.subject - 메일 전송 시 제목 (default: "")
* @param         {String[]} options.to - 메일 받는 사람
* @param         {String[]} options.cc - 참조
* @param         {String[]} options.bcc - 숨은 참조
* @return        {Object} result
* @return        {String} result.statusCode - 코드
* @return        {String} result.msg - 메시지
* @return        {Object} result.data - 데이터
* @example
* (async ()=>{
* const opt = {"type" : 0, "isAttachFile" : false, "fileName" : "logFile.log", "subject" : "appReport", "to" : ["to@test.com"], "cc" : ["cc@test.com"], "bcc" : ["bcc@test.com", "bcc2@test.com", "bcc3@test.com"]}
* const result = await $h.log.getLogMail(opt);
* console.log(result);
* })()
*/
$h.log.getLogMail = async function getLogMail(options) {
    try {
        const methodName = getLogMail.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.log, methodName, options);
        } else {
            return await $h.exec($h.ios.log, methodName, options);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}

/**
* @function      $h.log.clearLog
* @description   기록 되어 있는 앱 로그를 초기화 한다.
* @return        {Object} result
* @return        {String} result.statusCode - 코드
* @return        {String} result.msg - 메시지
* @return        {Object} result.data - 데이터
* @example
* (async ()=>{
* const result = await $h.log.clearLog();
* console.log(result);
* })()
*/
$h.log.clearLog = async function clearLog() {
    try {
        const methodName = clearLog.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.log, methodName);
        } else {
            return await $h.exec($h.ios.log, methodName);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}

/**
* @function      $h.log.logPath
* @description   앱 로그 파일생성 후 경로를 알려준다.
* @param         {Object} options - object
* @param         {Int} options.type - 0: 전체 로그, 1: 웹 console.log 만 기록, 2: Websquare 로그만 기록. (default: 0)
* @param         {String} options.fileName - 로그 파일 명 (필수 체크)
* @return        {Object} result
* @return        {String} result.statusCode - 코드
* @return        {String} result.msg - 메시지
* @return        {String} result.data - 데이터
* @example
* (async ()=>{
* const opt = {"type" : 0,  "fileName" : "test.log"}
* const result = await $h.log.logPath(opt);
* console.log(result);
* })()
*/
$h.log.logPath = async function logPath(options) {
    try {
        const methodName = logPath.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.log, methodName, options);
        } else {
            return await $h.exec($h.ios.log, methodName, options);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}

/**
* @function      $h.log.saveLog
* @description   앱 로그를 파일로 저장한 후 저장된 파일 경로를 반환한다.
* @param         {Object} options - object
* @param         {Int} options.type - 로그 타입 (default: 0)
* @param         {String} options.fileName - 로그 파일 명 (필수)
* @return        {Object} result
*/
$h.log.saveLog = async function saveLog(options) {
    try {
        const methodName = saveLog.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.log, methodName, options);
        } else {
            return await $h.exec($h.ios.log, methodName, options);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}

/**
* @function      $h.log.getLogFileList
* @description   저장된 로그 파일 목록을 조회한다.
* @return        {Object} result
* @return        {String} result.statusCode - 코드
* @return        {String} result.msg - 메시지
* @return        {Object} result.data - 데이터 (fileList 배열)
*/
$h.log.getLogFileList = async function getLogFileList() {
    try {
        const methodName = getLogFileList.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.log, methodName);
        } else {
            return await $h.exec($h.ios.log, methodName);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}

/**
 * @namespace      $h.speech
 * @memberof       $h
 * @author         Inswave
 * @description    앱에 읽기/말하기 기능을 제공하는 플러그인으로 API를 제공한다. 제공되는 API로는 speakTTS, stopTTS, startSpeechToText, stopSpeechToText 기능들이 있다.
 */
if (typeof $h.speech !== "object") {
    $h.speech = {};
}

/**
* @function      $h.speech.speakTTS
* @description   message 를 음성으로 읽어준다.
* @param         {Object} options - object
* @param         {String} options.language - 언어 코드 (ko: 한국어, en: 영어, ja: 일본어, zh_cn: 중국어 간체, zh_tw: 중국어 번체)
* @param         {String} options.message - 음성으로 말할 메세지 내용.
* @param         {Float} options.speechSpeed - 음성으로 말하는 속도 (default: 1.0)
* @return        {Object} result
* @return        {String} result.statusCode - 코드
* @return        {String} result.msg - 메시지
* @return        {Object} result.data - 데이터
* @example
* (async ()=>{
* const opt = {"language": "ko", "message" : "hello, world", "speechSpeed" : 0.9 };
* const listener = (r) => { console.log(r.data); };
* const result = await $h.speech.speakTTS(opt, listener);
* console.log(result);
* })()
*/
$h.speech.speakTTS = async function speakTTS(options) {
    try {
        const methodName = speakTTS.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.speech, methodName, options);
        } else {
            return await $h.exec($h.ios.speech, methodName, options);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}

/**
* @function      $h.speech.stopTTS
* @description   TTS가 실행중이면 중단시킨다.
* @return        {Object} result
* @return        {String} result.statusCode - 코드
* @return        {String} result.msg - 메시지
* @return        {Object} result.data - 데이터
* @example
* (async ()=>{
* const result = await $h.speech.stopTTS();
* console.log(result);
* })()
*/
$h.speech.stopTTS = async function stopTTS() {
    try {
        const methodName = stopTTS.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.speech, methodName);
        } else {
            return await $h.exec($h.ios.speech, methodName);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}

/**
* @function      $h.speech.startSpeechToText
* @description   음성 인식 후 인식된 텍스트를 리턴한다.
* @param         {Object} options - object
* @param         {String} options.fileName - 파일 이름
* @param         {String} options.audio - 오디오 녹음 여부(true or false) Default: false
* @param         {String} options.isInternal - 녹음 파일을 내부/외부 저장소중 저장할 곳을 설정 (true or false) Default: true / 내부 저장소 (Android only)
* @param         {String} options.saveToGallery - 녹음 파일 앨범에 저장유무 (true,false)
* @return        {Object} result
* @return        {String} result.statusCode - 코드
* @return        {String} result.msg - 메시지
* @return        {String} result.data - 인식된 텍스트
* @example
* (async ()=>{
* const result = await $h.speech.startSpeechToText();
* console.log(result);
* })()
*/
$h.speech.startSpeechToText = async function startSpeechToText(option, listener) {
    try {
        const methodName = startSpeechToText.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.speech, methodName, option, listener);
        } else {
            return await $h.exec($h.ios.speech, methodName, option, listener);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}

/**
 * @function      $h.speech.stopSpeechToText
 * @description   음성 인식 엔진을 중지 한다.
 * @return        {Object} result
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {String} result.data - 인식된 텍스트
 * @example
 * (async ()=>{
 * const result = await $h.speech.stopSpeechToText();
 * console.log(result);
 * })()
 */
$h.speech.stopSpeechToText = async function stopSpeechToText() {
    try {
        const methodName = stopSpeechToText.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.speech, methodName);
        } else {
            return await $h.exec($h.ios.speech, methodName);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}

/**
 * @function      $h.speech.speechToTextEventListener
 * @description   App의 오디오 엔진의 상태 변화가 발생했을때 Web에 전달되는 Listener를 등록한다.
 * @param         {Function} listener - 이벤트발생시 실행할 함수
 * @example
 * const listener = function(result){ console.log(result); };
 * $h.speech.speechToTextEventListener(listener);
 */
$h.speech.speechToTextEventListener = function (listener) {
    try {
        document.addEventListener('onSpeechToTextEventChanged', listener, false);
    } catch (e) {
        console.log(e);
    }
}

// event         $h.onSpeechToTextEventChanged
// description   App의 오디오 엔진의 상태 변화가 발생했을때 이벤트를 발생한다. (App에서 호출)
$h.speech.onSpeechToTextEventChanged = function (data) {
    var event = new Event('onSpeechToTextEventChanged');
    event.data = data
    document.dispatchEvent(event);
}

/**
 * @namespace      $h.screenRecorder
 * @memberof       $h
 * @author         Inswave
 * @description    디바이스(폰,테블릿)에 화면 녹화/녹음에 필요한 녹화, 저장, 취소, 일시정지 등에 API를 제공한다.
 */
if (typeof $h.screenRecorder !== "object") {
    $h.screenRecorder = {};
}

/**
 * @function      $h.screenRecorder.recordScreen
 * @description   option의 설정에 따라 화면 녹화를 시작한다.
 * @param         {Function} callback - 콜백함수
 * @param         {String} callback.statusCode - 코드
 * @param         {String} callback.msg - 메시지
 * @param         {Object} callback.data - 데이터
 * @param         {Object} options - object
 * @param         {String} options.fileName - 파일 이름
 * @param         {String} options.audio - 오디오 녹음 여부(true or false) Default: false
 * @param         {String} options.isInternal - 녹음 파일을 내부/외부 저장소중 저장할 곳을 설정 (true or false) Default: true / 내부 저장소 (Android only)
 * @param         {String} options.saveToGallery - 녹음 파일 앨범에 저장유무 (true,false)
 * @example
 * (async ()=>{
 * const options = {'fileName':'screenRecorderExample', 'isInternal':'true', 'audio':'false', 'saveToGallery':'true'};
 * const result = await $h.screenRecorder.recordScreen(options);
 * console.log(result);
 * })()
 */
$h.screenRecorder.recordScreen = async function recordScreen(options) {
    try {
        const methodName = recordScreen.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.screenRecorder, methodName, options);
        } else {
            return await $h.exec($h.ios.screenRecorder, methodName, options);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}

/**
 * @function      $h.screenRecorder.recordFinish
 * @description   화면 녹화를 종료 및 저장한다.
 * @return        {Object} result
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Object} result.data - 데이터
 * @return        {Object} result.data.filePath - 파일경로
 * @return        {Object} result.data.recordingTime - 녹화시간
 * @example
 * (async ()=>{
 * const result = await $h.screenRecorder.recordFinish();
 * console.log(result);
 * })()
 */
$h.screenRecorder.recordFinish = async function recordFinish() {
    try {
        const methodName = recordFinish.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.screenRecorder, methodName);
        } else {
            return await $h.exec($h.ios.screenRecorder, methodName);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}

/**
* @function      $h.screenRecorder.recordCancel
* @description   화면 녹화를 취소하고 파일은 생성하지 않는다.
* @return        {Object} result
* @return        {String} result.statusCode - 코드
* @return        {String} result.msg - 메시지
* @return        {Object} result.data - 데이터
* @example
* (async ()=>{
* const result = await $h.screenRecorder.recordCancel();
* console.log(result);
* })()
*/
$h.screenRecorder.recordCancel = async function recordCancel() {
    try {
        const methodName = recordCancel.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.screenRecorder, methodName);
        } else {
            return await $h.exec($h.ios.screenRecorder, methodName);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}

/**
* @function      $h.screenRecorder.recordPause
* @description   화면 녹화를 일시정지한다.
* @return        {Object} result
* @return        {String} result.statusCode - 코드
* @return        {String} result.msg - 메시지
* @return        {Object} result.data - 데이터
* @example
* (async ()=>{
* const result = await $h.screenRecorder.recordPause();
* console.log(result);
* })()
*/
$h.screenRecorder.recordPause = async function recordPause() {
    try {
        const methodName = recordPause.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.screenRecorder, methodName);
        } else {
            return await $h.exec($h.ios.screenRecorder, methodName);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}

/**
* @function      $h.screenRecorder.recordResume
* @description   일시정지된 녹화를 다시 시작한다.
* @return        {Object} result
* @return        {String} result.statusCode - 코드
* @return        {String} result.msg - 메시지
* @return        {Object} result.data - 데이터
* @example
* (async ()=>{
* const result = await $h.screenRecorder.recordResume();
* console.log(result);
* })()
*/
$h.screenRecorder.recordResume = async function recordResume() {
    try {
        const methodName = recordResume.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.screenRecorder, methodName);
        } else {
            return await $h.exec($h.ios.screenRecorder, methodName);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}

/**
* @function      $h.screenRecorder.recordStatus
* @description   녹화가 진행 중인지 아닌지 상태를 나타낸다.
* @return        {Object} result
* @return        {String} result.statusCode - 코드
* @return        {String} result.msg - 메시지
* @return        {Int} result.data - 데이터 (0:record, 1:stop, 2:pause)
* @example
* (async ()=>{
* const result = await $h.screenRecorder.recordStatus();
* console.log(result);
* })()
*/
$h.screenRecorder.recordStatus = async function recordStatus() {
    try {
        const methodName = recordStatus.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.screenRecorder, methodName);
        } else {
            return await $h.exec($h.ios.screenRecorder, methodName);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}

/**
* @function      $h.screenRecorder.deleteFile
* @description   녹화 파일을 삭제한다.
* @param         {Object} options - object
* @param         {String[]} options.deletefilePath - 파일경로
* @return        {Object} result
* @return        {String} result.statusCode - 코드
* @return        {String} result.msg - 메시지
* @return        {Object} result.data - 데이터
* @example
* (async ()=>{
* const options = {'deleteFilePath':['$filePath','$filePath','$filePath']}
* const result = await $h.screenRecorder.deleteFile(options);
* console.log(result);
* })()
*/
$h.screenRecorder.deleteFile = async function deleteFile(options) {
    try {
        const methodName = deleteFile.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.screenRecorder, methodName, options);
        } else {
            return await $h.exec($h.ios.screenRecorder, methodName, options);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}

/**
* @function      $h.screenRecorder.deleteAllFile
* @description   녹화된 파일 및 폴더를 전부 삭제한다.
* @param         {Object} options - object
* @param         {Bool} options.isInternal - 삭제할 파일 저장소 중 내부/외부 저장소 (Default: true) (Android only)
* @return        {Object} result
* @return        {String} result.statusCode - 코드
* @return        {String} result.msg - 메시지
* @return        {Object} result.data - 데이터
* @example
* (async ()=>{
* const options = {'isInternal':'true'};
* const result = await $h.screenRecorder.deleteAllFile(options);
* console.log(result);
* })()
*/
$h.screenRecorder.deleteAllFile = async function deleteAllFile(options) {
    try {
        const methodName = deleteAllFile.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.screenRecorder, methodName, options);
        } else {
            return await $h.exec($h.ios.screenRecorder, methodName, options);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}

/**
 * @namespace      $h.view
 * @memberof       $h
 * @author         Inswave
 * @description    toast, snacker, notification 같은 네이티브 뷰를 호출하는 API를 제공한다.
 */
if (typeof $h.view !== "object") {
    $h.view = {};
}

/**
* @function      $h.view.toast
* @description   message 를 팝업(toast)으로 보여준다.
* @param         {Object} options - object
* @param         {String} options.message - 팝업 (toast)로 보여줄 메세지
* @param         {Int}    options.time - 0: Short Time, 1: Long Time. (default: 0)
* @return        {Object} result
* @return        {String} result.statusCode - 코드
* @return        {String} result.msg - 메시지
* @return        {Object} result.data - 데이터
* @example
* (async ()=>{
* const opt = {"message": "Showing toast message.", "time" : 0};
* const result = await $h.view.toast(opt);
* console.log(result);
* })()
*/
$h.view.toast = async function toast(options) {
    try {
        const methodName = toast.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.view, methodName, options);
        } else {
            return await $h.exec($h.ios.view, methodName, options);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}

/**
* @function      $h.view.snackBar
* @description   message 를 팝업(SnackBar)으로 보여준다.
* @param         {Object} options - object
* @param         {String} options.message - 팝업 (SnackBar)로 보여줄 메세지.
* @param         {Int}    options.time - 0: Short Time, 1: Long Time. (default: 0 - action 이 있는 경우 해당 옵션은 무시한다.)
* @param         {Object} options.action - object
* @param         {Object} options.action.buttonText - 버튼텍스트
* @param         {Object} options.action.onClickEvent - 터치시 실행할 javascript 텍스트
* @param         {String} options.buttonText - SnackBar 상호작용 버튼에 보여질 텍스트.
* @param         {String} options.onClickEvent - 상호작용 버튼 클릭 시 실행 될 javascript.
* @return        {Object} result
* @return        {String} result.statusCode - 코드
* @return        {String} result.msg - 메시지
* @return        {Object} result.data - 데이터
* @example
* (async ()=>{
* const opt = {"message": "Showing snack message.", "time" : 0, action : { "buttonText" : "앱 종료", "onClickEvent" : "alert('종료');" } };
* const result = await $h.view.snackBar(opt);
* console.log(result);
* })()
*/
$h.view.snackBar = async function snackBar(options) {
    try {
        const methodName = snackBar.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.view, methodName, options);
        } else {
            return await $h.exec($h.ios.view, methodName, options);
        }
    } catch (e) {
        return {
            "statusCode": 3000,
            "msg": e.message,
            "data": null
        };
    }
}

/**
* @function      $h.view.notification
* @description   message 를 notification 으로 보여준다.
* @param         {Object} options - object
* @param         {String} options.title - Notification 에 보여줄 Title 문구.
* @param         {String} options.message - Notification 에 보여줄 Message 문구.
* @param         {String} options.icon - Notification 에 보여줄 Icon Image. (Base64 형태의 String 값.) (Android Only) <br/> ldpi: 48x48 px *0.75 <br/> mdpi: 64x64 px *1.00 <br/> hdpi: 96x96 px *1.50 <br/> xhdpi: 128x128 px *2.00 </br> xxhdpi: 192x192 px *3.00
* @param         {String} options.action - 실행 할 javascript.
* @return        {Object} result
* @return        {String} result.statusCode - 코드
* @return        {String} result.msg - 메시지
* @return        {Object} result.data - 데이터
* @example
* (async ()=>{
* const opt = {"title": "Notification Title", "message": "Showing notification message.", "icon" : "adsfdasfadsf==", action : "alert('종료');" };
* const result = await $h.view.notification(opt);
* console.log(result);
* })()
*/
$h.view.notification = async function notification(options) {
    try {
        const methodName = notification.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.view, methodName, options);
        } else {
            return await $h.exec($h.ios.view, methodName, options);
        }
    } catch (e) {
        return {
            statusCode: 3000,
            msg: e.message,
            data: null
        }
    }
}

/**
 * namespace      $h.websquare
 * memberof       $h
 * version        1.1.0
 * author         Inswave
 * description    WebSquare 플러그인을 추가하면 웹스퀘어에서 exceldownload함수 호출시 앱에 엑셀 저장기능을 제공한다.
 */
if (typeof $h.websquare !== "object") {
    $h.websquare = {};
}

$h.websquare.excelDownload = function excelDownload(success, fail, option) {
    try {
        const methodName = excelDownload.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            matrixMobile.exec($h.aos.webSquare, methodName, option).then((r) => {
                if (r.statusCode == 1000) {
                    success(r);
                } else {
                    fail(r);
                }
            }).catch((e) => {
                fail({
                    statusCode: 3000,
                    msg: e.message,
                    data: null
                });
            })
        } else {
            matrixMobile.exec($h.ios.webSquare, methodName, option).then((r) => {
                if (r.statusCode == 1000) {
                    success(r);
                } else {
                    fail(r);
                }
            }).catch((e) => {
                fail({
                    statusCode: 3000,
                    msg: e.message,
                    data: null
                });
            });
        }
    } catch (e) {
        console.log(e);
    }
}

/**
 * namespace      $h.inAppUpdate
 * memberof       $h
 * version        1.0.0
 * author         Inswave
 * description    inappupdate 기능을 플러그인함수로 제공한다.
 */
if (typeof $h.inAppUpdate !== "object") {
    $h.inAppUpdate = {};
}

/**
 * function       $h.inAppUpdate.checkOffline
 * description    offline mode로 실행중인지 아닌지 알려준다.
 * @return        {Object} result
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Object} result.data - 데이터
 * @example
 * (async ()=>{
 * const result = await $h.inAppUpdate.checkOffline();
 * console.log(result);
 * })()
 */
$h.inAppUpdate.checkOffline = async function checkOffline() {
    try {
        const methodName = checkOffline.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.inAppUpdate, methodName, []);
        } else {
            return {
                statusCode: 3000,
                code: "UNSUPPORTED_OS",
                msg: "This function is not supported on iOS.",
                data: null
            };
        }
    } catch (e) {
        return {
            statusCode: 3000,
            msg: e.message,
            data: null
        }
    }
}

/**
 * function       $h.inAppUpdate.checkRefreshUpdate
 * description    Refresh Update대상 파일 확인 후 결과값을 전달 받는다. (RefreshUpdate Policy가 켜져있을때만 동작)
 * @param         {Object} options - API parameter.
 * @param         {Boolean} options.restart : Refresh Update 확인 시 Resource 변경이 있으면 App을 종료하는 Dialog를 보여줄 지 Flag (Default : false)
 * @param         {String} options.restartMessage : restart Dialog에서 보여줄 문구 (비어있으면 Default Message 출력)
 * @param         {Boolean} options.progress : Refresh Update 확인 시 Native Progress를 보여줄 지 Flag (Default : false)
 * @param         {String} options.progressMessage : progress Dialog에서 보여줄 문구 (비어있으면 Default Message 출력)
 * @return        {Object} result
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Object} result.data - 데이터
 * @example
 * (async ()=>{
 * const options = {"progress" : true, "restart":true};
 * const result = await $h.inAppUpdate.checkRefreshUpdate(options);
 * console.log(result);
 * })()
 */
$h.inAppUpdate.checkRefreshUpdate = async function checkRefreshUpdate(options) {
    try {
        const methodName = checkRefreshUpdate.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.inAppUpdate, methodName, options);
        } else {
            return {
                statusCode: 3000,
                code: "UNSUPPORTED_OS",
                msg: "This function is not supported on iOS.",
                data: null
            };
        }
    } catch (e) {
        return {
            statusCode: 3000,
            msg: e.message,
            data: null
        };
    }
}

/**
 * function       $h.inAppUpdate.showServerSelect
 * description    Server Select 화면을 보여준다. 서버를 선택하면 matrixMobileSdk.init() 부터 다시 시작할 수 있도록 Native 에서 처리가 필요하다.
 * @return        {Object} result
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Object} result.data - 데이터
 * @example
 * (async ()=>{
 * const result = await $h.inAppUpdate.showServerSelect();
 * console.log(result);
 * })()
 */
$h.inAppUpdate.showServerSelect = async function showServerSelect() {
    try {
        const methodName = showServerSelect.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.inAppUpdate, methodName, {});
        } else {
            return {
                statusCode: 3000,
                code: "UNSUPPORTED_OS",
                msg: "This function is not supported on iOS.",
                data: null
            };
        }
    } catch (e) {
        return {
            statusCode: 3000,
            msg: e.message,
            data: null
        };
    }
}

/**
 * @namespace      $h.screenprotector
 * @memberof       $h
 * @author         Inswave
 * @description    웹뷰에 스크린샷,화면녹화를 막는다.
 */
if (typeof $h.screenprotector !== "object") {
    $h.screenprotector = {};
}

/**
* @function      $h.screenprotector.start
* @description   screenprotector를 실행한다. Android에 스크린샷,화면녹화기능을 막는다. iOS는 스크린샷,화면녹화시 화면을 덮어 컨텐츠 노출을 막는다.
* @return        {Object} result
* @return        {String} result.statusCode - 코드
* @return        {String} result.msg - 메시지
* @return        {Object} result.data - 데이터
* @example
* (async ()=>{
* const result = await $h.screenprotector.start();
* console.log(result);
* })()
*/
$h.screenprotector.start = async function start() {
    try {
        const methodName = start.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.screenProtector, methodName);
        } else {
            return await $h.exec($h.ios.screenProtector, methodName);
        }
    } catch (e) {
        return {
            statusCode: 3000,
            msg: e.message,
            data: null
        };
    }
}

/**
* @function      $h.screenprotector.stop
* @description   screenprotector를 중지한다.
* @return        {Object} result
* @return        {String} result.statusCode - 코드
* @return        {String} result.msg - 메시지
* @return        {Object} result.data - 데이터
* @example
* (async ()=>{
* const result = await $h.screenprotector.stop();
* console.log(result);
* })()
*/
$h.screenprotector.stop = async function stop() {
    try {
        const methodName = stop.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.screenProtector, methodName);
        } else {
            return await $h.exec($h.ios.screenProtector, methodName);
        }
    } catch (e) {
        console.log(e);
    }
}

/**
 * @namespace      $h.edgeagent
 * @memberof       $h
 * @author         Inswave
 * @description    EdgeManager와 연계되는 기능을 제공한다.
 */
if (typeof $h.edgeagent !== "object") {
    $h.edgeagent = {};
}

/**
 * @function      $h.edgeagent.userLogIn
 * @description   EdgeManager에 로그인한다.
 * @param         {Object} options - object
 * @param         {Object} options.userId - 사용자 ID
 * @param         {Object} options.userName - 사용자 이름
 * @param         {Object} options.departCode - 소속 코드
 * @param         {Object} options.duty - 직위
 * @param         {Object} options.position - 직급
 * @param         {Object} options.email - 사용자 E-Mail
 * @param         {Object} options.phoneNo - 전화번호
 * @return        {Object} result
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Object} result.data - 데이터
 * @example
 * (async ()=>{
 * const params = {"userId" : "10002", "userName" : "USER", "departCode" : "010101", "duty" : "팀장", "position" : "부장", "email" : "example@inswave.com", "phoneNo" : "010-000-0000"};
 * const result = await $h.edgeagent.userLogIn(params);
 * console.log(result);
 * })()
 */
$h.edgeagent.userLogIn = async function userLogIn(options) {
    try {
        const methodName = userLogIn.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.edgeAgent, methodName, options);
        } else {
            return await $h.exec($h.ios.edgeAgent, methodName, options);
        }
    } catch (e) {
        return {
            statusCode: 3000,
            msg: e.message,
            data: null
        }
    }
}

/**
 * @function      $h.edgeagent.userLogOut
 * @description   EdgeManager에 로그아웃한다.
 * @param         {Object} options - object
 * @param         {Object} options.userId - 사용자 ID
 * @return        {Object} result
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Object} result.data - 데이터
 * @example
 * (async ()=>{
 * const params = {"userId" : "10002"};
 * const result = await $h.edgeagent.userLogOut(params);
 * console.log(result);
 * })()
 */
$h.edgeagent.userLogOut = async function userLogOut(options) {
    try {
        const methodName = userLogOut.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.edgeAgent, methodName, options);
        } else {
            return await $h.exec($h.ios.edgeAgent, methodName, options);
        }
    } catch (e) {
        return {
            statusCode: 3000,
            msg: e.message,
            data: null
        }
    }
}

/**
 * @function      $h.edgeagent.getNewNotification
 * @description   읽지 않은 공지를 조회한다.
 * @param         {Object} options - object
 * @param         {Object} options.JsonObj - 공지 조회에 필요한 옵션 Json (사이트마다 정의)
 * @return        {Object} result
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Object} result.data - 데이터
 * @example
 * (async ()=>{
 * const params = {};
 * const result = await $h.edgeagent.getNewNotification(params);
 * console.log(result);
 * })()
 */
$h.edgeagent.getNewNotification = async function getNewNotification(options) {
    try {
        const methodName = getNewNotification.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.edgeAgent, methodName, options);
        } else {
            return await $h.exec($h.ios.edgeAgent, methodName, options);
        }
    } catch (e) {
        return {
            statusCode: 3000,
            msg: e.message,
            data: null
        }
    }
}

/**
 * @function      $h.edgeagent.getAllNotification
 * @description   모든 공지를 조회한다.
 * @param         {Object} options - object
 * @param         {Object} options.JsonObj - 공지 조회에 필요한 옵션 Json (사이트마다 정의)
 * @return        {Object} result
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Object} result.data - 데이터
 * @example
 * (async ()=>{
 * const params = {};
 * $h.edgeagent.getAllNotification(callback,params);
 */
$h.edgeagent.getAllNotification = async function getAllNotification(options) {
    try {
        const methodName = getAllNotification.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.edgeAgent, methodName, options);
        } else {
            return await $h.exec($h.ios.edgeAgent, methodName, options);
        }
    } catch (e) {
        return {
            statusCode: 3000,
            msg: e.message,
            data: null
        }
    }
}

/**
 * @function      $h.edgeagent.setNotificationRead
 * @description   전달된 공지 ID들을 읽음 처리한다.
 * @return        {Object} result
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Object[]} result.data - 데이터
 * @return        {Object} result.data.notiId - 읽음 공지 처리할 공지 ID
 * @param         {Object[]} options - 읽음 공지 처리할 공지 ID
 * @example
 * (async ()=>{
 * const params = [ { "notiId": 11111 }, { "notiId": 11112}] ;
 * const result = await $h.edgeagent.setNotificationRead(params);
 * console.log(result);
 * })()
 */
$h.edgeagent.setNotificationRead = async function setNotificationRead(options) {
    try {
        const methodName = setNotificationRead.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.edgeAgent, methodName, options);
        } else {
            return await $h.exec($h.ios.edgeAgent, methodName, options);
        }
    } catch (e) {
        return {
            statusCode: 3000,
            msg: e.message,
            data: null
        }
    }
}

/**
 * @function      $h.edgeagent.onMessageListener
 * @description   공지가 수신되었을때 호출될 함수를 등록한다.
 * @param         {Function} listener - 이벤트발생시 실행할 함수
 * @example
 * var listener = function(e){ console.log(e); };
 * $h.edgeagent.onMessageListener(listener);
 */
$h.edgeagent.onMessageListener = function (listener) {
    try {
        document.addEventListener('onEdgeManagerMessage', listener, false);
    } catch (e) {
        console.log(e);
    }
}

// event      $h.edgeagent.onMessageReceived
// description   EdgeManager Message를 받았을때 Event를 발생시킨다. (App에서 호출)
$h.edgeagent.onMessageReceived = function (data) {
    var event = new Event('onEdgeManagerMessage');
    event.data = data
    document.dispatchEvent(event);
}

/**
 * @function      $h.edgeagent.onEventListener
 * @description   user 이벤트가 수신되었을때 호출될 함수를 등록한다.
 * @param         {Function} listener - user 이벤트발생시 실행할 함수
 * @example
 * var listener = function(e){ console.log(e); };
 * $h.edgeagent.onEventListener(listener);
 */
$h.edgeagent.onEventListener = function (listener) {
    try {
        document.addEventListener('onEdgeManagerEvent', listener, false);
    } catch (e) {
        console.log(e);
    }
}

// event      $h.edgeagent.onEventReceived
// description   EdgeManager user Event를 받았을때 Event를 발생시킨다. (App에서 호출)
$h.edgeagent.onEventReceived = function (data) {
    var event = new Event('onEdgeManagerEvent');
    event.data = data
    document.dispatchEvent(event);
}

/**
 * @function      $h.edgeagent.getUserList
 * @description   사용자 리스트를 가져온다.
 * @param         {Object} options - object
 * @param         {Boolean} options.connectedOnly : 접속된 사용자 리스트만 가져올지 여부 (default : false)
 * @return        {Object} result
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Object} result.data - 데이터
 * @example
 * (async ()=>{
 * const params = {"connectedOnly" : true} ;
 * const result = await $h.edgeagent.getUserList(params);
 * console.log(result);
 * })()
 */
$h.edgeagent.getUserList = async function getUserList(options) {
    try {
        const methodName = getUserList.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.edgeAgent, methodName, options);
        } else {
            return await $h.exec($h.ios.edgeAgent, methodName, options);
        }
    } catch (e) {
        return {
            statusCode: 3000,
            msg: e.message,
            data: null
        }
    }
}

/**
 * @function      $h.edgeagent.getDeviceList
 * @description   Device 리스트를 가져온다.
 * @param         {Object} options - object
 * @param         {String} options.deptCode : 부서 코드 (비어있으면 모든 부서 선택)
 * @param         {Array} options.deviceType : 디바이스 종류 Array (ex. pinpad, passbook 등)
 * @return        {Object} result
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Object} result.data - 데이터
 * @example
 * (async ()=>{
 * const params = {"deptCode" : "122", "deviceType" : ["pinpad", "passbook"]} ;
 * const result = await $h.edgeagent.getDeviceList(params);
 * console.log(result);
 * })()
 */
$h.edgeagent.getDeviceList = async function getDeviceList(options) {
    try {
        const methodName = getDeviceList.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.edgeAgent, methodName, options);
        } else {
            return await $h.exec($h.ios.edgeAgent, methodName, options);
        }
    } catch (e) {
        return {
            statusCode: 3000,
            msg: e.message,
            data: null
        }
    }
}

/**
 * @function      $h.edgeagent.sendMessage
 * @description   특정 사용자(들)에게 메세지를 전달한다.
 * @param         {Object} options - object
 * @param         {Object} options.data : 전달할 데이터 (Json객체)
 * @param         {Array} options.receivers : 수신자들 (배열)
 * @return        {Object} result
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Object} result.data - 데이터
 * @example
 * (async ()=>{
 * const params = {"data" : {"test" : "test123"}, "receivers" : ["edgeID1", "edgeID2"]} ;
 * const result = await $h.edgeagent.sendMessage(params);
 * console.log(result);
 * })()
 */
$h.edgeagent.sendMessage = async function sendMessage(options) {
    try {
        const methodName = sendMessage.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.edgeAgent, methodName, options);
        } else {
            return await $h.exec($h.ios.edgeAgent, methodName, options);
        }
    } catch (e) {
        return {
            statusCode: 3000,
            msg: e.message,
            data: null
        }
    }
}

/**
 * @namespace       $h.textscanner
 * @memberof        $h
 * @author          Inswave
 * @description     이미지에서 텍스트를 추출하는 기능
 */
if (typeof $h.textscanner !== "object") {
    $h.textscanner = {};
}

/**
* @function      $h.textscanner.scan
* @description   이미지에서 텍스트를 추출한다.
* @param         {Object} options - object
* @param         {String} options.language - 언어 모델
* @param         {String} options.scanType - 이미지 소스 타입("camera", "photoLibrary", "documentScanner")
* @return        {Object} result - scan 결과
* @return        {String} result.statusCode - 코드
* @return        {String} result.msg - 메시지
* @return        {Object} result.data - 데이터
* @example
* (async ()=>{
    const options = { "language": "ko-KR", "scanType": "camera"};
    const result = await $h.textscanner.scan(options);
    console.log(result);
})();
*/
$h.textscanner.scan = async function scan(options) {
    try {
        const methodName = scan.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.textScanner, methodName, options);
        } else {
            return await $h.exec($h.ios.textScanner, methodName, options);
        }
    } catch (e) {
        return {
            statusCode: 3000,
            msg: e.message,
            data: null
        }
    }
};


/**
 * @namespace       $h.livebarcode
 * @memberof        $h
 * @author          Inswave
 * @description     multi barcode recognize function
 */
if (typeof $h.livebarcode !== "object") {
    $h.livebarcode = {};
}

/**
* @function      $h.livebarcode.start
* @description   start camera
* @param         {Object} options - object
* @param         {String} minLength - Minimum text length for recognition (false positive prevention) / default: 0
* @return        {Object} result
* @return        {String} result.statusCode - 코드
* @return        {String} result.msg - 메시지
* @return        {Object} result.data - 데이터
* @example
* (async ()=>{
* const option = {"minLength": "8"};
* const result = await $h.livebarcode.start(option)
* console.log(result);
* })()
*/
$h.livebarcode.start = async function start(option) {
    try {
        const methodName = start.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.livebarcode, methodName, option);
        } else {
            return await $h.exec($h.ios.livebarcode, methodName, option);
        }
    } catch (e) {
        return {
            statusCode: 3000,
            msg: e.message,
            data: null
        }
    }
};

/**
 * @namespace       $h.flutter
 * @memberof        $h
 * @author          Inswave
 * @description     flutter action 실행
 */
$h.flutter = {};

/**
 * @function      $h.flutter.exec
 * @description   flutter action 실행
 * @param         {String} action - action 이름
 * @param         {Object} params - params 파라미터
 * @return        {Object} result
 * @return        {String} result.statusCode - 코드
 * @return        {String} result.msg - 메시지
 * @return        {Object} result.data - 데이터
 * @example
 * (async ()=>{
 * const option = {"action": "action", "params": {"param1": "param1"}};
 * const result = await $h.flutter.exec(option)
 * console.log(result);
 * })()
 */
$h.flutter.exec = async function (options) {
    try {
        return await window.matrixMobile.execFlutter(options);
    } catch (e) {
        return {
            statusCode: 3000,
            msg: e.message,
            data: null
        }
    }
};

/**
 * @namespace       $h.host
 * @memberof        $h
 * @description     host custom plugin action execution
 */
$h.host = {};

/**
 * @function      $h.host.exec
 * @description   execute a Flutter/RN host custom plugin handler
 * @param         {String} service - host plugin service name
 * @param         {String} action - action name
 * @param         {Object} params - action parameters
 * @return        {Object} result
 */
$h.host.exec = async function (service, action, params) {
    try {
        return await window.matrixMobile.execFlutter({
            service: service,
            action: action,
            params: params || {}
        });
    } catch (e) {
        return {
            statusCode: 3000,
            msg: e.message,
            data: null
        }
    }
};

/**
 * @namespace      $h.debugtools
 * @description    Flutter Debug Tools 제어
 */
if (typeof $h.debugtools !== "object") {
    $h.debugtools = {};
}

$h.debugtools.show = async function show(option) {
    try {
        const methodName = show.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.debugtools, methodName, option);
        } else {
            return await $h.exec($h.ios.debugtools, methodName, option);
        }
    } catch (e) {
        return {
            statusCode: 3000,
            msg: e.message,
            data: null
        }
    }
};

$h.debugtools.hide = async function hide(option) {
    try {
        const methodName = hide.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.debugtools, methodName, option);
        } else {
            return await $h.exec($h.ios.debugtools, methodName, option);
        }
    } catch (e) {
        return {
            statusCode: 3000,
            msg: e.message,
            data: null
        }
    }
};

$h.debugtools.toggle = async function toggle(option) {
    try {
        const methodName = toggle.name;
        if (navigator.userAgent.toLowerCase().includes("android")) {
            return await $h.exec($h.aos.debugtools, methodName, option);
        } else {
            return await $h.exec($h.ios.debugtools, methodName, option);
        }
    } catch (e) {
        return {
            statusCode: 3000,
            msg: e.message,
            data: null
        }
    }
};
