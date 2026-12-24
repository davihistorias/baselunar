package com.eurasia.mapa;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.view.Window;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

/**
 * Eurásia 3D: opens the live map from GitHub Pages, so the app is always
 * up to date without reinstalling.
 */
public class MainActivity extends Activity {
    private static final String SITE = "https://davihistorias.github.io/baselunar/eurasia/";
    private WebView web;
    private PermissionRequest micRequest;
    private ValueCallback<Uri[]> fileCallback;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        requestWindowFeature(Window.FEATURE_NO_TITLE);
        getWindow().setStatusBarColor(Color.parseColor("#0b1a2a"));
        getWindow().setNavigationBarColor(Color.parseColor("#0b1a2a"));

        web = new WebView(this);
        web.setBackgroundColor(Color.parseColor("#0b1a2a"));
        setContentView(web);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);          // remembers your name and chosen country
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);
        s.setUserAgentString(s.getUserAgentString() + " EurasiaApp/1.3");

        // the map tells the app which country you play, so your own actions don't notify you
        web.addJavascriptInterface(new Object() {
            @JavascriptInterface public void setCountry(String c) {
                getSharedPreferences("eurasia", MODE_PRIVATE).edit().putString("me", c == null ? "" : c).apply();
            }
        }, "EurasiaApp");

        // notifications with the app closed: crises, crimes, events, OPCE
        if (android.os.Build.VERSION.SDK_INT >= 33
                && checkSelfPermission("android.permission.POST_NOTIFICATIONS") != android.content.pm.PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 1);
        }
        NotifyJob.schedule(this);

        // the walkie-talkie: only the microphone, and only for the game's own site
        web.setWebChromeClient(new WebChromeClient() {
            // "Do celular": the phone's own picker, so no storage permission is needed
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (fileCallback != null) fileCallback.onReceiveValue(null);
                fileCallback = callback;
                try {
                    startActivityForResult(params.createIntent(), 3);
                } catch (Exception e) {
                    fileCallback = null;
                    return false;
                }
                return true;
            }

            @Override
            public void onPermissionRequest(final PermissionRequest request) {
                Uri origin = request.getOrigin();
                boolean ours = "https".equals(origin.getScheme())
                        && Uri.parse(SITE).getHost().equals(origin.getHost());
                boolean audioOnly = request.getResources().length == 1
                        && PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(request.getResources()[0]);
                if (!ours || !audioOnly) { request.deny(); return; }
                if (checkSelfPermission("android.permission.RECORD_AUDIO")
                        == android.content.pm.PackageManager.PERMISSION_GRANTED) {
                    request.grant(request.getResources());
                } else {
                    micRequest = request;
                    requestPermissions(new String[]{"android.permission.RECORD_AUDIO"}, 2);
                }
            }
        });
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
                Uri u = req.getUrl();
                if (u.toString().startsWith(SITE)) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception ignored) {}
                return true;
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest req, WebResourceError err) {
                if (req.isForMainFrame()) {
                    view.loadDataWithBaseURL(null,
                        "<html><body style='background:#0b1a2a;color:#fff;font-family:sans-serif;display:flex;"
                        + "align-items:center;justify-content:center;height:100vh;margin:0;text-align:center'>"
                        + "<div><h2>Sem internet</h2><p>O mapa da Eurásia precisa de internet para abrir.</p>"
                        + "<p><a style='color:#ffd166' href='" + SITE + "'>Tentar de novo</a></p></div></body></html>",
                        "text/html", "utf-8", null);
                }
            }
        });

        if (savedInstanceState != null) web.restoreState(savedInstanceState);
        else web.loadUrl(SITE);
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] permissions, int[] results) {
        if (code != 2 || micRequest == null) return;
        if (results.length > 0 && results[0] == android.content.pm.PackageManager.PERMISSION_GRANTED) {
            micRequest.grant(micRequest.getResources());
        } else {
            micRequest.deny();
        }
        micRequest = null;
    }

    @Override
    protected void onActivityResult(int code, int result, Intent data) {
        if (code != 3 || fileCallback == null) return;
        fileCallback.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(result, data));
        fileCallback = null;
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    @Override
    public void onBackPressed() {
        if (web.canGoBack()) web.goBack();
        else super.onBackPressed();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
        web.setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
    }

    @Override
    protected void onPause() {
        web.onPause();
        super.onPause();
    }
}
