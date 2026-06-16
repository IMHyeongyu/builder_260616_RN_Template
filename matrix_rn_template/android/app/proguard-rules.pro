# Matrix Mobile React Native Template ProGuard Rules

# React Native
-keep class com.facebook.react.** { *; }
-keep class com.facebook.hermes.** { *; }
-keep class com.facebook.jni.** { *; }
-dontwarn com.facebook.**

# Matrix RN Plugin
-keep class matrix.rn.plugin.** { *; }

# Application class
-keep class com.matrixrntemplate.** { *; }

# Kotlin
-keep class kotlin.** { *; }
-keep class kotlinx.** { *; }
-dontwarn kotlin.**
-dontwarn kotlinx.**

# General Android
-keepattributes *Annotation*
-keepattributes Signature
-keepattributes InnerClasses
-keepattributes SourceFile
-keepattributes LineNumberTable

# Parcelable
-keepclassmembers class * implements android.os.Parcelable {
    static ** CREATOR;
}

# Serializable
-keepnames class * implements java.io.Serializable
-keepclassmembers class * implements java.io.Serializable {
    static final long serialVersionUID;
    private static final java.io.ObjectStreamField[] serialPersistentFields;
    !static !transient <fields>;
    !private <fields>;
    !private <methods>;
    private void writeObject(java.io.ObjectOutputStream);
    private void readObject(java.io.ObjectInputStream);
    java.lang.Object writeReplace();
    java.lang.Object readResolve();
}

# Suppress warnings
-dontwarn javax.annotation.**
-dontwarn javax.inject.**
-dontwarn sun.misc.**

# ========================= #
# Matrix Mobile Core Classes
# ========================= #

# Kotlin Extension Functions (Critical for Release builds)
-keep class matrix.mobile.utils.GsonExtensionsKt { *; }
-keep class matrix.mobile.utils.** { *; }
-keep class matrix.mobile.extension.** { *; }

# Core Plugin Framework
-keep class * extends matrix.mobile.view.core.CorePlugin
-keep class matrix.mobile.view.core.CorePlugin { public protected *; }
-keep class matrix.mobile.view.core.PluginManager { public protected *; }
-keep class matrix.mobile.view.core.PluginResult { public protected *; }
-keep class matrix.mobile.view.core.PluginResult$Companion { *; }
-keep class matrix.mobile.view.core.PluginResult$Status { *; }
-keep class matrix.mobile.view.core.CallbackContext { *; }

# Core WebView & Interface
-keep class matrix.mobile.view.core.CoreWebViewImpl { *; }
-keep interface matrix.mobile.view.core.CoreWebViewEngine { *; }
-keep interface matrix.mobile.view.core.CoreInterface { *; }
-keep interface matrix.mobile.view.core.CoreWebView { *; }

# MatrixMobile Main
-keep class matrix.mobile.MatrixMobile { *; }
-keep interface matrix.mobile.MatrixMobileCallback { *; }

# Config & Model classes
-keep class matrix.mobile.base.** { *; }
-keep class matrix.mobile.config.** { *; }
-keep class matrix.mobile.generated.** { *; }
-keep class matrix.mobile.model.** { *; }
-keep class matrix.mobile.unmanaged.** { *; }

# WebView Bridge
-keep class matrix.mobile.view.webview.MatrixMobileChromeClient { public *; }
-keep class matrix.mobile.view.webview.MatrixMobileWebViewClient { public *; }
-keep class matrix.mobile.view.webview.MatrixMobileBridge { public *; }

# Kotlin Metadata
-keepattributes *Annotation*
-keepattributes Signature
-keepattributes InnerClasses
-keepattributes SourceFile
-keepattributes LineNumberTable

# Kotlin Reflection
-keep class kotlin.Metadata { *; }
-keepclassmembers class ** {
    @kotlin.jvm.JvmStatic <methods>;
}

# Gson Serialization
-keep class com.google.gson.** { *; }
-keep class * implements com.google.gson.TypeAdapter
-keep class * implements com.google.gson.TypeAdapterFactory
-keep class * implements com.google.gson.JsonSerializer
-keep class * implements com.google.gson.JsonDeserializer

# Room Database
-keep class * extends androidx.room.RoomDatabase
-keep @androidx.room.Entity class *
-dontwarn androidx.room.paging.**

# ========================= #
# Matrix Native Plugins
# ========================= #

# ZXing Barcode Scanner (로컬 AAR)
-dontwarn com.google.zxing.**
-keep class com.google.zxing.** { *; }

# Android Drawing Library (로컬 AAR)
-dontwarn com.divyanshu.draw.**
-keep class com.divyanshu.draw.** { *; }

# ML Kit
-dontwarn com.google.mlkit.**
-keep class com.google.mlkit.** { *; }

# UCrop
-dontwarn com.yalantis.ucrop.**
-keep class com.yalantis.ucrop.** { *; }

# CameraX
-dontwarn androidx.camera.**
-keep class androidx.camera.** { *; }

# Compose
-dontwarn androidx.compose.**
-keep class androidx.compose.** { *; }
