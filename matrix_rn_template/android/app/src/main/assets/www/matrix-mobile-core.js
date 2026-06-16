(function () {
    'use strict';

    const isIOS = typeof window.webkit !== 'undefined' && navigator.userAgent.indexOf('Android') === -1;
    const isAndroid = !isIOS;

    // Core MatrixMobile Object
    class MatrixMobile {
        constructor() {
            this.version = window.matrixMobileVersion || '1.0.0';
            this.platformId = isIOS ? 'ios' : 'android';
            this.callbackId = 0;
            this.callbacks = new Map();
            this.ready = false;
            this.eventHandlers = new Map();
            this.bridgeSecret = null;
            this.initBridge();
        }

        // Initialize platform-specific bridge
        initBridge() {
            if (isIOS) {
                this.bridge = window.webkit?.messageHandlers?.matrixMobile;
                if (!this.bridge) {
                    console.error('iOS webkit messageHandlers not found');
                    return;
                }
            } else {
                // Android webkit postMessage 또는 javascriptInterface
                this.bridge = window.matrixMobileReady || window._matrixMobileNative;
                if (!this.bridge) {
                    console.error('Android bridge not found');
                    return;
                }

                if (window._matrixMobileNative) {
                    // JS Interface (기존 방식 유지 가능)
                    this.bridgeSecret = +window._matrixMobileNative.jsInit(location.origin, 3);
                } else {
                    const payload = {
                        action: "jsInit",
                        origin: location.origin,
                        defaultValue: 3
                    };
                    // postMessage 방식
                    window.matrixMobileReady.postMessage(JSON.stringify(payload));
                }
            }

            this.setupEvents();
            this.ready = true;

            //this.bridgeSecret = prompt('', 'gap_init:' + 1);
            //this.fireEvent('matrixMobileReady');
        }

        // Unified postMessage for both platforms
        postMessage(service, action, args, callbackId) {
            const bridgeSecret = Number(this.bridgeSecret);
            const argsArray = Array.isArray(args) ? args : (args ? [args] : []);
            const argsJson = JSON.stringify(argsArray);
            const message = {
                "bridgeSecret": bridgeSecret,
                "service": service,
                "action": action,
                "callbackId": callbackId,
                "args": argsJson
            };

            if (isIOS) {
                // iOS format: [callbackId, service, action, args]
                this.bridge.postMessage([callbackId, service, action, argsArray]);
            } else {
                // Android format: JSON string or object
                if (typeof this.bridge.postMessage === 'function') {
                    //console.log("js - usePostMessage");
                    this.bridge.postMessage(JSON.stringify(message));
                } else {
                    // Javascript Interface 방식
                    const result = this.bridge.exec?.(bridgeSecret, service, action, callbackId, argsJson);
                    if (result != null && result !== '') {
                        this.handleCallback(callbackId, true, result, false);
                    }
                }
            }
        }

        // Main exec function
        exec(service, action, args, listener) {
            return new Promise((resolve, reject) => {
                if (!this.ready || !this.bridge) {
                    reject(new Error('Bridge not ready'));
                    return;
                }

                const callbackId = `${service}_${this.callbackId++}`;
                const callback = { resolve, reject, listener, timestamp: Date.now() };
                this.callbacks.set(callbackId, callback);

                try {
                    this.postMessage(service, action, args, callbackId);
                } catch (error) {
                    this.callbacks.delete(callbackId);
                    reject(error);
                }
            });
        }

        // Handle callback from native
        handleCallback(callbackId, success, result, keepCallback) {
            const callback = this.callbacks.get(callbackId);
            if (!callback) {
                console.warn(`Callback not found: ${callbackId}`);
                return;
            }

            let json;
            if (typeof result === "string") {
                try {
                    json = JSON.parse(result);
                } catch (e) {
                    const idx = result.indexOf('{');
                    if (idx > 0) {
                        try { json = JSON.parse(result.substring(idx)); } catch (e2) { json = null; }
                    }
                }
            } else {
                json = result;
            }

            if (keepCallback) {
                // keepCallback=true means more results are coming, don't resolve/reject yet
                if (typeof callback.listener === 'function') {
                    callback.listener(json);
                }
                // Don't delete callback even without listener - final result will come later
            } else {
                // Final result, resolve or reject based on success
                this.callbacks.delete(callbackId);

                // do not use reject
                callback.resolve(json);
            }
        }

        // Event system
        on(event, handler) {
            if (!this.eventHandlers.has(event)) {
                this.eventHandlers.set(event, new Set());
            }
            this.eventHandlers.get(event).add(handler);
            return () => this.off(event, handler);
        }

        off(event, handler) {
            const handlers = this.eventHandlers.get(event);
            if (handlers) {
                handlers.delete(handler);
            }
        }

        once(event, handler) {
            const wrappedHandler = (...args) => {
                handler(...args);
                this.off(event, wrappedHandler);
            };
            return this.on(event, wrappedHandler);
        }

        fireDocumentEvent(event, data) {
            // setupEvents 의 document 리스너가 dispatchEvent → fireDocumentEvent 재진입을
            // 일으켜 핸들러가 중복 호출되는 문제를 막는다 (backbutton 등 라이프사이클 이벤트
            // 무한 재귀 방지).
            if (!this._firingEvents) this._firingEvents = new Set();
            if (this._firingEvents.has(event)) return;
            this._firingEvents.add(event);
            try {
                const handlers = this.eventHandlers.get(event);
                if (handlers) {
                    handlers.forEach(handler => {
                        try {
                            handler(data);
                        } catch (error) {
                            console.error(`Error in event handler for ${event}:`, error);
                        }
                    });
                }

                // Also fire as DOM event
                const customEvent = new CustomEvent(event, { detail: data });
                document.dispatchEvent(customEvent);
            } finally {
                this._firingEvents.delete(event);
            }
        }

        // Setup lifecycle events
        setupEvents() {
            // $h 이벤트로 필요할때 추가
            const events = ['pause', 'resume', 'backbutton', 'menubutton', 'volumeup', 'volumedown'];

            events.forEach(event => {
                document.addEventListener(event, (e) => {
                    this.fireDocumentEvent(event, e.detail || e);
                }, false);
            });

            // postMessage handler
            if (isAndroid && window.matrixMobileReady) {
                this.bindPostMessage();
            }
        }

        // 기능검증 테스트용 javasctipt to flutter
        // javascript -> native -> flutter -> native -> javascript
        // javascript에서 MatrixFlutterBridgePlugin 클래스로 데이터 전달하여 flutter로 데이터 전달
        // flutter에서 MatrixFlutterBridgePlugin 클래스로 데이터 전달하여 javascript로 데이터 전달
        // params는 json 객체로 제한
        // action은 실행시킬 method명으로 string으로 전달
        // exam : execFlutter({ "action": "test", "params": { "name": "test", "age": 10 } });
        execFlutter(options) {
            if (isIOS) {
                return this.exec("MatrixFlutterBridgePlugin", "sendToFlutter", options);
            } else {
                return this.exec("MatrixFlutterBridgePlugin", "sendToFlutter", options);
            }
        }

        // Get platform info
        getPlatform() {
            return {
                platform: this.platformId,
                version: this.version,
                ready: this.ready,
                isIOS,
                isAndroid
            };
        }

        // android only
        bindPostMessage() {
            // android postmessage
            if (window.matrixMobileReady && typeof window.matrixMobileReady.postMessage === "function") {
                // Use arrow function to preserve 'this' context
                window.matrixMobileReady.onmessage = (e) => {
                    try {
                        const msg = JSON.parse(e.data);
                        if (msg.action == "jsInit") {
                            this.bridgeSecret = msg.bridgeSecret;
                            console.log("js - bridgeSecret initialized via postMessage: " + this.bridgeSecret);
                            return;
                        } else if (msg.action == "matrixMobileReady") {
                            const payload = msg.payload;
                            const callbackId = msg.callbackId;
                            const keepCallback = msg.keepCallback || false;

                            // Determine success status
                            // If keepCallback=true and payload is "No result", this is intermediate - don't treat as error
                            let status = false;
                            try {
                                const parsed = JSON.parse(payload);
                                // Status is success if statusCode=1000, or if this is intermediate NO_RESULT
                                status = parsed.statusCode === 1000 || (keepCallback && payload.includes("No result"));
                            } catch (err) {
                                // If parse fails and keepCallback=true with "No result", it's intermediate
                                status = keepCallback && payload.includes("No result");
                            }

                            this.handleCallback(callbackId, status, payload, keepCallback);
                        }
                    } catch (e) {
                        console.error("bindPostMessage error:", e);
                    }
                };
            }
        }

        callbackFromNative(callbackId, success, status, args, keepCallback) {
            const result = (args && args.length > 0) ? args[0] : null;
            this.handleCallback(callbackId, success, result, keepCallback || false);
        }
    }

    // Native callback handlers (called from native side)
    // iOS에서 web에 데이터 전달시 eval 필요
    window.matrixMobileCallback = function (callbackId, success, result, keepCallback) {
        if (window.matrixMobile) {
            window.matrixMobile.handleCallback(callbackId, success, result, keepCallback);
        }
    };
    // Initialize MatrixMobile
    const matrixMobile = new MatrixMobile();

    // Make it globally available
    window.matrixMobile = matrixMobile;

    matrixMobile.fireDocumentEvent('matrixMobileReady');
    console.log(`MatrixMobile ${matrixMobile.version} initialized on ${matrixMobile.platformId}`);
})();