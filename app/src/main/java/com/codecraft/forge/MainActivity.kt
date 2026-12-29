package com.codecraft.forge

import android.annotation.SuppressLint
import android.app.Activity
import android.os.Bundle
import android.webkit.WebChromeClient
import android.webkit.WebView
import android.webkit.WebViewClient
import android.view.View
import android.graphics.Color

class MainActivity : Activity() {
    private lateinit var forgeView: WebView

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        window.statusBarColor = Color.rgb(10, 16, 29)
        window.navigationBarColor = Color.rgb(10, 16, 29)
        window.decorView.systemUiVisibility = 0

        forgeView = WebView(this).apply {
            setBackgroundColor(Color.rgb(10, 16, 29))
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            settings.allowFileAccess = true
            settings.allowContentAccess = false
            settings.databaseEnabled = true
            webViewClient = WebViewClient()
            webChromeClient = WebChromeClient()
            isFocusable = true
            isFocusableInTouchMode = true
            loadUrl("file:///android_asset/index.html")
        }
        setContentView(forgeView)
    }

    @Deprecated("Deprecated in Android API")
    override fun onBackPressed() {
        if (::forgeView.isInitialized && forgeView.canGoBack()) {
            forgeView.goBack()
        } else {
            super.onBackPressed()
        }
    }

    override fun onDestroy() {
        if (::forgeView.isInitialized) {
            forgeView.destroy()
        }
        super.onDestroy()
    }
}
