import java.io.File

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

// Web и Android получают версию из одного файла в репозитории.
val versionSource = rootProject.projectDir.parentFile.resolve("js/version.js").readText()
val codeMatch = Regex("versionCode:\\s*(\\d+)").find(versionSource)
    ?: error("versionCode отсутствует в js/version.js")
val appVersionCode = codeMatch.groupValues[1].toInt()
require(appVersionCode in 1..2100000000) { "Недопустимый versionCode" }
val nameMatch = Regex("versionName:\\s*'([0-9]+\\.[0-9]+\\.[0-9]+)'").find(versionSource)
    ?: error("versionName отсутствует или некорректен в js/version.js")
val appVersionName = nameMatch.groupValues[1]

val keystoreFileEnv: String? = System.getenv("KEYSTORE_FILE")?.takeIf { it.isNotBlank() }
val keystorePasswordEnv: String? = System.getenv("KEYSTORE_PASSWORD")
val keyAliasEnv: String? = System.getenv("KEY_ALIAS")
val keyPasswordEnv: String? = System.getenv("KEY_PASSWORD")
val hasReleaseSigning = keystoreFileEnv != null &&
    !keystorePasswordEnv.isNullOrEmpty() &&
    !keyAliasEnv.isNullOrEmpty() &&
    !keyPasswordEnv.isNullOrEmpty() &&
    File(keystoreFileEnv).exists()

android {
    namespace = "ru.dimaa.rodnichok"
    compileSdk = 35

    defaultConfig {
        applicationId = "ru.dimaa.rodnichok"
        minSdk = 24
        targetSdk = 35
        versionCode = appVersionCode
        versionName = appVersionName
    }

    signingConfigs {
        if (hasReleaseSigning) {
            create("release") {
                storeFile = File(keystoreFileEnv!!)
                storePassword = keystorePasswordEnv
                keyAlias = keyAliasEnv
                keyPassword = keyPasswordEnv
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
            if (hasReleaseSigning) {
                signingConfig = signingConfigs.getByName("release")
            }
        }
        debug {
            isMinifyEnabled = false
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    packaging {
        resources {
            excludes += setOf(
                "META-INF/LICENSE*",
                "META-INF/NOTICE*",
                "META-INF/*.kotlin_module"
            )
        }
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("androidx.activity:activity-ktx:1.9.3")
    implementation("androidx.webkit:webkit:1.12.1")
}

val syncWebAssets by tasks.registering(Sync::class) {
    val repoRoot = rootProject.projectDir.parentFile
    from(repoRoot) {
        include(
            "index.html",
            "privacy.html",
            "favicon.svg",
            "css/**",
            "js/**",
            "assets/**"
        )
        exclude(
            "assets/icon-512.png",
            "screenshots/**"
        )
    }
    into(layout.projectDirectory.dir("src/main/assets/www"))
}

tasks.named("preBuild") {
    dependsOn(syncWebAssets)
}
