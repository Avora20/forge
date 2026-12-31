
package com.codecraft.forge

import android.annotation.SuppressLint
import android.app.Activity
import android.content.Intent
import android.graphics.Color
import android.net.Uri
import android.os.Bundle
import android.provider.DocumentsContract
import android.webkit.JavascriptInterface
import android.webkit.WebChromeClient
import android.webkit.WebView
import android.webkit.WebViewClient
import android.util.Base64
import org.json.JSONArray
import org.json.JSONObject
import java.util.UUID

class MainActivity : Activity() {
    private lateinit var forgeView: WebView
    private val prefs by lazy { getSharedPreferences("forge_workspace", MODE_PRIVATE) }
    private var pickerMode = "open"
    private val bridgeToken = UUID.randomUUID().toString()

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
            settings.allowFileAccessFromFileURLs = false
            settings.allowUniversalAccessFromFileURLs = false
            settings.allowContentAccess = false
            settings.databaseEnabled = true

            webViewClient = object : WebViewClient() {
                override fun onPageFinished(view: WebView, url: String) {
                    view.evaluateJavascript(
                        "window.onNativeReady && window.onNativeReady(${JSONObject.quote(bridgeToken)})",
                        null
                    )
                }

                override fun shouldOverrideUrlLoading(
                    view: WebView,
                    request: android.webkit.WebResourceRequest
                ): Boolean {
                    return request.url.scheme != "file"
                }
            }

            webChromeClient = WebChromeClient()
            addJavascriptInterface(ForgeBridge(), "ForgeNative")
            isFocusable = true
            isFocusableInTouchMode = true
            loadUrl("file:///android_asset/index.html")
        }

        setContentView(forgeView)
    }

    inner class ForgeBridge {

        @JavascriptInterface
        fun pickFolder(token: String, mode: String) {
            if (!authorized(token)) return

            runOnUiThread {
                pickerMode = if (mode == "new") "new" else "open"

                val intent = Intent(Intent.ACTION_OPEN_DOCUMENT_TREE).apply {
                    addFlags(
                        Intent.FLAG_GRANT_READ_URI_PERMISSION or
                        Intent.FLAG_GRANT_WRITE_URI_PERMISSION or
                        Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION
                    )
                }

                startActivityForResult(intent, 701)
            }
        }

        @JavascriptInterface
        fun lastProject(token: String): String {
            if (!authorized(token)) return "null"

            val uri = prefs.getString("project_uri", null) ?: return "null"
            val name = prefs.getString("project_name", "") ?: ""

            return JSONObject()
                .put("uri", uri)
                .put("name", name)
                .toString()
        }

        @JavascriptInterface
        fun rememberProject(token: String, uri: String, name: String) {
            if (!authorized(token)) return

            // Convert the filtered list to a mutable list before modifying it.
            val recent = readRecentProjects()
                .filterNot { it.optString("uri") == uri }
                .toMutableList()

            recent.add(
                0,
                JSONObject()
                    .put("uri", uri)
                    .put("name", name)
                    .put("lastOpened", System.currentTimeMillis())
            )

            while (recent.size > 12) {
                recent.removeAt(recent.lastIndex)
            }

            prefs.edit()
                .putString("project_uri", uri)
                .putString("project_name", name)
                .putString("recent_projects", JSONArray(recent).toString())
                .apply()
        }

        @JavascriptInterface
        fun recentProjects(token: String): String {
            if (!authorized(token)) return "[]"
            return JSONArray(readRecentProjects()).toString()
        }

        @JavascriptInterface
        fun removeRecentProject(token: String, uri: String) {
            if (!authorized(token)) return

            val recent = readRecentProjects()
                .filterNot { it.optString("uri") == uri }

            prefs.edit()
                .putString("recent_projects", JSONArray(recent).toString())
                .apply()

            if (prefs.getString("project_uri", null) == uri) {
                prefs.edit()
                    .remove("project_uri")
                    .remove("project_name")
                    .apply()
            }
        }

        @JavascriptInterface
        fun forgetProject(token: String) {
            if (!authorized(token)) return

            prefs.edit()
                .remove("project_uri")
                .remove("project_name")
                .apply()
        }

        @JavascriptInterface
        fun folderExists(token: String, uriText: String): Boolean {
            if (!authorized(token)) return false

            return try {
                val uri = asDocumentUri(Uri.parse(uriText))

                contentResolver.query(
                    uri,
                    arrayOf(DocumentsContract.Document.COLUMN_DOCUMENT_ID),
                    null,
                    null,
                    null
                )?.use { it.moveToFirst() } ?: false
            } catch (_: Exception) {
                false
            }
        }

        @JavascriptInterface
        fun displayName(token: String, uriText: String): String {
            if (!authorized(token)) return "Project"

            return try {
                val uri = asDocumentUri(Uri.parse(uriText))

                contentResolver.query(
                    uri,
                    arrayOf(DocumentsContract.Document.COLUMN_DISPLAY_NAME),
                    null,
                    null,
                    null
                )?.use { cursor ->
                    if (cursor.moveToFirst()) {
                        cursor.getString(0) ?: "Project"
                    } else {
                        "Project"
                    }
                } ?: "Project"
            } catch (_: Exception) {
                "Project"
            }
        }

        @JavascriptInterface
        fun createFolder(
            token: String,
            parentUriText: String,
            name: String
        ): String {
            if (!authorized(token)) return ""

            return try {
                val uri = DocumentsContract.createDocument(
                    contentResolver,
                    asDocumentUri(Uri.parse(parentUriText)),
                    DocumentsContract.Document.MIME_TYPE_DIR,
                    safeName(name)
                )

                uri?.toString() ?: ""
            } catch (_: Exception) {
                ""
            }
        }

        @JavascriptInterface
        fun createFile(
            token: String,
            parentUriText: String,
            name: String,
            mime: String
        ): String {
            if (!authorized(token)) return ""

            return try {
                val uri = DocumentsContract.createDocument(
                    contentResolver,
                    asDocumentUri(Uri.parse(parentUriText)),
                    mimeFor(name, mime),
                    safeName(name)
                )

                uri?.toString() ?: ""
            } catch (_: Exception) {
                ""
            }
        }

        @JavascriptInterface
        fun listChildren(token: String, parentUriText: String): String {
            if (!authorized(token)) return "[]"

            return queryChildren(parentUriText)
                .optJSONArray("items")
                ?.toString() ?: "[]"
        }

        @JavascriptInterface
        fun listChildrenResult(token: String, parentUriText: String): String {
            if (!authorized(token)) {
                return JSONObject()
                    .put("items", JSONArray())
                    .put("error", "Bridge authorization failed")
                    .toString()
            }

            return queryChildren(parentUriText).toString()
        }

        @JavascriptInterface
        fun readFile(token: String, uriText: String): String {
            if (!authorized(token)) return ""

            return try {
                contentResolver.openInputStream(Uri.parse(uriText))
                    ?.bufferedReader(Charsets.UTF_8)
                    ?.use { it.readText() } ?: ""
            } catch (_: Exception) {
                ""
            }
        }

        @JavascriptInterface
        fun readFileBase64(token: String, uriText: String): String {
            if (!authorized(token)) return ""

            return try {
                contentResolver.openInputStream(Uri.parse(uriText))?.use { stream ->
                    Base64.encodeToString(stream.readBytes(), Base64.NO_WRAP)
                } ?: ""
            } catch (_: Exception) {
                ""
            }
        }

        @JavascriptInterface
        fun writeFile(
            token: String,
            uriText: String,
            content: String
        ): Boolean {
            if (!authorized(token)) return false

            return try {
                val stream = contentResolver.openOutputStream(
                    Uri.parse(uriText),
                    "wt"
                ) ?: return false

                stream.bufferedWriter(Charsets.UTF_8).use {
                    it.write(content)
                }

                true
            } catch (_: Exception) {
                false
            }
        }

        @JavascriptInterface
        fun rename(
            token: String,
            uriText: String,
            newName: String
        ): String {
            if (!authorized(token)) return ""

            return try {
                DocumentsContract.renameDocument(
                    contentResolver,
                    Uri.parse(uriText),
                    safeName(newName)
                )?.toString() ?: ""
            } catch (_: Exception) {
                ""
            }
        }

        @JavascriptInterface
        fun delete(token: String, uriText: String): Boolean {
            if (!authorized(token)) return false

            return try {
                DocumentsContract.deleteDocument(
                    contentResolver,
                    Uri.parse(uriText)
                )
            } catch (_: Exception) {
                false
            }
        }

        @JavascriptInterface
        fun deleteTree(token: String, uriText: String): Boolean {
            if (!authorized(token)) return false

            return try {
                this@MainActivity.deleteDocumentTree(uriText)
            } catch (_: Exception) {
                false
            }
        }

        @JavascriptInterface
        fun exitApp(token: String) {
            if (!authorized(token)) return
            runOnUiThread { finish() }
        }

        @JavascriptInterface
        fun versionName(): String = "0.2.2"

        @JavascriptInterface
        fun versionCode(): Int = 5
    }

    private fun readRecentProjects(): MutableList<JSONObject> {
        val result = mutableListOf<JSONObject>()

        try {
            val array = JSONArray(
                prefs.getString("recent_projects", "[]") ?: "[]"
            )

            for (i in 0 until array.length()) {
                val item = array.optJSONObject(i) ?: continue

                if (item.optString("uri").isNotBlank()) {
                    result.add(item)
                }
            }
        } catch (_: Exception) {
        }

        return result
    }

    private fun queryChildren(parentUriText: String): JSONObject {
        val result = JSONArray()

        return try {
            val selected = Uri.parse(parentUriText)
            val authority = selected.authority
                ?: throw IllegalArgumentException(
                    "Folder URI has no storage provider"
                )

            val treeId = DocumentsContract.getTreeDocumentId(selected)

            val treeUri = DocumentsContract.buildTreeDocumentUri(
                authority,
                treeId
            )

            val documentId =
                if (selected.pathSegments.contains("document")) {
                    DocumentsContract.getDocumentId(selected)
                } else {
                    treeId
                }

            val childrenUri =
                DocumentsContract.buildChildDocumentsUriUsingTree(
                    treeUri,
                    documentId
                )

            contentResolver.query(
                childrenUri,
                arrayOf(
                    DocumentsContract.Document.COLUMN_DOCUMENT_ID,
                    DocumentsContract.Document.COLUMN_DISPLAY_NAME,
                    DocumentsContract.Document.COLUMN_MIME_TYPE,
                    DocumentsContract.Document.COLUMN_FLAGS
                ),
                null,
                null,
                DocumentsContract.Document.COLUMN_DISPLAY_NAME +
                    " COLLATE NOCASE ASC"
            )?.use { cursor ->

                val idCol = cursor.getColumnIndex(
                    DocumentsContract.Document.COLUMN_DOCUMENT_ID
                )

                val nameCol = cursor.getColumnIndex(
                    DocumentsContract.Document.COLUMN_DISPLAY_NAME
                )

                val mimeCol = cursor.getColumnIndex(
                    DocumentsContract.Document.COLUMN_MIME_TYPE
                )

                val flagsCol = cursor.getColumnIndex(
                    DocumentsContract.Document.COLUMN_FLAGS
                )

                if (idCol < 0 || nameCol < 0 || mimeCol < 0) {
                    throw IllegalStateException(
                        "Storage provider returned incomplete folder information"
                    )
                }

                while (cursor.moveToNext()) {
                    val id = cursor.getString(idCol) ?: continue
                    val name = cursor.getString(nameCol) ?: "Unnamed"
                    val mime = cursor.getString(mimeCol) ?: ""

                    val child =
                        DocumentsContract.buildDocumentUriUsingTree(
                            treeUri,
                            id
                        )

                    result.put(
                        JSONObject()
                            .put("uri", child.toString())
                            .put("name", name)
                            .put(
                                "dir",
                                mime == DocumentsContract.Document.MIME_TYPE_DIR
                            )
                            .put("mime", mime)
                            .put(
                                "flags",
                                if (flagsCol >= 0) {
                                    cursor.getInt(flagsCol)
                                } else {
                                    0
                                }
                            )
                    )
                }
            } ?: throw IllegalStateException(
                "Storage provider did not return a folder listing"
            )

            JSONObject()
                .put("items", result)
                .put("error", "")
        } catch (e: Exception) {
            JSONObject()
                .put("items", result)
                .put("error", e.message ?: e.javaClass.simpleName)
        }
    }

    private fun deleteDocumentTree(uriText: String): Boolean {
        val uri = Uri.parse(uriText)

        return try {
            val listing = queryChildren(uriText)

            if (listing.optString("error").isNotEmpty()) {
                return false
            }

            val children = listing.optJSONArray("items") ?: JSONArray()

            for (i in 0 until children.length()) {
                val child = children.optJSONObject(i) ?: continue
                val childUri = child.optString("uri")

                val deleted =
                    if (child.optBoolean("dir")) {
                        deleteDocumentTree(childUri)
                    } else {
                        DocumentsContract.deleteDocument(
                            contentResolver,
                            Uri.parse(childUri)
                        )
                    }

                if (!deleted) return false
            }

            DocumentsContract.deleteDocument(contentResolver, uri)
        } catch (_: Exception) {
            false
        }
    }

    private fun authorized(token: String): Boolean {
        return token == bridgeToken
    }

    private fun asDocumentUri(uri: Uri): Uri {
        return if (DocumentsContract.isDocumentUri(this@MainActivity, uri)) {
            uri
        } else if (DocumentsContract.isTreeUri(uri)) {
            DocumentsContract.buildDocumentUriUsingTree(
                uri,
                DocumentsContract.getTreeDocumentId(uri)
            )
        } else {
            uri
        }
    }

    private fun safeName(value: String): String {
        return value.trim()
            .replace("/", "-")
            .replace("\\", "-")
            .take(120)
            .ifBlank { "Untitled" }
    }

    private fun mimeFor(name: String, fallback: String): String {
        return when (name.substringAfterLast('.', "").lowercase()) {
            "html", "htm" -> "text/html"
            "css" -> "text/css"
            "js", "mjs" -> "text/javascript"
            "json" -> "application/json"
            "svg" -> "image/svg+xml"
            "png" -> "image/png"
            "jpg", "jpeg" -> "image/jpeg"
            "txt", "md", "py", "php", "sql", "xml" -> "text/plain"
            else -> fallback.ifBlank { "application/octet-stream" }
        }
    }

    @Deprecated("Deprecated in Android API")
    override fun onActivityResult(
        requestCode: Int,
        resultCode: Int,
        data: Intent?
    ) {
        super.onActivityResult(requestCode, resultCode, data)

        if (requestCode == 701) {
            if (resultCode == RESULT_OK && data?.data != null) {
                val uri = data.data!!

                val flags = data.flags and (
                    Intent.FLAG_GRANT_READ_URI_PERMISSION or
                    Intent.FLAG_GRANT_WRITE_URI_PERMISSION
                )

                try {
                    contentResolver.takePersistableUriPermission(uri, flags)
                } catch (_: Exception) {
                }

                val payload = JSONObject()
                    .put("uri", uri.toString())
                    .put("mode", pickerMode)

                forgeView.evaluateJavascript(
                    "window.onFolderPicked(${JSONObject.quote(payload.toString())})",
                    null
                )
            } else {
                forgeView.evaluateJavascript(
                    "window.onFolderPickerCancelled && window.onFolderPickerCancelled()",
                    null
                )
            }
        }
    }

    @Deprecated("Deprecated in Android API")
    override fun onBackPressed() {
        forgeView.evaluateJavascript(
            "window.handleForgeBack && window.handleForgeBack()",
            null
        )
    }

    override fun onPause() {
        if (::forgeView.isInitialized) {
            forgeView.evaluateJavascript(
                "window.saveBeforePause && window.saveBeforePause()",
                null
            )
        }

        super.onPause()
    }

    override fun onDestroy() {
        if (::forgeView.isInitialized) {
            forgeView.destroy()
        }

        super.onDestroy()
    }
}
