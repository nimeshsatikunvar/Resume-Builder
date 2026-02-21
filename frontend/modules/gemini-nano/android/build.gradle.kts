plugins {
    alias(libs.plugins.androidLibrary)
    alias(libs.plugins.jetbrainsKotlinAndroid)
}

android {
    namespace = "com.resumebuilder.gemininano"
    compileSdk = 34

    defaultConfig {
        minSdk = 24
        targetSdk = 34
    }

    buildTypes {
        release {
            isMinifyEnabled = false
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_11
        targetCompatibility = JavaVersion.VERSION_11
    }
}

dependencies {
    implementation("com.facebook.react:react-android")
    implementation(project(":expo-modules-core"))

    implementation(libs.ml.kit.genai)
    implementation(libs.guava)
    implementation(libs.kotlinx.coroutines.android)
}
