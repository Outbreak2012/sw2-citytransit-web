# Add project specific ProGuard rules here.
# You can control the set of applied configuration files using the
# proguardFiles setting in build.gradle.
#
# For more details, see
#   http://developer.android.com/guide/developing/tools/proguard.html

# Preserve line number information for debugging stack traces
-keepattributes SourceFile,LineNumberTable

# Hide the original source file name
-renamesourcefileattribute SourceFile

# ==================== CAPACITOR ====================
# Keep Capacitor classes
-keep class com.getcapacitor.** { *; }
-keep class com.capacitorjs.** { *; }
-keep @com.getcapacitor.annotation.CapacitorPlugin public class * {
    @com.getcapacitor.annotation.PermissionCallback <methods>;
    @com.getcapacitor.annotation.ActivityCallback <methods>;
}

# Keep JavaScript interfaces for WebView
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}

# ==================== CAPACITOR PLUGINS ====================
# Camera
-keep class com.capacitorjs.plugins.camera.** { *; }

# Geolocation
-keep class com.capacitorjs.plugins.geolocation.** { *; }

# Push Notifications
-keep class com.capacitorjs.plugins.pushnotifications.** { *; }

# Local Notifications
-keep class com.capacitorjs.plugins.localnotifications.** { *; }

# Haptics
-keep class com.capacitorjs.plugins.haptics.** { *; }

# Native Biometric
-keep class com.nicotaba.capacitor.NativeBiometric.** { *; }

# ==================== GOOGLE SERVICES ====================
-keep class com.google.firebase.** { *; }
-keep class com.google.android.gms.** { *; }

# ==================== GSON/JSON ====================
-keepattributes Signature
-keepattributes *Annotation*
-keep class sun.misc.Unsafe { *; }
-keep class com.google.gson.** { *; }

# ==================== WEBKIT ====================
-keep class android.webkit.** { *; }
-keep class androidx.webkit.** { *; }

# ==================== APP SPECIFIC ====================
# Keep CityTransit app classes
-keep class com.citytransit.app.** { *; }

# Don't warn about missing optional dependencies
-dontwarn org.conscrypt.**
-dontwarn org.bouncycastle.**
-dontwarn org.openjsse.**
