plugins {
    alias(libs.plugins.androidApplication)
    alias(libs.plugins.jetbrainsKotlinAndroid)
    id("com.facebook.react")
}

android {
    namespace = "com.resumebuilder"
    compileSdk = 34

    defaultConfig {
        applicationId = "com.resumebuilder"
        minSdk = 24
        targetSdk = 34
        versionCode = 1
        versionName = "1.0"
    }

    signingConfigs {
        create("debug") {
            storeFile = file("debug.keystore")
            storePassword = "android"
            keyAlias = "androiddebugkey"
            keyPassword = "android"
        }
    }

    buildTypes {
        debug {
            signingConfig = signingConfigs.getByName("debug")
        }
        release {
            signingConfig = signingConfigs.getByName("debug")
            isMinifyEnabled = false
            proguardFiles(getDefaultProguardFile("proguard-android.txt"), "proguard-rules.pro")
        }
    }
}

dependencies {
    implementation("com.facebook.react:react-android")

    // Explicitly add common dependencies that might be missing or version-conflicted
    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.appcompat)
    implementation(libs.com.google.android.material)

    if (project.ext.has("hermesEnabled") && project.ext.get("hermesEnabled").toString().toBoolean()) {
        implementation("com.facebook.react:hermes-android")
    } else {
        implementation(libs.jsc.android)
    }
}

// React Native configuration
react {
    autolinkLibrariesWithApp()
}
