package com.eurasia.kombat;

import android.app.Activity;
import android.graphics.Color;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

/** Eurásia Kombat: opens the game from GitHub Pages, full screen and sideways. */
public class MainActivity extends Activity {
    private static final String SITE = "https://davihistorias.github.io/baselunar/kombat/";
    private WebView web;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        web = new WebView(this);
        web.setBackgroundColor(Color.parseColor("#02040c"));
        setContentView(web);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);   // the opening video plays with sound
        s.setUserAgentString(s.getUserAgentString() + " EurasiaKombat/1.0");
        web.setWebChromeClient(new WebChromeClient());
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
                return !req.getUrl().toString().startsWith(SITE);
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest req, WebResourceError err) {
                if (!req.isForMainFrame()) return;
                view.loadDataWithBaseURL(null, "<html><body style='background:#02040c;color:#fff;font-family:sans-serif;text-align:center;padding-top:25vh'>"
                        + "<h2>Sem internet</h2><p>O Eurásia Kombat precisa de internet para abrir.</p>"
                        + "<p><a style='color:#7fd0ff' href='" + SITE + "'>Tentar de novo</a></p></body></html>", "text/html", "utf-8", null);
            }
        });
        web.loadUrl(SITE);
    }

    private void cheia() {
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN
                | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }

    @Override
    public void onWindowFocusChanged(boolean focus) { super.onWindowFocusChanged(focus); if (focus) cheia(); }

    @Override
    protected void onResume() { super.onResume(); web.onResume(); cheia(); }

    @Override
    protected void onPause() { web.onPause(); super.onPause(); }
}
