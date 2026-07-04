# Glassly Water - ProGuard / R8 rules
# Standard Android R8/ProGuard only. No third-party obfuscation.

# Keep React Native / Hermes runtime
-keep class com.facebook.react.** { *; }
-keep class com.facebook.hermes.** { *; }
-keep class com.facebook.jni.** { *; }

# Keep Expo modules
-keep class expo.modules.** { *; }
-keep class versioned.host.exp.exponent.** { *; }

# AsyncStorage
-keep class com.reactnativecommunity.asyncstorage.** { *; }

# Keep annotations
-keepattributes *Annotation*
-keepattributes SourceFile,LineNumberTable

# Suppress common warnings
-dontwarn com.facebook.react.**
-dontwarn expo.modules.**
-dontwarn okhttp3.**
-dontwarn okio.**
