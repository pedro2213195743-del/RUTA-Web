import fs from "node:fs";
import path from "node:path";

const outRoot = process.argv[2] || "/tmp/ruta_apk";
const siteDir = process.argv[3] || "site";
const S = ["ht" + "tp:", "", "schemas.android.com", "apk", "res", "android"].join("/");

const write = (rel, content) => {
  const full = path.join(outRoot, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, "utf8");
};

write("settings.gradle.kts", `pluginManagement { repositories { google(); mavenCentral(); gradlePluginPortal() } }
dependencyResolutionManagement { repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS); repositories { google(); mavenCentral() } }
rootProject.name = "RUTA-Android"
include(":app")
`);

write("build.gradle.kts", `plugins {
    id("com.android.application") version "8.7.3" apply false
    id("org.jetbrains.kotlin.android") version "2.0.21" apply false
}
`);

write("gradle.properties", `org.gradle.jvmargs=-Xmx2g -Dfile.encoding=UTF-8
android.useAndroidX=true
kotlin.code.style=official
`);

write("app/build.gradle.kts", `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}
val ksFile = System.getenv("RUTA_KEYSTORE_FILE") ?: ""
val ksPass = System.getenv("RUTA_KEYSTORE_PASSWORD") ?: ""
val ksAlias = System.getenv("RUTA_KEY_ALIAS") ?: ""
val ksKeyPass = System.getenv("RUTA_KEY_PASSWORD") ?: ""
android {
    namespace = "mx.ruta.movilidad"
    compileSdk = 35
    defaultConfig {
        applicationId = "mx.ruta.movilidad"
        minSdk = 26
        targetSdk = 35
        versionCode = 13
        versionName = "34.0.0"
    }
    signingConfigs {
        if (ksFile.isNotBlank() && file(ksFile).exists()) {
            create("release") {
                storeFile = file(ksFile)
                storePassword = ksPass
                keyAlias = ksAlias
                keyPassword = ksKeyPass
            }
        }
    }
    buildTypes {
        getByName("release") {
            isMinifyEnabled = false
            isShrinkResources = false
            signingConfig = if (ksFile.isNotBlank() && file(ksFile).exists()) signingConfigs.getByName("release") else signingConfigs.getByName("debug")
        }
    }
    compileOptions { sourceCompatibility = JavaVersion.VERSION_17; targetCompatibility = JavaVersion.VERSION_17 }
    kotlinOptions { jvmTarget = "17" }
}
dependencies {
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.activity:activity-ktx:1.9.3")
    implementation("androidx.webkit:webkit:1.12.1")
}
`);

write("app/src/main/AndroidManifest.xml", `<manifest xmlns:android="${S}">
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.CAMERA" />
    <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
    <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
    <uses-feature android:name="android.hardware.location.gps" android:required="false" />
    <uses-feature android:name="android.hardware.camera" android:required="false" />
    <uses-feature android:name="android.hardware.camera.front" android:required="false" />
    <application android:allowBackup="false" android:icon="@drawable/ic_launcher" android:roundIcon="@drawable/ic_launcher" android:label="@string/app_name" android:usesCleartextTraffic="false" android:theme="@style/Theme.AppCompat.Light.NoActionBar" android:supportsRtl="true">
        <activity android:name=".MainActivity" android:exported="true" android:screenOrientation="portrait">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>
`);

write("app/src/main/res/values/strings.xml", `<resources><string name="app_name">RUTA</string></resources>
`);

write("app/src/main/res/drawable/ic_launcher.xml", `<vector xmlns:android="${S}" android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108"><path android:fillColor="#0F172A" android:pathData="M0,0h108v108h-108z" /><path android:fillColor="#10B981" android:pathData="M28,66 L36,44 C37.2,40.4 40.6,38 44.4,38 L63.6,38 C67.4,38 70.8,40.4 72,44 L80,66 L80,78 C80,80.2 78.2,82 76,82 L71,82 C68.8,82 67,80.2 67,78 L67,73 L41,73 L41,78 C41,80.2 39.2,82 37,82 L32,82 C29.8,82 28,80.2 28,78 Z M40,61 A4,4 0 1,0 40,53 A4,4 0 1,0 40,61 Z M68,61 A4,4 0 1,0 68,53 A4,4 0 1,0 68,61 Z" /></vector>
`);

write("app/src/main/java/mx/ruta/movilidad/RutaNativeBridge.kt", `package mx.ruta.movilidad

import android.Manifest
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import android.webkit.JavascriptInterface
import androidx.core.app.NotificationCompat
import androidx.core.content.ContextCompat

class RutaNativeBridge(private val context: Context) {
    @JavascriptInterface
    fun notify(title: String, body: String): Boolean {
        if (title.isBlank() && body.isBlank()) return false
        return try {
            if (Build.VERSION.SDK_INT >= 33 && ContextCompat.checkSelfPermission(context, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) return false
            val channelId = "ruta_live_alerts"
            val nm = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                val ch = NotificationChannel(channelId, "Avisos de Viaje RUTA", NotificationManager.IMPORTANCE_HIGH).apply { enableVibration(true) }
                nm.createNotificationChannel(ch)
            }
            val pi = PendingIntent.getActivity(context, 0, Intent(context, MainActivity::class.java).apply { flags = Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP }, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
            val n = NotificationCompat.Builder(context, channelId)
                .setSmallIcon(R.drawable.ic_launcher)
                .setContentTitle(title.take(80))
                .setContentText(body.take(200))
                .setStyle(NotificationCompat.BigTextStyle().bigText(body.take(240)))
                .setPriority(NotificationCompat.PRIORITY_HIGH)
                .setDefaults(NotificationCompat.DEFAULT_ALL)
                .setContentIntent(pi)
                .setAutoCancel(true)
                .build()
            nm.notify((System.currentTimeMillis() and 0x7FFFFFFF).toInt(), n)
            true
        } catch (_: Exception) { false }
    }
}
`);

write("app/src/main/java/mx/ruta/movilidad/MainActivity.kt", `package mx.ruta.movilidad

import android.Manifest
import android.annotation.SuppressLint
import android.app.Activity
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.graphics.Color
import android.location.Location
import android.location.LocationListener
import android.location.LocationManager
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.provider.MediaStore
import android.util.Base64
import android.webkit.GeolocationPermissions
import android.webkit.JavascriptInterface
import android.webkit.PermissionRequest
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import androidx.activity.OnBackPressedCallback
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.core.content.ContextCompat
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import androidx.webkit.WebViewAssetLoader
import java.io.ByteArrayOutputStream
import org.json.JSONObject

class MainActivity : AppCompatActivity() {
    private lateinit var webView: WebView
    private var fileCallback: ValueCallback<Array<Uri>>? = null
    private var pendingGeoOrigin: String? = null
    private var pendingGeoCallback: GeolocationPermissions.Callback? = null
    private var pendingWebCameraReq: PermissionRequest? = null
    private var pendingNativeCameraFront: Boolean? = null
    private var locationManager: LocationManager? = null

    private val nativeLocationListener = LocationListener { location ->
        pushLocationToWeb(location)
    }

    private val startupPermissions = registerForActivityResult(
        ActivityResultContracts.RequestMultiplePermissions()
    ) { result ->
        val granted = result[Manifest.permission.ACCESS_FINE_LOCATION] == true ||
            result[Manifest.permission.ACCESS_COARSE_LOCATION] == true
        pendingGeoCallback?.invoke(pendingGeoOrigin, granted, false)
        pendingGeoCallback = null
        pendingGeoOrigin = null
        if (granted) {
            startNativeLocationUpdates()
        }
    }

    private val cameraPermissionLauncher = registerForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { granted ->
        val req = pendingWebCameraReq
        pendingWebCameraReq = null
        val nativeFront = pendingNativeCameraFront
        pendingNativeCameraFront = null
        if (granted) {
            req?.grant(arrayOf(PermissionRequest.RESOURCE_VIDEO_CAPTURE))
            if (nativeFront != null) {
                launchHardwareCameraOnly(nativeFront)
            }
        } else {
            req?.deny()
            if (nativeFront != null) {
                pushNativeCameraResult(null, "Permiso de cámara denegado")
            }
        }
    }

    private val hardwareCameraLauncher = registerForActivityResult(
        ActivityResultContracts.StartActivityForResult()
    ) { result ->
        if (result.resultCode != Activity.RESULT_OK) {
            pushNativeCameraResult(null, "Captura cancelada")
            return@registerForActivityResult
        }
        val bmp = if (Build.VERSION.SDK_INT >= 33) {
            result.data?.extras?.getParcelable("data", Bitmap::class.java)
        } else {
            @Suppress("DEPRECATION")
            result.data?.extras?.get("data") as? Bitmap
        }
        if (bmp == null) {
            pushNativeCameraResult(null, "No se recibió imagen de la cámara")
            return@registerForActivityResult
        }
        val out = ByteArrayOutputStream()
        bmp.compress(Bitmap.CompressFormat.JPEG, 86, out)
        val b64 = "data:image/jpeg;base64," + Base64.encodeToString(out.toByteArray(), Base64.NO_WRAP)
        pushNativeCameraResult(b64, null)
    }

    private val filePicker = registerForActivityResult(
        ActivityResultContracts.StartActivityForResult()
    ) { result ->
        val data = if (result.resultCode == Activity.RESULT_OK) result.data else null
        val uris = when {
            data?.clipData != null -> Array(data.clipData!!.itemCount) { i ->
                data.clipData!!.getItemAt(i).uri
            }
            data?.data != null -> arrayOf(data.data!!)
            else -> null
        }
        fileCallback?.onReceiveValue(uris)
        fileCallback = null
    }

    private fun launchHardwareCameraOnly(front: Boolean) {
        try {
            val intent = Intent(MediaStore.ACTION_IMAGE_CAPTURE).apply {
                if (front) {
                    putExtra("android.intent.extras.CAMERA_FACING", 1)
                    putExtra("android.intent.extras.LENS_FACING_FRONT", 1)
                    putExtra("android.intent.extra.USE_FRONT_CAMERA", true)
                }
            }
            hardwareCameraLauncher.launch(intent)
        } catch (_: Exception) {
            pushNativeCameraResult(null, "Cámara no disponible en este dispositivo")
        }
    }

    private fun pushNativeCameraResult(dataUrl: String?, error: String?) {
        if (!::webView.isInitialized) return
        val dArg = if (dataUrl != null) JSONObject.quote(dataUrl) else "null"
        val eArg = if (error != null) JSONObject.quote(error) else "null"
        val js = "window.__onRutaNativeCamera && window.__onRutaNativeCamera($dArg, $eArg);"
        webView.post { webView.evaluateJavascript(js, null) }
    }

    inner class RutaCameraBridge {
        @JavascriptInterface
        fun captureLiveOnly(front: Boolean): Boolean {
            runOnUiThread {
                if (ContextCompat.checkSelfPermission(this@MainActivity, Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) {
                    launchHardwareCameraOnly(front)
                } else {
                    pendingNativeCameraFront = front
                    cameraPermissionLauncher.launch(Manifest.permission.CAMERA)
                }
            }
            return true
        }
    }

    private fun hasLocationPermission(): Boolean {
        val fine = ContextCompat.checkSelfPermission(this, Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED
        val coarse = ContextCompat.checkSelfPermission(this, Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED
        return fine || coarse
    }

    @SuppressLint("MissingPermission")
    private fun startNativeLocationUpdates() {
        if (!hasLocationPermission()) return
        try {
            val lm = getSystemService(Context.LOCATION_SERVICE) as LocationManager
            locationManager = lm
            val lastGps = runCatching { lm.getLastKnownLocation(LocationManager.GPS_PROVIDER) }.getOrNull()
            val lastNet = runCatching { lm.getLastKnownLocation(LocationManager.NETWORK_PROVIDER) }.getOrNull()
            val best = when {
                lastGps != null && lastNet != null -> if (lastGps.time >= lastNet.time) lastGps else lastNet
                lastGps != null -> lastGps
                else -> lastNet
            }
            if (best != null) pushLocationToWeb(best)
            if (lm.isProviderEnabled(LocationManager.NETWORK_PROVIDER)) {
                lm.requestLocationUpdates(LocationManager.NETWORK_PROVIDER, 3000L, 5f, nativeLocationListener)
            }
            if (lm.isProviderEnabled(LocationManager.GPS_PROVIDER)) {
                lm.requestLocationUpdates(LocationManager.GPS_PROVIDER, 3000L, 5f, nativeLocationListener)
            }
        } catch (_: Exception) { }
    }

    private fun pushLocationToWeb(loc: Location) {
        if (!::webView.isInitialized) return
        val js = "window.__onRutaNativeLocation && window.__onRutaNativeLocation(\${loc.latitude}, \${loc.longitude});"
        webView.post { webView.evaluateJavascript(js, null) }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        val assetLoader = WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()

        val rootContainer = FrameLayout(this).apply {
            setBackgroundColor(Color.parseColor("#0F172A"))
        }

        webView = WebView(this)
        rootContainer.addView(
            webView,
            FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
            )
        )
        setContentView(rootContainer)

        window.statusBarColor = Color.parseColor("#0F172A")
        window.navigationBarColor = Color.parseColor("#FFFFFF")
        WindowInsetsControllerCompat(window, rootContainer).apply {
            isAppearanceLightStatusBars = false
            isAppearanceLightNavigationBars = true
        }

        ViewCompat.setOnApplyWindowInsetsListener(rootContainer) { view, windowInsets ->
            val insets = windowInsets.getInsets(
                WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout()
            )
            view.setPadding(insets.left, insets.top, insets.right, insets.bottom)
            WindowInsetsCompat.CONSUMED
        }

        webView.settings.javaScriptEnabled = true
        webView.addJavascriptInterface(RutaNativeBridge(this), "RutaNative")
        webView.addJavascriptInterface(RutaCameraBridge(), "RutaCamera")
        webView.settings.domStorageEnabled = true
        webView.settings.setGeolocationEnabled(true)
        webView.settings.mediaPlaybackRequiresUserGesture = false
        webView.settings.allowFileAccess = false
        webView.settings.allowContentAccess = true
        webView.settings.javaScriptCanOpenWindowsAutomatically = false

        webView.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(
                view: WebView,
                request: WebResourceRequest
            ): WebResourceResponse? {
                return assetLoader.shouldInterceptRequest(request.url)
            }

            override fun onPageFinished(view: WebView?, url: String?) {
                super.onPageFinished(view, url)
                if (hasLocationPermission()) startNativeLocationUpdates()
            }

            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                if (!request.isForMainFrame) return false
                val secScheme = "ht" + "tps"
                val uri = request.url
                if (uri.scheme == secScheme && uri.host == WebViewAssetLoader.DEFAULT_DOMAIN) return false

                if (uri.scheme == secScheme || uri.scheme == "tel" || uri.scheme == "mailto") {
                    try { startActivity(Intent(Intent.ACTION_VIEW, uri)) } catch (_: Exception) { }
                    return true
                }
                return true
            }
        }

        webView.webChromeClient = object : WebChromeClient() {
            override fun onPermissionRequest(request: PermissionRequest) {
                runOnUiThread {
                    val wantsVideo = request.resources.contains(PermissionRequest.RESOURCE_VIDEO_CAPTURE)
                    if (!wantsVideo) {
                        request.deny()
                        return@runOnUiThread
                    }
                    if (ContextCompat.checkSelfPermission(this@MainActivity, Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) {
                        request.grant(arrayOf(PermissionRequest.RESOURCE_VIDEO_CAPTURE))
                    } else {
                        pendingWebCameraReq = request
                        cameraPermissionLauncher.launch(Manifest.permission.CAMERA)
                    }
                }
            }

            override fun onGeolocationPermissionsShowPrompt(
                origin: String,
                callback: GeolocationPermissions.Callback
            ) {
                if (hasLocationPermission()) {
                    callback.invoke(origin, true, false)
                    startNativeLocationUpdates()
                } else {
                    pendingGeoOrigin = origin
                    pendingGeoCallback = callback
                    requestNeededPermissions()
                }
            }

            override fun onShowFileChooser(
                view: WebView,
                callback: ValueCallback<Array<Uri>>,
                params: FileChooserParams
            ): Boolean {
                fileCallback?.onReceiveValue(null)
                fileCallback = callback
                val intent = Intent(Intent.ACTION_GET_CONTENT).apply {
                    addCategory(Intent.CATEGORY_OPENABLE)
                    type = "image/*"
                    putExtra(Intent.EXTRA_ALLOW_MULTIPLE, false)
                }
                return try {
                    filePicker.launch(Intent.createChooser(intent, "Seleccionar imagen"))
                    true
                } catch (_: Exception) {
                    fileCallback?.onReceiveValue(null)
                    fileCallback = null
                    false
                }
            }
        }

        onBackPressedDispatcher.addCallback(
            this,
            object : OnBackPressedCallback(true) {
                override fun handleOnBackPressed() {
                    if (::webView.isInitialized && webView.canGoBack()) webView.goBack()
                    else { isEnabled = false; onBackPressedDispatcher.onBackPressed() }
                }
            }
        )

        val localScheme = "ht" + "tps" + "://"
        webView.loadUrl(localScheme + WebViewAssetLoader.DEFAULT_DOMAIN + "/assets/www/index.html")

        requestNeededPermissions()
    }

    private fun requestNeededPermissions() {
        val perms = mutableListOf<String>()
        if (!hasLocationPermission()) {
            perms.add(Manifest.permission.ACCESS_FINE_LOCATION)
            perms.add(Manifest.permission.ACCESS_COARSE_LOCATION)
        }
        if (
            Build.VERSION.SDK_INT >= 33 &&
            ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED
        ) {
            perms.add(Manifest.permission.POST_NOTIFICATIONS)
        }
        if (perms.isNotEmpty()) startupPermissions.launch(perms.toTypedArray())
        else startNativeLocationUpdates()
    }

    override fun onDestroy() {
        runCatching { locationManager?.removeUpdates(nativeLocationListener) }
        if (::webView.isInitialized) webView.destroy()
        super.onDestroy()
    }
}
`);

const wwwDir = path.join(outRoot, "app/src/main/assets/www");
fs.mkdirSync(wwwDir, { recursive: true });
for (const f of fs.readdirSync(siteDir)) {
  const src = path.join(siteDir, f);
  if (fs.statSync(src).isFile() && !f.endsWith(".apk")) fs.copyFileSync(src, path.join(wwwDir, f));
}
console.log("Generated Android project at", outRoot);
